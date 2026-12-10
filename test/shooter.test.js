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

/* ---------------- data ---------------- */
test('every brief key point has a sentence in both languages and a one-to-three word label', () => {
  const list = briefs();
  assert.equal(list.length, 4);
  list.forEach((q) => {
    assert.ok(q.keyPoints.length >= 3);
    q.keyPoints.forEach((p) => {
      assert.ok(p.full.en && p.full.ta, p.id);
      assert.ok(S.tokens(p.full.en).length >= 3, p.id);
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
  assert.match(app, /if \(shooterLive\(\)\) \{[\s\S]*?shooterHear\(live, false\);[\s\S]*?return;/);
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
      const i = qs.findIndex((q) => q.type === 'brief');
      state.tutor.index = i;
      state.tutor.results = Array.from({ length: i }, () => ({ stars: 3, matchedIds: [], missedIds: [] }));
      state.tutor.phase = 'ask'; state.busy = false; state.gradedThisTurn = false;
      askCurrentQuestion();
    });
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
      if (run === 0) assert.ok(await waitFor(() => !document.getElementById('sh-go').hidden, 6000), 'a second go is offered');
    }
    assert.ok(await waitFor(() => state.tutor.brief.tapped.length === 1 && SH.bite.index === 3, 12000), 'the idea was shown and the game moved on');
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
