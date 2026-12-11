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
