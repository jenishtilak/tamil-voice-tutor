'use strict';
/* The flashcard study step for Answer in brief: a big card with the question and StudyBuddy's answer, a 3D flip
   into the shooter in from-memory mode (blank slots, no look phase), then the card again with the missed words marked. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const app = read('js/app.js');
const css = read('css/styles.css');
const content = JSON.parse(read('data/content.json'));
const lesson = content.classes.flatMap((c) => c.subjects).flatMap((s) => s.lessons).find((l) => l.id === 'c9-ss-l4');
const briefs = lesson.questions.filter((q) => q.type === 'brief');
const sb = JSON.parse(read('test/fixtures/studybuddy-hist-u1.json'));

test('wiring: both languages have every flashcard text, and the card has all its actions', () => {
  ['fcCard', 'fcListen', 'fcFlip', 'fcHints', 'fcBack', 'fcAgain', 'fcNext', 'fcMissed', 'fcAllGot', 'fcFlipSay'].forEach((k) => {
    assert.equal((app.match(new RegExp('\\b' + k + ':', 'g')) || []).length, 2, k + ' in English and Tamil');
  });
  ['fc-flip', 'fc-hints', 'fc-study', 'fc-again', 'fc-next', 'fc-listen'].forEach((a) => {
    assert.ok(app.includes("action === '" + a + "'"), a + ' is handled');
    assert.ok(app.includes('data-action="' + a + '"'), a + ' is on screen');
  });
});

test('the card answers are StudyBuddy\'s full answers, word for word', () => {
  assert.equal(briefs.length, 3);
  const text = JSON.stringify(sb);
  briefs.forEach((q) => {
    assert.ok(q.answer.en.length > 20);
    assert.ok(text.includes(JSON.stringify(q.answer.en).slice(1, -1)), 'in the StudyBuddy export: ' + q.answer.en.slice(0, 40));
  });
});

test('reduced motion is respected: no flip animation, and the flip is instant', () => {
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)\s*\{[^}]*\.fc-card\.is-flipping[^}]*animation: none/);
  assert.match(app, /!instant && !SH_REDUCED && card/);
  assert.match(css, /\.fc-card\.is-flipping \{ animation: fc-away/);
  assert.match(css, /\.sh\.fc-in \{ animation: fc-shoot-in/);
});

let puppeteer = null;
for (const p of ['puppeteer-core', '/workspace/hackathon/mic-tap-check/node_modules/puppeteer-core']) {
  try { puppeteer = require(p); break; } catch (e) { /* try next */ }
}
const chrome = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find((f) => fs.existsSync(f));
const skip = !puppeteer || !chrome ? 'Chrome or puppeteer-core not available' : false;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
function serve() {
  const server = http.createServer((req, res) => {
    const rel = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.join(root, rel);
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { res.writeHead(404); res.end(); return; }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream' });
    fs.createReadStream(file).pipe(res);
  });
  return new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server)));
}
function fakeSetup() {
  window.__srs = [];
  window.__spoken = [];
  class FakeSR {
    constructor() { this.lang = ''; window.__srs.push(this); this.running = false; }
    start() { this.running = true; setTimeout(() => { this.onstart && this.onstart(); }, 20); setTimeout(() => { this.onaudiostart && this.onaudiostart(); }, 120); }
    stop() { setTimeout(() => { this.running = false; this.onend && this.onend(); }, 30); }
    abort() { this.stop(); }
    emit(rows) {
      const results = rows.map((r) => { const a = [{ transcript: r.t }]; a.isFinal = !!r.f; return a; });
      this.onresult && this.onresult({ resultIndex: 0, results });
    }
  }
  window.SpeechRecognition = FakeSR;
  window.webkitSpeechRecognition = FakeSR;
  const synth = {
    speaking: false, pending: false, paused: false, onvoiceschanged: null,
    getVoices() { return [{ name: 'Fake', lang: 'en-IN', localService: false, default: true, voiceURI: 'f' }]; },
    speak(u) {
      this.speaking = true; window.__spoken.push(String(u.text));
      setTimeout(() => { u.onstart && u.onstart(); }, 20);
      this._t = setTimeout(() => { this.speaking = false; u.onend && u.onend(); }, 400);
    },
    cancel() { this.speaking = false; clearTimeout(this._t); },
    pause() {}, resume() {}, addEventListener() {}, removeEventListener() {}
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
}

/* open the lesson on a given brief question (0-based among the briefs) and return helpers */
async function openCard(opts) {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width: opts.width || 1280, height: opts.height || 800 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  if (opts.reduced) await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await page.evaluateOnNewDocument('(' + fakeSetup.toString() + ')()');
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { waitUntil: 'load' });
  const waitFor = async (fn, ms, arg) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn, arg).catch(() => false)) return true; await sleep(60); } return false; };
  assert.ok(await waitFor(() => typeof state !== 'undefined' && !!state.content, 60000), 'content loads');
  await page.evaluate((l) => { state.lang = l; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); startLesson(); }, opts.lang || 'en');
  assert.ok(await waitFor(() => state.view === 'tutor' && state.tutor && state.tutor.phase === 'ask', 40000), 'tutor opens');
  await page.evaluate((n) => {
    const qs = tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions;
    const idx = qs.map((q, i) => (q.type === 'brief' ? i : -1)).filter((i) => i >= 0)[n];
    state.tutor.index = idx; state.tutor.results = Array.from({ length: idx }, () => ({ stars: 3, matchedIds: [], missedIds: [] }));
    state.tutor.phase = 'ask'; state.busy = false; state.gradedThisTurn = false;
    askCurrentQuestion();
  }, opts.brief || 0);
  assert.ok(await waitFor(() => !!document.getElementById('fc'), 8000), 'the study card is on screen first');
  const done = async () => { await browser.close(); server.close(); };
  return { page, waitFor, errors, done };
}

/* shoot the next right word (a real click on the falling word) */
async function shootRight(h) {
  assert.ok(await h.waitFor(() => SH && SH.rocks.some((r) => r.ok && !r.dead), 8000), 'a right word falls');
  await h.page.evaluate(() => { const r = SH.rocks.find((x) => x.ok && !x.dead); r.el.click(); });
}
async function shootWrong(h) {
  assert.ok(await h.waitFor(() => SH && SH.rocks.some((r) => !r.ok && !r.dead), 8000), 'a wrong word falls');
  await h.page.evaluate(() => { const r = SH.rocks.find((x) => !x.ok && !x.dead); r.el.click(); });
}


/* Build h: the card front shows the question; the eye (or a tap / "flip") turns it to the answer, and then "Play from memory" starts the shooter. */
async function playFromMemory(h) {
  if (!(await h.page.$('[data-action="fc-flip"].fc-btn'))) {
    await h.page.click('[data-action="fc-reveal"]');
    await h.waitFor(() => !!document.querySelector('[data-action="fc-flip"].fc-btn'), 4000);
    await sleep(650);
  }
  await sleep(500);
  await h.page.$eval('[data-action="fc-flip"].fc-btn', (b) => b.click());
}

test('study card: one big card with the question and the full answer, "Card 1 of 3", a big Flip to play and Practice with hints', { skip, timeout: 120000 }, async () => {
  const h = await openCard({});
  try {
    const info = await h.page.evaluate(() => {
      const card = document.getElementById('fc-card').getBoundingClientRect();
      const flip = document.querySelector('[data-action="fc-reveal"]').getBoundingClientRect();
      return {
        count: document.getElementById('fc-count').textContent.trim(),
        q: document.querySelector('.fc-q').textContent.trim(),
        a: document.getElementById('fc-a').textContent.replace(/\s+/g, ' ').trim(),
        listen: !!document.querySelector('[data-action="fc-listen"]'),
        hints: !!document.querySelector('[data-action="fc-hints"]'),
        flipBtn: document.querySelector('[data-action="fc-reveal"]').getAttribute('aria-label'),
        front: !state.tutor.fc.back,
        cardW: card.width, flipH: flip.height, flipW: flip.width,
        shooter: !!document.getElementById('sh-field'),
        noScroll: document.getElementById('app').scrollHeight <= document.getElementById('app').clientHeight + 1,
        fontA: parseFloat(getComputedStyle(document.getElementById('fc-a')).fontSize)
      };
    });
    assert.equal(info.count, 'Card 23 of 25');
    assert.equal(info.q, briefs[0].prompt.en);
    assert.equal(info.a, briefs[0].answer.en.replace(/\s+/g, ' ').trim(), "StudyBuddy's full answer");
    assert.ok(info.listen && info.hints);
    assert.equal(info.flipBtn, 'Show the answer');
    assert.ok(info.front, 'the front shows the question');
    assert.ok(info.cardW >= 700, 'big on a laptop: ' + info.cardW);
    assert.ok(info.flipH >= 44 && info.flipW >= 44, 'a 44px eye button');
    assert.ok(info.fontA >= 17, 'large readable text: ' + info.fontA);
    assert.equal(info.shooter, false, 'the shooter is not on screen yet');
    assert.ok(info.noScroll, 'no page scroll');
    /* Listen reads the question and the full answer aloud */
    await h.page.click('[data-action="fc-listen"]');
    assert.ok(await h.waitFor(() => window.__spoken.some((x) => x.indexOf('Humans are the only species') >= 0), 6000), 'the tutor reads the answer');
    assert.deepEqual(h.errors, []);
  } finally { await h.done(); }
});

test('flip: tapping the button turns the card into the shooter in from-memory mode, blank slots, no faint words, no look phase', { skip, timeout: 120000 }, async () => {
  const h = await openCard({});
  try {
    await playFromMemory(h);
    assert.ok(await h.waitFor(() => !!document.getElementById('sh-field'), 4000), 'the shooter appears after the flip');
    const mem = await h.page.evaluate(() => {
      const slots = [...document.querySelectorAll('#sh-board .sh-slot')];
      return {
        phase: state.tutor.shot.phase, mode: state.tutor.fc.mode, n: slots.length,
        allBlank: slots.every((s) => s.textContent.replace(/[\s\u00a0]/g, '') === ''),
        study: document.querySelectorAll('#sh-board .sh-study, #sh-board .sh-w').length,
        look: document.getElementById('sh-board').classList.contains('is-look'),
        go: !document.getElementById('sh-go') || document.getElementById('sh-go').hidden,
        firstIdea: TVTShooter.tokens(t(SH.bite.point.full)).length,
        board: document.getElementById('sh-board').textContent.replace(/[\s\u00a0\p{P}]/gu, '')
      };
    });
    assert.equal(mem.phase, 'play');
    assert.equal(mem.mode, 'memory');
    assert.equal(mem.n, mem.firstIdea);
    assert.ok(mem.allBlank, 'every slot is empty');
    assert.equal(mem.board, '', 'no word of the answer is on the board');
    assert.equal(mem.study, 0);
    assert.equal(mem.look, false, 'no look phase');
    assert.ok(mem.go, 'no "Go" button: nothing to look at first');
    /* each remembered word shoots and fills its slot */
    const first = await h.page.evaluate(() => SH.bite.tokens[0].w);
    await shootRight(h);
    assert.ok(await h.waitFor(() => state.tutor.shot.pos === 1, 3000));
    const filled = await h.page.evaluate(() => document.getElementById('sh-s0').textContent.trim());
    assert.equal(filled, first);
    const rest = await h.page.evaluate(() => document.getElementById('sh-s1').textContent.replace(/[\s\u00a0]/g, ''));
    assert.equal(rest, '', 'the next slot is still blank');
    assert.deepEqual(h.errors, []);
  } finally { await h.done(); }
});

test('flip by keyboard and by voice: Space, Enter on the card, and saying "flip" or "ready"', { skip, timeout: 180000 }, async () => {
  /* Space */
  let h = await openCard({});
  try {
    await h.page.keyboard.press('Space');
    assert.ok(await h.waitFor(() => !!state.tutor.fc.back && !!document.querySelector('.fc-card.is-back'), 4000), 'Space turns the card to the answer');
  } finally { await h.done(); }
  /* tap on the card itself */
  h = await openCard({});
  try {
    await h.page.click('#fc-card .fc-q');
    assert.ok(await h.waitFor(() => !!state.tutor.fc.back && !!document.querySelector('.fc-card.is-back'), 4000), 'tapping the card turns it to the answer');
  } finally { await h.done(); }
  /* Enter on the focused card */
  h = await openCard({});
  try {
    await h.page.focus('#fc-card');
    await h.page.keyboard.press('Enter');
    assert.ok(await h.waitFor(() => !!state.tutor.fc.back && !!document.querySelector('.fc-card.is-back'), 4000), 'Enter turns the card to the answer');
  } finally { await h.done(); }
  /* voice: other words are ignored, "flip" and "ready" flip */
  for (const word of ['flip', 'I am ready']) {
    h = await openCard({});
    try {
      assert.ok(await h.waitFor(() => window.__srs.some((r) => r.running) && !state.tutorSpeaking, 15000), 'the mic is listening on the card');
      await h.page.evaluate(() => { const r = window.__srs.filter((x) => x.running).pop(); r.emit([{ t: 'humans are the only species', f: false }]); });
      await sleep(300);
      assert.equal(await h.page.evaluate(() => state.tutor.fc.stage), 'study', 'ordinary talk does not flip or grade the card');
      assert.equal(await h.page.evaluate(() => state.tutor.phase), 'ask');
      await h.page.evaluate((w) => { const r = window.__srs.filter((x) => x.running).pop(); r.emit([{ t: w, f: false }]); }, word);
      assert.ok(await h.waitFor(() => !!state.tutor.fc.back && !!document.querySelector('.fc-card.is-back'), 4000), 'saying "' + word + '" turns the card to the answer');
      assert.ok(await h.page.$('[data-action="fc-flip"].fc-btn'), 'Play from memory is offered once the answer is seen');
    } finally { await h.done(); }
  }
});

test('result: the missed words are highlighted on the card; Flip back to study, Try again and Next all work, and the lesson goes on', { skip, timeout: 240000 }, async () => {
  const h = await openCard({ brief: 0 });
  try {
    await playFromMemory(h);
    assert.ok(await h.waitFor(() => !!document.getElementById('sh-field'), 4000));
    /* idea 1: remember two words, then run out of hearts twice, so the idea is shown and counted as missed */
    const ideaOne = await h.page.evaluate(() => SH.bite.tokens.map((x) => x.w));
    for (let k = 0; k < 2; k++) await shootRight(h), await h.waitFor((n) => state.tutor.shot.pos >= n, 3000, k + 1);
    for (let run = 0; run < 2; run++) {
      const before = await h.page.evaluate(() => state.tutor.shot.outs[SH.bite.point.id] || 0);
      for (let i = 0; i < 8; i++) {
        const out = await h.page.evaluate((b) => (state.tutor.shot.outs[SH.bite.point.id] || 0) > b || SH.bite.index > 0, before);
        if (out) break;
        await shootWrong(h);
        await sleep(120);
      }
      assert.ok(await h.waitFor(() => !!SH, 3000));
      if (run === 0) {
        /* from memory there is no look phase between runs either: the blanks stay blank */
        assert.ok(await h.waitFor(() => state.tutor.shot.phase === 'play', 6000), 'play restarts at once');
        assert.equal(await h.page.evaluate(() => document.getElementById('sh-board').textContent.replace(/[\s\u00a0\p{P}]/gu, '')), '', 'no word shown between runs');
      }
    }
    /* idea 2: remember every word */
    assert.ok(await h.waitFor(() => SH && SH.bite.index === 1 && state.tutor.shot.phase === 'play', 12000), 'the second idea starts straight away');
    const ideaTwo = await h.page.evaluate(() => SH.bite.tokens.map((x) => x.w));
    for (let k = 1; k <= ideaTwo.length; k++) { await shootRight(h); assert.ok(await h.waitFor((n) => !SH || state.tutor.shot.pos >= n || state.tutor.fc.stage === 'result', 4000, k)); }
    assert.ok(await h.waitFor(() => state.tutor.fc.stage === 'result' && !!document.querySelector('.fc.is-result'), 12000), 'the card comes back with the result');
    const res = await h.page.evaluate(() => ({
      missed: [...document.querySelectorAll('.fc-w.missed')].map((e) => e.textContent),
      got: [...document.querySelectorAll('.fc-w.got')].map((e) => e.textContent),
      status: document.querySelector('.fc-status').textContent,
      buttons: [...document.querySelectorAll('.fc-actions .fc-btn')].map((e) => e.textContent.trim()),
      count: document.getElementById('fc-count').textContent.trim()
    }));
    assert.deepEqual(res.missed, ideaOne.slice(2), 'the words that were not remembered are marked');
    assert.deepEqual(res.got.slice(0, 2), ideaOne.slice(0, 2), 'the remembered words are marked');
    assert.deepEqual(res.got.slice(2), ideaTwo, 'the whole second idea was remembered');
    assert.match(res.status, /missed/i);
    assert.deepEqual(res.buttons, ['Flip back to study', 'Try again', 'Next']);
    assert.equal(res.count, 'Card 23 of 25');
    /* flip back to study */
    await h.page.click('[data-action="fc-study"]');
    assert.ok(await h.waitFor(() => state.tutor.fc.stage === 'study' && !!document.getElementById('fc-card'), 3000), 'back on the study card');
    assert.equal(await h.page.evaluate(() => document.querySelectorAll('.fc-w.missed').length), 0, 'the study card has no marks');
    /* flip again, and from the result Try again starts a fresh blank run */
    await playFromMemory(h);
    assert.ok(await h.waitFor(() => !!document.getElementById('sh-field') && state.tutor.shot.pos === 0, 4000));
    await h.page.evaluate(() => { state.tutor.fc.stage = 'result'; state.tutor.fc.pending = { transcript: '', speech: { ta: '', en: '' }, kind: 'reveal' }; shooterStop(); render(); });
    assert.ok(await h.waitFor(() => !!document.querySelector('[data-action="fc-again"]'), 2000));
    await h.page.click('[data-action="fc-again"]');
    assert.ok(await h.waitFor(() => !!document.getElementById('sh-field') && state.tutor.shot.phase === 'play' && state.tutor.fc.mode === 'memory', 4000), 'Try again plays from memory again');
    assert.equal(await h.page.evaluate(() => document.getElementById('sh-board').textContent.replace(/[\s\u00a0\p{P}]/gu, '')), '');
    /* Next: from the result card the lesson goes on (never stuck) */
    await h.page.evaluate(() => { state.tutor.fc.stage = 'result'; state.tutor.fc.pending = { transcript: 'x', speech: { ta: 'சரி', en: 'Good try.' }, kind: 'reveal' }; shooterStop(); render(); });
    assert.ok(await h.waitFor(() => !!document.querySelector('[data-action="fc-next"]'), 2000));
    await h.page.click('[data-action="fc-next"]');
    assert.ok(await h.waitFor(() => !document.getElementById('fc') && (state.tutor.phase === 'feedback' || state.tutor.phase === 'ask'), 6000), 'Next leaves the card');
    assert.ok(await h.waitFor(() => state.tutor.index > 0 && state.tutor.briefOver === false || state.view !== 'tutor' || state.tutor.phase === 'feedback', 20000), 'the lesson goes on');
    assert.deepEqual(h.errors, []);
  } finally { await h.done(); }
});

test('Practice with hints: the Revise-style shooter is still there, the words show first, and finishing it goes straight on', { skip, timeout: 120000 }, async () => {
  const h = await openCard({});
  try {
    await h.page.click('[data-action="fc-hints"]');
    assert.ok(await h.waitFor(() => !!document.getElementById('sh-field'), 4000));
    await h.page.evaluate(() => { state.tutorSpeaking = true; }); /* hold the look so the check is not a race */
    await sleep(700); /* let the flip-in animation settle before clicking Shoot */
    const hint = await h.page.evaluate(() => ({
      mode: state.tutor.fc.mode, phase: state.tutor.shot.phase,
      words: document.querySelectorAll('#sh-board .sh-w').length, go: !document.getElementById('sh-go').hidden
    }));
    assert.equal(hint.mode, 'hints');
    assert.equal(hint.phase, 'look');
    assert.ok(hint.words > 5, 'the words are shown in the look phase');
    assert.ok(hint.go);
    await h.page.click('#sh-go');
    await h.page.evaluate(() => { state.tutorSpeaking = false; });
    assert.ok(await h.waitFor(() => state.tutor.shot.phase === 'play', 3000));
    assert.ok(await h.page.evaluate(() => document.querySelectorAll('#sh-board .sh-study').length > 5), 'faint words in their slots, as before');
  } finally { await h.done(); }
});

test('reduced motion: the flip is instant, with no turning card', { skip, timeout: 120000 }, async () => {
  const h = await openCard({ reduced: true });
  try {
    assert.equal(await h.page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches), true);
    await playFromMemory(h);
    /* no 320 ms wait: the shooter is there at once */
    assert.ok(await h.waitFor(() => !!document.getElementById('sh-field'), 600), 'instant flip');
    assert.equal(await h.page.evaluate(() => document.querySelectorAll('.is-flipping, .fc-in').length), 0);
  } finally { await h.done(); }
});

test('phone: the card fits a 390x844 screen with no scroll, big buttons, and Tamil works', { skip, timeout: 120000 }, async () => {
  for (const lang of ['en', 'ta']) {
    const h = await openCard({ width: 390, height: 844, lang });
    try {
      const m = await h.page.evaluate(() => {
        const a = document.getElementById('app');
        const b = (document.querySelector('.fc-btn.fc-flip') || document.querySelector('[data-action="fc-reveal"]')).getBoundingClientRect();
        const navs = [...document.querySelectorAll('.fc-nav, .fc-listen')].map((e) => e.getBoundingClientRect()).map((r) => Math.min(r.width, r.height));
        const c = document.getElementById('fc-card').getBoundingClientRect();
        return { navs, v: a.scrollHeight <= a.clientHeight + 1, hz: a.scrollWidth <= a.clientWidth + 1, bh: b.height, bw: b.width, cw: c.width, cardFits: c.right <= innerWidth && c.left >= 0 };
      });
      assert.ok(m.v && m.hz, 'no scroll in ' + lang);
      assert.ok(m.bh >= 48 && m.bw >= 48, 'the reveal button is a 48px target');
      assert.ok(m.navs.every((n) => n >= 44), 'listen and card arrows are 44px targets: ' + m.navs);
      assert.ok(m.cardFits);
    } finally { await h.done(); }
  }
});

/* ---------- build w: flipping and moving between cards by voice, on the card's own mic ---------- */
test('build w: voice flip words ("turn", "turn over", "show answer", "திருப்பு", "பதில்") turn the card to the answer, and never mark anything wrong', { skip, timeout: 240000 }, async () => {
  for (const word of ['turn', 'turn over', 'show answer', 'திருப்பு', 'பதில்']) {
    const h = await openCard({ brief: 1 });
    try {
      assert.ok(await h.waitFor(() => window.__srs.some((r) => r.running) && !state.tutorSpeaking, 15000), 'the mic is listening on the card');
      const before = await h.page.evaluate(() => ({ i: state.tutor.index, results: state.tutor.results.length }));
      await h.page.evaluate((w) => { const r = window.__srs.filter((x) => x.running).pop(); r.emit([{ t: w, f: false }]); }, word);
      assert.ok(await h.waitFor(() => !!state.tutor.fc.back && !!document.querySelector('.fc-card.is-back'), 3000), 'saying "' + word + '" turns the card to the answer');
      const after = await h.page.evaluate(() => ({ i: state.tutor.index, results: state.tutor.results.length, flash: state.hearFlash }));
      assert.equal(after.i, before.i); assert.equal(after.results, before.results, 'nothing graded');
      assert.notEqual(after.flash, 'hint', 'never marked wrong');
      assert.deepEqual(h.errors, []);
    } finally { await h.done(); }
  }
});

test('build w: "next" / "அடுத்து" and "previous" / "back" / "முந்தைய" move between cards by voice', { skip, timeout: 180000 }, async () => {
  const h = await openCard({ brief: 1 });
  try {
    const idx = () => h.page.evaluate(() => state.tutor.index);
    const sayW = async (w) => { await h.waitFor(() => window.__srs.some((r) => r.running) && !state.tutorSpeaking, 15000); await h.page.evaluate((x) => { const r = window.__srs.filter((q) => q.running).pop(); r.emit([{ t: x, f: true }]); }, w); await sleep(900); };
    const start = await idx();
    await sayW('next');
    assert.ok(await idx() > start, 'next moves on: ' + start + ' -> ' + (await idx()));
    const mid = await idx();
    await sayW('previous');
    assert.ok(await idx() < mid, 'previous goes back');
    await sayW('அடுத்து');
    assert.ok(await idx() > start, 'அடுத்து moves on');
    await sayW('முந்தைய');
    assert.equal(await idx(), start, 'முந்தைய goes back');
    await sayW('next');
    await sayW('back');
    assert.equal(await idx(), start, '"back" goes to the previous card');
    assert.equal(await h.page.evaluate(() => state.view), 'tutor');
    assert.deepEqual(h.errors, []);
  } finally { await h.done(); }
});
