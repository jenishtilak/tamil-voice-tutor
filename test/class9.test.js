'use strict';
/* Build aa: Class 9 only. The default view lands on the Class 9 subjects screen with no class picker, other classes
   stay in the data and show only with ?all=1, a thin or empty lesson is never listed by default, a hidden subject or
   class gets a gentle spoken reply, and every credit is still present and linked in the footer note. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');
const data = require('../data/content.json');

test('data: Class 9 carries every real StudyBuddy lesson; blank answers are skipped, duplicates dropped', () => {
  const c9 = data.classes.find((c) => c.id === 'c9');
  const lessons = c9.subjects.flatMap((s) => s.lessons);
  const parts = {};
  lessons.forEach((l) => { parts[l.part] = (parts[l.part] || 0) + 1; });
  ['History', 'Geography', 'Civics', 'Economics', 'Physics', 'Chemistry', 'Biology', 'Prose', 'Poem', 'Grammar'].forEach((p) => assert.ok(parts[p] > 0, p + ' has lessons'));
  assert.ok(lessons.every((l) => (l.questions || []).length > 0), 'no empty lesson is stored');
  lessons.forEach((l) => {
    (l.questions || []).forEach((q) => { const ans = q.answer; assert.ok(ans && String((ans.en || ans.ta || ans) || '').trim().length > 0, 'no blank answer in ' + l.id + ' ' + q.id); });
    const keys = (l.questions || []).map((q) => JSON.stringify([q.type, q.prompt && (q.prompt.en || q.prompt), q.answer]));
    assert.equal(new Set(keys).size, keys.length, 'no duplicate question in ' + l.id);
  });
});

for (const [w, h] of [[1280, 800], [390, 844]]) {
  test('default view at ' + w + 'x' + h + ': Class 9 subjects, no class picker, no Other classes chip, credits in a footer note', { skip, timeout: 300000 }, async () => {
    const s = await launch(w, h);
    try {
      const { page } = s;
      await s.gate();
      await sleep(500);
      const info = await page.evaluate(() => ({
        view: state.view,
        classes: state.content.classes.filter(classVisible).map((c) => c.id),
        other: !!document.querySelector('.subj-other[data-action="subj-other"]'),
        cards: [...document.querySelectorAll('.subj-grid [data-subject], .subj-grid button')].length,
        credit: document.querySelector('.subj-credits') ? [...document.querySelectorAll('.subj-credits a')].map((a) => a.getAttribute('href') || '') : [],
        creditText: (document.querySelector('.subj-credits') || {}).textContent || '',
        creditsOnMain: !!document.querySelector('.ux-hero .subj-credits'),
        pill: !!document.getElementById('wake-live'),
        names: [...document.querySelectorAll('.avvai-name')].map((n) => n.dataset.idle + '|' + n.dataset.live),
      }));
      assert.equal(info.view, 'subjects');
      assert.deepEqual(info.classes, ['c9']);
      assert.equal(info.other, false, 'no Other classes chip');
      assert.equal(info.cards, 4, 'only the 4 Social Science subjects by default: ' + info.cards);
      assert.ok(info.credit.some((u) => /phosphor-MIT/.test(u)) && info.credit.some((u) => /lucide-ISC/.test(u)) && info.credit.some((u) => /marvie/.test(u)) && info.credit.some((u) => /1553387914458677624/.test(u)), 'all credits linked ' + info.credit.join());
      assert.match(info.creditText, /CC BY 4\.0/);
      assert.equal(info.creditsOnMain, false, 'credits are not in the hero');
      assert.equal(info.pill, false, 'no hands-free pill where the big mic is');
      assert.deepEqual(info.names, ['Tap or say \u201CHey Teacher\u201D|Avvai is listening\u2026']);
      /* Tamil keeps the app's own words */
      await page.evaluate(() => { state.lang = 'ta'; render(); });
      const ta = await page.evaluate(() => [...document.querySelectorAll('.avvai-name')].map((n) => n.dataset.live));
      assert.match(ta[0], /^\u0B94\u0BB5\u0BCD\u0BB5\u0BC8 /);
      /* the lesson list: no thin or empty lesson by default, all of them with ?all=1 */
      const lists = await page.evaluate(() => state.content.classes.find((c) => c.id === 'c9').subjects.flatMap((x) => x.lessons).every((l) => (typeof lessonVisible(l) === 'boolean')) && ['Geography', 'Economics', 'Biology'].map((p) => ({ p, shown: subjectLessons(p).length, all: state.content.classes.find((c) => c.id === 'c9').subjects.flatMap((x) => x.lessons).filter((l) => l.part === p).length })));
      lists.forEach((x) => assert.ok(x.shown < x.all, x.p + ' hides its thin lessons by default ' + JSON.stringify(x)));
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });
}

test('?all=1 brings back the other classes, the Other classes chip and the thin lessons', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?all=1');
  try {
    const { page } = s;
    await s.gate();
    const info = await page.evaluate(() => ({ classes: state.content.classes.filter(classVisible).length, other: !!document.querySelector('.subj-other[data-action="subj-other"]'), geo: subjectLessons('Geography').length }));
    assert.ok(info.classes > 1, 'other classes visible');
    assert.equal(info.other, true);
    assert.equal(info.geo, 9, 'every Geography lesson shows with ?all=1');
    assert.ok(await page.evaluate(() => subjectLessons('Biology').length > 0 && !!document.querySelector('.subj-card[data-part="Biology"]')), 'Science and English parts show with ?all=1');
  } finally { await s.close(); }
});

test('Hey Teacher for a subject or class we do not have gets a gentle spoken reply and nothing breaks', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800);
  try {
    const { page } = s;
    await s.gate();
    await page.evaluate(() => { window.__said = []; });
    for (const [phrase, re] of [['hey teacher open maths', /do not have that subject yet/], ['hey teacher class 8', /only have Class 9/], ['hey teacher biology', /do not have that subject yet/], ['hey teacher science', /do not have that subject yet/], ['hey teacher open english', /do not have that subject yet/]]) {
      await s.waitFor(() => !state.tutorSpeaking && Date.now() >= (wake.ignoreUntil || 0), 20000); /* its own voice is ignored while it speaks */
      await page.evaluate((p) => { wake.lastWake = 0; wakeTapState = { rec: null, done: {}, utt: 0, inUtt: false, consumed: {}, armedUtt: -1 }; wakeHeard([[p]], true); }, phrase);
      assert.ok(await s.waitFor((r) => (window.__said || []).some((x) => new RegExp(r).test(x.text || x)), 5000, re.source), phrase + ' -> reply');
      assert.equal(await page.evaluate(() => state.view), 'subjects', 'stays on Subjects');
    }
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
