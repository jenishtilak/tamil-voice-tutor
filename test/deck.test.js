'use strict';
/* Build j, item 6: every question type is a deck card. Flip: fill-up and choose -> quiz, answer in brief ->
   shooter, true/false and match -> read-along. The eye shows the answer without starting anything. When the
   game ends the deck shows the next card; Back from a game returns to the deck, then the section page. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');

async function openAt(s, lang, type) {
  const { page } = s;
  await s.waitFor(() => typeof state !== 'undefined' && !!state.content, 60000);
  await page.evaluate((l) => { state.lang = l; state.greeted = true; state.part = 'History'; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); }, lang);
  await s.waitFor(() => state.view === 'lesson', 8000);
  await page.evaluate(() => startSection('all'));
  await s.waitFor(() => state.view === 'tutor' && !!state.tutor, 20000);
  await page.evaluate((ty) => {
    const qs = state.tutor.questions || tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions;
    const i = qs.findIndex((q) => q.type === ty);
    state.tutor.results = qs.slice(0, i).map(() => ({ stars: 0, skipped: true, matchedIds: [], missedIds: [] }));
    state.tutor.index = i; state.tutor.phase = 'ask'; state.tutor.attempt = 0;
    askCurrentQuestion();
  }, type);
  await s.waitFor(() => !!document.getElementById('fc') && !state.tutorSpeaking, 15000);
  await sleep(300);
}
const snap = (s) => s.page.evaluate(() => ({ idx: state.tutor && state.tutor.index, type: activeQuestion() && activeQuestion().type, stage: fcStage(state.tutor), fc: !!document.getElementById('fc'), back: !!document.querySelector('.fc.is-back'), study: !!document.querySelector('.lesson.is-study'), view: state.view }));

for (const lang of ['en', 'ta']) {
  test('deck (' + lang + '): every type renders as a card with its own front', { skip, timeout: 300000 }, async () => {
    const s = await launch(390, 844);
    try {
      for (const type of ['mcq', 'fill', 'match', 'tf', 'brief']) {
        await openAt(s, lang, type);
        const f = await s.page.evaluate(() => ({ opts: document.querySelectorAll('.fc-front .fc-opts li').length, blank: document.querySelectorAll('.fc-front .fc-blank').length, q: document.querySelector('.fc-front .fc-q').textContent, count: document.getElementById('fc-count').textContent, bar: !!document.querySelector('.fc-top .fc-bar i'), listen: !!document.querySelector('.fc-front [data-action="fc-listen"]'), peek: document.querySelectorAll('.fc-deck').length }));
        const st = await snap(s);
        assert.ok(st.fc && st.study && st.stage === 'study', type + ' card ' + JSON.stringify(st));
        assert.ok(f.bar && f.listen && f.peek === 2, type + ' header ' + JSON.stringify(f));
        if (type === 'mcq') assert.equal(f.opts, 4, 'choose shows A-D');
        if (type === 'tf') assert.equal(f.opts, 2, 'true/false shows True and False');
        if (type === 'fill') assert.equal(f.blank, 1, 'fill-up shows its blank as a line');
        if (type === 'match' || type === 'brief') assert.equal(f.opts, 0, 'only the question on the front');
        await s.page.evaluate(() => goHome());
        await sleep(300);
      }
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });

  test('deck (' + lang + '): flip launches the right mode, completion returns to the deck on the next card', { skip, timeout: 400000 }, async () => {
    const s = await launch(1280, 800);
    try {
      const { page } = s;
      /* choose -> quiz with A-D buttons; tapping the right one moves on to the next card, front up */
      await openAt(s, lang, 'mcq');
      let st0 = await snap(s);
      await s.click('[data-action="fc-launch"]');
      let st = await snap(s);
      assert.equal(st.stage, 'quiz');
      assert.equal(await page.evaluate(() => document.querySelectorAll('#opt-grid .opt-card').length), 4);
      assert.ok(await s.waitFor(() => window.__srs.some((x) => x.running), 4000), 'quiz mic opens');
      await page.evaluate(() => pickOption(activeQuestion().correct));
      assert.ok(await s.waitFor((i) => state.tutor.index === i + 1 && !!document.getElementById('fc') && fcStage(state.tutor) === 'study', 15000, st0.idx), 'next card after the quiz');
      /* fill -> quiz with the blank to say or type */
      await openAt(s, lang, 'fill');
      st0 = await snap(s);
      await s.click('[data-action="fc-launch"]');
      st = await snap(s);
      assert.equal(st.stage, 'quiz');
      assert.ok(await page.evaluate(() => !!document.getElementById('type-input')), 'type box for the blank');
      await page.evaluate(() => { const q = activeQuestion(); const i = document.getElementById('type-input'); i.value = q.answer[state.lang === 'en' ? 'en' : 'ta']; document.getElementById('type-form').dispatchEvent(new Event('submit', { cancelable: true, bubbles: true })); });
      assert.ok(await s.waitFor((i) => state.tutor.index === i + 1 && !!document.getElementById('fc'), 15000, st0.idx), 'next card after the fill-up');
      /* true/false -> read-along; Done goes to the next card */
      await openAt(s, lang, 'tf');
      st0 = await snap(s);
      await s.click('#fc-card');
      st = await snap(s);
      assert.equal(st.stage, 'read', 'tap flips true/false into read mode');
      assert.ok(await page.evaluate(() => document.querySelectorAll('#fc-a [data-rw]').length > 0 && !!document.querySelector('.fc.is-reading')));
      await s.click('[data-action="fc-readdone"]');
      assert.ok(await s.waitFor((i) => state.tutor.index === i + 1 && fcStage(state.tutor) === 'study', 10000, st0.idx), 'next card after read');
      /* match -> read-along; reading every word aloud finishes it */
      await openAt(s, lang, 'match');
      st0 = await snap(s);
      await s.say('flip');
      assert.ok(await s.waitFor(() => fcStage(state.tutor) === 'read', 4000), 'saying flip opens read mode');
      assert.ok(await s.waitFor(() => window.__srs.some((x) => x.running), 4000));
      const words = await page.evaluate(() => fcReadTokens(activeQuestion()).map((x) => x.w).join(' '));
      await s.say(words, false);
      assert.ok(await s.waitFor((i) => state.tutor.index === i + 1 && fcStage(state.tutor) === 'study', 8000, st0.idx), 'read-along done -> next card');
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });

  test('deck (' + lang + '): brief flips to the shooter; Back goes game -> deck -> section page', { skip, timeout: 300000 }, async () => {
    const s = await launch(1280, 800);
    try {
      const { page } = s;
      await s.waitFor(() => typeof state !== 'undefined' && !!state.content, 60000);
      await page.evaluate((l) => { state.lang = l; state.greeted = true; state.part = 'History'; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); }, lang);
      await s.waitFor(() => state.view === 'lesson', 8000);
      await page.evaluate(() => startSection('brief'));
      await s.waitFor(() => !!document.getElementById('fc'), 15000);
      await s.click('#fc-card');
      await s.click('[data-action="fc-flip"]');
      assert.ok(await s.waitFor(() => fcStage(state.tutor) === 'play' && !!document.getElementById('sh'), 6000), 'brief flips to the shooter');
      await s.click('.bar [data-action="home"]');
      assert.ok(await s.waitFor(() => state.view === 'tutor' && fcStage(state.tutor) === 'study' && !!document.getElementById('fc'), 5000), 'Back from the game -> deck');
      await s.click('.bar [data-action="home"]');
      assert.ok(await s.waitFor(() => state.view === 'lesson', 5000), 'Back from the deck -> section page');
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });

  test('deck (' + lang + '): the eye shows the answer without starting a game; a spoken option on the front is graded', { skip, timeout: 300000 }, async () => {
    const s = await launch(390, 844);
    try {
      const { page } = s;
      await openAt(s, lang, 'mcq');
      await s.click('[data-action="fc-reveal"]');
      const st = await snap(s);
      assert.ok(st.back && st.stage === 'study', 'answer side, still the deck ' + JSON.stringify(st));
      assert.equal(await page.evaluate(() => state.tutorSpeaking), false, 'nothing plays');
      assert.ok(await page.evaluate(() => document.querySelectorAll('#fc-a [data-rw]').length > 0), 'read-along words');
      /* next question: say the right option on the front */
      await page.evaluate(() => fcStep(1));
      await s.waitFor(() => !!document.getElementById('fc') && !state.tutorSpeaking && activeQuestion().type === 'mcq', 15000);
      assert.ok(await s.waitFor(() => state.recRunning && !state.tutorSpeaking, 8000));
      await sleep(2500); /* the echo guard ignores the first moments after the tutor's own voice */
      const i0 = await page.evaluate(() => state.tutor.index);
      const opt = await page.evaluate(() => { const q = activeQuestion(); return q.options[q.correct][state.lang === 'en' ? 'en' : 'ta']; });
      await s.say(opt);
      assert.ok(await s.waitFor((i) => state.tutor.index > i || state.tutor.phase === 'feedback' || (state.tutor.results[i] && state.tutor.results[i].stars >= 2), 10000, i0), 'spoken option graded from the front');
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });
}

test('reduced motion: flipping a deck card does not animate', { skip, timeout: 200000 }, async () => {
  const s = await launch(390, 844);
  try {
    await s.page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await s.page.reload({ waitUntil: 'load' });
    await openAt(s, 'en', 'tf');
    await s.click('#fc-card');
    assert.equal(await s.page.evaluate(() => !!document.querySelector('.fc-card.is-turning')), false);
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
