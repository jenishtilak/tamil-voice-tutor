'use strict';
/* Build aa: after the very first tap the student never needs to tap a mic again. The walk below uses fake speech only
   and ZERO clicks after the first: subjects -> subject -> lesson -> practice -> 3 questions -> next lesson -> flashcards -> back.
   On every screen a recogniser must be listening again within a few seconds (wake, or the answer mic). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');

const STUB = 'window.TVTWhisper = { MODEL: "stub", isReady: function () { return true; }, hasFailed: function () { return false; }, progress: function () { return 100; }, bytes: function () { return { loaded: 1, total: 1, pct: 100 }; }, warmUp: function () { return Promise.resolve(); }, closeAudio: function () {}, startPreRoll: function () {}, stopPreRoll: function () {}, startPcmCapture: function () { return Promise.reject(new Error("stub")); }, transcribe: function () { return Promise.reject(new Error("stub")); }, isHallucination: function () { return false; }, lastMeta: function () { return null; }, retryLoad: function () { return Promise.resolve(); }, setLogger: function () {}, deferBenchmark: function () {}, runDeferredBenchmark: function () { return Promise.resolve(0); } };';

/* a stricter microphone than the kit's: like Chrome, only ONE recogniser listens at a time; starting a second one
   ends the first with an "aborted" error, so two screens fighting for the mic show up here */
function strictMic() {
  const Base = window.SpeechRecognition;
  window.__clicks = 0;
  document.addEventListener('pointerdown', () => { window.__clicks++; }, true);
  window.__starts = [];
  Base.prototype.start = function () {
    window.__srs.forEach((o) => { if (o !== this && o.running) { o.running = false; setTimeout(() => { o.onerror && o.onerror({ error: 'aborted' }); o.onend && o.onend(); }, 10); } });
    this.running = true;
    window.__starts.push(Date.now());
    setTimeout(() => { this.onstart && this.onstart(); }, 20);
    setTimeout(() => { this.onaudiostart && this.onaudiostart(); }, 120);
  };
}

for (const [w, h, size, lang] of [[1280, 800, 'laptop', 'en'], [390, 844, 'phone', 'ta']]) {
  test('hands-free walk (' + size + ', ' + lang + '): one tap at the start, then the mic is always listening, no tap on any screen', { skip, timeout: 600000 }, async () => {
    const s = await launch(w, h, '?brain=0');
    try {
      const { page } = s;
      await page.setRequestInterception(true);
      page.on('request', (r) => { if (/\/js\/whisper\.js/.test(r.url())) r.respond({ status: 200, contentType: 'text/javascript', body: STUB }); else r.continue(); });
      await page.reload({ waitUntil: 'load' });
      await s.waitFor(() => typeof state !== 'undefined' && !!state.content && state.view === 'subjects', 60000);
      await page.evaluate(strictMic);
      await page.evaluate((l) => { state.lang = l; render(); }, lang);
      /* the one and only tap */
      await page.mouse.click(w / 2, 20);
      await sleep(1000);
      await page.evaluate(() => { window.__clicks = 0; });
      const listening = async (what) => {
        let ok = false;
        for (let i = 0; i < 40 && !ok; i++) { ok = await page.evaluate(() => (window.__srs || []).some((r) => r.running)); if (!ok) await sleep(250); }
        const st = await page.evaluate(() => ({ v: state.view, wake: !!wake.rec, armed: wake.armed, tts: !!(window.speechSynthesis && window.speechSynthesis.speaking), busy: wakeBusyElsewhere(), holding: !!state.holding, on: wake.on, micOk: wake.micOk, gest: wake.gestured, denied: wake.denied }));
        assert.ok(ok, what + ': a recogniser is listening (' + JSON.stringify(st) + ')');
      };
      const say = async (t) => {
        await listening('before "' + t + '"');
        await page.evaluate((t) => { wake.lastWake = 0; wakeTapState = { rec: null, done: {}, utt: 0, inUtt: false, consumed: {}, armedUtt: -1 }; const rs = window.__srs.filter((r) => r.running); (rs.filter((r) => r.continuous).pop() || rs.pop()).emit([{ t, f: true }]); }, t);
        await sleep(1800);
      };
      await listening('subjects');
      const hey = lang === 'en' ? 'hey teacher ' : 'ஹே குரு ';
      await say(hey + (lang === 'en' ? 'open history' : 'வரலாறு'));
      assert.equal(await page.evaluate(() => state.view + ' ' + state.part), 'home History');
      await listening('lesson list');
      /* no wake phrase: arriving on a screen opens a short command window by itself */
      assert.equal(await page.evaluate(() => wake.armed && wake.auto), true, 'the lesson list opens its own command window');
      await say(lang === 'en' ? 'unit 1' : 'அலகு 1');
      assert.equal(await page.evaluate(() => state.view), 'lesson');
      await listening('lesson page');
      assert.equal(await page.evaluate(() => wake.armed && wake.auto), true, 'the lesson page opens its own command window');
      await say(lang === 'en' ? 'start practice' : 'பயிற்சி தொடங்கு');
      assert.equal(await page.evaluate(() => state.view), 'tutor');
      /* three questions, answered by voice only */
      for (let n = 0; n < 3; n++) {
        await listening('question ' + (n + 1));
        const ans = await page.evaluate(() => { const q = activeQuestion(); if (!q) return ''; if (q.options && typeof q.correct === 'number') return q.options[q.correct].en; return (q.answer && q.answer.en) || ''; });
        const idx = await page.evaluate(() => state.tutor.index);
        await page.evaluate((t) => { const rs = window.__srs.filter((r) => r.running); rs.pop().emit([{ t, f: true }]); }, ans);
        await sleep(2500);
        /* the lesson moves on by itself or by voice, never by a tap */
        const moved = await page.evaluate((i) => state.tutor && state.tutor.index > i, idx);
        if (!moved) { await say(hey + (lang === 'en' ? 'next' : 'அடுத்தது')); }
      }
      await listening('after three questions');
      /* the next lesson, by its heading */
      await say(hey + 'ancient civilisations');
      assert.equal(await page.evaluate(() => state.lessonId), 'c9-ss-sb-h2', JSON.stringify(await page.evaluate(() => ({ v: state.view, cmd: wake.lastCmd, ok: wake.lastOk, armed: wake.armed, idx: state.tutor && state.tutor.index, phase: state.tutor && state.tutor.phase, said: (window.__said || []).slice(-3) }))));
      await listening('the next lesson');
      /* flashcards: a card lesson */
      await say(hey + (lang === 'en' ? 'unit 1' : 'அலகு 1'));
      await sleep(500);
      await page.evaluate(() => { chooseLesson('c9-ss-l4'); startLesson(); });
      await s.waitFor(() => state.view === 'tutor' && !!state.tutor, 40000);
      await sleep(1500);
      await page.evaluate(() => {
        const qs = tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions;
        const i = qs.map((q) => q.type).lastIndexOf('brief');
        state.tutor.index = i;
        state.tutor.results = Array.from({ length: i }, () => ({ stars: 3, matchedIds: [], missedIds: [] }));
        state.tutor.phase = 'ask'; state.busy = false; state.gradedThisTurn = false;
        askCurrentQuestion();
      });
      assert.ok(await s.waitFor(() => !!document.getElementById('fc'), 15000), 'flashcards on screen');
      await listening('flashcards');
      await say(hey + (lang === 'en' ? 'flip' : 'திருப்பு'));
      await listening('flashcards after flip');
      await say(hey + (lang === 'en' ? 'back' : 'பின்னால்'));
      await listening('after back');
      const clicks = await page.evaluate(() => window.__clicks);
      assert.equal(clicks, 0, 'zero taps after the first');
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });
}

test('hands-free survives a stuck speaking flag, a hidden tab and a recogniser that ends with an error', { skip, timeout: 240000 }, async () => {
  const s = await launch(1280, 800, '?brain=0');
  try {
    const { page } = s;
    await page.setRequestInterception(true);
    page.on('request', (r) => { if (/\/js\/whisper\.js/.test(r.url())) r.respond({ status: 200, contentType: 'text/javascript', body: STUB }); else r.continue(); });
    await page.reload({ waitUntil: 'load' });
    await s.waitFor(() => typeof state !== 'undefined' && !!state.content && state.view === 'subjects', 60000);
    await page.evaluate(strictMic);
    await page.mouse.click(640, 20);
    const running = () => page.evaluate(() => (window.__srs || []).some((r) => r.running));
    assert.ok(await s.waitFor(() => (window.__srs || []).some((r) => r.running), 15000), 'listening after the first tap');
    /* a recogniser that dies with an error and never fires onend */
    await page.evaluate(() => { const r = window.__srs.filter((x) => x.running).pop(); r.running = false; r.onerror && r.onerror({ error: 'network' }); });
    assert.ok(await s.waitFor(() => (window.__srs || []).some((r) => r.running), 15000), 'back to listening after a network error with no end event');
    /* the tab goes away and comes back */
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await sleep(500);
    await page.evaluate(() => { wake.hiddenAt = Date.now() - 20000; (window.__srs || []).forEach((r) => { r.running = false; }); Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    assert.ok(await s.waitFor(() => (window.__srs || []).some((r) => r.running), 15000), 'back to listening when the tab returns ' + JSON.stringify(await page.evaluate(() => ({ rec: !!wake.rec, busy: wakeBusyElsewhere(), can: wakeCanRun(), v: state.view, subj: !!state.subjRec, pend: !!state.subjVoicePending, n: window.__srs.length, run: window.__srs.filter((r) => r.running).length, hidden: document.hidden, up: wake.recUp, at: Date.now() - wake.recAt }))));
    /* the speaking flag sticks on after a line ended */
    await page.evaluate(() => { chooseSubject('Civics'); window.speechSynthesis.speaking = true; });
    await sleep(1500);
    assert.ok(await s.waitFor(() => (window.__srs || []).some((r) => r.running), 40000), 'a stuck speaking flag is cleared and listening resumes');
    assert.equal(await page.evaluate(() => window.speechSynthesis.speaking), false);
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('a phone that wants a tap before it will start listening again is not stuck: one tap anywhere restarts it; the lesson page has no Games block', { skip, timeout: 240000 }, async () => {
  const s = await launch(390, 844, '?brain=0');
  try {
    const { page } = s;
    await page.setRequestInterception(true);
    page.on('request', (r) => { if (/\/js\/whisper\.js/.test(r.url())) r.respond({ status: 200, contentType: 'text/javascript', body: STUB }); else r.continue(); });
    await page.reload({ waitUntil: 'load' });
    await s.waitFor(() => typeof state !== 'undefined' && !!state.content && state.view === 'subjects', 60000);
    await page.evaluate(strictMic);
    await page.mouse.click(195, 20);
    assert.ok(await s.waitFor(() => (window.__srs || []).some((r) => r.running), 15000), 'listening after the first tap');
    /* the recogniser fails with not-allowed after it had worked: a gesture is wanted, not a refusal */
    await page.evaluate(() => { chooseSubject('Civics'); });
    assert.ok(await s.waitFor(() => !!wake.rec && wake.recUp, 15000), 'the wake recogniser is up on the lesson list');
    await page.evaluate(() => { const r = wake.rec; r.running = false; r.onerror && r.onerror({ error: 'not-allowed' }); });
    await sleep(800);
    const st = await page.evaluate(() => ({ needTap: wake.needTap, denied: !!wake.denied, on: wake.on }));
    assert.deepEqual(st, { needTap: true, denied: false, on: true }, 'asks for one tap, never switches hands-free off');
    assert.equal(await page.evaluate(() => document.getElementById('wake-live').dataset.mode), 'tap');
    await page.mouse.click(195, 400);
    assert.ok(await s.waitFor(() => (window.__srs || []).some((r) => r.running), 15000), 'one tap and it listens again');
    /* the lesson page: practice plays like a game, so there is no Games block; "play shooter" still works by voice */
    await page.evaluate(() => { chooseSubject('History'); chooseLesson('c9-ss-l4'); openLessonPage(); });
    await sleep(800);
    assert.equal(await page.evaluate(() => !!document.querySelector('.ux-games, .ux-game')), false, 'no Games block');
    assert.equal(await page.evaluate(() => !!document.querySelector('[data-action="blaster"], [data-action="quiz"]')), false, 'no game buttons');
    await page.evaluate(() => { wake.lastWake = 0; wakeTapState = { rec: null, done: {}, utt: 0, inUtt: false, consumed: {}, armedUtt: -1 }; });
    assert.ok(await s.waitFor(() => (window.__srs || []).some((r) => r.running), 15000));
    await page.evaluate(() => { const rs = window.__srs.filter((r) => r.running); (rs.filter((r) => r.continuous).pop() || rs.pop()).emit([{ t: 'hey teacher play shooter', f: true }]); });
    assert.ok(await s.waitFor(() => state.view === 'blaster', 10000), 'play shooter opens the blaster');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

/* Android Chrome: webkitSpeechRecognition ends after every utterance (continuous is not honoured), ends silent sessions
   with a "no-speech" error, and can only be restarted from an end event after the first tap. This fake does the same. */
function androidMic() {
  const Base = window.SpeechRecognition;
  window.__clicks = 0;
  document.addEventListener('pointerdown', () => { window.__clicks++; }, true);
  window.__tapped = false;
  document.addEventListener('pointerdown', () => { window.__tapped = true; }, true);
  window.__beeps = 0;
  const finish = (rec, err) => {
    if (!rec.running) return;
    rec.running = false;
    clearTimeout(rec.__idle);
    setTimeout(() => { if (err) rec.onerror && rec.onerror({ error: err }); rec.onend && rec.onend(); }, 15);
  };
  const emit = Base.prototype.emit;
  Base.prototype.emit = function (rows) {
    emit.call(this, rows);
    if (rows.some((r) => r.f)) setTimeout(() => finish(this), 60); /* one utterance, then it ends */
  };
  Base.prototype.start = function () {
    /* needs the first tap; after that a start from an end event is fine */
    if (!window.__tapped) { setTimeout(() => { this.onerror && this.onerror({ error: 'not-allowed' }); this.onend && this.onend(); }, 10); return; }
    window.__srs.forEach((o) => { if (o !== this && o.running) finish(o, 'aborted'); });
    this.running = true; window.__beeps++;
    setTimeout(() => { this.onstart && this.onstart(); }, 20);
    setTimeout(() => { this.onaudiostart && this.onaudiostart(); }, 120);
    this.__idle = setTimeout(() => finish(this, 'no-speech'), 3000); /* silence ends the session */
  };
}

test('Android Chrome: one tap, then listening never stops across utterances, silence, TTS, errors and a hidden tab', { skip, timeout: 400000 }, async () => {
  const s = await launch(390, 844, '?brain=0');
  try {
    const { page } = s;
    await page.setUserAgent('Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36');
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
    await page.setRequestInterception(true);
    page.on('request', (r) => { if (/\/js\/whisper\.js/.test(r.url())) r.respond({ status: 200, contentType: 'text/javascript', body: STUB }); else r.continue(); });
    await page.reload({ waitUntil: 'load' });
    await s.waitFor(() => typeof state !== 'undefined' && !!state.content && state.view === 'subjects', 60000);
    assert.equal(await page.evaluate(() => isAndroid()), true, 'the app sees Android');
    await page.evaluate(androidMic);
    await page.touchscreen.tap(4, 500); /* the one tap, on an empty edge */
    await sleep(800);
    await page.evaluate(() => { window.__clicks = 0; });
    const live = async (what, ms) => { assert.ok(await s.waitFor(() => (window.__srs || []).some((r) => r.running), ms || 12000), what + ': listening ' + JSON.stringify(await page.evaluate(() => ({ v: state.view, rec: !!wake.rec, up: wake.recUp, busy: wakeBusyElsewhere(), needTap: wake.needTap, denied: wake.denied, starts: window.__beeps })))); };
    const say = async (t) => {
      await live('before "' + t + '"');
      await page.evaluate((t) => { wake.lastWake = 0; wakeTapState = { rec: null, done: {}, utt: 0, inUtt: false, consumed: {}, armedUtt: -1 }; const r = window.__srs.filter((x) => x.running).pop(); r.emit([{ t, f: true }]); }, t);
      await sleep(2200);
    };
    await live('subjects');
    await say('hey teacher open history');
    assert.equal(await page.evaluate(() => state.view + ' ' + state.part), 'home History');
    await live('lesson list');
    /* three silent sessions in a row end with no-speech; each restarts by itself */
    const b0 = await page.evaluate(() => window.__beeps);
    await sleep(9500);
    await live('after silence');
    assert.ok((await page.evaluate(() => window.__beeps)) > b0 + 1, 'silent sessions restarted from their end events');
    await say('hey teacher unit 1');
    assert.equal(await page.evaluate(() => state.view), 'lesson');
    await live('lesson page');
    await say('hey teacher start practice');
    assert.equal(await page.evaluate(() => state.view), 'tutor');
    await live('question 1');
    await sleep(8000);
    await live('question 1 after silence');
    /* the tab goes away and comes back; recognisers end while hidden */
    await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); (window.__srs || []).forEach((r) => { if (r.running) { r.running = false; r.onend && r.onend(); } }); });
    await sleep(1200);
    await page.evaluate(() => { wake.hiddenAt = Date.now() - 20000; Object.defineProperty(document, 'hidden', { value: false, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
    await live('tab back', 15000);
    await say('hey teacher subjects');
    assert.equal(await page.evaluate(() => state.view), 'subjects');
    await live('back on subjects');
    assert.equal(await page.evaluate(() => window.__clicks), 0, 'zero taps after the first');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
