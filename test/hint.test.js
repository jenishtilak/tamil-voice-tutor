'use strict';
/* Build ac: the mic status hint ("Tap or say “Hey Teacher”" / "Listening…" / "Teacher is speaking…") is visible and
   in view on EVERY screen, EN and TA, phone and laptop: the big mic stage where there is one, otherwise a compact
   mic + label right under the top bar that never overlaps content. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');

const SCREENS = {
  subjects: 'showSubjects()',
  list: "chooseSubject('Civics')",
  lesson: "chooseSubject('History'); chooseLesson('c9-ss-l4'); openLessonPage()",
  tutor: "chooseSubject('History'); chooseLesson('c9-ss-l4'); startLesson()",
  quiz: "chooseSubject('History'); chooseLesson('c9-ss-l4'); state.view = 'lesson'; startQuiz()",
  blaster: "chooseSubject('History'); chooseLesson('c9-ss-l4'); startBlaster('c9-ss-l4')",
  spell: "chooseSubject('History'); chooseLesson('c9-ss-l4'); startSpell()",
  progress: 'showProgress()',
};
const LABEL = /Tap or say “Hey Teacher”|Listening|Teacher is speaking|Tap once|ஹே டீச்சர்|கேட்கிறது|ஆசிரியர் பேசுகிறார்|தட்டுங்கள்/;

for (const [w, h] of [[390, 844], [1280, 800]]) {
  for (const lang of ['en', 'ta']) {
    test('the mic hint is visible on every screen at ' + w + 'x' + h + ' (' + lang + ')', { skip, timeout: 400000 }, async () => {
      const s = await launch(w, h, '?brain=0');
      try {
        const { page } = s;
        await s.gate(); await sleep(400);
        await page.evaluate((l) => { state.lang = l; render(); }, lang);
        for (const [k, f] of Object.entries(SCREENS)) {
          await page.evaluate('navTearDown && navTearDown(navLevel()); ' + f); await sleep(900);
          const r = await page.evaluate(() => {
            const el = [...document.querySelectorAll('.avvai-name, .mic-strip-t')].find((e) => e.getClientRects().length);
            if (!el) return { ok: false, why: 'missing' };
            const b = el.getBoundingClientRect();
            const strip = document.getElementById('mic-strip');
            let overlap = '';
            if (strip) { const sb = strip.getBoundingClientRect(); const hit = [...document.querySelectorAll('#app button, #app h1, #app h2, #app p')].filter((e) => !strip.contains(e) && e.getClientRects().length).find((e) => { const r = e.getBoundingClientRect(); return r.left < sb.right - 1 && r.right > sb.left + 1 && r.top < sb.bottom - 1 && r.bottom > sb.top + 1; }); overlap = hit ? hit.className || hit.tagName : ''; }
            return { ok: b.width > 0 && b.top >= 0 && b.bottom <= innerHeight && b.left >= 0 && b.right <= innerWidth + 1, text: el.textContent, box: [Math.round(b.top), Math.round(b.bottom)], overlap, mic: !!(strip ? strip.querySelector('.mic-strip-btn') : document.querySelector('.ux-mic')) };
          });
          assert.ok(r.ok, k + ': the hint is in view ' + JSON.stringify(r));
          assert.match(r.text, LABEL, k + ': hint text ' + r.text);
          assert.equal(r.overlap, '', k + ': the compact hint overlaps ' + r.overlap);
          assert.ok(r.mic, k + ': a mic button sits with the hint');
        }
        assert.deepEqual(s.errors, []);
      } finally { await s.close(); }
    });
  }
}
