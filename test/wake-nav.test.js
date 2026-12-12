'use strict';
/* Build t (addition): after a wake phrase, voice navigation from any screen. Mocked SpeechRecognition. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { skip, sleep, launch } = require('./browser-kit.js');
const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

test('wakeCmdParse: every command family in English, Tamil script and Tanglish', () => {
  const a = app.indexOf('function wakeCmdNorm');
  const b = app.indexOf('function wakeNavLessonId');
  const pre = 'function subjHiddenAsk(){return "";} function matchProgress(t){return /progress|முன்னேற்ற/.test(t);} var SUBJECTS=[' +
    "{id:'History',words:['history','வரலாறு','varalaru']},{id:'Geography',words:['geography','புவியியல்']},{id:'Civics',words:['civics','குடிமையியல்','kudimaiyiyal']},{id:'Economics',words:['economics','பொருளியல்']}];" +
    'function matchSubjects(t){return SUBJECTS.filter(s=>s.words.some(w=>t.indexOf(w)>=0)).map(s=>s.id);}';
  const p = new Function(pre + app.slice(a, b) + '; return wakeCmdParse;')();
  const cases = [
    ['open civics', 'subject'], ['குடிமையியல் திற', 'subject'], ['geography ku po', 'subject'],
    ['open unit 3', 'unit'], ['அலகு 2', 'unit'], ['unit rendu', 'unit'],
    ['next', 'next'], ['அடுத்தது', 'next'], ['adhutha card', 'next'],
    ['previous', 'prev'], ['முந்தையது', 'prev'], ['mundhaiya', 'prev'],
    ['go back', 'back'], ['பின்னால்', 'back'], ['pinnadi po', 'back'],
    ['home', 'subjects'], ['முகப்பு', 'subjects'],
    ['my progress', 'progress'], ['என் முன்னேற்றம்', 'progress'],
    ['start the quiz', 'quiz'], ['வினாடி வினா', 'quiz'],
    ['play a game', 'game'], ['விளையாட்டு', 'game'],
    ['start practice', 'start'], ['பயிற்சி தொடங்கு', 'start'],
    ['read again', 'repeat'], ['மறுபடி', 'repeat'],
    ['slower', 'slower'], ['மெதுவாக', 'slower'],
    ['tamil', 'lang'], ['தமிழ்', 'lang'], ['english', 'lang'],
    ['stop', 'stop'], ['be quiet', 'stop'], ['நிறுத்து', 'stop'],
  ];
  cases.forEach(([t, k]) => { const c = p(t); assert.ok(c && c.kind === k, t + ' -> ' + JSON.stringify(c) + ' (want ' + k + ')'); });
});

async function ready(s) {
  await s.gate(); await sleep(2000);
}
const where = (page) => page.evaluate(() => ({ v: state.view, part: state.part, lesson: state.lessonId, lang: state.lang, i: state.tutor ? state.tutor.index : null, sec: state.section, ok: wake.lastOk, cmd: wake.lastCmd, on: wake.on, reply: (document.getElementById('avvai-reply') || {}).textContent || '', recs: (window.__srs || []).filter((r) => r.running).length }));
async function wakeSay(page, text) {
  let ok = false;
  for (let n = 0; n < 30 && !ok; n++) {
    ok = await page.evaluate(() => { window.__wakeRec = (window.__srs || []).filter((r) => r.running && r.continuous).pop() || null; return !!window.__wakeRec; });
    if (!ok) await sleep(300);
  }
  assert.ok(ok, 'a continuous recogniser is running before: ' + text);
  await page.evaluate((t) => { window.__wakeRec.emit([{ t, f: true }]); }, text);
  await sleep(2600);
  return where(page);
}

test('voice navigation: subjects, units, sections, practice, cards, back chain, progress, language, unknown', { skip, timeout: 400000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await ready(s);
    let w = await wakeSay(page, 'hey teacher open civics');
    assert.equal(w.v + ' ' + w.part, 'home Civics');
    w = await wakeSay(page, 'hey avvai open unit 3');
    assert.equal(w.v + ' ' + w.lesson, 'lesson c9-ss-sb-c3');
    w = await wakeSay(page, 'hey teacher next');
    assert.equal(w.v, 'lesson'); assert.notEqual(w.sec, 'all', 'next moves to a section');
    w = await wakeSay(page, 'hey teacher next');
    w = await wakeSay(page, 'hey avvai முந்தையது');
    assert.notEqual(w.sec, 'all', 'previous section (Tamil) stays on a real section');
    w = await wakeSay(page, 'hey teacher start practice');
    assert.equal(w.v, 'tutor');
    w = await wakeSay(page, 'hey avvai next');
    assert.equal(w.i, 1, 'next card in the lesson');
    w = await wakeSay(page, 'hey teacher அடுத்தது');
    assert.equal(w.i, 2, 'next card (Tamil)');
    w = await wakeSay(page, 'hey avvai previous');
    assert.equal(w.i, 1, 'previous card');
    w = await wakeSay(page, 'hey teacher read again');
    assert.equal(w.ok, true); assert.equal(w.v, 'tutor');
    w = await wakeSay(page, 'hey avvai slower');
    assert.equal(w.ok, true);
    w = await wakeSay(page, 'hey teacher தமிழ்');
    assert.equal(w.lang, 'ta');
    w = await wakeSay(page, 'hey avvai blah blah');
    assert.equal(w.ok, false); assert.equal(w.v, 'tutor'); assert.equal(w.on, true, 'hands-free stays on');
    assert.match(w.reply, /மீண்டும்|Sorry/);
    w = await wakeSay(page, 'hey teacher english');
    assert.equal(w.lang, 'en');
    w = await wakeSay(page, 'hey avvai back');
    assert.equal(w.v, 'lesson', 'back from the cards goes to the lesson page');
    w = await wakeSay(page, 'hey teacher back');
    assert.equal(w.v, 'home', 'back from the lesson page goes to the lesson list');
    w = await wakeSay(page, 'hey avvai my progress');
    assert.equal(w.v, 'progress');
    w = await wakeSay(page, 'hey teacher back');
    assert.notEqual(w.v, 'progress');
    w = await wakeSay(page, 'ஹே அவ்வை புவியியல் திற');
    assert.equal(w.part, 'Geography', 'Tamil wake + Tamil subject');
    assert.equal(w.recs, 1, 'only one recogniser holds the mic');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('voice navigation: quiz and game from the lesson page, bare wake then command, unknown keeps armed', { skip, timeout: 400000 }, async () => {
  const s = await launch(390, 844, '?wake=1');
  try {
    const { page } = s;
    await ready(s);
    let w = await wakeSay(page, 'hey avvai open history');
    assert.equal(w.part, 'History');
    w = await wakeSay(page, 'hey teacher unit 1');
    assert.equal(w.v + ' ' + w.lesson, 'lesson c9-ss-l4');
    w = await wakeSay(page, 'hey avvai start the quiz');
    assert.equal(w.v, 'quiz');
    w = await wakeSay(page, 'hey teacher read again');
    assert.equal(w.ok, true); assert.equal(w.v, 'quiz');
    w = await wakeSay(page, 'hey avvai stop');
    assert.equal(w.ok, true);
    w = await wakeSay(page, 'hey teacher back');
    assert.notEqual(w.v, 'quiz');
    if (w.v !== 'lesson') { w = await wakeSay(page, 'hey avvai unit 1'); }
    w = await wakeSay(page, 'hey teacher play a game');
    assert.equal(w.v, 'blaster');
    // bare wake, then the command as the next utterance
    await page.evaluate(() => { window.__wakeRec = (window.__srs || []).filter((r) => r.running && r.continuous).pop(); window.__wakeRec.emit([{ t: 'hey avvai', f: true }]); });
    await sleep(800);
    assert.ok(await s.waitFor(() => wake.armed && !state.tutorSpeaking && Date.now() >= (wake.ignoreUntil || 0), 20000), 'the greeting finishes, then it listens');
    await page.evaluate(() => { window.__wakeRec = (window.__srs || []).filter((r) => r.running && r.continuous).pop() || window.__wakeRec; });
    await page.evaluate(() => { window.__wakeRec.emit([{ t: 'subjects', f: true }]); });
    await sleep(2600);
    w = await where(page);
    assert.equal(w.v, 'subjects', 'bare wake then "subjects"');
    w = await wakeSay(page, 'hey teacher purple monkey');
    assert.equal(w.ok, false); assert.equal(w.v, 'subjects'); assert.equal(w.on, true);
    assert.match(w.reply, /say it again/);
    assert.equal(w.recs, 1);
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

/* ---------- build w: flip and card moves after "Hey Teacher" ---------- */
test('build w: after "Hey Teacher", flip words turn the study card and next/previous/back move between cards', { skip, timeout: 240000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await ready(s);
    await page.evaluate(() => { state.lang = 'en'; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); startLesson(); });
    await s.waitFor(() => state.view === 'tutor' && state.tutor && state.tutor.phase === 'ask', 40000);
    await page.evaluate(() => {
      const qs = tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions;
      const b = qs.map((q, i) => (q.type === 'brief' ? i : -1)).filter((i) => i >= 0);
      state.tutor.index = b[1]; state.tutor.results = Array.from({ length: b[1] }, () => ({ stars: 3, matchedIds: [], missedIds: [] }));
      state.tutor.phase = 'ask'; state.busy = false; state.gradedThisTurn = false; askCurrentQuestion();
    });
    assert.ok(await s.waitFor(() => !!document.getElementById('fc'), 8000), 'study card');
    const hey = async (cmd) => {
      let ok = false;
      for (let n = 0; n < 40 && !ok; n++) { ok = await page.evaluate(() => { window.__r = (window.__srs || []).filter((r) => r.running).pop() || null; return !!window.__r; }); if (!ok) await sleep(250); }
      await sleep(1700);
      await page.evaluate(() => { wake.lastWake = 0; });
      await page.evaluate((c) => { const r = (window.__srs || []).filter((x) => x.running).pop() || window.__r; r.emit([{ t: 'hey teacher ' + c, f: true }]); }, cmd);
      await sleep(1200);
    };
    const idx = () => page.evaluate(() => state.tutor.index);
    for (const w of ['flip', 'turn over', 'show answer']) {
      await page.evaluate(() => { if (state.tutor.fc && state.tutor.fc.back) fcTurn(false); });
      await sleep(500);
      await hey(w);
      assert.equal(await page.evaluate(() => !!(state.tutor.fc && state.tutor.fc.back)), true, '"hey teacher ' + w + '" turns the card');
    }
    await hey('திருப்பு');
    assert.equal(await page.evaluate(() => state.view), 'tutor');
    const start = await idx();
    await hey('next');
    assert.ok(await idx() > start, 'hey teacher next: ' + start + ' -> ' + (await idx()));
    await hey('previous');
    assert.equal(await idx(), start, 'hey teacher previous');
    await hey('next card');
    // "back" after "Hey Teacher" keeps its navigation meaning (back chain to the lesson page); "previous" moves to the previous card.
    await hey('back');
    assert.equal(await page.evaluate(() => state.view), 'lesson', 'hey teacher back leaves the cards for the lesson page');
    assert.equal(await page.evaluate(() => !!document.getElementById('avvai-talk')), false, 'no chat panel');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
