'use strict';
/* Build g redesign: voice lesson pick, inlined Lucide icons with licence, no emoji UI icons, palette rules. */
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const app = read('js/app.js');
const css = read('css/styles.css');

function pickFn() {
  const a = app.indexOf('function lessonTopic');
  const b = app.indexOf('function setPickSay');
  return new Function(app.slice(a, b) + ';return parseVoicePick;')();
}

test('a spoken class and subject picks the lesson; class alone picks the class', () => {
  const parse = pickFn();
  const content = JSON.parse(read('data/content.json'));
  assert.deepEqual(parse('Class 9 History', content), { classId: 'c9', lessonId: 'c9-ss-l4' });
  assert.deepEqual(parse('class nine history', content), { classId: 'c9', lessonId: 'c9-ss-l4' });
  assert.deepEqual(parse('வகுப்பு 9 வரலாறு', content), { classId: 'c9', lessonId: 'c9-ss-l4' });
  assert.deepEqual(parse('9th standard constitution', content), { classId: 'c9', lessonId: 'c9-ss-l2' });
  assert.deepEqual(parse('ஒன்பதாம் வகுப்பு', content), { classId: 'c9', lessonId: '' });
  assert.deepEqual(parse('class 5 science', content), { classId: 'c5', lessonId: 'c5-sci-l1' });
  assert.equal(parse('hello', content), null);
  assert.equal(parse('class 12', content), null);
});

test('Lucide icons are inlined with the ISC licence and load before app.js', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('js/lucide.js') > 0 && html.indexOf('js/lucide.js') < html.indexOf('js/app.js'));
  assert.doesNotMatch(html, /unpkg|jsdelivr|cdn\./i);
  assert.match(read('LICENSES/lucide-ISC.txt'), /ISC License/);
  const L = require(path.join(root, 'js/lucide.js'));
  ['mic', 'rocket', 'heart', 'star', 'check', 'skip-forward', 'lightbulb'].forEach((n) => assert.ok(L.icons[n], n));
});

test('no emoji are used as UI icons in the app', () => {
  assert.doesNotMatch(app, /[\u{1F300}-\u{1FAFF}\u{2764}\u{2728}\u{2B50}\u{274C}]/u);
});

test('palette: dark chalkboard base with paper cards, no purple, no glassmorphism in the build g block', () => {
  const g = css.slice(css.indexOf('Build g design system'));
  assert.match(g, /--paper: #f7f3ea/);
  assert.match(g, /--board: #24423a/);
  assert.match(g, /--accent: #c8553d/);
  assert.match(g, /--night: #14201c/);
  assert.match(g, /color-scheme: dark/);
  assert.doesNotMatch(g, /backdrop-filter|#7a5cff|#4b2fd0|purple/i);
  assert.match(g, /prefers-reduced-motion: reduce/);
});

/* Build h: loading checklist contrast (AA 4.5:1) and the flashcard deck. */
function lum(hex) {
  const c = hex.replace('#', '').match(/../g).map((x) => parseInt(x, 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4)));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

test('loading checklist: done, pending and active rows are ink on a light row, AA 4.5:1, with a calm-green tick', () => {
  const h = css.slice(css.indexOf('Build h: readable loading checklist'));
  const rule = (sel) => { const i = h.indexOf(sel + ' {'); assert.ok(i >= 0, sel); return h.slice(i, h.indexOf('}', i)); };
  const val = (block, prop) => { const m = block.match(new RegExp('(?:^|[;{ ]\\s*)' + prop + ':\\s*(#[0-9a-fA-F]{6})')); return m && m[1]; };
  const done = rule('.tag.stage.is-done');
  assert.equal(val(done, 'color'), '#1f2a2e');
  assert.equal(val(done, 'background'), '#e4f0e8');
  assert.ok(contrast('#1f2a2e', '#e4f0e8') >= 4.5);
  const tick = rule('.tag.stage.is-done em > span:last-child');
  assert.ok(contrast(val(tick, 'color'), '#e4f0e8') >= 4.5, 'tick contrast');
  const pending = rule('.tag.stage');
  assert.ok(contrast(val(pending, 'color'), '#efe8da') >= 4.5, 'pending contrast');
  const active = rule('.tag.stage.is-active');
  assert.ok(contrast(val(active, 'color'), '#efe8da') >= 4.5, 'active contrast');
  assert.ok(css.lastIndexOf('.tag.stage.is-done { background: #e4f0e8') > css.indexOf('.tag.stage.is-done {'), 'the readable rule comes last');
});

test('flashcard deck: front shows the question, an eye reveals the answer, read-along words are marked', () => {
  assert.match(app, /data-action="fc-reveal"/);
  assert.match(app, /data-action="fc-turn"/);
  assert.match(app, /data-action="fc-prev"/);
  assert.match(app, /data-action="fc-nextcard"/);
  assert.match(app, /data-rw="/);
  assert.match(app, /function fcReadFeed/);
  assert.match(app, /TVTShooter\.listen\(tx, from, words/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{\s*\.fc-face/);
  const L = require(path.join(root, 'js/lucide.js'));
  assert.ok(L.icons.eye && L.icons.hand);
});

test('read-along: spoken words light up in order, skipped words are caught by a small lookahead, and it never gets stuck', async () => {
  const puppeteer = (() => { try { return require('/workspace/hackathon/mic-tap-check/node_modules/puppeteer-core'); } catch (e) { return null; } })();
  if (!puppeteer || !fs.existsSync('/usr/bin/google-chrome')) return;
  const http = require('http');
  const server = http.createServer((req, res) => {
    const f = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html'));
    fs.readFile(f, (err, data) => { if (err) { res.writeHead(404); res.end(); return; } res.writeHead(200, { 'content-type': f.endsWith('.js') ? 'text/javascript' : f.endsWith('.css') ? 'text/css' : f.endsWith('.json') ? 'application/json' : 'text/html' }); res.end(data); });
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const browser = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
  try {
    const page = await browser.newPage();
    await page.goto('http://127.0.0.1:' + server.address().port + '/index.html', { waitUntil: 'load' });
    const waitFor = async (fn, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await page.evaluate(fn).catch(() => false)) return true; await new Promise((r) => setTimeout(r, 80)); } return false; };
    assert.ok(await waitFor(() => typeof state !== 'undefined' && !!state.content, 60000));
    await page.evaluate(() => { chooseClass('c9'); chooseLesson('c9-ss-l4'); startSection('brief'); });
    assert.ok(await waitFor(() => !!document.getElementById('fc'), 15000));
    assert.equal(await page.evaluate(() => !!state.tutor.fc.back), false, 'starts on the front');
    await page.evaluate(() => fcTurn(true));
    assert.ok(await waitFor(() => !!state.tutor.fc.back, 3000), 'the card turns to the answer');
    const words = await page.evaluate(() => fcReadTokens(activeQuestion()).map((x) => x.w));
    await page.evaluate((w) => { state.tutor.fc.read = { lit: {}, cur: {} }; fcReadFeed(w.slice(0, 3).join(' '), 'a', false, null); }, words);
    const first = await page.evaluate(() => document.querySelectorAll('#fc-a .is-read').length);
    assert.ok(first >= 2, 'the first spoken words are lit: ' + first);
    /* skip a word: the next words still move the highlight on */
    await page.evaluate((w) => { fcReadFeed(w.slice(4, 7).join(' '), 'b', true, null); }, words);
    const after = await page.evaluate(() => document.querySelectorAll('#fc-a .is-read').length);
    assert.ok(after > first, 'a skipped word does not stop the read-along: ' + first + ' -> ' + after);
    /* unrelated speech changes nothing and does not throw */
    await page.evaluate(() => { fcReadFeed('banana zebra', 'c', true, null); });
    assert.equal(await page.evaluate(() => document.querySelectorAll('#fc-a .is-read').length), after);
    /* arrow keys move to the next card and back */
    await page.keyboard.press('ArrowRight');
    assert.ok(await waitFor(() => fcCardNumber(state.tutor, activeQuestion()).n === 2, 3000), 'ArrowRight goes to the next card');
    await page.keyboard.press('ArrowLeft');
    assert.ok(await waitFor(() => fcCardNumber(state.tutor, activeQuestion()).n === 1, 3000), 'ArrowLeft goes back');
  } finally { await browser.close(); server.close(); }
});
