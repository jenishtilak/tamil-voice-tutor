'use strict';
/* Build j, item 7: spelling practice. Letter names -> letters (unit), key words from real lesson data,
   and a browser run that spells one word by voice from interim results. */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../js/spell.js');
const content = require('../data/content.json');
const { skip, sleep, launch } = require('./browser-kit.js');

const ss = content.classes.find((c) => c.id === 'c9').subjects.find((s) => s.id === 'ss');

test('letter names map to letters (the en-IN names and homophones)', () => {
  const want = { bee: 'B', be: 'B', see: 'C', sea: 'C', dee: 'D', why: 'Y', you: 'U', are: 'R', 'double-u': 'W', 'double u': 'W', 'double you': 'W', ex: 'X', en: 'N', em: 'M', aitch: 'H', edge: 'H', jay: 'J', kay: 'K', okay: 'K', el: 'L', pee: 'P', cue: 'Q', queue: 'Q', tee: 'T', tea: 'T', vee: 'V', we: 'V', zed: 'Z', zee: 'Z', eye: 'I', I: 'I', oh: 'O', o: 'O', a: 'A', ef: 'F', gee: 'G', ess: 'S' };
  for (const [k, v] of Object.entries(want)) assert.equal(S.letterFrom(k), v, k);
  assert.deepEqual(S.lettersFrom('capital X'), ['X']);
  assert.deepEqual(S.lettersFrom('double S'), ['S', 'S']);
  assert.deepEqual(S.lettersFrom('bee, see. Dee!'), ['B', 'C', 'D']);
  assert.deepEqual(S.lettersFrom('the letter a then bee'), ['A', 'B']);
  assert.equal(S.lettersFrom('elephant').filter(Boolean).length, 0, 'a real word is not a letter');
  assert.ok(S.saysWord('Chimpanzee', 'Chimpanzee'));
  assert.ok(S.saysWord('it is chimpanzee', 'Chimpanzee'));
  assert.ok(!S.saysWord('chimp', 'Chimpanzee'));
});

test('8-12 key words per section from the real lesson data: longer first, letters only, no duplicates', () => {
  for (const id of ['c9-ss-l4', 'c9-ss-sb-g1', 'c9-ss-sb-c1', 'c9-ss-sb-e1', 'c9-ss-sb-h2']) {
    const lesson = ss.lessons.find((l) => l.id === id);
    const words = S.wordsFor(lesson);
    assert.ok(words.length >= 8 && words.length <= 12, id + ' ' + words.length);
    assert.ok(words.every((w) => /^[A-Za-z]{5,14}$/.test(w)), id + ' ' + words);
    assert.equal(new Set(words.map((w) => w.toLowerCase())).size, words.length, 'deduped');
    const text = JSON.stringify(lesson.questions);
    assert.ok(words.every((w) => text.includes(w)), 'every word is from the lesson');
  }
});

for (const [w, h, lang] of [[390, 844, 'en'], [1280, 800, 'ta']]) {
  test('spelling (' + lang + ', ' + w + 'x' + h + '): spell a word by voice from interim results; a wrong letter shakes, 2 misses reveal; type works; score saved', { skip, timeout: 300000 }, async () => {
    const s = await launch(w, h);
    try {
      const { page } = s;
      await s.waitFor(() => typeof state !== 'undefined' && !!state.content, 60000);
      await page.evaluate((l) => { state.lang = l; state.greeted = true; state.part = 'History'; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); }, lang);
      await s.waitFor(() => state.view === 'lesson', 8000);
      await s.click('[data-action="start-spell"]');
      assert.ok(await s.waitFor(() => state.view === 'spell' && !!state.spellRec, 10000), 'spelling opens and listens');
      const word = await page.evaluate(() => spellWord());
      assert.equal(await page.evaluate(() => document.querySelectorAll('#sp-tiles .sp-tile').length), word.length, 'one tile per letter');
      assert.ok(await page.evaluate((w) => (window.__said || []).includes(w), word), 'the word is spoken');
      const NAME = { A: 'a', B: 'bee', C: 'see', D: 'dee', E: 'e', F: 'ef', G: 'gee', H: 'aitch', I: 'eye', J: 'jay', K: 'kay', L: 'el', M: 'em', N: 'en', O: 'oh', P: 'pee', Q: 'cue', R: 'are', S: 'ess', T: 'tee', U: 'you', V: 'vee', W: 'double u', X: 'ex', Y: 'why', Z: 'zed' };
      const names = word.toUpperCase().split('').map((c) => NAME[c]);
      /* first three letters as one growing interim result: tiles fill at once */
      const t0 = Date.now();
      await s.say(names.slice(0, 1).join(' '), false);
      await s.say(names.slice(0, 3).join(' '), false);
      assert.ok(await s.waitFor(() => document.querySelectorAll('#sp-tiles .sp-tile.is-filled').length === 3, 1500), 'interim letters fill tiles');
      assert.ok(Date.now() - t0 < 1500);
      /* a wrong letter: the tile shakes gently, nothing is filled */
      const wrong = word[3].toUpperCase() === 'Z' ? 'bee' : 'zed';
      await page.evaluate(() => { window.__srs.filter((x) => x.running).pop().emit([{ t: 'x', f: true }]); });
      await page.evaluate(() => { state.spell.used = {}; });
      await s.say(wrong, true);
      assert.equal(await page.evaluate(() => document.querySelectorAll('#sp-tiles .sp-tile.is-filled').length), 3);
      assert.equal(await page.evaluate(() => state.spell.miss >= 1), true);
      /* the rest typed on the keyboard */
      await page.focus('#sp-input');
      await page.keyboard.type(word.slice(3));
      assert.ok(await s.waitFor((wd) => state.spell.i === 1 || (state.spell.note || '').length > 0 && document.querySelectorAll('#sp-tiles .sp-tile.is-filled').length === wd.length, 3000, word), 'typed letters complete the word');
      assert.ok(await s.waitFor(() => state.spell.i === 1 && !!state.spellRec, 8000), 'next word, mic on');
      /* the whole word said at once counts */
      const w2 = await page.evaluate(() => spellWord());
      await s.say(w2, false);
      assert.ok(await s.waitFor(() => state.spell.i === 2, 4000), 'whole word');
      /* 2 misses reveal the next letter */
      await s.waitFor(() => !!state.spellRec, 6000);
      const w3 = await page.evaluate(() => spellWord());
      const bad = w3[0].toUpperCase() === 'Z' ? 'bee' : 'zed';
      await page.evaluate((b) => { spellFeed(b === 'zed' ? 'Z' : 'B'); spellFeed(b === 'zed' ? 'Z' : 'B'); }, bad);
      assert.ok(await page.evaluate(() => document.querySelectorAll('#sp-tiles .sp-tile.is-revealed').length === 1), 'revealed after 2 misses');
      /* finish quickly: skip the rest, then the score and the words to revisit */
      for (let i = 0; i < 14; i++) { if (await page.evaluate(() => state.spell.over)) break; await page.evaluate(() => spellNext()); await sleep(100); }
      assert.ok(await s.waitFor(() => state.spell.over && !!document.getElementById('sp-score'), 4000));
      const end = await page.evaluate(() => ({ score: document.getElementById('sp-score').textContent, revisit: [...document.querySelectorAll('#sp-revisit li')].map((x) => x.textContent), saved: JSON.parse(localStorage.getItem('tvt-spell-v1'))['c9-ss-l4'] }));
      assert.ok(end.revisit.includes(w3), 'helped word to revisit');
      assert.ok(!end.revisit.includes(word) && !end.revisit.includes(w2));
      assert.equal(end.saved.last, 2);
      /* Back goes to the section page */
      await s.click('.bar [data-action="spell-back"]');
      assert.ok(await s.waitFor(() => state.view === 'lesson', 5000), 'Back to the section page');
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });
}

test('a lesson with fewer than 3 usable words has no spelling row', { skip, timeout: 120000 }, async () => {
  const s = await launch(390, 844);
  try {
    await s.waitFor(() => typeof state !== 'undefined' && !!state.content, 60000);
    const r = await s.page.evaluate(() => {
      const tiny = { id: 'tiny', questions: [{ type: 'fill', prompt: { en: 'A ___ day', ta: 'A ___ day' }, answer: { en: 'bright', ta: 'bright' }, keyPoints: [] }] };
      const full = locateLesson('c9-ss-l4').lesson;
      return { tiny: spellRowHtml(tiny, 'en'), full: spellRowHtml(full, 'en').includes('start-spell') };
    });
    assert.equal(r.tiny, '');
    assert.equal(r.full, true);
  } finally { await s.close(); }
});
