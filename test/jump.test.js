'use strict';
/* Build y: "Hey Teacher" works from every screen and jumps to any subject or lesson heading; the screen it leaves is
   torn down cleanly; a tap on Subjects (or a subject chip) always gets out. EN and TA, phone and laptop. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');

const STUB = 'window.TVTWhisper = { MODEL: "stub", isReady: function () { return true; }, hasFailed: function () { return false; }, progress: function () { return 100; }, bytes: function () { return { loaded: 1, total: 1, pct: 100 }; }, warmUp: function () { return Promise.resolve(); }, closeAudio: function () {}, startPreRoll: function () {}, stopPreRoll: function () {}, startPcmCapture: function () { return Promise.reject(new Error("stub")); }, transcribe: function () { return Promise.reject(new Error("stub")); }, isHallucination: function () { return false; }, lastMeta: function () { return null; }, retryLoad: function () { return Promise.resolve(); }, setLogger: function () {}, deferBenchmark: function () {}, runDeferredBenchmark: function () { return Promise.resolve(0); } };';

const SCREENS = {
  subjects: () => { showSubjects(); },
  list: () => { chooseSubject('Civics'); },
  lesson: () => { chooseSubject('Civics'); chooseLesson('c9-ss-sb-c3'); openLessonPage(); },
  tutor: () => { chooseSubject('History'); chooseLesson('c9-ss-l4'); startLesson(); },
  flashcards: () => { chooseSubject('History'); chooseLesson('c9-ss-l4'); startLesson(); },
  shooter: () => { chooseSubject('History'); chooseLesson('c9-ss-l4'); startLesson(); },
  quiz: () => { chooseSubject('History'); chooseLesson('c9-ss-l4'); state.view = 'lesson'; startQuiz(); },
  blaster: () => { chooseSubject('History'); chooseLesson('c9-ss-l4'); startBlaster('c9-ss-l4'); },
  spell: () => { chooseSubject('History'); chooseLesson('c9-ss-l4'); startSpell(); },
  progress: () => { showProgress(); },
  chat: () => { chooseSubject('Civics'); talkOpen(); },
};
const READY = {
  subjects: () => state.view === 'subjects',
  list: () => state.view === 'home',
  lesson: () => state.view === 'lesson',
  tutor: () => state.view === 'tutor' && !!state.tutor,
  flashcards: () => !!document.getElementById('fc'),
  shooter: () => !!document.getElementById('sh-field'),
  quiz: () => state.view === 'quiz' && !!state.quiz,
  blaster: () => state.view === 'blaster' && !!state.blaster,
  spell: () => state.view === 'spell' && !!state.spell,
  progress: () => state.view === 'progress',
  chat: () => !!talk.open,
};
async function enter(page, s, name) {
  await page.evaluate(SCREENS[name]);
  if (name === 'flashcards' || name === 'shooter') {
    assert.ok(await s.waitFor(() => state.view === 'tutor' && !!state.tutor, 40000), 'tutor opens');
    await sleep(800);
    await page.evaluate(() => {
      const qs = tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions;
      const i = qs.map((q) => q.type).lastIndexOf('brief');
      state.tutor.index = i;
      state.tutor.results = Array.from({ length: i }, () => ({ stars: 3, matchedIds: [], missedIds: [] }));
      state.tutor.phase = 'ask'; state.busy = false; state.gradedThisTurn = false;
      askCurrentQuestion();
    });
    assert.ok(await s.waitFor(() => !!document.getElementById('fc'), 15000), 'flashcards on screen');
    if (name === 'shooter') { await page.evaluate(() => fcFlipToPlay('hints', true)); }
  }
  assert.ok(await s.waitFor(READY[name], 40000), name + ' is on screen');
  await sleep(700);
}
async function say(page, text) {
  let ok = false;
  for (let n = 0; n < 40 && !ok; n++) {
    ok = await page.evaluate(() => { const rs = (window.__srs || []).filter((r) => r.running); window.__wakeRec = rs.filter((r) => r.continuous).pop() || rs.pop() || null; return !!window.__wakeRec; });
    if (!ok) await sleep(250);
  }
  assert.ok(ok, 'a recogniser is running before: ' + text);
  await page.evaluate((t) => { wake.lastWake = 0; window.__wakeRec.emit([{ t, f: true }]); }, text);
  await sleep(1800);
}
const torn = (page) => page.evaluate(() => ({ view: state.view, part: state.part, lesson: state.lessonId, tutor: !!state.tutor, quiz: !!state.quiz, blaster: !!state.blaster, spell: !!state.spell, sh: !!document.getElementById('sh-field'), fc: !!document.getElementById('fc'), chat: !!talk.open, rec: !!(state.rec || state.holding), err: wake.lastOk }));

for (const [w, h, size] of [[1280, 800, 'laptop'], [390, 844, 'phone']]) {
  for (const lang of ['en', 'ta']) {
    test('Hey Teacher from every screen (' + size + ', ' + lang + '): wakes, jumps to a subject and to a heading, nothing left running', { skip, timeout: 700000 }, async () => {
      const s = await launch(w, h, '?brain=0');
      try {
        const { page } = s;
        await page.setRequestInterception(true);
        page.on('request', (r) => { if (/\/js\/whisper\.js/.test(r.url())) r.respond({ status: 200, contentType: 'text/javascript', body: STUB }); else r.continue(); });
        await page.reload({ waitUntil: 'load' });
        await s.waitFor(() => typeof state !== 'undefined' && !!state.content && state.view === 'subjects', 60000);
        await sleep(1200);
        await page.evaluate((l) => { state.lang = l; render(); }, lang);
        await page.mouse.click(w / 2, 20); await sleep(1200);
        const geo = lang === 'en' ? 'hey teacher open geography' : 'ஹே குரு புவியியல்';
        const atm = lang === 'en' ? 'hey teacher atmosphere' : 'ஹே குரு atmosphere';
        const names = Object.keys(SCREENS);
        for (const name of names) {
          await enter(page, s, name);
          /* 1. the wake phrase arms on this screen */
          let armed = false;
          for (let n = 0; n < 12 && !armed; n++) {
            await s.waitFor(() => (window.__srs || []).some((r) => r.running), 10000);
            await page.evaluate(() => { wake.lastWake = 0; const rs = (window.__srs || []).filter((r) => r.running); (rs.filter((r) => r.continuous).pop() || rs.pop()).emit([{ t: 'hey teacher', f: false }]); });
            await sleep(600);
            armed = await page.evaluate(() => wake.armed);
            if (!armed) await sleep(600);
          }
          assert.equal(armed, true, name + ': hey teacher arms');
          await page.evaluate(() => { (window.__srs || []).filter((r) => r.running).forEach((r) => r.emit([{ t: 'hey teacher', f: true }])); wakeDisarm(); });
          await sleep(300);
          /* 2. a subject by voice */
          await say(page, geo);
          let g = await torn(page);
          assert.equal(g.view + ' ' + g.part, 'home Geography', name + ': jumped to Geography: ' + JSON.stringify(g));
          assert.deepEqual([g.tutor, g.quiz, g.blaster, g.spell, g.sh, g.fc, g.chat, g.rec], [false, false, false, false, false, false, false, false], name + ': nothing left running ' + JSON.stringify(g));
          /* 3. a heading by title, from the same kind of screen */
          await enter(page, s, name);
          await say(page, atm);
          g = await torn(page);
          assert.equal(g.lesson, 'c9-ss-sb-g3', name + ': jumped to the Atmosphere unit: ' + JSON.stringify(g));
          assert.ok(['lesson', 'home', 'tutor'].indexOf(g.view) >= 0 && !g.sh && !g.fc || g.view === 'tutor', name + ': ' + JSON.stringify(g));
          assert.equal(g.quiz || g.blaster || g.spell || g.chat, false, name + ' cleaned');
        }
        assert.deepEqual(s.errors, []);
      } finally { await s.close(); }
    });
  }
}

test('heading voice: two close titles get "Did you mean", the answer opens one; "coming soon" is gentle', { skip, timeout: 240000 }, async () => {
  const s = await launch(1280, 800, '?brain=0');
  try {
    const { page } = s;
    await page.setRequestInterception(true);
    page.on('request', (r) => { if (/\/js\/whisper\.js/.test(r.url())) r.respond({ status: 200, contentType: 'text/javascript', body: STUB }); else r.continue(); });
    await page.reload({ waitUntil: 'load' });
    await s.waitFor(() => typeof state !== 'undefined' && !!state.content && state.view === 'subjects', 60000);
    await sleep(1200);
    await page.mouse.click(640, 20); await sleep(1200);
    await page.evaluate(() => { window.__said = []; });
    await say(page, 'hey teacher industrial revolution');
    let said = await page.evaluate(() => (window.__said || []).map((x) => x.text || x.en || String(x)).join(' | ') + ' || ' + (wakeReply.text || ''));
    assert.match(said, /Did you mean/i, 'asks: ' + said);
    assert.ok(await page.evaluate(() => !!wakeHeadChoice.ids && wakeHeadChoice.ids.length >= 2));
    assert.equal(await page.evaluate(() => state.view), 'subjects', 'stays put while asking');
    assert.ok(await s.waitFor(() => wake.armed, 8000), 'listens for the answer without the wake phrase');
    await say(page, 'the second one');
    const r = await page.evaluate(() => ({ v: state.view, l: state.lessonId }));
    assert.ok(/c9-ss/.test(r.l) && r.v !== 'subjects', 'opened one: ' + JSON.stringify(r));
    /* a heading with a subject and a number */
    await say(page, 'hey teacher geography chapter 2');
    assert.equal(await page.evaluate(() => state.lessonId), 'c9-ss-sb-g2');
    /* a sub-title inside the subject */
    await say(page, 'hey teacher open civics human rights');
    assert.equal(await page.evaluate(() => state.lessonId), 'c9-ss-sb-c3');
    /* a closed subject: soft reply, nothing breaks */
    await say(page, 'hey teacher open maths');
    assert.equal(await page.evaluate(() => state.lessonId), 'c9-ss-sb-c3', 'stays where it was');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

for (const [w, h, size] of [[1280, 800, 'laptop'], [390, 844, 'phone']]) {
  for (const lang of ['en', 'ta']) {
    test('tap: a visible Subjects control or a subject chip always gets out (' + size + ', ' + lang + ')', { skip, timeout: 300000 }, async () => {
      const s = await launch(w, h, '?brain=0&wake=0');
      try {
        const { page } = s;
        await page.setRequestInterception(true);
        page.on('request', (r) => { if (/\/js\/whisper\.js/.test(r.url())) r.respond({ status: 200, contentType: 'text/javascript', body: STUB }); else r.continue(); });
        await page.reload({ waitUntil: 'load' });
        await s.waitFor(() => typeof state !== 'undefined' && !!state.content && state.view === 'subjects', 60000);
        await sleep(1000);
        await page.evaluate((l) => { state.lang = l; render(); }, lang);
        const realClick = async (sel) => {
          const box = await page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; e.scrollIntoView({ block: 'nearest' }); const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, w: b.width, h: b.height, vis: b.width > 0 && b.height > 0 && b.right <= innerWidth + 1 && b.left >= -1 }; }, sel);
          assert.ok(box && box.vis && box.h >= 32, sel + ' is visible and tappable: ' + JSON.stringify(box));
          await page.mouse.click(box.x, box.y);
          await sleep(900);
        };
        /* list: chips switch subject */
        await page.evaluate(() => chooseSubject('Civics')); await sleep(500);
        assert.ok(await page.evaluate(() => document.querySelectorAll('.ux-switch .ux-chip').length >= 4), 'chips on the list');
        await realClick('.ux-switch .ux-chip[data-part="Geography"]');
        assert.equal(await page.evaluate(() => state.part + ' ' + state.view), 'Geography home');
        /* lesson page */
        await page.evaluate(() => { chooseLesson('c9-ss-sb-g3'); openLessonPage(); }); await sleep(500);
        await realClick('.ux-switch .ux-chip[data-part="Economics"]');
        assert.equal(await page.evaluate(() => state.part + ' ' + state.view), 'Economics home');
        /* a lesson, then Subjects */
        await page.evaluate(() => { chooseLesson('c9-ss-sb-e3'); openLessonPage(); }); await sleep(500);
        /* build ab: no Subjects chip; Back is the one route (lesson -> list -> Subjects) */
        assert.equal(await page.evaluate(() => !!document.querySelector('.ux-chip-all')), false, 'no duplicate Subjects chip');
        await realClick('.ux-top .ux-back'); await sleep(300);
        assert.equal(await page.evaluate(() => state.view), 'home');
        await realClick('.ux-top .ux-back'); await sleep(300);
        assert.equal(await page.evaluate(() => state.view), 'subjects');
        /* the tutor, flashcards, quiz, blaster, spell: the bar button */
        for (const name of ['tutor', 'flashcards', 'quiz', 'blaster', 'spell']) {
          await enter(page, s, name);
          await realClick('.bar .bar-subj');
          const g = await torn(page);
          assert.equal(g.view, 'subjects', name + ' -> Subjects: ' + JSON.stringify(g));
          assert.deepEqual([g.tutor, g.quiz, g.blaster, g.spell, g.fc, g.sh], [false, false, false, false, false, false], name + ' torn down');
        }
        assert.deepEqual(s.errors, []);
      } finally { await s.close(); }
    });
  }
}

test('one distinctive word opens its lesson; shared words ask; Tamil words work; stopwords and commands never open a lesson', { skip, timeout: 400000 }, async () => {
  const s = await launch(1280, 800, '?brain=0');
  try {
    const { page } = s;
    await page.setRequestInterception(true);
    page.on('request', (r) => { if (/\/js\/whisper\.js/.test(r.url())) r.respond({ status: 200, contentType: 'text/javascript', body: STUB }); else r.continue(); });
    await page.reload({ waitUntil: 'load' });
    await s.waitFor(() => typeof state !== 'undefined' && !!state.content && state.view === 'subjects', 60000);
    await sleep(1200);
    await page.mouse.click(640, 20); await sleep(1200);
    const lesson = () => page.evaluate(() => state.view + ' ' + state.lessonId);
    /* one unique word */
    await say(page, 'hey teacher biosphere');
    assert.equal(await page.evaluate(() => state.lessonId), 'c9-ss-sb-g5', 'unique word: ' + await lesson());
    /* a near spelling from the recogniser */
    await page.evaluate(() => showSubjects()); await sleep(500);
    await say(page, 'hey teacher hydrospere');
    assert.equal(await page.evaluate(() => state.lessonId), 'c9-ss-sb-g4', 'near spelling');
    /* a word that two lessons share: asks, tap answers */
    await page.evaluate(() => showSubjects()); await sleep(500);
    await say(page, 'hey teacher lithosphere');
    assert.equal(await page.evaluate(() => state.view), 'subjects', 'asks first');
    assert.deepEqual(await page.evaluate(() => wakeHeadChoice.ids), ['c9-ss-sb-g1', 'c9-ss-sb-g2']);
    assert.equal(await page.evaluate(() => document.querySelectorAll('.avvai-choice').length), 2, 'two tap buttons');
    await page.evaluate(() => document.querySelectorAll('.avvai-choice')[1].click()); await sleep(600);
    assert.equal(await page.evaluate(() => state.lessonId), 'c9-ss-sb-g2', 'the tap opens the second');
    assert.equal(await page.evaluate(() => document.querySelectorAll('.avvai-choice').length), 0, 'buttons go away');
    /* a Tamil word */
    await page.evaluate(() => showSubjects()); await sleep(500);
    await say(page, 'ஹே குரு அரசியலமைப்பு');
    assert.equal(await page.evaluate(() => state.lessonId), 'c9-ss-l2', 'Tamil title word');
    /* only stopwords: nothing opens, nothing breaks */
    await page.evaluate(() => showSubjects()); await sleep(500);
    await say(page, 'hey teacher the of and');
    assert.equal(await page.evaluate(() => state.view), 'subjects', 'stopwords open nothing');
    assert.equal(await page.evaluate(() => wake.on), true, 'hands-free stays on');
    /* a question is Avvai's, not a heading */
    await say(page, 'hey teacher what is democracy');
    assert.equal(await page.evaluate(() => state.view), 'subjects', 'a question does not jump');
    /* command words win over lesson words */
    await page.evaluate(() => { chooseSubject('Civics'); state.lessonId = 'c9-ss-sb-c2'; render(); }); await sleep(500);
    const before = await page.evaluate(() => state.lessonId);
    await say(page, 'hey teacher next');
    assert.notEqual(await page.evaluate(() => state.lessonId), before, '"next" moves down the list');
    await say(page, 'hey teacher back');
    assert.equal(await page.evaluate(() => state.view), 'subjects', '"back" goes up');
    await page.evaluate(() => { chooseSubject('Civics'); }); await sleep(400);
    await say(page, 'hey teacher progress');
    assert.equal(await page.evaluate(() => state.view), 'progress', '"progress" wins');
    await say(page, 'hey teacher tamil');
    assert.equal(await page.evaluate(() => state.lang), 'ta', '"tamil" is the language, not Tamil Nadu');
    /* a subject name wins over a lesson word */
    await say(page, 'hey teacher geography');
    assert.equal(await page.evaluate(() => state.view + ' ' + state.part), 'home Geography');
    /* a generic word that many lessons share: the subject list is highlighted, not guessed */
    await page.evaluate(() => { state.lang = 'en'; showSubjects(); }); await sleep(500);
    const r = await page.evaluate(() => { LESSON_VISIBILITY.minAnswerable = 0; /* build aa: with thin lessons hidden no generic word is shared by 4+ visible lessons, so show them all for this check */ const hf = wakeFindHeading('tamil', ''); wakeNavExec({ kind: 'unit', text: 'tamil', subject: '' }); LESSON_VISIBILITY.minAnswerable = 8; return { many: !!hf.many, n: hf.ids.length, view: state.view, hit: document.querySelectorAll('.ux-unit.is-hit').length }; });
    assert.ok(r.many && r.n > 3 && r.view === 'home' && r.hit >= 1, 'many matches highlight: ' + JSON.stringify(r));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
