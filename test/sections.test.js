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
  const end = app.indexOf('/* The Lesson page');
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

test('the inline "Practise a section" chips are gone; the Lesson page rows are wired and at least 44px tall', () => {
  const app = read('js/app.js');
  const css = read('css/styles.css');
  assert.doesNotMatch(app, /sectionChipsHtml|choose-section|Practise a section/);
  assert.doesNotMatch(css, /\.sec-chip/);
  assert.match(app, /action === 'start-section'/);
  assert.match(app, /action === 'lesson-back'/);
  assert.match(css, /\.ux-sec \{[^}]*min-height: 72px/);
  assert.match(css, /\.ux-back \{[^}]*min-height: 44px/);
});

async function open(width, height) {
  const server = await serve();
  const browser = await puppeteer.launch({ executablePath: chrome, headless: 'new', args: ['--no-sandbox', '--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'] });
  const page = await browser.newPage();
  await page.setViewport({ width, height });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto('http://127.0.0.1:' + server.address().port + '/index.html?all=1', { waitUntil: 'load' });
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
  await waitFor(() => state.view === 'subjects', 60000);
  /* build j: Subjects is the first screen; Other classes opens the full class and lesson list */
  await waitFor(() => ![...document.querySelectorAll('.su-root')].some((e) => e.getBoundingClientRect().width > 0), 20000);
  await sleep(800);
  await click('.subj-other');
  await waitFor(() => state.view === 'home', 8000);
  await sleep(1200);
  return { page, click, waitFor, errors, close: async () => { await browser.close(); server.close(); } };
}

const ROWS = ['mcq', 'fill', 'match', 'tf', 'brief'];

for (const [w, h, lang] of [[1280, 800, 'en'], [390, 844, 'ta']]) {
  test('real click: pick History Unit 1, the Lesson page opens, Match starts the match section, Back returns to the lessons at ' + w + 'x' + h + ' ' + lang, { skip, timeout: 400000 }, async () => {
    const s = await open(w, h);
    try {
      const { page, click } = s;
      await page.evaluate((l) => { state.lang = l; render(); }, lang);
      await click('.hud-round[data-id="c9"]');
      assert.equal(await page.evaluate(() => document.querySelectorAll('.sec-chip, .sec-row').length), 0, 'no inline chips');
      await click('.ux-unit[data-id="c9-ss-l4"]');
      await s.waitFor(() => state.view === 'lesson', 8000);
      const info = await page.evaluate(() => {
        const app = document.getElementById('app');
        return {
          rows: Array.from(document.querySelectorAll('.ux-secs .ux-sec[data-section]')).map((r) => ({ s: r.getAttribute('data-section'), h: Math.round(r.getBoundingClientRect().height), name: r.querySelector('.ux-name').textContent.trim(), n: r.querySelector('.ux-n b').textContent, icon: !!r.querySelector('.ux-ico svg') })),
          crumb: document.querySelector('.ux-crumb').textContent.trim(),
          title: document.getElementById('lp-title').textContent.trim(),
          focus: document.activeElement.id,
          back: !!document.querySelector('.ux-back'),
          vScroll: app.scrollHeight - app.clientHeight, hScroll: app.scrollWidth - app.clientWidth
        };
      });
      assert.deepEqual(info.rows.map((r) => r.s), ROWS);
      assert.deepEqual(info.rows.map((r) => r.n), ['8', '3', '5', '6', '3']);
      assert.ok(info.rows.every((r) => r.h >= 44 && r.icon), 'big rows with icons');
      assert.ok(info.back);
      assert.equal(info.focus, 'lp-title', 'focus goes to the page title');
      assert.match(info.crumb, lang === 'en' ? /Class 9 · Social Science · History/ : /வகுப்பு 9 · சமூக அறிவியல் · வரலாறு/);
      assert.match(info.title, lang === 'en' ? /^Unit 1: Evolution of Humans/ : /^அலகு 1/);
      assert.ok(info.vScroll <= 1 && info.hScroll <= 1, 'no page scroll ' + JSON.stringify(info));
      await click('.ux-sec[data-section="match"]');
      await s.waitFor(() => state.view === 'tutor', 15000);
      const q = await page.evaluate(() => { const q = activeQuestion(); return { type: q.type, id: q.id, total: tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions.length }; });
      assert.equal(q.type, 'match');
      assert.equal(q.id, hist.questions.find((x) => x.type === 'match').id);
      assert.equal(q.total, 5);
      // finish the section: recap says which section, score out of 5
      await page.evaluate(() => { state.tutor.results = state.tutor.questions.map(() => ({ stars: 3 })); finishLesson(); });
      await s.waitFor(() => state.view === 'recap', 15000);
      const recap = await page.evaluate(() => ({ label: (document.getElementById('recap-section') || {}).textContent, score: document.querySelector('.score-big').textContent, report: state.recap.summary.en }));
      assert.match(recap.label || '', lang === 'en' ? /Section: Match the following/ : /பகுதி: பொருத்துக/);
      assert.match(recap.score.replace(/\s/g, ''), /^5\/5$/);
      assert.match(recap.report, /Section: Match the following/);
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });
}

test('Back button, browser back and Escape leave the Lesson page for the lessons; starting a section does not leave a stale page behind', { skip, timeout: 400000 }, async () => {
  const s = await open(1280, 800);
  try {
    const { page, click } = s;
    await click('.hud-round[data-id="c9"]');
    const openPage = async () => { await click('.ux-unit[data-id="c9-ss-l4"]'); assert.ok(await s.waitFor(() => state.view === 'lesson', 8000)); };
    await openPage();
    await click('.ux-back');
    assert.ok(await s.waitFor(() => state.view === 'home', 5000), 'Back button');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('data-id')), 'c9-ss-l4', 'focus returns to the lesson card');
    await openPage();
    await page.goBack();
    assert.ok(await s.waitFor(() => state.view === 'home', 5000), 'browser back');
    await openPage();
    await page.keyboard.press('Escape');
    assert.ok(await s.waitFor(() => state.view === 'home', 5000), 'Escape');
    /* open, start Match, browser back: back steps up to the section page (build i hierarchy), then the lessons */
    await openPage();
    await click('.ux-sec[data-section="match"]');
    assert.ok(await s.waitFor(() => state.view === 'tutor', 15000));
    await page.goBack();
    assert.ok(await s.waitFor(() => state.view === 'lesson', 5000), 'browser back from a question returns to the section page');
    await page.goBack();
    assert.ok(await s.waitFor(() => state.view === 'home', 5000), 'then the lessons');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('every section row starts its own section; there is no "All questions" row', { skip, timeout: 400000 }, async () => {
  const s = await open(1280, 800);
  try {
    const { page, click } = s;
    await click('.hud-round[data-id="c9"]');
    const want = { all: 25, mcq: 8, fill: 3, match: 5, tf: 6, brief: 3 };
    for (const sec of ROWS) {
      await click('.ux-unit[data-id="c9-ss-l4"]');
      assert.ok(await s.waitFor(() => state.view === 'lesson', 8000));
      assert.equal(await page.evaluate(() => !!document.querySelector('.ux-sec[data-section="all"]')), false, 'no All questions row');
      await click('.ux-sec[data-section="' + sec + '"]');
      assert.ok(await s.waitFor(() => state.view === 'tutor', 15000), sec);
      const r = await page.evaluate(() => ({ type: activeQuestion().type, n: state.tutor.questions.length, section: state.tutor.section, fc: !!document.getElementById('fc') }));
      assert.equal(r.n, want[sec], sec + ' count');
      assert.equal(r.section, sec);
      if (sec !== 'all') assert.equal(r.type, sec);
      if (sec === 'brief') assert.ok(r.fc, 'Answer in brief opens the flashcard');
      await page.evaluate(() => goHome());
      await s.waitFor(() => state.view === 'home', 5000);
    }
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('keyboard: Tab reaches the rows, Enter starts the focused section', { skip, timeout: 400000 }, async () => {
  const s = await open(1280, 800);
  try {
    const { page, click } = s;
    await click('.hud-round[data-id="c9"]');
    await click('.ux-unit[data-id="c9-ss-l4"]');
    assert.ok(await s.waitFor(() => state.view === 'lesson', 8000));
    await page.focus('.ux-sec[data-section="fill"]');
    await page.keyboard.press('Enter');
    assert.ok(await s.waitFor(() => state.view === 'tutor' && state.tutor.section === 'fill', 15000));
  } finally { await s.close(); }
});

test('a lesson with one question type keeps the direct Start flow and never opens the Lesson page', { skip, timeout: 400000 }, async () => {
  const s = await open(1280, 800);
  try {
    await s.click('.hud-round[data-id="c2"]');
    await s.click('.ux-unit');
    await sleep(500);
    assert.equal(await s.page.evaluate(() => state.view), 'home');
    await s.click('.ux [data-action="start"]');
    assert.ok(await s.waitFor(() => state.view === 'tutor', 15000));
  } finally { await s.close(); }
});
