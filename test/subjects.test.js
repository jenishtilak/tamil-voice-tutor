'use strict';
/* Build j, item 8: Subjects is the first screen. Four cards (History, Geography, Civics, Economics) with
   the real imported lessons; voice picks a subject (fuzzy, English and Tamil), tap works too, a miss gets a
   gentle re-prompt, and Back steps up: lesson page -> lessons -> Subjects. */
const test = require('node:test');
const assert = require('node:assert/strict');
const content = require('../data/content.json');
const { skip, sleep, launch } = require('./browser-kit.js');

const ss = content.classes.find((c) => c.id === 'c9').subjects.find((s) => s.id === 'ss');

test('every part has real lessons; imported ones name their StudyBuddy source', () => {
  for (const part of ['History', 'Geography', 'Civics', 'Economics']) {
    const list = ss.lessons.filter((l) => l.part === part);
    assert.ok(list.length >= 5, part + ' ' + list.length);
  }
  ss.lessons.filter((l) => l.id.startsWith('c9-ss-sb-')).forEach((l) => {
    assert.match(l.source.from, /lessons\.json document [a-z0-9]+/);
    assert.equal(l.enOnly, true);
  });
  assert.ok(!JSON.stringify(content).includes('adminSecret'));
});

for (const [w, h, lang] of [[390, 844, 'en'], [1280, 800, 'ta']]) {
  test('Subjects (' + lang + ', ' + w + 'x' + h + '): 4 cards, spoken once, fuzzy voice, tap, re-prompt, Back chain', { skip, timeout: 400000 }, async () => {
    const s = await launch(w, h);
    try {
      const { page } = s;
      await page.evaluate((l) => { state.lang = l; }, lang);
      await s.gate();
      await page.evaluate(() => render());
      const info = await page.evaluate(() => ({
        cards: [...document.querySelectorAll('.subj-card')].map((c) => ({ part: c.dataset.part, dis: c.disabled, svg: !!c.querySelector('svg'), w: c.getBoundingClientRect().width, top: Math.round(c.getBoundingClientRect().top) })),
        title: document.getElementById('subj-title').textContent,
        scroll: document.scrollingElement.scrollHeight - innerHeight
      }));
      assert.deepEqual(info.cards.map((c) => c.part), ['History', 'Geography', 'Civics', 'Economics']);
      assert.ok(info.cards.every((c) => !c.dis && c.svg));
      assert.equal(info.title, lang === 'en' ? 'Which subject do you want to study?' : 'எந்தப் பாடத்தைப் படிக்க விரும்புகிறீர்கள்?');
      const rows = new Set(info.cards.map((c) => c.top)).size;
      assert.equal(rows, w < 1024 ? 2 : 1, 'layout rows ' + JSON.stringify(info.cards));
      /* no Start gate: silent until the first tap, with a calm hint */
      assert.equal(await page.evaluate(() => !!document.getElementById('gate-start')), false, 'no Start button');
      assert.equal((await page.evaluate(() => (window.__said || []).length)), 0, 'nothing spoken before a tap');
      assert.equal(await page.evaluate(() => !!state.subjRec), false, 'mic is not opened before a tap');
      assert.match(await page.evaluate(() => document.getElementById('subj-say').textContent), lang === 'en' ? /Tap a subject, or the mic to talk/ : /தட்டுங்கள்/);
      assert.equal(await page.evaluate(() => !!document.querySelector('[data-action="subj-type"]')), true, 'Type mode stays reachable');
      /* the first tap (the mic) unlocks audio and the mic */
      await s.click('#subj-mic');
      /* spoken once, gently */
      assert.ok(await s.waitFor(() => (window.__said || []).filter((t) => /Which subject|எந்தப் பாடத்தை/.test(t)).length === 1, 8000), 'heading spoken');
      assert.ok(await s.waitFor(() => !!state.subjRec, 8000), 'mic listens');
      /* nothing useful heard: gentle re-prompt, still on Subjects, still listening */
      await s.say('umm hello');
      assert.ok(await s.waitFor(() => /catch|கேட்கவில்லை/.test(document.getElementById('subj-say').textContent), 3000), 're-prompt');
      assert.equal(await page.evaluate(() => state.view), 'subjects');
      assert.ok(await s.waitFor(() => !!state.subjRec, 5000), 'listening again');
      /* ambiguous: asks which */
      await s.say(lang === 'en' ? 'history or civics' : 'வரலாறு அல்லது குடிமையியல்');
      assert.ok(await s.waitFor(() => /or|அல்லது/.test(document.getElementById('subj-say').textContent) && state.view === 'subjects', 3000), 'ambiguous asks which');
      /* tap the mic again, say geography (interim result is enough) */
      await s.click('#subj-mic');
      assert.ok(await s.waitFor(() => !!state.subjRec, 5000));
      await s.say(lang === 'en' ? 'geography' : 'புவியியல்', false);
      assert.ok(await s.waitFor(() => state.view === 'home' && state.part === 'Geography', 4000), 'voice opens Geography');
      const lessons = await page.evaluate(() => [...document.querySelectorAll('.lesson-card')].map((c) => locateLesson(c.dataset.id).lesson.part));
      assert.ok(lessons.length >= 5 && lessons.every((p) => p === 'Geography'), JSON.stringify(lessons));
      /* lesson page -> Back -> lessons -> Back -> Subjects */
      await s.click('.lesson-card[data-id="c9-ss-sb-g1"]');
      assert.ok(await s.waitFor(() => state.view === 'lesson', 5000));
      await s.click('.lp-back');
      assert.ok(await s.waitFor(() => state.view === 'home', 5000), 'Back to lessons');
      await s.click('.part-back');
      assert.ok(await s.waitFor(() => state.view === 'subjects', 5000), 'Back to Subjects');
      /* tap works; browser back from a lesson page steps up the same way */
      await s.click('.subj-card[data-part="Civics"]');
      assert.ok(await s.waitFor(() => state.view === 'home' && state.part === 'Civics', 5000), 'tap opens Civics');
      await s.click('.lesson-card[data-id="c9-ss-sb-c1"]');
      assert.ok(await s.waitFor(() => state.view === 'lesson', 5000));
      await page.goBack();
      assert.ok(await s.waitFor(() => state.view === 'home', 5000), 'browser back to lessons');
      await page.goBack();
      assert.ok(await s.waitFor(() => state.view === 'subjects', 5000), 'browser back to Subjects');
      assert.equal(await page.evaluate(() => (window.__said || []).filter((t) => /Which subject|எந்தப் பாடத்தை/.test(t)).length), 1, 'the heading is not repeated');
      /* fuzzy matcher */
      const m = await page.evaluate(() => ['eco', 'civic', 'geo', 'histry', 'economy', 'பொருளியல்', 'குடிமையியல்', 'வரலாறு', 'hello', 'geography and history'].map((x) => matchSubjects(x).join('+')));
      assert.deepEqual(m, ['Economics', 'Civics', 'Geography', 'History', 'Economics', 'Economics', 'Civics', 'History', '', 'History+Geography']);
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });
}

test('a part with no lessons shows a disabled Coming soon card and is not offered by voice', { skip, timeout: 300000 }, async () => {
  const s = await launch(390, 844);
  try {
    const { page } = s;
    await s.gate();
    await s.click('#subj-mic');
    await page.evaluate(() => { state.lang = 'en'; const ss = state.content.classes.find((c) => c.id === 'c9').subjects[0]; ss.lessons = ss.lessons.filter((l) => l.part !== 'Economics'); render(); });
    const card = await page.evaluate(() => { const c = document.querySelector('.subj-card[data-part="Economics"]'); return { dis: c.disabled, text: c.textContent }; });
    assert.equal(card.dis, true);
    assert.match(card.text, /Coming soon/);
    await page.evaluate(() => subjVoiceStart(false));
    assert.ok(await s.waitFor(() => !!state.subjRec, 4000));
    await s.say('economics');
    await sleep(600);
    assert.equal(await page.evaluate(() => state.view), 'subjects');
    await s.click('.subj-card[data-part="Economics"]');
    assert.equal(await page.evaluate(() => state.view), 'subjects', 'disabled card does nothing');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('no Start gate: the loading checklist hands over to Subjects; a card tap works as the very first tap; Type mode keeps the mic off', { skip, timeout: 300000 }, async () => {
  const s = await launch(390, 844);
  try {
    const { page } = s;
    await s.gate();
    assert.equal(await page.evaluate(() => state.gesture || false), false);
    await s.click('.subj-card[data-part="History"]');
    assert.ok(await s.waitFor(() => state.view === 'home' && state.part === 'History', 5000), 'first tap on a card opens History');
    assert.equal(await page.evaluate(() => state.gesture), true, 'the tap unlocked audio');
    await s.click('.part-back');
    assert.ok(await s.waitFor(() => state.view === 'subjects', 5000));
    await s.click('[data-action="subj-type"]');
    assert.equal(await page.evaluate(() => !!state.subjRec), false);
    assert.match(await page.evaluate(() => document.getElementById('subj-say').textContent), /Typing mode/);
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
