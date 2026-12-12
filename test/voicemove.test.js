'use strict';
/* Build ac3: "next" (and "previous", "repeat") said on its own moves the lesson and is never graded as an answer;
   "next" inside a longer sentence is just part of the answer. Never stuck: the last question ends with the results. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');

test('the whole-utterance rule (pure)', { skip, timeout: 120000 }, async () => {
  const s = await launch(1280, 800, '?brain=0');
  try {
    const { page } = s; await s.gate(); await sleep(300);
    const r = await page.evaluate(() => {
      const f = lessonVoiceMove;
      return {
        yes: ['next', 'Next question', 'skip', 'go next', 'அடுத்தது', 'அடுத்த கேள்வி', 'adutha', 'aduthathu', 'adutha kelvi'].map((t) => f(t)),
        no: ['the next day the king died', 'next to the river', 'he went to the next city', 'நாளை அடுத்த நாள் மன்னர் இறந்தார்', 'skip the rice and eat'].map((t) => f(t)),
        prev: ['previous', 'go back', 'back'].map((t) => f(t)),
        rep: ['repeat', 'say again', 'again'].map((t) => f(t)),
      };
    });
    assert.deepEqual(r.yes, Array(9).fill('next'));
    assert.deepEqual(r.no, Array(5).fill(''));
    assert.deepEqual(r.prev, Array(3).fill('prev')); assert.deepEqual(r.rep, Array(3).fill('repeat'));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('in a lesson: "next" moves on and is not graded; "next" inside a sentence is an answer; the last question ends with results', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?brain=0');
  try {
    const { page } = s; await s.gate(); await sleep(500);
    await page.evaluate(() => { chooseSubject('History'); }); await sleep(500);
    await page.evaluate(() => { const l = unitsSorted(subjectLessons('History'))[0]; chooseLesson(l.id); startLesson(); });
    await sleep(1500);
    const info = await page.evaluate(() => ({ v: state.view, i: state.tutor && state.tutor.index, n: state.tutor ? tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions.length : 0 }));
    assert.equal(info.v, 'tutor', 'the lesson opened');
    const act = await page.evaluate(() => {
      const sess = state.tutor; const i0 = sess.index; const res0 = sess.results.length;
      lessonVoiceMoveDo('next');
      return { moved: sess.index !== i0 || sess.results.length !== res0, skipped: sess.results.length && sess.results[sess.results.length - 1].skipped === true, graded: sess.results.some((r) => r.stars > 0 && !r.skipped) };
    });
    assert.equal(act.moved, true, 'next moved on'); assert.equal(act.skipped, true, 'it is a skip, not a graded answer'); assert.equal(act.graded, false);
    const sentence = await page.evaluate(() => lessonVoiceMove('the next day the king died'));
    assert.equal(sentence, '', 'a sentence with "next" in it is not a command');
    /* the last question: it ends and shows the results */
    const end = await page.evaluate(() => { const sess = state.tutor; const q = tutorLesson(sess, locateLesson(sess.lessonId).lesson).questions; sess.index = q.length - 1; sess.results.length = q.length - 1; state.voiceMoveAt = 0; lessonVoiceMoveDo('next'); return state.view; });
    await sleep(800);
    assert.ok(await page.evaluate(() => state.view !== 'tutor' || !!document.querySelector('.score-card, .hud-screen')), 'the end shows results, never stuck: ' + end);
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
