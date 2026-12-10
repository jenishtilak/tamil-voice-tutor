'use strict';

/* Section practice: pick All / Choose / Fill-ups / Match / True or False /
   Answer in brief on the selection screen, then Start runs only that section. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const vm = require('node:vm');
const coach = require('../js/coach.js');
const content = require('../data/content.json');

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

const hist = content.classes.find((c) => c.id === 'c9').subjects[0].lessons.find((l) => l.id === 'c9-ss-l4');

test('section helpers: counts, filter keeps textbook order, single-type lesson has one section', () => {
  const app = read('js/app.js');
  const start = app.indexOf('var SECTION_ORDER');
  const end = app.indexOf('function sectionChipsHtml');
  const ctx = { TVTExercise: require('../js/exercise.js') };
  vm.createContext(ctx);
  vm.runInContext(app.slice(start, end) + '\nthis.lessonSections = lessonSections; this.sectionQuestions = sectionQuestions;', ctx);
  const secs = ctx.lessonSections(hist).map((s) => s.type + ':' + s.count);
  assert.deepEqual(Array.from(secs), ['mcq:8', 'fill:3', 'match:5', 'tf:6', 'brief:3']);
  const match = ctx.sectionQuestions(hist, 'match');
  assert.equal(match.length, 5);
  assert.ok(match.every((q) => q.type === 'match'));
  const ids = hist.questions.filter((q) => q.type === 'match').map((q) => q.id);
  assert.deepEqual(match.map((q) => q.id), ids);
  assert.equal(ctx.sectionQuestions(hist, 'all').length, 25);
  const single = content.classes.find((c) => c.id === 'c2').subjects[0].lessons[0];
  assert.equal(ctx.lessonSections(single).length, 0, 'spoken-answer lessons have no textbook sections, so the row is hidden');
});

test('parent report names the practised section in Tamil and English', () => {
  const cls = content.classes.find((c) => c.id === 'c9');
  const sub = cls.subjects[0];
  const qs = hist.questions.filter((q) => q.type === 'match');
  const lesson = Object.assign({}, hist, { questions: qs });
  const results = qs.map(() => ({ stars: 3 }));
  const rep = coach.parentReport({ cls, sub, lesson, results, section: { en: 'Match the following', ta: 'பொருத்துக' } });
  assert.match(rep.en, /Section: Match the following/);
  assert.match(rep.ta, /பகுதி: பொருத்துக/);
  assert.equal(rep.total, 5);
  const plain = coach.parentReport({ cls, sub, lesson: hist, results: hist.questions.map(() => ({ stars: 3 })) });
  assert.doesNotMatch(plain.en, /Section:/);
});

test('section chips are 44px tall and wired to choose-section', () => {
  assert.match(read('css/styles.css'), /\.sec-chip \{[^}]*min-height: 44px/);
  assert.match(read('js/app.js'), /action === 'choose-section'/);
});

async function open(width, height) {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { waitUntil: 'load' });
  const waitFor = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn).catch(() => false)) return true; await sleep(150); } return false; };
  const click = async (sel) => {
    const h = await page.$(sel);
    assert.ok(h, sel + ' exists');
    await h.evaluate((n) => n.scrollIntoView({ block: 'nearest', inline: 'nearest' }));
    const b = await h.boundingBox();
    await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2);
    await sleep(600);
  };
  await waitFor(() => typeof state !== 'undefined' && !!state.content, 60000);
  await waitFor(() => { try { return !!(whisperLib() && whisperLib().isReady()); } catch (e) { return true; } }, 180000);
  await click('#gate-start');
  await waitFor(() => state.view === 'home', 60000);
  await sleep(1200);
  return { page, click, waitFor, errors, close: async () => { await browser.close(); server.close(); } };
}

for (const [w, h] of [[1280, 800], [390, 844]]) {
  test('real click: History Unit 1, pick Match, Start opens the first match question at ' + w + 'x' + h, { skip, timeout: 400000 }, async () => {
    const s = await open(w, h);
    try {
      const { page, click } = s;
      await click('.hud-round[data-id="c9"]');
      await click('.lesson-card[data-id="c9-ss-l4"]');
      const chips = await page.evaluate(() => Array.from(document.querySelectorAll('.sec-chip')).map((c) => ({ s: c.getAttribute('data-section'), t: c.textContent.trim(), h: Math.round(c.getBoundingClientRect().height), on: c.classList.contains('is-on') })));
      assert.deepEqual(chips.map((c) => c.s), ['all', 'mcq', 'fill', 'match', 'tf', 'brief']);
      assert.ok(chips.every((c) => c.h >= 44), 'chips are at least 44px');
      assert.ok(chips[0].on, 'All is the default');
      const startBox = await page.evaluate(() => { const r = document.querySelector('.pick [data-action="start"]').getBoundingClientRect(); return { top: r.top, bottom: r.bottom, vh: innerHeight }; });
      assert.ok(startBox.top >= 0 && startBox.bottom <= startBox.vh, 'Start fully visible ' + JSON.stringify(startBox));
      await click('.sec-chip[data-section="match"]');
      assert.equal(await page.evaluate(() => state.section), 'match');
      await click('.pick [data-action="start"]');
      await s.waitFor(() => state.view === 'tutor', 15000);
      const q = await page.evaluate(() => { const q = activeQuestion(); return { type: q.type, id: q.id, total: tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions.length, dots: document.querySelectorAll('.dots .dot, .progress-row .dot').length }; });
      assert.equal(q.type, 'match');
      assert.equal(q.id, hist.questions.find((x) => x.type === 'match').id);
      assert.equal(q.total, 5);
      // finish the section: recap says which section, score out of 5
      await page.evaluate(() => { state.tutor.results = state.tutor.questions.map(() => ({ stars: 3 })); finishLesson(); });
      await s.waitFor(() => state.view === 'recap', 15000);
      const recap = await page.evaluate(() => ({ label: (document.getElementById('recap-section') || {}).textContent, score: document.querySelector('.score-big').textContent, report: state.recap.summary.en }));
      assert.match(recap.label || '', /Section: Match the following/);
      assert.match(recap.score.replace(/\s/g, ''), /^5\/5$/);
      assert.match(recap.report, /Section: Match the following/);
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });
}

test('a lesson with one question type shows no section row', { skip, timeout: 400000 }, async () => {
  const s = await open(1280, 800);
  try {
    await s.click('.hud-round[data-id="c2"]');
    await s.click('.lesson-card');
    assert.equal(await s.page.evaluate(() => document.querySelectorAll('.sec-chip').length), 0);
  } finally { await s.close(); }
});
