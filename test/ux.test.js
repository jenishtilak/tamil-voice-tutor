'use strict';
/* Build o: one screen system. One hero per screen, clean unit rows, one primary Start, the Tamil-voice
   warning as a small dismissible chip, a live mic orb, Continue only on Subjects. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { skip, sleep, launch } = require('./browser-kit.js');
const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

test('wiring: no robot, no speech bubble, no earphones pill and no full-width banner on the new screens', () => {
  const home = app.slice(app.indexOf('function homeHtml()'), app.indexOf('function sheetHtml()'));
  const subj = app.slice(app.indexOf('function subjectsHtml()'), app.indexOf('function setSubjSay('));
  const page = app.slice(app.indexOf('function lessonPageHtml()'), app.indexOf('/* open the Lesson page'));
  [home, subj, page].forEach((x) => assert.doesNotMatch(x, /faceMarkup|hero-bubble|earphone-note|class="voice-banner"/));
  assert.doesNotMatch(home, /continueHtml/);
  assert.match(subj, /continueHtml\(\)/);
  assert.match(page, /data-action="quiz"/);
  assert.match(page, /data-action="blaster"/);
  assert.equal((home.match(/class="ux-btn/g) || []).length, 1, 'one primary button');
  assert.match(app, /function waveMarkSvg/);
});

test('unitInfo: the subject prefix goes, the unit number becomes the display number', () => {
  const src = 'var t = function (x) { return x.en; }; var FEATURED_FIRST = {};' + app.slice(app.indexOf('function unitInfo('), app.indexOf('function voiceChipHtml()')) + '; return { unitInfo: unitInfo, unitsSorted: unitsSorted };';
  const k = new Function(src)();
  const L = (en) => ({ id: en, title: { en, ta: en } });
  assert.deepEqual(k.unitInfo(L('Civics · Unit 3: Human Rights')), { n: 3, title: 'Human Rights' });
  assert.deepEqual(k.unitInfo(L('Economics · Unit 1: Understanding Development: Perspectives')), { n: 1, title: 'Understanding Development: Perspectives' });
  assert.deepEqual(k.unitInfo(L('History · Unit 2: Ancient – Civilisations')), { n: 2, title: 'Ancient – Civilisations' });
  assert.deepEqual(k.unitInfo(L('The Indian Constitution')), { n: 0, title: 'The Indian Constitution' });
  assert.deepEqual(k.unitsSorted([L('The Indian Constitution'), L('Civics · Unit 2: B'), L('Civics · Unit 1: A')]).map((x) => x.id), ['Civics · Unit 1: A', 'Civics · Unit 2: B', 'The Indian Constitution']);
});

for (const [w, h] of [[1280, 800], [390, 844]]) {
  test('Civics lesson list at ' + w + 'x' + h + ': big unit numbers, clean titles, one hero, one Start, orb is live, chip is small and dismissible', { skip, timeout: 300000 }, async () => {
    const s = await launch(w, h);
    try {
      const { page } = s;
      await s.gate();
      await sleep(600);
      await page.evaluate(() => { state.lang = 'en'; state.progress = { lessons: { 'c9-ss-sb-c3': { at: '2026-12-10T10:00:00Z', bestCorrect: 20, lastTotal: 25 } } }; state.tamilVoiceMissing = true; state.voiceNoteDismissed = false; chooseSubject('Civics'); });
      await s.waitFor(() => state.view === 'home', 5000);
      await sleep(500);
      const info = await page.evaluate(() => {
        const r = (e) => e.getBoundingClientRect();
        const rows = [...document.querySelectorAll('.ux-unit')].map((b) => ({ id: b.dataset.id, num: (b.querySelector('.ux-num') || {}).textContent, title: b.querySelector('strong').textContent, meta: b.querySelector('small').textContent, globe: !!b.querySelector('svg.ic-globe'), h: Math.round(r(b).height) }));
        const h1 = document.querySelector('.ux-h1');
        const on = document.querySelector('.ux-unit.is-on');
        const chip = document.getElementById('voice-banner');
        const start = document.querySelector('[data-action="start"]');
        return {
          rows, h1: parseFloat(getComputedStyle(h1).fontSize), h1lh: parseFloat(getComputedStyle(h1).lineHeight),
          edge: getComputedStyle(on).borderTopColor, onId: on.dataset.id,
          chipW: chip ? Math.round(r(chip).width) : 0, chipInTop: !!(chip && chip.closest('.ux-top')),
          banner: !!document.querySelector('.voice-banner'), robot: !!document.querySelector('.face, .hero-bubble'), earphones: !!document.querySelector('.earphone-note'),
          cont: !!document.querySelector('.continue-card'), primaries: document.querySelectorAll('.ux-btn').length, quizBtn: !!document.querySelector('[data-action="quiz"]'), blasterBtn: !!document.querySelector('[data-action="blaster"]'),
          start: { top: Math.round(r(start).top), bottom: Math.round(r(start).bottom), vh: innerHeight },
          say: document.getElementById('pick-say').textContent, lang: !!document.querySelector('.ux-top .lang'), back: !!document.querySelector('.ux-top .ux-back'), mark: !!document.querySelector('.ux-top .ux-mark')
        };
      });
      assert.deepEqual(info.rows.slice(0, 5).map((x) => x.num), ['1', '2', '3', '4', '5']);
      assert.ok(info.rows.every((x) => !/^Civics/.test(x.title) && !/Social Science/.test(x.meta) && !x.globe), 'clean titles, no repeated globe: ' + JSON.stringify(info.rows[0]));
      assert.match(info.rows[0].meta, /34 questions · Not started/);
      assert.match(info.rows.find((x) => x.id === 'c9-ss-sb-c3').meta, /25 questions · Best 80%/, 'progress is shown');
      assert.ok(info.rows.every((x) => x.h >= 56), 'rows are touch-sized');
      assert.ok(info.h1 >= (w >= 900 ? 36 : 28), 'display heading ' + info.h1);
      assert.match(info.edge, /rgb\(178, 63, 56\)|rgb\(217, 83, 74\)|rgb\(240, 80, 94\)/, 'selected row has a coral edge (build q)');
      assert.ok(info.chipW > 0 && info.chipW < 260 && info.chipInTop, 'the voice warning is a small chip in the top bar, width ' + info.chipW);
      assert.equal(info.banner || info.robot || info.earphones || info.cont, false, 'banner/robot/earphones/continue are gone from the lesson list');
      assert.equal(info.primaries, 1, 'one primary CTA');
      assert.equal(info.quizBtn || info.blasterBtn, false, 'games moved to the section page');
      assert.ok(info.start.top >= 0 && info.start.bottom <= info.start.vh, 'Start stays on screen ' + JSON.stringify(info.start));
      assert.match(info.say, /Say a unit, like “[^”]+”/, 'prompt fits this screen: ' + info.say);
      assert.ok(info.lang && info.back && info.mark, 'slim top bar: back, mark, language');
      /* the chip can be dismissed */
      await s.click('[data-action="dismiss-voice"]');
      assert.equal(await page.evaluate(() => !!document.getElementById('voice-banner')), false);
      /* the orb follows the voice: interim words move the ring and the waveform; idle is calm */
      const idle = await page.evaluate(() => parseFloat(document.getElementById('app').getAttribute('data-orb-level') || '0'));
      await s.click('#pick-mic');
      assert.ok(await s.waitFor(() => !!state.pickRec, 3000), 'mic listens');
      const before = await page.evaluate(() => [...document.querySelectorAll('.ux-wave i')].map((i) => i.style.height).join());
      await s.say('human rights', false);
      await sleep(250);
      const live = await page.evaluate(() => ({ lvl: parseFloat(getComputedStyle(document.querySelector('.ux-orb')).getPropertyValue('--lvl')), bars: [...document.querySelectorAll('.ux-wave i')].map((i) => i.style.height).join(), say: document.getElementById('pick-say').textContent, liveCls: document.querySelector('.ux-orb').classList.contains('is-live') }));
      assert.ok(live.liveCls && live.lvl > 0.2 && live.lvl > idle, 'ring reacts ' + JSON.stringify(live));
      assert.notEqual(live.bars, before, 'waveform moves');
      assert.match(live.say, /human rights/i, 'the live transcript shows under the orb');
      /* final words pick the unit by name */
      await s.say('human rights', true);
      assert.ok(await s.waitFor(() => state.view === 'lesson' && state.lessonId === 'c9-ss-sb-c3', 4000), 'voice opened Unit 3');
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });
}

test('say "unit 2" or a number word picks the unit inside the subject; a non-unit is a gentle miss', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800);
  try {
    const { page } = s;
    await s.gate();
    await page.evaluate(() => { state.lang = 'en'; chooseSubject('Economics'); });
    await s.waitFor(() => state.view === 'home', 5000);
    await s.click('#pick-mic');
    await s.waitFor(() => !!state.pickRec, 3000);
    await s.say('banana', true);
    assert.ok(await s.waitFor(() => /did not catch a unit/.test(document.getElementById('pick-say').textContent), 3000), 'gentle miss');
    assert.equal(await page.evaluate(() => state.view), 'home');
    await s.click('#pick-mic');
    await s.waitFor(() => !!state.pickRec, 3000);
    await s.say('open unit three', true);
    assert.ok(await s.waitFor(() => state.view === 'lesson' && state.lessonId === 'c9-ss-sb-e3', 4000), 'unit three is Money and Credit');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('Continue shows on Subjects only; reduced motion keeps the orb still; the section page leads with the unit', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800);
  try {
    const { page } = s;
    await page.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
    await s.gate();
    await page.evaluate(() => { state.lang = 'en'; state.progress = { lessons: { 'c9-ss-sb-c3': { at: '2026-12-10T10:00:00Z', bestCorrect: 20, lastTotal: 25 } } }; showSubjects(); });
    await sleep(500);
    assert.equal(await page.evaluate(() => !!document.querySelector('#subjects .continue-card')), true, 'Continue is on Subjects');
    const anim = await page.evaluate(() => getComputedStyle(document.querySelector('.ux-mic')).animationName);
    assert.equal(anim, 'none', 'reduced motion: no breathing');
    await page.evaluate(() => { state.lang = 'en'; chooseSubject('Civics'); });
    await s.waitFor(() => state.view === 'home', 4000);
    assert.equal(await page.evaluate(() => !!document.querySelector('.continue-card')), false);
    await s.click('.ux-unit[data-id="c9-ss-sb-c3"]');
    assert.ok(await s.waitFor(() => state.view === 'lesson', 4000));
    const sec = await page.evaluate(() => ({ h1: document.getElementById('lp-title').textContent, crumb: document.querySelector('.ux-crumb').textContent, quiz: !!document.querySelector('.ux-game[data-action="quiz"]'), blaster: !!document.querySelector('.ux-game[data-action="blaster"]'), robot: !!document.querySelector('.face') }));
    assert.equal(sec.h1, 'Unit 3: Human Rights');
    assert.match(sec.crumb, /Class 9 · Social Science · Civics/);
    assert.ok(!sec.quiz && !sec.blaster && !sec.robot, 'build aa: no Games block on the lesson page');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
