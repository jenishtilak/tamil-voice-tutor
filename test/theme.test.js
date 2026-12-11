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

/* Build s: the loading screen title kept the old cream ink and vanished on the light base. Check every visible
   text on the loading screen (and the toast) against its real background, in both themes. */
const auditContrast = () => {
  const parse = (s) => { const m = String(s).match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[,\s\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const over = (t, b) => { const a = t.a + b.a * (1 - t.a); return { r: (t.r * t.a + b.r * b.a * (1 - t.a)) / a, g: (t.g * t.a + b.g * b.a * (1 - t.a)) / a, b: (t.b * t.a + b.b * b.a * (1 - t.a)) / a, a }; };
  const lum = (c) => { const f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
  const bgOf = (el) => {
    const layers = [];
    let n = el;
    while (n && n.nodeType === 1) { const bc = parse(getComputedStyle(n).backgroundColor); if (bc && bc.a > 0) layers.push(bc); n = n.parentElement; }
    layers.push({ r: 255, g: 255, b: 255, a: 1 });
    let res = layers[layers.length - 1];
    for (let i = layers.length - 2; i >= 0; i--) res = over(layers[i], res);
    return res;
  };
  const out = [];
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg')) continue;
    const txt = [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent.trim()).join(' ').trim();
    if (!txt) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(el);
    if (cs.visibility === 'hidden') continue;
    let op = 1, n = el;
    while (n && n.nodeType === 1) { op *= parseFloat(getComputedStyle(n).opacity); n = n.parentElement; }
    if (op < 0.15) continue;
    const bg = bgOf(el);
    let fg = parse(cs.webkitTextFillColor && cs.webkitTextFillColor !== 'rgba(0, 0, 0, 0)' ? cs.webkitTextFillColor : cs.color);
    fg = over({ ...fg, a: fg.a * op }, bg);
    const fs = parseFloat(cs.fontSize), fw = parseInt(cs.fontWeight) || 400;
    const need = fs >= 24 || (fs >= 18.66 && fw >= 700) ? 3 : 4.5;
    const ratio = cr(fg, bg);
    out.push({ text: txt.slice(0, 40), cls: String(el.className), ratio: +ratio.toFixed(2), need, ok: ratio >= need });
  }
  return out;
};

for (const [theme, q] of [['light', '?paced=1'], ['dark', '?paced=1&dark=1']]) {
  for (const [w, h] of [[1280, 800], [390, 844]]) {
    test('loading screen text is AA-readable in the ' + theme + ' theme at ' + w + 'x' + h, { skip, timeout: 300000 }, async () => {
      const s = await launch(w, h, q);
      try {
        const { page } = s;
        assert.ok(await s.waitFor(() => !!document.getElementById('gate'), 30000), 'loading screen shows');
        await sleep(1200);
        const rows = await page.evaluate(auditContrast);
        assert.ok(rows.some((r) => /gate-title/.test(r.cls)), 'the title is on screen: ' + JSON.stringify(rows.map((r) => r.text)));
        const bad = rows.filter((r) => !r.ok);
        assert.deepEqual(bad, [], 'low contrast: ' + JSON.stringify(bad));
        await page.evaluate(() => toast('Saved'));
        await sleep(300);
        const t = (await page.evaluate(auditContrast)).find((r) => r.cls === 'toast');
        if (t) assert.ok(t.ok, 'toast contrast ' + JSON.stringify(t));
        assert.deepEqual(s.errors, []);
      } finally { await s.close(); }
    });
  }
}
