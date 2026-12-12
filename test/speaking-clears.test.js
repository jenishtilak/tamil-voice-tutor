'use strict';
/* Hotfix ad1: the amber "Teacher is speaking…" state always clears when speech is over: normal end, onerror, cancel(),
   a newer utterance, and an engine that never fires onend or onerror (Chrome Android). It then returns to the real
   recogniser state (wake / listen / idle), never stuck on speaking. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');

const setup = async (s) => {
  await s.gate(); await sleep(500);
  await s.page.evaluate(() => { state.lang = 'en'; render(); });
  await s.page.mouse.click(2, 2); await s.page.evaluate(() => wakeGesture()); await sleep(1500);
};
const mic = (page) => page.evaluate(() => document.body.dataset.mic);
const label = (page) => page.evaluate(() => document.querySelector('.avvai-name').textContent);

for (const mode of ['end', 'error', 'cancel', 'newer']) {
  test('speaking clears: ' + mode, { skip, timeout: 240000 }, async () => {
    const s = await launch(390, 844, '?brain=0');
    try {
      const { page } = s; await setup(s);
      await page.evaluate((mode) => {
        const syn = window.speechSynthesis;
        syn.speak = function (u) {
          window.__u = u; this.speaking = true; setTimeout(() => u.onstart && u.onstart(), 20);
          if (mode === 'end') setTimeout(() => { this.speaking = false; u.onend && u.onend(); }, 600);
          if (mode === 'error') setTimeout(() => { this.speaking = false; u.onerror && u.onerror({ error: 'interrupted' }); }, 600);
        };
        syn.cancel = function () { this.speaking = false; };
        state.tutorSpeaking = true; state.lastTutorLine = 'Hello there';
        syn.speak(new SpeechSynthesisUtterance('Hello there'));
      }, mode);
      await sleep(300);
      assert.equal(await mic(page), 'speaking');
      if (mode === 'cancel') await page.evaluate(() => { speechSynthesis.cancel(); });
      if (mode === 'newer') await page.evaluate(() => { speechSynthesis.speak(new SpeechSynthesisUtterance('Next')); speechSynthesis.speaking = false; });
      if (mode === 'end' || mode === 'error') await page.evaluate(() => new Promise((r) => setTimeout(r, 800)));
      /* the speak() wrapper in the app clears tutorSpeaking on a real line; here the watchdog must do it when nothing else does */
      assert.ok(await s.waitFor(() => !state.tutorSpeaking && document.body.dataset.mic !== 'speaking', 15000), 'speaking cleared (' + mode + ')');
      assert.notEqual(await label(page), 'Teacher is speaking…');
      assert.deepEqual(s.errors, []);
    } finally { await s.close(); }
  });
}

test('speaking clears when onend AND onerror never fire (Chrome Android), and the engine says speaking is stuck', { skip, timeout: 240000 }, async () => {
  const s = await launch(390, 844, '?brain=0');
  try {
    const { page } = s; await setup(s);
    /* 1: the engine goes quiet but never reports it */
    await page.evaluate(() => {
      const syn = window.speechSynthesis;
      syn.speak = function (u) { this.speaking = true; setTimeout(() => { this.speaking = false; }, 500); /* no onend, no onerror */ };
      state.tutorSpeaking = true; state.lastTutorLine = 'Short line';
      syn.speak(new SpeechSynthesisUtterance('Short line'));
    });
    await sleep(300);
    assert.equal(await mic(page), 'speaking');
    assert.ok(await s.waitFor(() => !state.tutorSpeaking && document.body.dataset.mic !== 'speaking', 20000), 'watchdog cleared a missing onend');
    /* back to the real recogniser state, not stuck */
    assert.ok(await s.waitFor(() => ['wake', 'listen', 'idle'].includes(document.body.dataset.mic), 5000));
    /* 2: a real line through the app's own speaker with a silent engine (speak() resolves via the length cap) */
    await page.evaluate(() => {
      window.speechSynthesis.speak = function () { this.speaking = false; };
      say({ en: 'Hello', ta: '' });
    });
    assert.ok(await s.waitFor(() => !state.tutorSpeaking, 30000), 'say() with a silent engine clears speaking');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
