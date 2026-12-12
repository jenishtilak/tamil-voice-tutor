'use strict';

/* Regression: after picking a lesson on the selection screen, a real mouse
   click on "Start lesson" (no scrolling, no JS call) must open the tutor.
   Runs headless Chrome at phone and desktop sizes. Skipped if Chrome or
   puppeteer-core is missing. */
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

async function run(width, height) {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width, height });
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto('http://127.0.0.1:' + server.address().port + '/index.html?all=1', { waitUntil: 'load' });
    const waitFor = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn).catch(() => false)) return true; await sleep(200); } return false; };
    await waitFor(() => typeof state !== 'undefined' && !!state.content, 60000);
    await waitFor(() => { try { return !!(whisperLib() && whisperLib().isReady()); } catch (e) { return false; } }, 180000);
    const clickReal = async (sel) => {
      const box = await page.evaluate((s) => {
        const n = document.querySelector(s); if (!n) return null;
        n.scrollIntoView({ block: 'nearest' });
        const r = n.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
        const top = document.elementFromPoint(x, y);
        return { x, y, top: Math.round(r.top), bottom: Math.round(r.bottom), vh: innerHeight, onTop: !!(top && (top === n || n.contains(top))) };
      }, sel);
      assert.ok(box, sel + ' exists');
      await page.mouse.click(box.x, box.y);
      await sleep(700);
      return box;
    };
    await waitFor(() => state.view === 'subjects', 60000);
    /* build j: Subjects is the first screen; Other classes opens the full class and lesson list */
    await waitFor(() => ![...document.querySelectorAll('.su-root')].some((e) => e.getBoundingClientRect().width > 0), 20000);
    await sleep(800);
    await clickReal('.subj-other');
    await waitFor(() => state.view === 'home', 8000);
    await sleep(1500);
    const out = [];
    for (const [cls, lesson] of [['c9', 'c9-ss-l4'], ['c9', 'c9-ss-l1'], ['c2', null]]) {
      if ((await page.evaluate(() => state.view)) !== 'home') { await page.evaluate(() => goHome()); await sleep(1000); }
      await clickReal('.hud-round[data-id="' + cls + '"]');
      await clickReal(lesson ? '.ux-unit[data-id="' + lesson + '"]' : '.ux-unit');
      const selected = await page.evaluate(() => state.lessonId);
      /* a lesson with several question types opens its Lesson page: go back to the lessons to press Start */
      if ((await page.evaluate(() => state.view)) === 'lesson') { await clickReal('.ux-back'); await waitFor(() => state.view === 'home', 8000); }
      const start = await clickReal('.ux [data-action="start"]');
      await waitFor(() => state.view === 'tutor', 15000);
      const view = await page.evaluate(() => state.view);
      out.push({ cls, wanted: lesson, selected, start, view });
    }
    return { out, errors };
  } finally {
    await browser.close();
    server.close();
  }
}

const skip = !puppeteer || !chrome ? 'Chrome or puppeteer-core not available' : false;
for (const [w, h] of [[390, 844], [1280, 800]]) {
  test('real click on Start lesson after selecting a lesson starts the session at ' + w + 'x' + h, { skip, timeout: 400000 }, async () => {
    const { out, errors } = await run(w, h);
    assert.deepEqual(errors, []);
    for (const r of out) {
      assert.ok(r.start.top >= 0 && r.start.bottom <= r.start.vh, 'Start lesson is fully on screen: ' + JSON.stringify(r.start));
      assert.ok(r.start.onTop, 'nothing covers Start lesson');
      assert.equal(r.view, 'tutor', 'Start opened the tutor for ' + r.selected);
      if (r.wanted) assert.equal(r.selected, r.wanted);
    }
  });
}

test('long lesson lists scroll inside their frame while Start stays pinned at the bottom', () => {
  const css = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
  assert.match(css, /\.ux-home \.ux-cta \{ position: static; flex: none;/);
  assert.match(css, /\.ux-body \{[^}]*overflow-y: auto/);
  assert.match(css, /scroll-padding-bottom: 136px/);
});
