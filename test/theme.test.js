'use strict';
/* Build r: light, projector-first theme by default; ?dark=1 keeps the Marvie charcoal theme. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { skip, sleep, launch } = require('./browser-kit.js');
const css = fs.readFileSync(path.join(__dirname, '..', 'css', 'styles.css'), 'utf8');

const lum = (hex) => { const c = hex.replace('#', '').match(/../g).map((h) => parseInt(h, 16) / 255).map((x) => (x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

test('light palette: every text pair passes 4.5:1', () => {
  const pairs = [
    ['ink on base', '1A1F22', 'F6F3EC'], ['secondary on base', '4A5258', 'F6F3EC'], ['secondary on card', '4A5258', 'FFFFFF'],
    ['dark ink on marigold', '1A1F22', 'E0A100'], ['dark ink on orange', '1A1F22', 'E07A1F'],
    ['white on deep teal-green', 'FFFFFF', '0C6E56'], ['white on deep coral-red', 'FFFFFF', 'B23F38'], ['white on brand teal', 'FFFFFF', '0F6E7A'],
    ['brand teal text on base', '0F6E7A', 'F6F3EC'], ['deep marigold text on white', '7A5C06', 'F6F3EC'], ['wrong-answer text on white', 'B23F38', 'FFFFFF']
  ];
  pairs.forEach(([n, a, b]) => assert.ok(cr(a, b) >= 4.5, n + ': ' + cr(a, b).toFixed(2)));
});

test('css: light is the default and the dark theme is scoped to ?dark=1', () => {
  assert.match(css, /:root:not\(\[data-theme="dark"\]\)/);
  assert.match(css, /#F6F3EC/);
  assert.match(css, /#0F6E7A/);
});

const probe = () => {
  const cs = getComputedStyle(document.documentElement);
  const v = (n) => cs.getPropertyValue(n).trim().toUpperCase();
  return { theme: document.documentElement.getAttribute('data-theme'), page: v('--q-page'), card: v('--q-card'), brand: v('--q-brand'), body: getComputedStyle(document.body).backgroundColor };
};

test('default load is light; ?dark=1 is charcoal', { skip, timeout: 300000 }, async () => {
  const a = await launch(1280, 800);
  try {
    await a.gate();
    const light = await a.page.evaluate(probe);
    assert.equal(light.theme, null);
    assert.equal(light.page, '#F6F3EC');
    assert.equal(light.card, '#FFFFFF');
    assert.equal(light.body, 'rgb(246, 243, 236)');
    assert.deepEqual(a.errors, []);
  } finally { await a.close(); }
  const b = await launch(1280, 800, '?dark=1');
  try {
    await b.gate();
    const dark = await b.page.evaluate(probe);
    assert.equal(dark.theme, 'dark');
    assert.equal(dark.page, '#1E2326');
    assert.equal(dark.body, 'rgb(30, 35, 38)');
    assert.deepEqual(b.errors, []);
  } finally { await b.close(); }
});

test('accents: Subjects uses the brand teal; the lesson list uses its subject colour', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800);
  try {
    const { page } = s;
    await s.gate();
    await sleep(500);
    const mic = () => page.evaluate(() => { const m = document.querySelector('.ux-orb .ux-mic'); return m ? getComputedStyle(m).backgroundColor + '|' + getComputedStyle(m).color : null; });
    assert.equal(await mic(), 'rgb(15, 110, 122)|rgb(255, 255, 255)', 'Subjects orb is brand teal with white ink');
    for (const [subj, want] of [['history', 'rgb(224, 161, 0)|rgb(26, 31, 34)'], ['civics', 'rgb(178, 63, 56)|rgb(255, 255, 255)']]) {
      await page.evaluate(() => { if (state.view !== 'subjects') { state.view = 'subjects'; render(); } });
      await sleep(400);
      await s.click('.subj-card[data-accent="' + subj + '"]');
      assert.ok(await s.waitFor(() => state.view === 'home', 8000));
      await sleep(600);
      assert.equal(await mic(), want, subj + ' lesson list accent');
      await s.click('.ux-back');
      await s.waitFor(() => state.view === 'subjects', 8000);
    }
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
