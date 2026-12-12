'use strict';

/* Answer in brief is StudyBuddy's shooting game (the "blitz" on joshistudies.in):
   the words of one idea fall three at a time, tap the right next word, hearts,
   combo, levels. Voice is an extra way to fire. These tests cover the logic, the
   wiring, and a real-mouse flow in headless Chrome at phone and desktop sizes. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const S = require('../js/shooter.js');
const content = JSON.parse(read('data/content.json'));

function briefs() {
  const out = [];
  content.classes.forEach((c) => c.subjects.forEach((s) => s.lessons.forEach((l) => (l.questions || []).forEach((q) => { if (q.type === 'brief') out.push(q); }))));
  return out;
}

/* ---------------- logic ---------------- */
test('a sentence becomes one target per word, punctuation stays with its word', () => {
  const t = S.tokens('People practised agriculture, domesticated cattle and sheep.');
  assert.deepEqual(t.map((x) => x.w), ['People', 'practised', 'agriculture', 'domesticated', 'cattle', 'and', 'sheep']);
  assert.equal(t[2].post, ',');
  assert.equal(t[6].post, '.');
  assert.deepEqual(S.tokens('கைக்கோடாரி, வெட்டுக்கத்தி போன்ற').map((x) => x.w), ['கைக்கோடாரி', 'வெட்டுக்கத்தி', 'போன்ற']);
});

test('hearts: 3, or 5 for a bite of more than 20 words (StudyBuddy)', () => {
  assert.equal(S.lives(18), 3);
  assert.equal(S.lives(20), 3);
  assert.equal(S.lives(21), 5);
});

test('level ladder: 70 px/s at level 1, +6 per level, capped at 110; 0.8x after a bite ran out of hearts', () => {
  assert.equal(S.speed(false, 1), 70);
  assert.equal(S.speed(false, 2), 76);
  assert.equal(S.speed(false, 5), 94);
  assert.equal(S.speed(false, 12), 110);
  assert.equal(S.speed(true, 1), 56);
  assert.equal(S.speed(false), 70);
});

test('combo multiplier and points follow StudyBuddy: x1..x5, 20 per word x mult, +10 in the top half, 10 after a miss', () => {
  assert.deepEqual([0, 3, 4, 7, 8, 12, 16, 40].map(S.mult), [1, 1, 2, 2, 3, 4, 5, 5]);
  assert.equal(S.points(0, false, false), 20);
  assert.equal(S.points(0, false, true), 30);
  assert.equal(S.points(4, false, false), 40);
  assert.equal(S.points(8, true, true), 10);
});

test('three lanes, two wrong words with each right one, wrong words come from the same answer and never match the target', () => {
  const bite = S.tokens('They turned curious and began to think and ask questions');
  assert.equal(S.LANES, 3);
  assert.equal(S.DECOYS, 2);
  const d = S.decoys(bite, 0, 'nature organisms and the world', 8);
  assert.ok(d.length >= 2);
  assert.equal(d[0], 'turned');
  d.forEach((w) => assert.equal(S.sameWord(w, 'They'), false));
  assert.equal(new Set(d.map(S.clean)).size, d.length);
});

test('voice: the next word is matched in English, Tamil and Tanglish, near spellings pass, other words are ignored', () => {
  assert.equal(S.sameWord('practiced', 'practised'), true);
  assert.equal(S.sameWord('கைக்கோடரி', 'கைக்கோடாரி'), true);
  assert.equal(S.sameWord('banana', 'practised'), false);
  const bite = S.tokens('People practised agriculture');
  const r = S.listen('people practised agri', 0, bite, 0, null);
  assert.deepEqual([r.hits, r.pos, r.used], [2, 2, 2]);
  const again = S.listen('people practised agriculture', r.used, bite, r.pos, null);
  assert.deepEqual([again.hits, again.pos], [1, 3]);
  assert.equal(S.listen('banana chocolate', 0, bite, 0, null).hits, 0);
});

test('voice: our key-point keyword aliases count as saying a keyword word', () => {
  const bite = S.tokens('People practised agriculture');
  const point = { accept: ['farming', 'agriculture', 'cattle'] };
  assert.equal(S.heardTarget('farming', 'agriculture', point), true);
  assert.equal(S.heardTarget('farming', 'practised', point), false);
});


test('live voice: a growing interim stream fires each word once, in order, from a per-line word cursor', () => {
  const bite = S.tokens('They turned curious and began to think');
  let cur = 0, pos = 0, fired = [];
  ['they', 'they turned', 'they turned curious', 'they turned curious and', 'they turned curious and began'].forEach((text) => {
    const r = S.listen(text, cur, bite, pos, null, false);
    cur = r.used; pos = r.pos; fired.push(r.hits);
  });
  assert.deepEqual(fired, [1, 1, 1, 1, 1]);
  assert.equal(pos, 5);
});

test('live voice: the final result repeating the interim text does not fire again', () => {
  const bite = S.tokens('They turned curious and began');
  let r = S.listen('they turned curious', 0, bite, 0, null, false);
  assert.equal(r.hits, 3);
  const again = S.listen('they turned curious', r.used, bite, r.pos, null, true);
  assert.equal(again.hits, 0);
  const longer = S.listen('they turned curious and', r.used, bite, r.pos, null, true);
  assert.equal(longer.hits, 1);
});

test('live voice: Chrome rewriting the interim text is handled by word, not by character offset', () => {
  const bite = S.tokens('They turned curious and began');
  let r = S.listen('they turn', 0, bite, 0, null, false);
  assert.deepEqual([r.hits, r.used], [1, 1]);
  const next = S.listen('they turned curious', r.used, bite, r.pos, null, false);
  assert.equal(next.hits, 2);
  const shorter = S.listen('they', 3, bite, 3, null, false);
  assert.deepEqual([shorter.hits, shorter.used], [0, 1]);
});

test('live voice: fillers and unknown words are ignored, a dropped small word never blocks, a wrong word is never a miss', () => {
  const bite = S.tokens('They turned curious and began to think');
  assert.equal(S.listen('um they uh turned', 0, bite, 0, null, true).hits, 2);
  const skip = S.listen('curious and', 0, S.tokens('They turned the curious and'), 2, null, true);
  assert.equal(skip.hits, 3);
  assert.equal(S.listen('banana', 0, bite, 0, null, true).hits, 0);
  assert.equal(S.listen('the', 0, S.tokens('Cats sat'), 0, null, true).hits, 0);
});

test('wiring: live voice reads Chrome rows with a cursor per row, the tutor is never shot, the mic is kept on, a caption shows what was heard', () => {
  const app = read('js/app.js');
  assert.match(app, /function shooterHearRows\(/);
  assert.match(app, /if \(row\.wasSpeaking \|\| state\.tutorSpeaking\) return;/);
  assert.match(app, /function shooterEnsureMic\(/);
  assert.match(app, /function shooterMicWatch\(/);
  assert.match(app, /id="sh-heard"/);
  assert.match(app, /if \(shot\.phase === 'look'\) shooterGo\(\);/);
  assert.match(read('css/styles.css'), /\.sh-heard/);
  assert.match(read('index.html'), /vivamain-20261212ac3b/);
});

/* ---------------- data ---------------- */
test('every brief key point has a sentence in both languages and a one-to-three word label', () => {
  const list = briefs();
  assert.ok(list.length >= 3, 'imported lessons add more brief questions');
  list.forEach((q) => {
    assert.ok(q.keyPoints.length >= 1);
    q.keyPoints.forEach((p) => {
      assert.ok(p.full.en && p.full.ta, p.id);
      assert.ok(S.tokens(p.full.en).length >= 1, p.id);
      assert.ok(Array.isArray(p.accept) && p.accept.length, p.id);
    });
  });
});

test('the Tamil hint that was written for the shooter is flagged taTranslated', () => {
  briefs().forEach((q) => {
    assert.match(q.hint.en, /Shoot the words in order/);
    assert.equal(q.hint.taTranslated, true, q.id);
  });
});

/* ---------------- wiring ---------------- */
test('wiring: shooter.js loads after blaster.js and before app.js, the star field is gone, the game has its actions and styles', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('js/shooter.js') > html.indexOf('js/grade.js'));
  assert.ok(html.indexOf('js/shooter.js') < html.indexOf('js/app.js'));
  const app = read('js/app.js');
  const css = read('css/styles.css');
  assert.match(app, /data-action="shoot-go"/);
  assert.match(app, /function shooterTap\(/);
  assert.match(app, /function shooterHear\(/);
  assert.doesNotMatch(app, /data-action="brief-star"/);
  ['.sh-pill', '.sh-ship', '.sh-beam', '.sh-slot', '.sh-float', '.sh-redflash', '.sh-banner', '.sh-field'].forEach((s) => assert.ok(css.includes(s), s));
  /* StudyBuddy's look: purple / pink / blue pills, gold laser */
  ['#7a5cff', '#ff6fa3', '#36c2ff', '#f0c674'].forEach((c) => assert.ok(css.includes(c), c));
});

test('wiring: both languages have every shooter text, and a spoken word is shot as soon as it is heard (no wait for a pause)', () => {
  const app = read('js/app.js');
  ['shootIdea', 'shootLook', 'shootGo', 'shootPlay', 'shootOut', 'shootShown', 'shootRight', 'shootLevel', 'shootCleared', 'shootCombo', 'shootLevelUp'].forEach((k) => {
    assert.equal((app.match(new RegExp('\\b' + k + ':', 'g')) || []).length, 2, k);
  });
  assert.match(app, /if \(shooterLive\(\)\) \{[\s\S]*?shooterHearRows\(rows\);[\s\S]*?return;/);
  assert.match(app, /session\.shot = TVTExercise\.isBrief\(question\) \? shooterNew\(\) : null;/);
});

test('never stuck: after two out-of-hearts runs the idea is shown and counted as missed, then the game moves on', () => {
  assert.equal(S.OUT_REVEAL, 2);
  const app = read('js/app.js');
  assert.match(app, /TVTExercise\.briefTap\(session\.brief, question, point\.id\)/);
  assert.match(app, /shLater\(shooterNextBite, 2800\)/);
});

/* ---------------- real mouse, real browser ---------------- */
let puppeteer = null;
for (const p of ['puppeteer-core', '/workspace/hackathon/mic-tap-check/node_modules/puppeteer-core']) {
  try { puppeteer = require(p); break; } catch (e) { /* try next */ }
}
const chrome = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find((f) => fs.existsSync(f));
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

/* a fake recogniser and voice, so a spoken line can be sent in */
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

async function flow(width, height, lang) {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width, height });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.evaluateOnNewDocument('(' + fakeSetup.toString() + ')()');
    await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { waitUntil: 'load' });
    const waitFor = async (fn, ms, arg) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn, arg).catch(() => false)) return true; await sleep(60); } return false; };
    assert.ok(await waitFor(() => typeof state !== 'undefined' && !!state.content, 60000), 'content loads');
    await page.evaluate((l) => { state.lang = l; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); startLesson(); }, lang);
    assert.ok(await waitFor(() => state.view === 'tutor' && state.holding && state.micLive && state.tutor.phase === 'ask', 40000), 'tutor opens');
    await page.evaluate(() => {
      const qs = tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions;
      const i = qs.map((q) => q.type).lastIndexOf('brief');
      state.tutor.index = i;
      state.tutor.results = Array.from({ length: i }, () => ({ stars: 3, matchedIds: [], missedIds: [] }));
      state.tutor.phase = 'ask'; state.busy = false; state.gradedThisTurn = false;
      askCurrentQuestion();
    });
    assert.ok(await waitFor(() => !!document.getElementById('fc'), 8000), 'the study card comes first');
    await page.evaluate(() => fcFlipToPlay('hints', true));
    assert.ok(await waitFor(() => !!document.getElementById('sh-field'), 8000), 'the shooting field is on screen');
    const info = () => page.evaluate(() => { const s = state.tutor.shot; return { phase: s.phase, pos: s.pos, lives: s.lives, score: s.score, combo: s.combo, hit: state.tutor.brief.hit.slice(), tapped: state.tutor.brief.tapped.slice(), n: SH && SH.bite ? SH.bite.tokens.length : 0, idx: SH && SH.bite ? SH.bite.index : -1 }; });
    const clickPill = async (ok) => {
      const box = await page.evaluate((ok) => {
        const r = SH && SH.rocks.filter((x) => !x.dead && x.ok === ok && x.y > 4 && x.y < SH.field.clientHeight - 70)[0];
        if (!r) return null;
        const b = r.el.getBoundingClientRect();
        return { x: b.left + b.width / 2, y: b.top + b.height / 2 };
      }, ok);
      if (!box) return false;
      await page.mouse.click(box.x, box.y);
      return true;
    };
    const pressGo = async () => {
      const b = await page.evaluate(() => { const g = document.getElementById('sh-go'); if (!g || g.hidden) return null; const r = g.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
      if (b) await page.mouse.click(b.x, b.y);
    };
    const geo = await page.evaluate(() => { const f = document.getElementById('sh-field').getBoundingClientRect(); const g = document.getElementById('sh-go').getBoundingClientRect(); return { fTop: f.top, fBottom: f.bottom, vh: innerHeight, gBottom: g.bottom }; });
    assert.ok(geo.fTop >= 0 && geo.fBottom <= geo.vh, 'the field is fully on screen: ' + JSON.stringify(geo));

    /* idea 1: a real click on Shoot, a wrong tap costs a heart, right taps fill the slots */
    await pressGo();
    assert.ok(await waitFor(() => state.tutor.shot.phase === 'play' && SH.rocks.length >= 2, 8000), 'words start to fall');
    const first = await info();
    assert.equal(first.lives, 3);
    assert.ok(await waitFor(() => SH.rocks.some((r) => !r.ok && !r.dead && r.y > 4), 4000));
    assert.ok(await clickPill(false), 'a wrong pill was tapped');
    await sleep(300);
    assert.equal((await info()).lives, 2, 'a wrong shot costs a heart');
    for (let g = 0; g < 90; g++) {
      if ((await info()).hit.length >= 1) break;
      await waitFor(() => SH && SH.rocks.some((r) => r.ok && !r.dead && r.y > 4 && r.y < SH.field.clientHeight - 70), 3000);
      await clickPill(true);
      await sleep(330);
    }
    const afterOne = await info();
    assert.equal(afterOne.hit.length, 1, 'idea 1 is done after every word was shot');
    assert.ok(afterOne.score > 0, 'points were scored');

    /* idea 2: by voice, saying the words fires at them */
    assert.ok(await waitFor(() => SH.bite.index === 1, 8000));
    assert.equal((await info()).lives >= 3, true);
    await pressGo();
    assert.ok(await waitFor(() => state.tutor.shot.phase === 'play' && SH.rocks.length >= 2, 8000));
    assert.ok(await waitFor(() => state.holding && state.micLive, 8000), 'the mic is open during the game');
    const words = await page.evaluate(() => SH.bite.tokens.map((t) => t.w));
    await page.evaluate((t) => { window.__srs[window.__srs.length - 1].emit([{ t, f: false }]); }, words.join(' '));
    assert.ok(await waitFor(() => state.tutor.brief.hit.length >= 2, 30000), 'saying the words shot them all');
    assert.equal((await info()).lives >= 2, true, 'speaking never costs a heart');

    /* idea 3: out of hearts twice -> shown, counted as missed, the game moves on */
    assert.ok(await waitFor(() => SH.bite.index === 2, 8000));
    for (let run = 0; run < 2; run++) {
      await pressGo();
      assert.ok(await waitFor(() => state.tutor.shot.phase === 'play' && SH.rocks.length >= 2, 8000));
      for (let k = 0; k < 8; k++) {
        if ((await info()).phase !== 'play') break;
        await sleep(300);
        await clickPill(false);
        await sleep(250);
      }
      assert.ok(await waitFor(() => state.tutor.shot.phase === 'look', 6000));
      if (run === 0) await page.evaluate(() => { state.tutorSpeaking = true; });
      const alreadyShown = await page.evaluate(() => state.tutor.brief.tapped.length > 0);
      if (run === 0 && !alreadyShown) assert.ok(await waitFor(() => !document.getElementById('sh-go').hidden, 6000), 'a second go is offered');
      if (run === 0) await page.evaluate(() => { state.tutorSpeaking = false; });
    }
    assert.ok(await waitFor(() => state.tutor.brief.tapped.length === 1 && (!SH || !SH.bite || SH.bite.index !== 1 || state.tutor.briefOver), 12000), 'the idea was shown and the game moved on');
    assert.equal(errors.length, 0, errors.join('\n'));
    return true;
  } finally {
    await browser.close();
    server.close();
  }
}

const skip = !puppeteer || !chrome ? 'Chrome or puppeteer-core not available' : false;
for (const [w, h, lang] of [[390, 844, 'en'], [1280, 800, 'ta']]) {
  test('real mouse and voice: the brief game plays at ' + w + 'x' + h + ' (' + lang + ')', { skip, timeout: 400000 }, async () => {
    assert.equal(await flow(w, h, lang), true);
  });
}

test('narrow phones: the idea label is hidden under 430px so the score and multiplier stay fully visible', () => {
  const css = read('css/styles.css');
  assert.match(css, /@media \(max-width: 430px\) \{ \.sh-idea-label \{ display: none; \}/);
  assert.match(read('js/app.js'), /<span class="sh-idea-label"> · ' \+ esc\(t\(bite\.point\.label\)\) \+ '<\/span>/);
});

async function voiceFlow(width, height) {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width, height });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.evaluateOnNewDocument('(' + fakeSetup.toString() + ')()');
    await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { waitUntil: 'load' });
    const waitFor = async (fn, ms, arg) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn, arg).catch(() => false)) return true; await sleep(40); } return false; };
    assert.ok(await waitFor(() => typeof state !== 'undefined' && !!state.content, 60000));
    await page.evaluate(() => { state.lang = 'en'; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); startLesson(); });
    assert.ok(await waitFor(() => state.view === 'tutor' && state.holding && state.micLive && state.tutor.phase === 'ask', 40000));
    await page.evaluate(() => {
      const qs = tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions;
      const i = qs.map((q) => q.type).lastIndexOf('brief');
      state.tutor.index = i; state.tutor.results = Array.from({ length: i }, () => ({ stars: 3, matchedIds: [], missedIds: [] }));
      state.tutor.phase = 'ask'; state.busy = false; state.gradedThisTurn = false;
      askCurrentQuestion();
    });
    assert.ok(await waitFor(() => !!document.getElementById('fc'), 8000), 'the study card comes first');
    /* the mic is already open on the card (it listens for "flip"); flip, then speak while the look is still on */
    assert.ok(await waitFor(() => state.holding && state.micLive && !state.tutorSpeaking, 15000), 'mic opens on the card');
    await page.evaluate(() => fcFlipToPlay('hints', true));
    assert.ok(await waitFor(() => !!document.getElementById('sh-field'), 8000));
    /* the mic opens by itself once the tutor has read the question */
    assert.ok(await waitFor(() => state.holding && state.micLive && !state.tutorSpeaking, 15000), 'mic opens with no button press');
    const words = await page.evaluate(() => SH.bite.tokens.map((t) => t.w));
    const say = (t, f) => page.evaluate((t, f) => { window.__srs[window.__srs.length - 1].emit([{ t, f: !!f }]); }, t, f);
    const pos = () => page.evaluate(() => state.tutor.shot.pos);
    const phase = () => page.evaluate(() => state.tutor.shot.phase);
    const lives = () => page.evaluate(() => state.tutor.shot.lives);
    /* words said during the look start play at once and are shot, one interim step at a time */
    assert.equal(await phase(), 'look');
    await say(words[0]);
    assert.ok(await waitFor(() => state.tutor.shot.pos === 1, 3000), 'first word shot while the look was still on');
    assert.equal(await phase(), 'play');
    await say(words.slice(0, 2).join(' '));
    assert.ok(await waitFor(() => state.tutor.shot.pos === 2, 3000), 'second word shot');
    /* Chrome rewrites the interim text: no double fire, no heart lost */
    await say(words.slice(0, 2).join(' ') + ' wrongword');
    await sleep(500);
    assert.equal(await pos(), 2);
    await say(words.slice(0, 3).join(' '));
    assert.ok(await waitFor(() => state.tutor.shot.pos === 3, 3000), 'rewritten interim carries on');
    /* the final repeating the interim must not fire twice */
    await say(words.slice(0, 3).join(' '), true);
    await sleep(700);
    assert.equal(await pos(), 3);
    assert.equal(await lives(), 3, 'speech never costs a heart');
    /* the tutor talking is never shot */
    await page.evaluate(() => { state.tutorSpeaking = true; });
    await say(words.slice(0, 4).join(' '));
    await sleep(600);
    assert.equal(await pos(), 3, 'tutor speech is ignored');
    await page.evaluate(() => { state.tutorSpeaking = false; });
    /* auto-restart: the recogniser ends, a new one starts by itself */
    const before = await page.evaluate(() => window.__srs.length);
    await page.evaluate(() => { window.__srs[window.__srs.length - 1].stop(); });
    assert.ok(await waitFor((n) => window.__srs.length > n && state.holding, 12000, before), 'the mic restarts by itself');
    /* a fast burst of words fires in sequence, even for pills that have not fallen yet */
    const rest = words.length - 3;
    const burst = Math.min(4, rest);
    await sleep(400);
    await say(words.slice(3, 3 + burst).join(' '));
    assert.ok(await waitFor((n) => state.tutor.shot.pos >= n, 4000, 3 + burst), 'a burst of words is shot in order');
    assert.equal(await lives(), 3);
    const heard = await page.evaluate(() => document.getElementById('sh-heard') ? document.getElementById('sh-heard').textContent : '');
    assert.match(heard, /Heard:/);
    assert.equal(errors.length, 0, errors.join('\n'));
    return true;
  } finally {
    await browser.close();
    server.close();
  }
}
for (const [w, h] of [[390, 844], [1280, 800]]) {
  test('live voice with a growing interim stream shoots word by word at ' + w + 'x' + h, { skip, timeout: 300000 }, async () => {
    assert.equal(await voiceFlow(w, h), true);
  });
}

/* ---------------- layout: big on laptops, adapts on phones ---------------- */
async function layoutCheck(page, w, h, lang) {
  return page.evaluate(() => {
    const app = document.getElementById('app');
    const R = (id) => { const e = document.getElementById(id); if (!e) return null; const r = e.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, left: r.left, right: r.right, w: r.width, h: r.height }; };
    const field = document.getElementById('sh-field');
    const fr = field.getBoundingClientRect();
    const lane = field.clientWidth / 3;
    const pills = [...field.querySelectorAll('.sh-pill')].map((p) => {
      const r = p.getBoundingClientRect();
      const rg = document.createRange(); rg.selectNodeContents(p);
      const t = rg.getBoundingClientRect();
      const cs = getComputedStyle(p);
      const inner = p.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
      return { text: p.textContent, w: r.width, h: r.height, left: r.left, right: r.right, textW: t.width, inner, ws: cs.whiteSpace };
    });
    const mic = document.getElementById('mic-btn').getBoundingClientRect();
    const hint = document.querySelector('.hint-btn').getBoundingClientRect();
    return {
      docW: document.documentElement.scrollWidth, docH: document.documentElement.scrollHeight, vw: innerWidth, vh: innerHeight,
      appSW: app.scrollWidth, appCW: app.clientWidth, appSH: app.scrollHeight, appCH: app.clientHeight,
      shell: R('app'), field: { top: fr.top, bottom: fr.bottom, left: fr.left, right: fr.right, w: fr.width, h: fr.height }, lane,
      q: R('sh') && document.querySelector('.q-card').getBoundingClientRect().bottom, heard: R('sh-heard'), mic: { w: mic.width, h: mic.height, top: mic.top, bottom: mic.bottom },
      hint: { h: hint.height, bottom: hint.bottom }, pills,
    };
  });
}

const LAYOUT_SIZES = [
  [1280, 800, 'en'], [1366, 768, 'ta'], [1440, 900, 'en'], [1920, 1080, 'ta'],
  [360, 640, 'ta'], [375, 667, 'en'], [390, 844, 'ta'], [412, 915, 'en'],
  [844, 390, 'ta'], [667, 375, 'en'],
];
test('layout: the shooter is big on laptops and fits every phone (portrait and landscape, English and Tamil) with no scroll', { skip, timeout: 600000 }, async () => {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  try {
    for (const [w, h, lang] of LAYOUT_SIZES) {
      const page = await browser.newPage();
      await page.setViewport({ width: w, height: h });
      await page.evaluateOnNewDocument('(' + fakeSetup.toString() + ')()');
      await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { waitUntil: 'load' });
      const waitFor = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn).catch(() => false)) return true; await sleep(60); } return false; };
      assert.ok(await waitFor(() => typeof state !== 'undefined' && !!state.content, 60000));
      await page.evaluate((l) => { state.lang = l; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); startLesson(); }, lang);
      assert.ok(await waitFor(() => state.view === 'tutor' && state.tutor && state.tutor.phase === 'ask', 40000));
      await page.evaluate(() => {
        const qs = tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions;
        const i = qs.map((q) => q.type).lastIndexOf('brief');
        state.tutor.index = i; state.tutor.results = Array.from({ length: i }, () => ({ stars: 3, matchedIds: [], missedIds: [] }));
        state.tutor.phase = 'ask'; state.busy = false; state.gradedThisTurn = false;
        askCurrentQuestion();
      });
      assert.ok(await waitFor(() => !!document.getElementById('fc'), 8000), 'the study card comes first');
      await page.evaluate(() => fcFlipToPlay('hints', true));
      assert.ok(await waitFor(() => !!document.getElementById('sh-field'), 8000), 'field ' + w);
      await page.evaluate(() => shooterGo());
      await sleep(1800);
      const m = await layoutCheck(page);
      const tag = w + 'x' + h + ' ' + lang + ' ';
      assert.ok(m.docW <= m.vw, tag + 'no horizontal page scroll ' + m.docW);
      assert.ok(m.docH <= m.vh, tag + 'no vertical page scroll ' + m.docH);
      assert.ok(m.appSW <= m.appCW + 1, tag + 'no horizontal scroll inside the app ' + m.appSW + '>' + m.appCW);
      assert.ok(m.appSH <= m.appCH + 1, tag + 'no vertical scroll inside the app ' + m.appSH + '>' + m.appCH);
      assert.ok(m.field.top >= 0 && m.field.bottom <= m.vh + 1, tag + 'field on screen');
      assert.ok(m.heard && m.heard.bottom <= m.vh + 1, tag + 'Heard caption on screen');
      assert.ok(m.mic.bottom <= m.vh + 1 && m.mic.top >= 0, tag + 'mic on screen');
      assert.ok(m.mic.w >= 44 && m.mic.h >= 44, tag + 'mic is a 44px target');
      assert.ok(m.hint.bottom <= m.vh + 1 && m.hint.h >= 44, tag + 'hint on screen and 44px');
      if (w >= 900) {
        assert.ok(m.shell.w >= 1100, tag + 'laptop shell is wide: ' + m.shell.w);
        assert.ok(m.field.w >= 1000, tag + 'laptop field is wide: ' + m.field.w);
        assert.ok(m.field.h >= 280, tag + 'laptop field is tall: ' + m.field.h);
      } else {
        assert.ok(m.field.h >= 120, tag + 'phone field is usable: ' + m.field.h);
      }
      m.pills.forEach((p) => {
        assert.ok(p.left >= m.field.left - 1 && p.right <= m.field.right + 1, tag + 'pill inside the field: ' + p.text);
        assert.ok(p.w <= m.lane - 4, tag + 'pill fits its lane: ' + p.text + ' ' + p.w + ' lane ' + m.lane);
        assert.ok(p.h >= 43.5, tag + 'pill is a 44px target (' + p.h.toFixed(1) + ')');
        if (p.ws === 'nowrap') assert.ok(p.textW <= p.inner + 1, tag + 'word not cut: ' + p.text + ' ' + p.textW + '>' + p.inner);
      });
      await page.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
});

test('layout: turning or resizing the screen mid-game recomputes the lanes and keeps the falling words', { skip, timeout: 300000 }, async () => {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 390, height: 844 });
    await page.evaluateOnNewDocument('(' + fakeSetup.toString() + ')()');
    await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { waitUntil: 'load' });
    const waitFor = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn).catch(() => false)) return true; await sleep(60); } return false; };
    assert.ok(await waitFor(() => typeof state !== 'undefined' && !!state.content, 60000));
    await page.evaluate(() => { state.lang = 'ta'; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); startLesson(); });
    assert.ok(await waitFor(() => state.view === 'tutor' && state.tutor && state.tutor.phase === 'ask', 40000));
    await page.evaluate(() => {
      const qs = tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions;
      const i = qs.map((q) => q.type).lastIndexOf('brief');
      state.tutor.index = i; state.tutor.results = Array.from({ length: i }, () => ({ stars: 3, matchedIds: [], missedIds: [] }));
      state.tutor.phase = 'ask'; state.busy = false; state.gradedThisTurn = false;
      askCurrentQuestion();
    });
    assert.ok(await waitFor(() => !!document.getElementById('fc'), 8000), 'the study card comes first');
    await page.evaluate(() => fcFlipToPlay('hints', true));
    assert.ok(await waitFor(() => !!document.getElementById('sh-field'), 8000));
    await page.evaluate(() => shooterGo());
    assert.ok(await waitFor(() => SH && SH.rocks.length >= 2, 8000));
    const snap = () => page.evaluate(() => {
      const f = SH.field; const H = f.clientHeight; const W = f.clientWidth; const lane = W / 3;
      return { H, W, lane, pos: state.tutor.shot.pos, lives: state.tutor.shot.lives, rocks: SH.rocks.map((r) => { const b = r.el.getBoundingClientRect(); const fr = f.getBoundingClientRect(); return { lane: r.lane, fy: r.y / H, w: b.width, left: b.left - fr.left, right: b.right - fr.left }; }) };
    });
    const before = await snap();
    for (const [w, h] of [[844, 390], [1280, 800], [360, 640]]) {
      await page.setViewport({ width: w, height: h });
      await sleep(700);
      const now = await snap();
      assert.equal(now.rocks.length, before.rocks.length, 'no falling word is lost at ' + w + 'x' + h);
      assert.equal(now.pos, before.pos);
      assert.equal(now.lives, before.lives);
      now.rocks.forEach((r) => {
        assert.ok(r.left >= -1 && r.right <= now.W + 1, 'pill inside field after resize ' + w);
        assert.ok(r.w <= now.lane - 4, 'pill fits its new lane ' + w + ' ' + r.w + ' ' + now.lane);
      });
    }
    await page.close();
  } finally {
    await browser.close();
    server.close();
  }
});
