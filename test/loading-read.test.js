'use strict';
/* Build n: (1) the loading animation plays in full - bars paced, ticks shown - and only then fades into
   Subjects, with no blank frame in between. (2) Read mode shows an answer for every question of every lesson,
   English and Tamil; choose cards show their options with the right one marked. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');

test('loading animation: visible, paced, completes, then fades into Subjects (no blank frame)', { skip, timeout: 300000 }, async () => {
  const s = await launch(390, 844, '?paced=1');
  try {
    const { page } = s;
    await page.evaluate(() => { window.__frames = []; const t0 = performance.now(); const tick = () => { window.__frames.push({ t: Math.round(performance.now() - t0), v: state.view, gate: !!document.getElementById('gate'), subj: !!document.getElementById('subjects'), app: (document.getElementById('app').innerHTML || '').length }); requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    assert.ok(await s.waitFor(() => !!document.getElementById('gate'), 20000), 'the loading screen shows');
    const early = await page.evaluate(() => ({ stages: document.querySelectorAll('.tag.stage').length, pct: document.getElementById('gate-pct').textContent, start: !!document.getElementById('gate-start'), ring: !!document.querySelector('.reactor') }));
    assert.equal(early.stages, 3);
    assert.ok(early.ring && !early.start);
    await sleep(1500);
    const mid = await page.evaluate(() => ({ pct: parseInt(document.getElementById('gate-pct').textContent, 10), done: document.querySelectorAll('.tag.stage.is-done').length, view: state.view }));
    assert.equal(mid.view, 'gate', 'still loading at 1.5 s');
    assert.ok(mid.pct < 100, 'mid-load ' + mid.pct);
    assert.ok(await s.waitFor(() => state.view === 'gate' && document.querySelectorAll('.tag.stage.is-done').length === 3 && document.getElementById('gate-pct').textContent === '100%', 200000), 'all three stages tick to done');
    assert.ok(await s.waitFor(() => state.view === 'subjects', 8000), 'then Subjects');
    const f = await page.evaluate(() => window.__frames);
    const firstSubj = f.findIndex((x) => x.subj);
    const lastGate = f.map((x) => x.gate).lastIndexOf(true);
    assert.ok(firstSubj > lastGate, 'gate gone before Subjects');
    const blank = f.slice(lastGate + 1, firstSubj + 1).filter((x) => !x.gate && !x.subj && x.app < 50);
    assert.equal(blank.length, 0, 'no frame with an empty app between the two');
    const gateMs = f[lastGate].t - f.find((x) => x.gate).t;
    assert.ok(gateMs >= 3000, 'the animation ran for ' + gateMs + ' ms');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

for (const lang of ['en', 'ta']) {
  test('read mode (' + lang + '): every question of every lesson has a non-empty answer; choose shows its options with the answer marked', { skip, timeout: 200000 }, async () => {
    const s = await launch(390, 844);
    try {
      const { page } = s;
      await s.waitFor(() => typeof state !== 'undefined' && !!state.content, 60000);
      const bad = await page.evaluate((l) => {
        state.lang = l;
        const out = [];
        let n = 0;
        state.content.classes.forEach((c) => c.subjects.forEach((sub) => sub.lessons.forEach((lesson) => lesson.questions.forEach((q) => {
          n += 1;
          const segs = fcSegments(q);
          const text = segs.map((p) => t(p.full)).join(' ').replace(/\s+/g, ' ').trim();
          const html = fcReadWordsHtml({ brief: { hit: [] }, fc: { mem: {} } }, q, false);
          if (!text || (html.match(/data-rw=/g) || []).length === 0) out.push(q.id + ' empty');
          if (q.type === 'mcq' && !new RegExp('^' + TVTExercise.letterOf(q.correct, l === 'en' ? 'en' : 'ta').replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\) ').test(text)) out.push(q.id + ' no letter: ' + text);
          if (q.type === 'fill' && /_{2,}/.test(text)) out.push(q.id + ' blank not filled');
          if (q.type === 'match' && text.indexOf('\u2192') < 0) out.push(q.id + ' no pair');
        }))));
        return { n, out };
      }, lang);
      assert.ok(bad.n > 500, 'checked ' + bad.n);
      assert.deepEqual(bad.out, []);
      await page.evaluate((l) => { state.lang = l; state.greeted = true; state.part = 'History'; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); }, lang);
      await s.waitFor(() => state.view === 'lesson', 8000);
      await page.evaluate(() => startSection('mcq'));
      await s.waitFor(() => !!document.getElementById('fc'), 15000);
      await s.click('[data-action="fc-reveal"]');
      const r = await page.evaluate(() => ({ opts: document.querySelectorAll('.fc-back .fc-opts-back li').length, right: document.querySelectorAll('.fc-back .fc-opts-back li.is-right').length, tick: document.querySelectorAll('.fc-back .fc-opts-back li.is-right .fc-tick svg').length, words: document.querySelectorAll('#fc-a [data-rw]').length, text: document.getElementById('fc-a').textContent.trim() }));
      assert.deepEqual([r.opts, r.right, r.tick], [4, 1, 1]);
      assert.ok(r.words > 0 && /^\S+\) /.test(r.text), 'read-along words start with the letter: ' + r.text);
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });
}
