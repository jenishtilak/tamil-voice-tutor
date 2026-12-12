'use strict';
/* Build ab: the 8px grid. On the main screens, at 390 and 1280, every padding, margin and gap is a multiple of 8.
   4px is allowed only for icon-to-label gaps (gap) and the inset of the language switch. Auto-centring margins
   (left = right) are not spacing choices and are skipped. Also: the phone top bar stays on one row in Tamil, the
   sideways chip row shows a fade + arrow hint, Back is the one route to Subjects (no duplicate chip), and the
   hands-free pill never covers My progress or a bottom button. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');

const SCREENS = {
  subjects: 'showSubjects()',
  list: "chooseSubject('Civics')",
  lesson: "chooseSubject('History'); chooseLesson('c9-ss-l4'); openLessonPage()",
  tutor: "chooseSubject('History'); chooseLesson('c9-ss-l4'); startLesson()",
  progress: 'showProgress()',
};

function scan() {
  const out = [];
  const props = ['paddingTop', 'paddingRight', 'paddingBottom', 'paddingLeft', 'marginTop', 'marginRight', 'marginBottom', 'marginLeft', 'rowGap', 'columnGap'];
  document.querySelectorAll('#app *').forEach((e) => {
    if (e.closest('svg') || e.getClientRects().length === 0) return;
    const cs = getComputedStyle(e);
    if (cs.display === 'inline') return; /* marks inside a sentence (blanks, ticks) are typography, not layout */
    const centred = parseFloat(cs.marginLeft) === parseFloat(cs.marginRight) && parseFloat(cs.marginLeft) > 32;
    props.forEach((p) => {
      const v = Math.abs(parseFloat(cs[p]));
      if (!v || v % 8 === 0) return;
      if (/^margin(Left|Right)$/.test(p) && (centred || e.matches('.fc-tick'))) return; /* margin:auto pushes, not spacing */
      if (v === 4 && (/Gap$/.test(p) || e.closest('.lang'))) return;
      out.push((typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/).join('.') : e.tagName.toLowerCase()) + ' ' + p + '=' + cs[p]);
    });
  });
  return [...new Set(out)];
}

for (const [w, h] of [[390, 844], [1280, 800]]) {
  for (const lang of ['en', 'ta']) {
    test('8px grid on the main screens at ' + w + 'x' + h + ' (' + lang + ')', { skip, timeout: 300000 }, async () => {
      const s = await launch(w, h, '?brain=0&wake=0');
      try {
        const { page } = s;
        await s.gate(); await sleep(400);
        await page.evaluate((l) => { state.lang = l; render(); }, lang);
        for (const [k, f] of Object.entries(SCREENS)) {
          await page.evaluate(f); await sleep(800);
          const bad = await page.evaluate(scan);
          assert.deepEqual(bad, [], k + ' at ' + w + ' ' + lang + ': off-grid spacing ' + bad.join(', '));
          /* the top bar is one row: every control in it shares one line */
          const rows = await page.evaluate(() => { const top = document.querySelector('.ux-top, .bar'); if (!top) return 1; const kids = [...top.querySelectorAll('button, .lang, .ux-brand')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().width > 0); const cs = kids.map((e) => { const r = e.getBoundingClientRect(); return (r.top + r.bottom) / 2; }).sort((a, b) => a - b); let n = cs.length ? 1 : 0; for (let i = 1; i < cs.length; i++) if (cs[i] - cs[i - 1] > 20) n++; return n; });
          assert.ok(rows <= 1 || w >= 900, k + ' top bar on one row at ' + w + ' ' + lang + ' (rows ' + rows + ')');
        }
        assert.deepEqual(s.errors, []);
      } finally { await s.close(); }
    });
  }
}

test('phone: chip row hints it scrolls; no duplicate Subjects chip; the hands-free pill never covers My progress or a bottom button', { skip, timeout: 300000 }, async () => {
  const s = await launch(390, 844, '?brain=0');
  try {
    const { page } = s;
    await s.gate(); await sleep(400);
    await page.evaluate(() => { chooseSubject('Civics'); }); await sleep(800);
    const chip = await page.evaluate(() => ({ dup: !!document.querySelector('.ux-chip-all'), more: !!document.querySelector('.ux-switch-wrap.is-more'), arrow: getComputedStyle(document.querySelector('.ux-switch-more')).display }));
    assert.deepEqual(chip, { dup: false, more: true, arrow: 'block' }, 'fade + arrow on an overflowing chip row');
    await page.evaluate(() => { const n = document.querySelector('.ux-switch'); n.scrollLeft = n.scrollWidth; n.dispatchEvent(new Event('scroll')); }); await sleep(300);
    assert.equal(await page.evaluate(() => !!document.querySelector('.ux-switch-wrap.is-more')), false, 'the hint goes at the end of the row');
    for (const [k, f] of Object.entries(SCREENS)) {
      await page.evaluate(f); await sleep(900);
      await page.evaluate(() => { wakeLivePaint(); });
      const hit = await page.evaluate(() => {
        const pill = document.getElementById('wake-live');
        if (!pill || !pill.getClientRects().length) return [];
        const p = pill.getBoundingClientRect();
        return [...document.querySelectorAll('.pg-entry, .ux-btn, .ux-start, [data-action="start"], .bar-bottom button, .fc-actions button, .tutor-actions button')].filter((e) => e.getClientRects().length).map((e) => ({ c: e.className, r: e.getBoundingClientRect() }))
          .filter((x) => x.r.left < p.right && x.r.right > p.left && x.r.top < p.bottom && x.r.bottom > p.top).map((x) => x.c);
      });
      assert.deepEqual(hit, [], k + ': the pill covers ' + hit.join(', '));
    }
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
