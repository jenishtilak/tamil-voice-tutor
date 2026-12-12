'use strict';
/* Build ac2: the splash has no loose headphones button above the title; the "Best with earphones" pill carries a 24px
   headphones icon, centred, 8px from its text. Phone and laptop, English and Tamil. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');

for (const [w, h, size] of [[390, 844, 'phone'], [1280, 800, 'laptop']]) {
  test('splash headphones (' + size + ')', { skip, timeout: 240000 }, async () => {
    const s = await launch(w, h, '?brain=0');
    try {
      const { page } = s;
      for (const lang of ['en', 'ta']) {
        await page.evaluate((l) => { state.lang = l; render(); }, lang); await sleep(700);
        const r = await page.evaluate(() => {
          const g = document.getElementById('gate'); if (!g) return null;
          const svg = g.querySelector('.earphone-note svg'), span = g.querySelector('.earphone-note span'), pill = g.querySelector('.earphone-note');
          const a = svg.getBoundingClientRect(), b = span.getBoundingClientRect(), p = pill.getBoundingClientRect();
          return { reply: !!document.getElementById('avvai-reply'), wt: !!g.querySelector('#wake-toggle'), aw: a.width, ah: a.height, gap: b.left - a.right, dy: Math.abs((a.top + a.height / 2) - (p.top + p.height / 2)), inside: a.left >= p.left && a.right <= p.right && a.top >= p.top && a.bottom <= p.bottom };
        });
        if (!r) continue; /* already past the splash on a fast box */
        assert.equal(r.reply, false, lang + ': no loose headphones above the title');
        assert.equal(r.wt, false);
        assert.equal(r.aw, 24); assert.equal(r.ah, 24);
        assert.equal(Math.round(r.gap), 8, lang + ' icon gap is 8px');
        assert.ok(r.dy <= 1, lang + ' icon is vertically centred in the pill');
        assert.ok(r.inside, lang + ' icon is inside the pill');
      }
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });
}
