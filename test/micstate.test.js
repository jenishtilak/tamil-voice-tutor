'use strict';
/* Build ac: the mic shows clearly different colours AND labels for each REAL state, everywhere (big mic stage,
   the top-bar toggle, the hands-free pill): idle grey outline, wake-only soft green outline, listening solid green
   with rings, speaking amber. A recogniser that has ended is never shown green. Light and dark, phone and laptop. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');

const lum = (rgb) => { const c = rgb.match(/\d+(\.\d+)?/g).slice(0, 3).map((v) => { v = +v / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
const rgb = (c) => c.match(/\d+(\.\d+)?/g).slice(0, 3).map((v) => Math.round(+v)).join(',');
const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };

for (const [w, h, size] of [[1280, 800, 'laptop'], [390, 844, 'phone']]) {
  for (const theme of ['light', 'dark']) {
    test('mic colours follow the real state (' + size + ', ' + theme + ')', { skip, timeout: 300000 }, async () => {
      const s = await launch(w, h, '?brain=0' + (theme === 'dark' ? '&dark=1' : ''));
      try {
        const { page } = s;
        await s.gate(); await sleep(500);
        await page.evaluate(() => { state.lang = 'en'; render(); });
        await page.addStyleTag({ content: '*, *::before { transition: none !important; }' }); /* read settled colours */
        await page.mouse.click(2, 2); await page.evaluate(() => wakeGesture()); /* the one tap (touch phones get no mouse event) */
        await sleep(1500);
        /* phones open the subject screen's own short recogniser first: that is real listening, so it shows green */
        if (await page.evaluate(() => !!state.subjRec)) assert.equal(await page.evaluate(() => document.body.dataset.mic), 'listen', 'screen recogniser shows listening');
        await page.evaluate(() => { if (state.subjRec) { subjStopVoice(); state.subjVoicePending = false; } wakeSchedule(50); });
        assert.ok(await s.waitFor(() => !!wake.rec && wake.recUp, 15000), 'wake recogniser up');
        const read = () => page.evaluate(() => {
          const m = document.querySelector('.ux-mic'); const cs = getComputedStyle(m); const t = document.getElementById('wake-toggle');
          let n = m.parentElement, bg = 'rgba(0, 0, 0, 0)'; while (n) { const c = getComputedStyle(n).backgroundColor; if (!/rgba\(\d+, \d+, \d+, 0\)|transparent/.test(c)) { bg = c; break; } n = n.parentElement; } /* the first painted ancestor */
          return { st: document.body.dataset.mic, bg: cs.backgroundColor, ink: cs.color, ring: cs.boxShadow, label: document.querySelector('.avvai-name').textContent, live: document.querySelector('.avvai-name').getAttribute('aria-live'), page: bg, toggle: t ? getComputedStyle(t).backgroundColor : '' };
        });
        const shot = (k) => page.screenshot({ path: '/workspace/hackathon/polish-ab/mic-' + k + '-' + size + '-' + theme + '.png' });
        /* wake-only */
        await sleep(400);
        let r = await read();
        assert.equal(r.st, 'wake'); assert.match(r.label, /Listening for “Hey Teacher”/); assert.equal(r.live, 'polite');
        assert.match(r.ring, /inset/, 'wake is an outline'); await shot('wake');
        /* full listening */
        await page.evaluate(() => wakeArm()); await sleep(700);
        r = await read();
        assert.equal(r.st, 'listen'); assert.equal(r.label, 'Listening…');
        assert.equal(rgb(r.bg), theme === 'dark' ? '47,163,107' : '24,122,77', 'solid green');
        assert.ok(ratio(r.bg, r.ink) >= 3, 'mic glyph contrast ' + ratio(r.bg, r.ink));
        assert.equal(rgb(r.toggle), rgb(r.bg), 'the top-bar toggle matches');
        await shot('listen');
        /* the teacher speaks */
        await page.evaluate(() => { wakeDisarm(); state.tutorSpeaking = true; }); await sleep(700);
        r = await read();
        assert.equal(r.st, 'speaking'); assert.equal(r.label, 'Teacher is speaking…');
        assert.equal(rgb(r.bg), theme === 'dark' ? '224,163,58' : '154,98,18', 'amber');
        assert.ok(ratio(r.bg, r.ink) >= 3, 'speaking glyph contrast');
        await shot('speaking');
        await page.evaluate(() => { state.tutorSpeaking = false; });
        assert.ok(await s.waitFor(() => !!wake.rec && wake.recUp, 15000), 'listening again after the teacher speaks');
        /* a recogniser that ended is never green, even while "armed" */
        await page.evaluate(() => { wake.armed = true; const x = wake.rec; x.running = false; x.onend && x.onend(); });
        await sleep(150);
        r = await read();
        assert.equal(r.st, 'idle', 'dead recogniser shows idle, not green');
        assert.match(r.bg, /rgba\(\d+, \d+, \d+, 0\)|transparent/, 'idle is an outline');
        assert.match(r.label, /Tap or say “Hey Teacher”/);
        assert.ok(ratio(r.ink, r.page) >= 4.5, 'idle glyph contrast on the page ' + ratio(r.ink, r.page) + ' ' + r.ink + ' on ' + r.page);
        await page.evaluate(() => { wake.on = false; wakeStopRec && wakeStopRec(); }); await sleep(300);
        await shot('idle');
        /* Tamil keeps the app's own words */
        await page.evaluate(() => { state.lang = 'ta'; render(); state.tutorSpeaking = true; }); await sleep(400);
        assert.equal(await page.evaluate(() => document.querySelector('.avvai-name').textContent), 'ஆசிரியர் பேசுகிறார்…');
        await page.evaluate(() => { state.tutorSpeaking = false; });
        assert.deepEqual(s.errors, []);
      } finally { await s.close(); }
    });
  }
}
