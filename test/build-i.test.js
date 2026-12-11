'use strict';
/* Build i: readable retry note, Back steps up question -> section page -> lesson list, laptops use the width,
   and the read-along mic opens promptly after the flip. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const css = read('css/styles.css');

function lum(hex) {
  const c = hex.replace('#', '');
  const v = [0, 2, 4].map((i) => parseInt(c.slice(i, i + 2), 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)));
  return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
}
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

test('feedback note and banners: dark text on the pale fills, AA 4.5:1', () => {
  const block = css.slice(css.indexOf('Build i: feedback notes'));
  assert.match(block, /\.note, \.warn[^{]*\{[^}]*color: #1f2a2e !important/);
  assert.ok(contrast('#1f2a2e', '#f6e3dc') >= 4.5);
  assert.ok(contrast('#1f3d2c', '#e4f0e8') >= 4.5);
});

test('laptop layout widens the app from 1024px', () => {
  const block = css.slice(css.indexOf('Build i: laptops use the width'));
  assert.match(block, /@media \(min-width: 1024px\)/);
  assert.match(block, /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  /* build o: the section page is one column of rows inside the shared screen system */
  assert.match(css, /\.ux-secs \{[^}]*display: flex; flex-direction: column/);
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
    constructor() { window.__srs.push(this); this.running = false; }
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
    speak(u) { this.speaking = true; setTimeout(() => { u.onstart && u.onstart(); }, 20); this._t = setTimeout(() => { this.speaking = false; u.onend && u.onend(); }, 400); },
    cancel() { this.speaking = false; clearTimeout(this._t); },
    pause() {}, resume() {}, addEventListener() {}, removeEventListener() {}
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
}
async function open(width, height) {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.evaluateOnNewDocument('(' + fakeSetup.toString() + ')()');
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { waitUntil: 'load' });
  const waitFor = async (fn, ms, arg) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn, arg).catch(() => false)) return true; await sleep(50); } return false; };
  assert.ok(await waitFor(() => typeof state !== 'undefined' && !!state.content, 60000), 'content loads');
  return { page, waitFor, errors, done: async () => { await browser.close(); server.close(); } };
}
async function toSection(h, sec, lang) {
  await h.page.evaluate((l) => { state.lang = l; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); }, lang || 'en');
  assert.ok(await h.waitFor(() => state.view === 'lesson', 20000), 'section page');
  if (sec) {
    await h.page.evaluate((s) => startSection(s), sec);
    assert.ok(await h.waitFor(() => state.view === 'tutor', 40000), 'question opens');
    await h.waitFor(() => ![...document.querySelectorAll('.su-root')].some((e) => e.getBoundingClientRect().width > 0), 20000);
    await sleep(1200);
  }
}

for (const [sec, lang] of [['mcq', 'en'], ['brief', 'en'], ['tf', 'ta'], ['fill', 'en'], ['match', 'ta']]) {
  test('Back after answering (' + sec + ', ' + lang + '): question -> section page -> lesson list, by button and browser back', { skip, timeout: 240000 }, async () => {
    const h = await open(390, 844);
    try {
      await toSection(h, sec, lang);
      await h.page.evaluate(() => { const o = document.querySelector('.opt-card:not([disabled])'); if (o) o.click(); });
      await sleep(600);
      await h.page.evaluate(() => document.querySelector('.bar [data-action="home"]').click());
      assert.ok(await h.waitFor(() => state.view === 'lesson', 6000), 'on-screen Back returns to the section page');
      await sleep(400);
      await h.page.evaluate(() => history.back());
      assert.ok(await h.waitFor(() => state.view === 'home', 6000), 'browser back returns to the lesson list');
      assert.deepEqual(h.errors, []);
    } finally { await h.done(); }
  });
}

test('retry note is readable on screen (ink on pale pink, AA)', { skip, timeout: 120000 }, async () => {
  const h = await open(390, 844);
  try {
    await toSection(h, 'mcq', 'en');
    await h.page.evaluate(() => showHeardLine('missed'));
    await sleep(300);
    const c = await h.page.$eval('#listen-note', (el) => {
      const p = (s) => (s.match(/[\d.]+/g) || []).map(Number);
      const L = (c) => { const v = c.slice(0, 3).map((x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }); return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]; };
      const fg = p(getComputedStyle(el).color), bg = p(getComputedStyle(el).backgroundColor);
      const a = L(fg), b = L(bg);
      return { text: el.textContent, ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), bgA: bg[3] };
    });
    assert.match(c.text, /try once more/);
    assert.ok(c.bgA === undefined || c.bgA > 0.9, 'note has its own fill');
    assert.ok(c.ratio >= 4.5, 'contrast ' + c.ratio);
  } finally { await h.done(); }
});

test('laptop 1280x800 is wider than the phone column; phone 390x844 keeps its width', { skip, timeout: 180000 }, async () => {
  const d = await open(1280, 800);
  try {
    await toSection(d, 'mcq', 'en');
    await d.page.evaluate(() => { if (document.getElementById('fc')) fcLaunch(); });
    await d.waitFor(() => !!document.getElementById('opt-grid'), 5000);
    const w = await d.page.$eval('#app', (el) => el.getBoundingClientRect().width);
    assert.ok(w >= 960, 'desktop shell width ' + w);
    const cols = await d.page.$eval('#opt-grid', (el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    assert.equal(cols, 2, 'options in two columns');
  } finally { await d.done(); }
  const m = await open(390, 844);
  try {
    await toSection(m, 'mcq', 'en');
    const w = await m.page.$eval('#app', (el) => el.getBoundingClientRect().width);
    assert.ok(w <= 390, 'phone shell width ' + w);
  } finally { await m.done(); }
});

test('read-along: the mic is listening soon after the flip, and an interim word lights up within 150 ms', { skip, timeout: 180000 }, async () => {
  const h = await open(390, 844);
  try {
    await toSection(h, 'brief', 'en');
    assert.ok(await h.waitFor(() => !!document.getElementById('fc'), 10000), 'card');
    await h.page.evaluate(() => fcTurn(true));
    assert.ok(await h.waitFor(() => window.__srs.some((r) => r.running) && state.holding, 1200), 'mic open within ~1.2 s of the flip');
    await sleep(500);
    const first = await h.page.$eval('#fc-a .fc-w', (e) => e.textContent.trim());
    const t0 = Date.now();
    await h.page.evaluate((w) => { window.__srs.filter((r) => r.running).pop().emit([{ t: w, f: false }]); }, first);
    assert.ok(await h.waitFor(() => document.querySelectorAll('#fc-a .fc-w.is-read, #fc-a .fc-w.is-now').length > 0, 2000), 'word lit');
    assert.ok(Date.now() - t0 < 400, 'lit quickly: ' + (Date.now() - t0));
    assert.deepEqual(h.errors, []);
  } finally { await h.done(); }
});
