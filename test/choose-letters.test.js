'use strict';
/* Build i: on a choice question a spoken option letter (A-D) picks that option, including the common
   en-IN mishearings, numbers and ordinals, in English and Tamil. Short utterances only. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const ex = require('../js/exercise.js');
const coach = require('../js/coach.js');
const content = require('../data/content.json');

const root = path.join(__dirname, '..');
const lesson = content.classes.find((c) => c.id === 'c9').subjects.find((s) => s.id === 'ss').lessons.find((l) => l.id === 'c9-ss-l4');
const mcq = lesson.questions.filter((q) => q.type === 'mcq');
const q1 = mcq[0];

const WANT = {
  0: ['a', 'ay', 'eh', 'hey', 'option a', 'a.', 'the first one', 'first', '1', 'one', 'A.'],
  1: ['b', 'bee', 'be', 'bi', 'option b', 'second', 'the second one', '2', 'two', 'Bee.'],
  2: ['c', 'see', 'sea', 'si', 'she', 'option c', 'third', '3', 'three', 'See?'],
  3: ['d', 'dee', 'the', 'di', 'option d', 'option the', 'fourth', '4', 'four', 'D.']
};

test('spoken letters and their en-IN mishearings pick the right option', () => {
  Object.keys(WANT).forEach((k) => WANT[k].forEach((s) => assert.equal(ex.matchOption(q1, s).index, Number(k), JSON.stringify(s))));
});

test('Tamil letter names and ordinals pick the option', () => {
  const ta = { 'அ': 0, 'ஏ': 0, 'ஆ': 1, 'பி': 1, 'பீ': 1, 'இ': 2, 'சி': 2, 'சீ': 2, 'ஈ': 3, 'டி': 3, 'முதல்': 0, 'இரண்டாவது': 1, 'மூன்றாவது': 2, 'நான்காவது': 3 };
  Object.keys(ta).forEach((s) => assert.equal(ex.matchOption(q1, s).index, ta[s], s));
});

test('Tamil letter names are not thrown away as blank answers on a choice question', () => {
  coach.setLetterHook(() => true);
  ['b', 'சி', 'பி', 'டி', 'சீ', 'அ', 'இ'].forEach((s) => assert.equal(coach.isBlankAnswer(s), false, s));
  assert.equal(coach.isBlankAnswer('ம்'), true);
  coach.setLetterHook(() => false);
  assert.equal(coach.isBlankAnswer('b'), true);
  assert.equal(coach.isBlankAnswer('சி'), true);
});

test('everyday words that sound like letters only count in a short utterance', () => {
  assert.equal(ex.matchOption(q1, 'hey what is this question').index, -1);
  assert.equal(ex.matchOption(q1, 'it is the').index, -1);
  assert.equal(ex.matchOption(q1, 'i think it is the').index, -1);
  assert.equal(ex.matchOption(q1, 'the gorilla').index, 0, 'saying the option text still works');
  assert.equal(ex.matchOption(q1, 'chimpanzee').index, 1);
  assert.equal(ex.matchOption(q1, 'banana chocolate').index, -1);
});

test('statement questions: "a and r" answers are still matched by their words, not as a letter', () => {
  const ar = mcq[7];
  assert.equal(ex.matchOption(ar, 'a and r both correct but r does not explain a').index, 1);
  const tf = lesson.questions.find((q) => q.type === 'tf');
  assert.equal(ex.matchOption(tf, 'the').index, -1);
  assert.equal(ex.matchOption(tf, 'true').index, 0);
});

let puppeteer = null;
for (const p of ['puppeteer-core', '/workspace/hackathon/mic-tap-check/node_modules/puppeteer-core']) {
  try { puppeteer = require(p); break; } catch (e) { /* try next */ }
}
const chrome = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find((f) => fs.existsSync(f));
const skip = !puppeteer || !chrome ? 'Chrome or puppeteer-core not available' : false;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' };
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
  class FakeSR {
    constructor() { this.lang = ''; window.__srs.push(this); this.running = false; }
    start() { this.running = true; setTimeout(() => { this.onstart && this.onstart(); }, 20); setTimeout(() => { this.onaudiostart && this.onaudiostart(); }, 120); }
    stop() { setTimeout(() => { this.running = false; this.onend && this.onend(); }, 30); }
    abort() { this.stop(); }
    emit(rows) {
      const results = rows.map((r) => { const a = (r.alts || [r.t]).map((t) => ({ transcript: t })); a.isFinal = !!r.f; return a; });
      this.onresult && this.onresult({ resultIndex: 0, results });
    }
  }
  window.SpeechRecognition = FakeSR;
  window.webkitSpeechRecognition = FakeSR;
  const synth = {
    speaking: false, pending: false, paused: false, onvoiceschanged: null,
    getVoices() { return [{ name: 'Fake', lang: 'en-IN', localService: false, default: true, voiceURI: 'f' }]; },
    speak(u) { this.speaking = true; setTimeout(() => { u.onstart && u.onstart(); }, 20); this._t = setTimeout(() => { this.speaking = false; u.onend && u.onend(); }, 400); },
    cancel() { this.speaking = false; clearTimeout(this._t); },
    pause() {}, resume() {}, addEventListener() {}, removeEventListener() {}
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
}

for (const lang of ['en', 'ta']) {
  test('browser (' + lang + '): saying "b" and then "see" picks the option straight from the interim result', { skip, timeout: 240000 }, async () => {
    const server = await serve();
    const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
    try {
      const page = await browser.newPage();
      await page.setViewport({ width: 390, height: 844 });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.evaluateOnNewDocument('(' + fakeSetup.toString() + ')()');
      await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { waitUntil: 'load' });
      const waitFor = async (fn, ms, arg) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn, arg).catch(() => false)) return true; await sleep(50); } return false; };
      assert.ok(await waitFor(() => typeof state !== 'undefined' && !!state.content, 60000), 'content loads');
      await page.evaluate((l) => { state.lang = l; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); startLesson(); startSection('mcq'); }, lang);
      assert.ok(await waitFor(() => state.view === 'tutor' && !!document.getElementById('fc') && state.tutor.phase === 'ask', 40000), 'choose card opens');
      /* build j: a choose question is a deck card first; flip it to the quiz with the A-D buttons */
      await page.evaluate(() => fcLaunch());
      assert.ok(await waitFor(() => !!document.getElementById('opt-grid'), 5000), 'choose quiz opens');
      await waitFor(() => ![...document.querySelectorAll('.su-root')].some((e) => e.getBoundingClientRect().width > 0), 20000);
      await sleep(2500);
      const badges = await page.$$eval('.opt-badge', (els) => els.map((e) => e.textContent.trim()));
      assert.equal(badges.length, 4, 'four options with letters');
      const sayInterim = async (word) => {
        const t0 = Date.now();
        await page.evaluate((w) => { const r = window.__srs.filter((x) => x.running).pop() || window.__srs[window.__srs.length - 1]; r.emit([{ t: w, f: false }]); }, word);
        const ok = await waitFor(() => [...document.querySelectorAll('.opt-card')].some((o) => /correct|wrong/.test(o.className)), 2500);
        return { ok, ms: Date.now() - t0 };
      };
      const marked = () => page.$$eval('.opt-card', (els) => els.findIndex((o) => /correct|wrong/.test(o.className)));
      const b = await sayInterim('b');
      assert.ok(b.ok, '"b" is accepted');
      assert.ok(b.ms < 1500, '"b" is accepted quickly, not after the 4 s pause: ' + b.ms);
      assert.equal(await marked(), 1, '"b" picks option B');
      assert.ok(await waitFor(() => state.tutor.index === 1 && state.tutor.phase === 'ask' && window.__srs.some((x) => x.running), 30000), 'next question, mic open');
      await sleep(1500);
      const c = await sayInterim('see');
      assert.ok(c.ok, '"see" is accepted');
      assert.equal(await marked(), 2, '"see" picks option C');
      assert.deepEqual(errors, []);
    } finally {
      await browser.close();
      server.close();
    }
  });
}
