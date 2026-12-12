'use strict';
/* Build n: Phosphor duotone study icons (MIT) on the Subjects cards and the section rows; Lucide stays for controls. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.join(__dirname, '..');
const { skip, launch } = require('./browser-kit.js');

test('licences: Phosphor MIT text and the credits line; icons inlined (no CDN)', () => {
  const lic = fs.readFileSync(path.join(root, 'LICENSES/phosphor-MIT.txt'), 'utf8');
  assert.match(lic, /MIT License/);
  assert.match(lic, /Phosphor Icons/);
  const js = fs.readFileSync(path.join(root, 'js/phosphor.js'), 'utf8');
  assert.match(js, /MIT License/);
  assert.doesNotMatch(js, /https?:\/\/(?!phosphoricons\.com|github\.com)/);
  assert.match(fs.readFileSync(path.join(root, 'index.html'), 'utf8'), /js\/phosphor\.js\?v=/);
});

test('Subjects cards and section rows use the duotone icons; contrast of the icon on its tile', { skip, timeout: 300000 }, async () => {
  const s = await launch(390, 844);
  try {
    const { page } = s;
    await s.gate();
    const subj = await page.evaluate(() => [...document.querySelectorAll('.subj-card')].map((c) => !!c.querySelector('.subj-ico svg.pi') && c.querySelectorAll('.subj-ico svg.pi [opacity]').length > 0));
    assert.ok(subj.length === 4 && subj.every(Boolean), 'every subject card has a duotone icon: ' + subj.length);
    assert.match(await page.evaluate(() => document.querySelector('.subj-credits').textContent), /Phosphor Icons \(MIT\)/);
    await page.evaluate(() => { state.part = 'History'; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); });
    await s.waitFor(() => state.view === 'lesson', 8000);
    const rows = await page.evaluate(() => [...document.querySelectorAll('.ux-secs .ux-sec')].map((r) => !!r.querySelector('.ux-ico svg.pi')));
    assert.equal(rows.length, 7);
    assert.ok(rows.every(Boolean));
    const col = await page.evaluate(() => { const i = document.querySelector('.ux-ico'); return [getComputedStyle(i).color, getComputedStyle(i).backgroundColor]; });
    const lum = (c) => { const m = c.match(/\d+/g).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]; };
    const [a, b] = [lum(col[0]), lum(col[1])].sort((x, y) => y - x);
    assert.ok((a + 0.05) / (b + 0.05) >= 3, 'icon contrast on tile ' + col);
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
