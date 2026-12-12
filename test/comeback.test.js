'use strict';
/* Build ac3b: "Teacher is speaking" never stays on when the student comes back: tab / app hidden and shown again,
   a page restored from the back-forward cache, and going back to the previous screen mid-line. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');

const setup = async (s) => {
  await s.gate(); await sleep(500);
  await s.page.evaluate(() => { state.lang = 'en'; render(); });
  await s.page.mouse.click(2, 2); await s.page.evaluate(() => wakeGesture()); await sleep(1200);
  /* an engine like Android Chrome's when the app is sent away: it says "speaking" and never fires onend */
  await s.page.evaluate(() => {
    const syn = window.speechSynthesis; window.__cancels = 0;
    syn.speak = function (u) { this.speaking = true; setTimeout(() => u.onstart && u.onstart(), 20); };
    syn.cancel = function () { window.__cancels++; this.speaking = false; };
  });
};
const stuck = (page) => page.evaluate(() => { state.tutorSpeaking = true; state.lastTutorLine = 'A long line about the Indus valley'; speechSynthesis.speak(new SpeechSynthesisUtterance('x')); });
const setHidden = (page, h) => page.evaluate((h) => {
  Object.defineProperty(document, 'hidden', { configurable: true, get: () => h });
  Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => (h ? 'hidden' : 'visible') });
  document.dispatchEvent(new Event('visibilitychange'));
}, h);
const mic = (page) => page.evaluate(() => document.body.dataset.mic);

test('tab hidden mid-line cancels speech; shown again, speaking is cleared and listening restarts', { skip, timeout: 240000 }, async () => {
  const s = await launch(390, 844, '?brain=0');
  try {
    const { page } = s; await setup(s);
    await stuck(page); await sleep(300);
    assert.equal(await mic(page), 'speaking');
    await setHidden(page, true); await sleep(200);
    assert.ok(await page.evaluate(() => window.__cancels > 0 && !state.tutorSpeaking), 'hidden: cancelled and cleared');
    /* the engine comes back still claiming to speak (suspended) */
    await page.evaluate(() => { state.tutorSpeaking = true; speechSynthesis.speaking = true; });
    await setHidden(page, false);
    assert.ok(await s.waitFor(() => !state.tutorSpeaking && document.body.dataset.mic !== 'speaking', 3000), 'visible: not speaking');
    assert.ok(await s.waitFor(() => ['wake', 'listen'].includes(document.body.dataset.mic), 8000), 'listening again: ' + await mic(page));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('a page restored from the back-forward cache (pageshow persisted) is never stuck speaking', { skip, timeout: 240000 }, async () => {
  const s = await launch(390, 844, '?brain=0');
  try {
    const { page } = s; await setup(s);
    await stuck(page); await sleep(300);
    assert.equal(await mic(page), 'speaking');
    await page.evaluate(() => { window.dispatchEvent(new PageTransitionEvent('pagehide', { persisted: true })); });
    assert.ok(await page.evaluate(() => !state.tutorSpeaking && window.__cancels > 0), 'pagehide cancels');
    await page.evaluate(() => { state.tutorSpeaking = true; speechSynthesis.speaking = true; window.dispatchEvent(new PageTransitionEvent('pageshow', { persisted: true })); });
    assert.ok(await s.waitFor(() => !state.tutorSpeaking && document.body.dataset.mic !== 'speaking', 3000), 'pageshow persisted: cleared');
    assert.ok(await s.waitFor(() => ['wake', 'listen'].includes(document.body.dataset.mic), 8000), 'listening again: ' + await mic(page));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('going back mid-utterance (on-screen Back and the browser back) cancels the line and clears speaking', { skip, timeout: 240000 }, async () => {
  const s = await launch(390, 844, '?brain=0');
  try {
    const { page } = s; await setup(s);
    await page.evaluate(() => { chooseSubject('History'); });
    await sleep(600);
    await page.evaluate(() => { const l = unitsSorted(subjectLessons('History'))[0]; chooseLesson(l.id); startLesson(); });
    assert.ok(await s.waitFor(() => state.view === 'tutor' && state.tutorSpeaking, 10000), 'the question is being read');
    const c0 = await page.evaluate(() => window.__cancels);
    await page.evaluate(() => navShow('section'));
    assert.ok(await s.waitFor(() => !state.tutorSpeaking && document.body.dataset.mic !== 'speaking', 2000), 'back: not speaking');
    assert.ok(await page.evaluate((c0) => window.__cancels > c0, c0), 'back: the line was cancelled');
    /* again, with the browser / Android back gesture */
    await page.evaluate(() => { startLesson(); });
    assert.ok(await s.waitFor(() => state.view === 'tutor' && state.tutorSpeaking, 10000));
    await page.evaluate(() => history.back());
    assert.ok(await s.waitFor(() => state.view !== 'tutor' && !state.tutorSpeaking && document.body.dataset.mic !== 'speaking', 4000), 'browser back: not speaking, view ' + await page.evaluate(() => state.view));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
