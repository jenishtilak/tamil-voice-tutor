'use strict';
/* Build v: near-instant answer checking.
   - a correct answer is accepted from an INTERIM result (same rules as the final), once, with the tick before any speech
   - a wrong answer is never judged on an interim result; it is judged on the final result (not after the 4 s timeout)
   - a short answer token must be a whole word; yes / no / true / false and negated phrases wait for the final result
   - the answer variants are normalised once, so matching is a lookup */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');
const Instant = require('../js/instant.js');
const content = require('../data/content.json');

const lesson = content.classes.find((c) => c.id === 'c9').subjects.flatMap((s) => s.lessons).find((l) => l.id === 'c9-ss-l4');
const Q = { gorilla: lesson.questions[0], fillMeso: lesson.questions[10], tf: lesson.questions[12] };
const fake = (answer, accept) => ({ id: 'x-' + answer, type: 'fill', prompt: { en: 'q' }, answer: { en: answer }, keyPoints: [{ id: 'ans', label: { en: answer }, accept: accept || [answer.toLowerCase()] }] });

/* ---------- unit ---------- */
test('answer variants are normalised once per question and cached (matching is a lookup)', () => {
  assert.equal(Instant.prime(lesson.questions), lesson.questions.length);
  const a = Instant.variantsFor(Q.fillMeso);
  assert.ok(a.list.includes('mesolithic') && a.list.includes('இடைக்கற்காலம்'), 'English and Tamil script variants: ' + a.list.join('|'));
  assert.equal(Instant.variantsFor(Q.fillMeso), a, 'the same object comes back: nothing is rebuilt');
  const o = Instant.variantsFor(Q.gorilla);
  assert.ok(o.list.includes('chimp') && o.list.includes('சிம்பன்ஸி'), 'the correct option and its say list: ' + o.list.join('|'));
  assert.equal(o.list.includes('gorilla'), false, 'a wrong option is never a variant');
  assert.equal(Instant.variantsFor(Q.tf).yesno, true);
  assert.ok(Instant.lookup(Q.fillMeso, ['it is the Mesolithic age']).hit);
});

test('word boundaries: a short answer must be a whole word ("no" is not in "north")', () => {
  assert.equal(Instant.lookup(fake('Ox'), ['oxygen']).hit, false);
  assert.equal(Instant.lookup(fake('Ox'), ['an ox']).hit, true);
  assert.equal(Instant.hasWholeWords('north pole', 'no'), false);
  assert.equal(Instant.hasWholeWords('no pole', 'no'), true);
  assert.equal(Instant.early(fake('Ox'), ['oxen']).ok, false, 'a fuzzy hit on a short answer waits for the final result');
  assert.equal(Instant.early(fake('Ox'), ['ox']).ok, true);
  assert.equal(Instant.early(Q.fillMeso, ['mesolithic']).ok, true);
});

test('yes / no / true / false and negated answers wait for the final result; only the correct option goes early', () => {
  assert.equal(Instant.early(Q.tf, ['false']).ok, false);
  assert.equal(Instant.early(fake('No'), ['no']).ok, false, 'a spoken "no" answer is yes/no style');
  assert.equal(Instant.early(Q.fillMeso, ['no not mesolithic']).ok, false, 'negation');
  const right = { index: Q.gorilla.correct, via: 'text' };
  assert.equal(Instant.earlyOption(Q.gorilla, right, 'chimp').ok, true);
  assert.equal(Instant.earlyOption(Q.gorilla, { index: 0, via: 'text' }, 'gorilla').ok, false, 'a wrong option is never judged early');
  assert.equal(Instant.earlyOption(Q.gorilla, right, 'no not chimp').ok, false);
  assert.equal(Instant.earlyOption(Q.tf, { index: Q.tf.correct, via: 'text' }, 'false').ok, false);
  assert.equal(Instant.earlyOption(Q.gorilla, { index: Q.gorilla.correct, via: 'letter' }, 'b').ok, true);
});

/* ---------- in the browser (Whisper stubbed: it is unchanged and takes ~25 s to load) ---------- */
const STUB_WHISPER = 'window.TVTWhisper = { MODEL: "stub", isReady: function () { return true; }, hasFailed: function () { return false; }, progress: function () { return 100; }, bytes: function () { return { loaded: 1, total: 1, pct: 100 }; }, warmUp: function () { return Promise.resolve(); }, closeAudio: function () {}, startPreRoll: function () {}, stopPreRoll: function () {}, startPcmCapture: function () { return Promise.reject(new Error("stub")); }, transcribe: function () { return Promise.reject(new Error("stub")); }, isHallucination: function () { return false; }, lastMeta: function () { return null; }, retryLoad: function () { return Promise.resolve(); }, setLogger: function () {}, deferBenchmark: function () {}, runDeferredBenchmark: function () { return Promise.resolve(0); } };';
async function boot() {
  const s = await launch(1280, 800, '?brain=0');
  await s.page.setRequestInterception(true);
  s.page.on('request', (r) => { if (/\/js\/whisper\.js/.test(r.url())) r.respond({ status: 200, contentType: 'text/javascript', body: STUB_WHISPER }); else r.continue(); });
  await s.page.reload({ waitUntil: 'load' });
  await s.waitFor(() => typeof state !== 'undefined' && !!state.content && state.view === 'subjects', 60000);
  await s.page.evaluate(() => { state.lang = 'en'; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); startLesson(); });
  await s.waitFor(() => state.view === 'tutor' && state.tutor && state.tutor.phase === 'ask', 40000);
  return s;
}
async function ask(s, idx) {
  await s.page.evaluate((i) => {
    state.tutor.index = i; state.tutor.results = Array.from({ length: i }, () => ({ stars: 3, matchedIds: [], missedIds: [] }));
    state.tutor.phase = 'ask'; state.busy = false; state.gradedThisTurn = false; askCurrentQuestion();
    window.__T = { ticks: 0, handled: 0 };
    if (!window.__wrapped) { window.__wrapped = true; const h = window.handleTutorAnswer; window.handleTutorAnswer = function () { window.__T.handled += 1; return h.apply(this, arguments); }; }
    const ph = window.playHud; window.playHud = function (k) { if (k === 'correct') { window.__T.ticks += 1; window.__T.tick = window.__T.tick || performance.now(); } return ph.apply(this, arguments); };
    const sp = TVTSpeech.speak; TVTSpeech.speak = function () { if (window.__T.tick && !window.__T.speak) window.__T.speak = performance.now(); return sp.apply(TVTSpeech, arguments); };
    const iv = setInterval(() => { if (window.__T.last && state.hearFlash && !window.__T.flash) { window.__T.flash = performance.now(); window.__T.kind = state.hearFlash; } }, 2);
    window.__stop = () => clearInterval(iv);
  }, idx);
  assert.ok(await s.waitFor(() => (window.__srs || []).some((r) => r.running) && !state.tutorSpeaking, 20000), 'listening');
  await sleep(700);
}
const emit = async (s, t, f) => { await s.waitFor(() => (window.__srs || []).some((q) => q.running), 5000); return s.page.evaluate((x, fin) => { const r = window.__srs.filter((q) => q.running).pop(); window.__T.last = performance.now(); if (!fin) window.__T.lastInterim = window.__T.last; r.emit([{ t: x, f: fin }]); }, t, f); };
const T = (s) => s.page.evaluate(() => Object.assign({}, window.__T, { now: performance.now(), users: state.tutor.chat.filter((c) => c.role === 'student').length }));

test('early accept: a correct answer is ticked from the interim result, once, and the tick comes before the praise', { skip, timeout: 120000 }, async () => {
  const s = await boot();
  try {
    await ask(s, 10);
    await emit(s, 'Mesolithic', false);
    await sleep(120);
    let t = await T(s);
    assert.equal(t.ticks, 1, 'tick and chime fired on the interim result');
    assert.equal(t.kind, 'yes', 'the visual tick is up');
    assert.ok(t.tick - t.last < 100, 'within 100 ms of the interim result: ' + (t.tick - t.last));
    assert.ok(await s.waitFor(() => !!window.__T.speak, 3000), 'the spoken praise starts');
    t = await T(s);
    assert.ok(t.speak > t.tick, 'praise after the tick');
    await sleep(500);
    await emit(s, 'Mesolithic', true); /* the later final is ignored */
    await sleep(1500);
    t = await T(s);
    assert.equal(t.ticks, 1, 'a single fire');
    assert.equal(t.handled, 1, 'the answer is judged exactly once');
    assert.deepEqual(s.errors, []);
  } finally { await s.page.evaluate(() => window.__stop && window.__stop()).catch(() => {}); await s.close(); }
});

test('no early wrong: a wrong choice on an interim result waits for the final result, then is judged at once', { skip, timeout: 120000 }, async () => {
  const s = await boot();
  try {
    await ask(s, 0);
    await emit(s, 'gorilla', false);
    await sleep(900);
    let t = await T(s);
    assert.equal(t.flash, undefined, 'no feedback of any kind on an interim result');
    assert.equal(t.users, 0);
    await emit(s, 'gorilla', true);
    assert.ok(await s.waitFor(() => !!window.__T.flash, 2000), 'judged on the final result');
    t = await T(s);
    assert.equal(t.kind, 'hint');
    assert.ok(t.flash - t.last < 250, 'at once after the final: ' + (t.flash - t.last));
    assert.equal(t.ticks, 0, 'no tick for a wrong answer');
  } finally { await s.page.evaluate(() => window.__stop && window.__stop()).catch(() => {}); await s.close(); }
});

test('no early wrong: a wrong spoken answer is judged shortly after the final result, not after the 4 s timeout', { skip, timeout: 120000 }, async () => {
  const s = await boot();
  try {
    await ask(s, 10);
    await emit(s, 'Neolithic', false);
    await sleep(900);
    let t = await T(s);
    assert.equal(t.flash, undefined, 'nothing on the interim result');
    await emit(s, 'Neolithic', true);
    assert.ok(await s.waitFor(() => !!window.__T.flash, 4000), 'judged');
    t = await T(s);
    assert.equal(t.kind, 'hint');
    const afterFinal = t.flash - t.last;
    assert.ok(afterFinal >= 900, 'a moment is kept for more words: ' + afterFinal);
    assert.ok(afterFinal < 1900, 'well under the old 4 s wait: ' + afterFinal);
  } finally { await s.page.evaluate(() => window.__stop && window.__stop()).catch(() => {}); await s.close(); }
});

test('guards: true/false and a negated phrase are not taken from an interim result; the final result decides', { skip, timeout: 120000 }, async () => {
  const s = await boot();
  try {
    await ask(s, 12); /* true / false: the answer is False */
    await emit(s, 'false', false);
    await sleep(600);
    let t = await T(s);
    assert.equal(t.ticks, 0, 'a yes/no style answer waits');
    await emit(s, 'false', true);
    assert.ok(await s.waitFor(() => !!window.__T.flash, 2000));
    t = await T(s);
    assert.equal(t.kind, 'yes');
    assert.ok(t.flash - t.last < 250, 'ticked at once on the final: ' + (t.flash - t.last));
  } finally { await s.page.evaluate(() => window.__stop && window.__stop()).catch(() => {}); await s.close(); }
  const s2 = await boot();
  try {
    await ask(s2, 0);
    await emit(s2, 'no not chimpanzee', false);
    await sleep(700);
    const t = await T(s2);
    assert.equal(t.ticks, 0, 'a negated phrase is not accepted from an interim result');
  } finally { await s2.page.evaluate(() => window.__stop && window.__stop()).catch(() => {}); await s2.close(); }
});

test('timing: end of the spoken answer to the visible tick (interim then a final 800 ms later)', { skip, timeout: 120000 }, async () => {
  const s = await boot();
  try {
    await ask(s, 10);
    await emit(s, 'Mesolithi', false);
    await sleep(150);
    await emit(s, 'Mesolithic', false);
    await sleep(800);
    await emit(s, 'Mesolithic', true);
    await sleep(600);
    const t = await T(s);
    const fromEnd = t.flash - t.lastInterim;
    console.log('timing: tick ' + Math.round(fromEnd) + ' ms after the last interim word; the final arrived 800 ms later');
    assert.ok(fromEnd >= 0 && fromEnd < 100, 'tick within 100 ms of the end of the spoken answer: ' + fromEnd);
  } finally { await s.page.evaluate(() => window.__stop && window.__stop()).catch(() => {}); await s.close(); }
});

test('the voice quiz takes a correct answer from an interim result too', { skip, timeout: 120000 }, async () => {
  const s = await boot();
  try {
    await s.page.evaluate(() => { startQuiz(); });
    assert.ok(await s.waitFor(() => state.view === 'quiz' && state.quiz && state.quiz.phase === 'ask' && (window.__srs || []).some((r) => r.running) && !state.tutorSpeaking, 30000), 'quiz listening');
    await sleep(600);
    const say = await s.page.evaluate(() => { const q = activeQuestion(); return q.options ? (q.options[q.correct].say || [q.options[q.correct].en])[0] || q.options[q.correct].en : q.answer.en; });
    await s.page.evaluate((x) => { window.__t0 = performance.now(); window.__srs.filter((r) => r.running).pop().emit([{ t: x, f: false }]); }, say);
    assert.ok(await s.waitFor(() => state.quiz.answered === 1, 2500), 'answered from the interim result: ' + say);
    const ms = await s.page.evaluate(() => performance.now() - window.__t0);
    assert.ok(ms < 500, 'quiz feedback within 500 ms: ' + ms);
    assert.equal(await s.page.evaluate(() => state.quiz.marks[0]), true);
  } finally { await s.close(); }
});
