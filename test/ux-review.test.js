'use strict';

/* UX review: key buttons stay on screen on the judge demo path (selection,
   tutor, recap), tap targets are 44px, and the recap lists are capped.
   Static checks plus real headless Chrome. Skipped if Chrome is missing. */
const test = require('node:test');
const assert = require('node:assert/strict');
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


const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

test('language switch buttons are at least 44px tall', () => {
  const css = read('css/styles.css');
  assert.match(css, /\.lang button \{ min-height: 44px/);
});

test('recap puts WhatsApp share and play above the long report, and caps the lists', () => {
  const app = read('js/app.js');
  const recap = app.slice(app.indexOf('function recapHtml'));
  assert.ok(recap.indexOf('id="send-parent"') < recap.indexOf('reportHtml(recap)'), 'actions come before the report');
  assert.match(app, /var REPORT_SHOW = 4;/);
  assert.match(app, /moreN: '\+\{n\} more'/);
  assert.match(app, /moreN: '\+\{n\} மேலும்'/);
});

test('home has ONE primary action (Start); Quiz and Answer Blaster live on the section page; no earphones pill, no robot, no full-width voice banner', () => {
  const app = read('js/app.js');
  const home = app.slice(app.indexOf('function homeHtml()'), app.indexOf('function sheetHtml()'));
  assert.match(home, /data-action="start"/);
  assert.doesNotMatch(home, /earphone|faceMarkup|hero-bubble|continueHtml/);
  const page = app.slice(app.indexOf('function lessonPageHtml()'), app.indexOf('/* open the Lesson page'));
  assert.ok(page.indexOf('data-action="quiz"') > 0 && page.indexOf('data-action="blaster"') > 0);
  assert.doesNotMatch(app.slice(app.indexOf('function voiceChipHtml()'), app.indexOf('/* slim top bar')), /voice-banner"><p>/);
  assert.match(read('css/styles.css'), /\.ux-chip \{[^}]*border-radius: 999px/);
});

test('smallest labels meet the readability floor (>= 0.75rem)', () => {
  const css = read('css/styles.css');
  const last = (re) => { const m = css.match(re); return parseFloat(m[m.length - 1].match(/([\d.]+)rem/)[1]); };
  assert.ok(last(/\.mq-q-tag \{ font-size: [\d.]+rem/g) >= 0.75);
  assert.ok(last(/\.built-with \{ font-size: [\d.]+rem/g) >= 0.75);
  assert.ok(last(/\.bl-star-text small \{ font-size: [\d.]+rem/g) >= 0.8);
});

test('suitup.js is untouched', () => {
  const h = require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root, 'js/suitup.js'))).digest('hex');
  assert.equal(h, '7149a2bfe207b5fa8ea58edc455f5bf37d553983ea254ff5cc266f4b2ed8e445');
});

async function demoPath(width, height) {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width, height });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { waitUntil: 'load' });
    const waitFor = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn).catch(() => false)) return true; await sleep(200); } return false; };
    await waitFor(() => typeof state !== 'undefined' && !!state.content, 60000);
    await waitFor(() => { try { return !!(whisperLib() && whisperLib().isReady()); } catch (e) { return false; } }, 180000);
    const inView = (sel) => page.evaluate((s) => {
      const n = document.querySelector(s); if (!n) return null;
      const r = n.getBoundingClientRect();
      return { top: Math.round(r.top), bottom: Math.round(r.bottom), h: Math.round(r.height), vh: innerHeight, ok: r.top >= 0 && r.bottom <= innerHeight };
    }, sel);
    const click = async (sel) => {
      const b = await inView(sel); assert.ok(b, sel + ' exists');
      const c = await page.evaluate((s) => { document.querySelector(s).scrollIntoView({ block: 'nearest' }); const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
      await page.mouse.click(c[0], c[1]); await sleep(700);
    };
    await waitFor(() => state.view === 'subjects', 60000);
    /* build j: Subjects is the first screen; Other classes opens the full class and lesson list */
    await waitFor(() => ![...document.querySelectorAll('.su-root')].some((e) => e.getBoundingClientRect().width > 0), 20000);
    await sleep(800);
    await click('.subj-other');
    await waitFor(() => state.view === 'home', 8000);
    await sleep(1500);
    await click('.hud-round[data-id="c9"]');
    const sel = { start: await inView('.ux [data-action="start"]'), lang: await inView('.lang button') };
    await click('.ux-unit[data-id="c9-ss-l4"]');
    await waitFor(() => state.view === 'lesson', 8000);
    /* the section page scrolls inside its own frame: bring the games into view, then they must be fully on screen */
    await page.evaluate(() => document.querySelector('.ux [data-action="blaster"]').scrollIntoView({ block: 'end' })); await sleep(300);
    sel.quiz = await inView('.ux [data-action="quiz"]'); sel.blaster = await inView('.ux [data-action="blaster"]');
    await click('.ux-sec[data-section="all"]');
    await waitFor(() => state.view === 'tutor', 15000);
    await sleep(1200);
    const tutor = { mic: await inView('.mic'), next: await inView('.actions button:last-child') };
    await page.evaluate(() => { state.tutor.results = state.tutor.results || {}; finishLesson(); });
    await waitFor(() => state.view === 'recap', 15000);
    await sleep(800);
    const recap = { wa: await inView('#send-parent'), play: await inView('#play-summary'), lists: await page.evaluate(() => Array.from(document.querySelectorAll('.report-card ul')).map((u) => u.querySelectorAll('li:not(.more)').length)) };
    return { sel, tutor, recap, errors };
  } finally { await browser.close(); server.close(); }
}

const skip = !puppeteer || !chrome ? 'Chrome or puppeteer-core not available' : false;
for (const [w, h] of [[1280, 800], [390, 844]]) {
  test('demo path keeps key buttons on screen at ' + w + 'x' + h, { skip, timeout: 400000 }, async () => {
    const r = await demoPath(w, h);
    assert.deepEqual(r.errors, []);
    for (const k of ['start', 'quiz', 'blaster']) assert.ok(r.sel[k] && r.sel[k].ok, 'selection: ' + k + ' on screen ' + JSON.stringify(r.sel[k]));
    assert.ok(r.sel.lang.h >= 44, 'language button height ' + r.sel.lang.h);
    assert.ok(r.tutor.mic && r.tutor.mic.ok, 'tutor mic on screen ' + JSON.stringify(r.tutor.mic));
    assert.ok(r.recap.wa && r.recap.wa.ok, 'recap WhatsApp on screen ' + JSON.stringify(r.recap.wa));
    assert.ok(r.recap.play && r.recap.play.ok, 'recap play on screen ' + JSON.stringify(r.recap.play));
    for (const n of r.recap.lists) assert.ok(n <= 4, 'recap list capped at 4, got ' + n);
  });
}
