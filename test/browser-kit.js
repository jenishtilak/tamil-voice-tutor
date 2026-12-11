'use strict';
/* Shared browser test kit (build j): a static server, a fake SpeechRecognition / speechSynthesis, Chrome. */
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const root = path.join(__dirname, '..');
let puppeteer = null;
for (const p of ['puppeteer-core', '/workspace/hackathon/mic-tap-check/node_modules/puppeteer-core']) {
  try { puppeteer = require(p); break; } catch (e) { /* try next */ }
}
const chrome = ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium'].find((f) => fs.existsSync(f));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const skip = !puppeteer || !chrome ? 'Chrome or puppeteer-core not available' : false;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webp': 'image/webp' };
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
  if (typeof window.__gateMin !== 'number' && !/[?&]paced=1/.test(location.search)) window.__gateMin = 0;
  window.__srs = [];
  window.__brainOff = true; /* build u: no background model download unless a test asks (?brain=1) */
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
    speak(u) { (window.__said = window.__said || []).push(u.text); this.speaking = true; setTimeout(() => { u.onstart && u.onstart(); }, 20); this._t = setTimeout(() => { this.speaking = false; u.onend && u.onend(); }, 400); },
    cancel() { this.speaking = false; clearTimeout(this._t); },
    pause() {}, resume() {}, addEventListener() {}, removeEventListener() {}
  };
  Object.defineProperty(window, 'speechSynthesis', { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
}


async function launch(width, height, query) {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream', '--autoplay-policy=no-user-gesture-required'] });
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.evaluateOnNewDocument('(' + fakeSetup.toString() + ')()');
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html' + (query || ''), { waitUntil: 'load' });
  const waitFor = async (fn, ms, arg) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn, arg).catch(() => false)) return true; await sleep(50); } return false; };
  const click = async (sel) => {
    const h = await page.$(sel);
    if (!h) throw new Error(sel + ' not found');
    await h.evaluate((n) => n.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
    const b = await h.boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await sleep(400);
  };
  /* say something to the recognizer that is listening now */
  const say = (text, final) => page.evaluate((t, f) => { const r = window.__srs.filter((x) => x.running).pop() || window.__srs[window.__srs.length - 1]; r.emit([{ t, f }]); }, text, final !== false);
  const gate = async () => {
    await waitFor(() => typeof state !== 'undefined' && !!state.content, 60000);
    await waitFor(() => { try { return !!(whisperLib() && whisperLib().isReady()); } catch (e) { return true; } }, 180000);
    /* build j+: no Start gate; the loading checklist hands over to Subjects by itself, silently */
    await waitFor(() => state.view === 'subjects', 60000);
  };
  return { page, errors, waitFor, click, say, gate, close: async () => { await browser.close(); server.close(); } };
}

module.exports = { root, puppeteer, chrome, sleep, skip, serve, fakeSetup, launch };
