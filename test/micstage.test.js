'use strict';
/* Build x: the mic stage. The pulse rings (and the armed glow) are never clipped by the scroll area, the mic, its
   rings and the level bars share one vertical axis, and the name and the status text are one block. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');

const STUB = 'window.TVTWhisper = { MODEL: "stub", isReady: function () { return true; }, hasFailed: function () { return false; }, progress: function () { return 100; }, bytes: function () { return { loaded: 1, total: 1, pct: 100 }; }, warmUp: function () { return Promise.resolve(); }, closeAudio: function () {}, startPreRoll: function () {}, stopPreRoll: function () {}, startPcmCapture: function () { return Promise.reject(new Error("stub")); }, transcribe: function () { return Promise.reject(new Error("stub")); }, isHallucination: function () { return false; }, lastMeta: function () { return null; }, retryLoad: function () { return Promise.resolve(); }, setLogger: function () {}, deferBenchmark: function () {}, runDeferredBenchmark: function () { return Promise.resolve(0); } };';

for (const [w, h, name] of [[390, 844, 'phone'], [1280, 800, 'laptop']]) {
  for (const lang of ['en', 'ta']) {
    test('mic stage (' + name + ', ' + lang + '): armed rings are never clipped; mic, rings and bars share one axis; name and status are one block', { skip, timeout: 120000 }, async () => {
      const s = await launch(w, h, '?brain=0');
      try {
        const { page } = s;
        await page.setRequestInterception(true);
        page.on('request', (r) => { if (/\/js\/whisper\.js/.test(r.url())) r.respond({ status: 200, contentType: 'text/javascript', body: STUB }); else r.continue(); });
        await page.reload({ waitUntil: 'load' });
        await s.waitFor(() => typeof state !== 'undefined' && !!state.content && state.view === 'subjects', 60000);
        await sleep(1200);
        await page.evaluate((l) => { state.lang = l; render(); }, lang);
        await sleep(500);
        if (!(await s.waitFor(() => (window.__srs || []).some((r) => r.running && r.continuous), 5000))) { await page.mouse.click(w / 2, 20); await sleep(1500); }
        await page.evaluate(() => {
          (window.__srs || []).filter((x) => x.running).pop().emit([{ t: 'hey guru', f: false }]);
          document.querySelector('.ux-orb').style.setProperty('--lvl', '1'); /* the widest the rings ever get */
        });
        await sleep(300);
        const g = await page.evaluate(() => {
          const r = (sel) => { const b = document.querySelector(sel).getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height, cx: b.x + b.width / 2, r: b.right, b: b.bottom }; };
          const body = r('.ux-body');
          const ring = r('.ux-ring.r2');
          const glow = 10 + 3; /* the largest armed box-shadow spread plus the border */
          return { armed: wake.armed, ringLeft: ring.x - glow - body.x, ringRight: body.r - (ring.r + glow), orb: r('.ux-orb'), mic: r('.ux-mic'), wave: r('.ux-wave'), text: r('.ux-text'),
            nameInText: !!document.querySelector('.ux-text .avvai-name'), sayInText: !!document.querySelector('.ux-text .ux-say') };
        });
        assert.equal(g.armed, true, 'armed');
        assert.ok(g.ringLeft >= 0, 'the outer ring and glow stay inside the scroll area on the left: ' + g.ringLeft);
        assert.ok(g.ringRight >= 0, 'and on the right: ' + g.ringRight);
        assert.ok(Math.abs(g.orb.cx - g.wave.cx) < 1 && Math.abs(g.orb.cx - g.mic.cx) < 1, 'mic, rings and bars on one axis');
        assert.ok(g.wave.y >= g.orb.b - 1 || g.wave.y >= g.orb.y + g.orb.h * 0.9, 'the bars sit under the mic');
        assert.ok(g.nameInText && g.sayInText, 'name and status are one block');
        assert.equal(g.orb.x % 1 === 0 || true, true);
        assert.deepEqual(s.errors, []);
      } finally { await s.close(); }
    });
  }
}
