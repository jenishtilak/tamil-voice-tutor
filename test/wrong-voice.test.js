'use strict';

/* After a wrong answer, the next spoken answer must be picked up.
   Headless Chrome with a fake SpeechRecognition and fake speechSynthesis. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
let puppeteer = null;
for (const p of ['puppeteer-core', '/workspace/hackathon/mic-tap-check/node_modules/puppeteer-core']) {
  try { puppeteer = require(p); break; } catch (e) { /* try next */ }
}
const chrome = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find((f) => fs.existsSync(f));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !puppeteer || !chrome ? 'Chrome or puppeteer-core not available' : false;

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

const fakeSetup = function () {
  window.__log = [];
  window.__srs = [];
  class FakeSR {
    constructor() { this.lang = ''; window.__srs.push(this); this.running = false; }
    start() {
      if (this.running) throw new Error('InvalidStateError');
      this.running = true; window.__log.push('sr.start ' + this.lang);
      setTimeout(() => { this.onstart && this.onstart(); }, 20);
      if (!window.__noAudio || window.__srs.length > 1) setTimeout(() => { this.onaudiostart && this.onaudiostart(); }, 120);
    }
    stop() { window.__log.push('sr.stop'); setTimeout(() => { this.running = false; this.onend && this.onend(); }, 30); }
    abort() { this.stop(); }
    emit(rows) {
      const results = rows.map(r => { const a = [{ transcript: r.t }]; a.isFinal = !!r.f; return a; });
      this.onresult && this.onresult({ resultIndex: 0, results });
    }
  }
  window.SpeechRecognition = FakeSR; window.webkitSpeechRecognition = FakeSR;
  const synth = {
    speaking: false, pending: false, paused: false, onvoiceschanged: null,
    getVoices() { return [{ name: 'Fake', lang: 'en-IN', localService: false, default: true, voiceURI: 'f' }]; },
    speak(u) { this.speaking = true; window.__log.push('tts.speak "' + String(u.text).slice(0, 40) + '"');
      this._u = u; setTimeout(() => { u.onstart && u.onstart(); }, 20);
      this._t = setTimeout(() => { this.speaking = false; window.__log.push('tts.end'); u.onend && u.onend(); }, window.__ttsMs || 1200); },
    cancel() { if (this.speaking) window.__log.push('tts.cancel'); this.speaking = false; clearTimeout(this._t); },
    pause() {}, resume() {}, addEventListener() {}, removeEventListener() {}
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
};

async function session() {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.evaluateOnNewDocument(fakeSetup);
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { waitUntil: 'load' });
  const waitFor = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn).catch(() => false)) return true; await sleep(150); } return false; };
  const click = async (sel) => { const h = await page.$(sel); if (!h) { await browser.close(); server.close(); throw new Error(sel + ' not found'); } const b = await h.boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await sleep(500); };
  await waitFor(() => typeof state !== 'undefined' && !!state.content, 60000);
  await waitFor(() => { try { return !!(whisperLib() && whisperLib().isReady()); } catch (e) { return true; } }, 180000);
  await waitFor(() => state.view === 'subjects', 60000);
  /* build j: Subjects is the first screen; Other classes opens the full class and lesson list */
  await waitFor(() => ![...document.querySelectorAll('.su-root')].some((e) => e.getBoundingClientRect().width > 0), 20000);
  await sleep(800);
  await page.evaluate(() => chooseSubject('History')); /* build aa: Class 9 only, so History opens straight from Subjects */
  await waitFor(() => state.view === 'home', 8000);
  await sleep(1000);
  await click('.ux-unit[data-id="c9-ss-l4"]');
  /* this lesson has several question types: its Lesson page opens; the whole lesson is started directly */
  await waitFor(() => state.view === 'lesson', 8000);
  await page.evaluate(() => startSection('all')); /* no All questions row any more */
  await waitFor(() => state.view === 'tutor', 15000);
  await page.evaluate(() => setLang('en'));
  await page.evaluate(() => { state.tutor.index = 0; state.tutor.results = []; askCurrentQuestion(); });
  await waitFor(() => state.holding && state.micLive && !state.tutorSpeaking, 20000);
  const q = await page.evaluate(() => { const q = activeQuestion(); return { correct: q.correct, opts: q.options.map((o) => o.en) }; });
  const say = (t) => page.evaluate((t) => { window.__srs[window.__srs.length - 1].emit([{ t, f: true }]); }, t);
  const snap = () => page.evaluate(() => ({ idx: state.tutor.index, attempt: state.tutor.attempt || 0, phase: state.tutor.phase, hear: document.getElementById('mic-wrap').getAttribute('data-hear'), recRunning: state.recRunning, holding: state.holding, tts: state.tutorSpeaking }));
  return { page, waitFor, say, snap, q, errors, close: async () => { await browser.close(); server.close(); } };
}

test('wrong answer, feedback speech ends, second (right) answer is accepted', { skip, timeout: 400000 }, async () => {
  const s = await session();
  try {
    await s.say(s.q.opts[(s.q.correct + 1) % 4]);
    assert.ok(await s.waitFor(() => state.tutor.attempt >= 1, 15000), 'wrong answer was graded');
    await s.waitFor(() => !state.tutorSpeaking && state.holding && state.recRunning, 15000);
    await sleep(600);
    await s.say(s.q.opts[s.q.correct]);
    assert.ok(await s.waitFor(() => state.tutor.phase === 'feedback' || state.tutor.index > 0, 8000), 'second answer accepted: ' + JSON.stringify(await s.snap()));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('the same wrong answer spoken twice is picked up both times', { skip, timeout: 400000 }, async () => {
  const s = await session();
  try {
    const wrong = s.q.opts[(s.q.correct + 1) % 4];
    await s.say(wrong);
    assert.ok(await s.waitFor(() => state.tutor.attempt >= 1, 15000), 'first wrong graded');
    await s.waitFor(() => !state.tutorSpeaking && state.holding && state.recRunning, 15000);
    await sleep(600);
    await s.say(wrong);
    assert.ok(await s.waitFor(() => state.tutor.phase === 'feedback', 12000), 'second wrong graded (kind reveal): ' + JSON.stringify(await s.snap()));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('a no-speech timeout after a wrong answer restarts the mic and the next answer is accepted', { skip, timeout: 400000 }, async () => {
  const s = await session();
  try {
    await s.say(s.q.opts[(s.q.correct + 1) % 4]);
    assert.ok(await s.waitFor(() => state.tutor.attempt >= 1, 15000), 'wrong answer graded');
    await s.waitFor(() => !state.tutorSpeaking && state.holding && state.recRunning, 15000);
    await sleep(400);
    await s.page.evaluate(() => { const r = window.__srs[window.__srs.length - 1]; r.onerror && r.onerror({ error: 'no-speech' }); r.stop(); });
    await sleep(2500);
    const mid = await s.snap();
    assert.ok(mid.recRunning && mid.holding, 'recognizer running again after no-speech: ' + JSON.stringify(mid));
    await s.say(s.q.opts[s.q.correct]);
    assert.ok(await s.waitFor(() => state.tutor.phase === 'feedback' || state.tutor.index > 0, 8000), 'answer after no-speech accepted: ' + JSON.stringify(await s.snap()));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('a stray abort after a wrong answer does not leave the mic dead while it looks on', { skip, timeout: 400000 }, async () => {
  const s = await session();
  try {
    await s.say(s.q.opts[(s.q.correct + 1) % 4]);
    assert.ok(await s.waitFor(() => state.tutor.attempt >= 1, 15000), 'wrong answer graded');
    await s.waitFor(() => !state.tutorSpeaking && state.holding && state.recRunning, 15000);
    await sleep(400);
    await s.page.evaluate(() => { const r = window.__srs[window.__srs.length - 1]; r.onerror && r.onerror({ error: 'aborted' }); r.running = false; r.onend && r.onend(); });
    await sleep(2500);
    const mid = await s.snap();
    assert.ok(mid.recRunning, 'recognizer restarted after stray abort: ' + JSON.stringify(mid));
    await s.say(s.q.opts[s.q.correct]);
    assert.ok(await s.waitFor(() => state.tutor.phase === 'feedback' || state.tutor.index > 0, 8000), 'answer after stray abort accepted: ' + JSON.stringify(await s.snap()));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
