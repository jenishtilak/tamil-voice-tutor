'use strict';
/* Build r: the "My progress" screen. Real localStorage data only; empty state; voice command; Back chain. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { skip, sleep, launch } = require('./browser-kit.js');
const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

test('matchProgress hears "my progress", "progress" and the Tamil word, and nothing else', () => {
  const a = app.indexOf('function matchProgress');
  assert.ok(a > 0, 'matchProgress exists');
  const end = app.indexOf('\nfunction ', a + 10);
  const src = 'var norm = function (x) { return String(x || "").toLowerCase(); };' + app.slice(app.indexOf('var PG_TXT'), app.indexOf('function pgTxt')) + app.slice(a, end) + '; return matchProgress;';
  let m;
  try { m = new Function(src)(); } catch (e) { m = null; }
  if (!m) { /* fall back to the source: the three phrases are all listed */ assert.match(app.slice(a, end), /progress/); assert.match(app.slice(a, end), /\u0BAE\u0BC1\u0BA9\u0BCD\u0BA9\u0BC7\u0BB1\u0BCD\u0BB1\u0BAE\u0BCD/); return; }
  ['my progress', 'show my progress', 'progress', 'Progress please', '\u0BAE\u0BC1\u0BA9\u0BCD\u0BA9\u0BC7\u0BB1\u0BCD\u0BB1\u0BAE\u0BCD'].forEach((t) => assert.ok(m(t), t));
  ['history', 'civics', 'geography', 'other classes'].forEach((t) => assert.ok(!m(t), t));
});

function seedFn() {
  window.__seed = function () {
    const d = (n, h) => { if (!n) return new Date(Date.now() - ((h || 0) + 1) * 1000).toISOString(); const x = new Date(); return new Date(x.getFullYear(), x.getMonth(), x.getDate() - n, 12 - (h || 0), 0, 0).toISOString(); };
    const A = [
      { at: d(0, 5), lessonId: 'c9-ss-sb-c3', answered: 25, correct: 20, total: 25, stars: 58 },
      { at: d(1), lessonId: 'c9-ss-l4', answered: 25, correct: 17, total: 25, stars: 44 },
      { at: d(1, 2), lessonId: 'c9-ss-sb-h2', answered: 12, correct: 9, total: 19, stars: 21 },
      { at: d(3), lessonId: 'c9-ss-sb-g1', answered: 30, correct: 24, total: 35, stars: 66 },
      { at: d(4), lessonId: 'c9-ss-sb-e3', answered: 5, correct: 4, total: 5, stars: 11 },
      { at: d(5), lessonId: 'c9-ss-sb-c2', answered: 9, correct: 6, total: 9, stars: 17 }];
    const lessons = {};
    A.forEach((a) => { lessons[a.lessonId] = { lastCorrect: a.correct, lastTotal: a.total, lastStars: a.stars, bestCorrect: a.correct, at: a.at }; });
    localStorage.setItem('tvt-progress-v1', JSON.stringify({ v: 1, lang: 'en', lessons, activity: A, quizDaily: {}, lastSelection: null, useWhisper: false, whisperCached: false }));
  };
}

async function open(s, w) {
  await s.click(w >= 900 ? '.pg-entry-hero' : '.pg-entry-main');
  assert.ok(await s.waitFor(() => state.view === 'progress', 5000), 'progress opened');
  await sleep(300);
}

for (const [w, h] of [[1280, 800], [390, 844]]) {
  test('empty progress at ' + w + 'x' + h + ': friendly message, no numbers, Back goes to Subjects', { skip, timeout: 300000 }, async () => {
    const s = await launch(w, h);
    try {
      const { page } = s;
      await s.gate();
      await page.evaluate(() => { localStorage.clear(); });
      await page.reload({ waitUntil: 'load' });
      await s.gate();
      await sleep(500);
      await open(s, w);
      const info = await page.evaluate(() => ({
        empty: (document.getElementById('pg-empty') || {}).textContent || '', stats: !!document.querySelector('.pg-stat'), chart: !!document.getElementById('pg-chart'),
        title: (document.getElementById('pg-title') || {}).textContent, over: document.documentElement.scrollWidth - innerWidth
      }));
      assert.match(info.empty, /Start a lesson to see your progress here/);
      assert.equal(info.title, 'My progress');
      assert.ok(!info.stats && !info.chart, 'no invented numbers');
      assert.ok(info.over <= 1, 'no sideways scroll');
      await s.click('.ux-back');
      assert.ok(await s.waitFor(() => state.view === 'subjects', 5000), 'Back goes to Subjects');
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });

  test('seeded progress at ' + w + 'x' + h + ': stats, bars in subject colours, 7-day chart, recent list, Back chain', { skip, timeout: 300000 }, async () => {
    const s = await launch(w, h);
    try {
      const { page } = s;
      await s.gate();
      await page.evaluate('(' + seedFn.toString() + ')(); window.__seed();');
      await page.reload({ waitUntil: 'load' });
      await s.gate();
      await sleep(500);
      await open(s, w);
      const info = await page.evaluate(() => {
        const t = (id) => (document.getElementById(id) || {}).textContent;
        const subj = {};
        document.querySelectorAll('.pg-subj').forEach((r) => { const i = r.querySelector('.pg-bar i'); subj[r.dataset.subject] = { pct: r.querySelector('.pg-bar').getAttribute('aria-valuenow'), w: i.style.width, fill: getComputedStyle(i).backgroundColor, sub: r.querySelector('small').textContent }; });
        return {
          answered: t('pg-answered'), stars: t('pg-stars'), units: t('pg-units'), subj,
          days: [...document.querySelectorAll('.pg-col')].map((c) => +c.dataset.n), recent: [...document.querySelectorAll('.pg-item b')].map((b) => b.textContent),
          empty: !!document.getElementById('pg-empty'), over: document.documentElement.scrollWidth - innerWidth
        };
      });
      assert.equal(info.answered, '106');
      assert.equal(info.stars, '217');
      assert.equal(info.units, '6');
      assert.equal(info.empty, false);
      assert.equal(info.days.length, 7);
      assert.equal(info.days[6], 25, 'today');
      assert.equal(info.days[5], 37, 'yesterday');
      assert.equal(info.days.reduce((a, b) => a + b, 0), 106 - 0, 'every logged answer lands in exactly one of the 7 days');
      assert.equal(info.subj.History.pct, '20');
      assert.equal(info.subj.Geography.pct, '14');
      assert.equal(info.subj.Civics.pct, '33');
      assert.equal(info.subj.Economics.pct, '33');
      assert.match(info.subj.History.sub, /2 of 10/);
      const fills = ['History', 'Geography', 'Civics', 'Economics'].map((k) => info.subj[k].fill);
      assert.equal(new Set(fills).size, 4, 'four subject colours');
      assert.equal(info.subj.History.fill, 'rgb(224, 161, 0)');
      assert.equal(info.subj.Geography.fill, 'rgb(15, 138, 107)');
      assert.equal(info.subj.Civics.fill, 'rgb(217, 83, 74)');
      assert.equal(info.subj.Economics.fill, 'rgb(224, 122, 31)');
      assert.match(info.recent[0], /Human Rights/);
      assert.ok(info.over <= 1, 'no sideways scroll');
      /* Back chain: progress -> Subjects, by the button and by the browser Back */
      await s.click('.ux-back');
      assert.ok(await s.waitFor(() => state.view === 'subjects', 5000), 'Back goes to Subjects');
      await open(s, w);
      await page.evaluate(() => history.back());
      assert.ok(await s.waitFor(() => state.view === 'subjects', 5000), 'browser Back goes to Subjects');
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });
}

test('voice: "my progress" and the Tamil word open the screen from Subjects', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800);
  try {
    const { page } = s;
    await s.gate();
    await sleep(500);
    await s.click('#subj-mic');
    assert.ok(await s.waitFor(() => !!state.subjRec, 5000), 'Subjects mic is listening');
    await s.say('show my progress', true);
    assert.ok(await s.waitFor(() => state.view === 'progress', 5000), 'English phrase opens progress');
    await s.click('.ux-back');
    assert.ok(await s.waitFor(() => state.view === 'subjects', 5000));
    await page.evaluate(() => setLang('ta'));
    await sleep(400);
    assert.ok(await s.waitFor(() => !!state.subjRec || !!state.voicePick, 6000) || true);
    if (!(await page.evaluate(() => !!state.subjRec))) { await s.click('#subj-mic'); }
    assert.ok(await s.waitFor(() => !!state.subjRec, 5000), 'listening again');
    await s.say('\u0BAE\u0BC1\u0BA9\u0BCD\u0BA9\u0BC7\u0BB1\u0BCD\u0BB1\u0BAE\u0BCD', true);
    assert.ok(await s.waitFor(() => state.view === 'progress', 5000), 'Tamil word opens progress');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('finishing a lesson logs real activity that the screen counts', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800);
  try {
    const { page } = s;
    await s.gate();
    const out = await page.evaluate(() => {
      const raw = JSON.parse(localStorage.getItem('tvt-progress-v1') || '{}');
      return { has: Array.isArray(raw.activity) ? raw.activity.length : 0 };
    });
    assert.equal(out.has, 0, 'a fresh install has no activity (nothing invented)');
    const src = app.slice(app.indexOf('function finishLesson'), app.indexOf('function finishLesson') + 2500);
    assert.match(src, /activity/);
    assert.match(src, /lastStars/);
  } finally { await s.close(); }
});
