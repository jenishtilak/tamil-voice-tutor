'use strict';

/* Follow-up to the desktop mic fix, found on a real MacBook Air (Chrome 157):
   every local macOS voice (Vani ta-IN, Rishi en-IN) starts, makes no sound and
   never ends; a Google network voice plays. Also: a correct early grade left the
   mic open on desktop, so the feedback was never spoken. Phones stay as they were. */

const test = require('node:test');
const assert = require('node:assert/strict');
const speech = require('../js/speech.js');
const listen = require('../js/listen.js');

const NAV = {
  mac: { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/157.0.0.0 Safari/537.36', platform: 'MacIntel', maxTouchPoints: 0 },
  win: { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/157.0.0.0 Safari/537.36', platform: 'Win32', maxTouchPoints: 0 },
  android: { userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 Chrome/157.0.0.0 Mobile Safari/537.36', platform: 'Linux armv8l', maxTouchPoints: 5 }
};
function setNavigator(nav) {
  Object.defineProperty(globalThis, 'navigator', { value: nav, configurable: true, writable: true });
}
const vani = { name: 'Vani', lang: 'ta-IN', localService: true, voiceURI: 'Vani' };
const rishi = { name: 'Rishi', lang: 'en-IN', localService: true, voiceURI: 'Rishi' };
const googleUs = { name: 'Google US English', lang: 'en-US', localService: false, voiceURI: 'Google US English' };
const googleTa = { name: 'Google தமிழ்', lang: 'ta-IN', localService: false, voiceURI: 'Google தமிழ்' };

test.beforeEach(function () { speech.resetBadVoices(); });

test('Mac with a Google voice: silent local voices are dropped, English is spoken with the usual fallback flag', function () {
  setNavigator(NAV.mac);
  const plan = speech.planSpeech({ lang: 'ta', ta: 'வணக்கம்', en: 'Hello' }, [vani, rishi, googleUs]);
  assert.equal(plan.voice.name, 'Google US English');
  assert.equal(plan.fallback, true);
  assert.equal(plan.text, 'Hello', 'Tamil text is never handed to a non-Tamil voice');
});

test('Mac with a Google Tamil voice uses it for Tamil', function () {
  setNavigator(NAV.mac);
  const plan = speech.planSpeech({ lang: 'ta', ta: 'வணக்கம்', en: 'Hello' }, [vani, rishi, googleUs, googleTa]);
  assert.equal(plan.voice.name, 'Google தமிழ்');
  assert.equal(plan.fallback, false);
  assert.equal(plan.text, 'வணக்கம்');
});

test('Mac with only local voices keeps them (nothing better exists)', function () {
  setNavigator(NAV.mac);
  const plan = speech.planSpeech({ lang: 'ta', ta: 'வணக்கம்', en: 'Hello' }, [vani, rishi]);
  assert.equal(plan.voice.name, 'Vani');
});

test('Windows keeps its local Tamil voice even when a Google English voice exists', function () {
  setNavigator(NAV.win);
  const plan = speech.planSpeech({ lang: 'ta', ta: 'வணக்கம்', en: 'Hello' }, [vani, googleUs]);
  assert.equal(plan.voice.name, 'Vani');
  assert.equal(plan.fallback, false);
});

test('a local voice marked silent is skipped on any desktop, then English is used', function () {
  setNavigator(NAV.win);
  speech.markVoiceBad(vani);
  assert.equal(speech.isVoiceBad(vani), true);
  const plan = speech.planSpeech({ lang: 'ta', ta: 'வணக்கம்', en: 'Hello' }, [vani, rishi]);
  assert.equal(plan.voice.name, 'Rishi');
  assert.equal(plan.fallback, true);
  assert.equal(plan.text, 'Hello');
});

test('Android: voice choice is untouched, no filtering and no Mac rule', function () {
  setNavigator(NAV.android);
  speech.markVoiceBad(vani); // even a bad mark never filters a phone
  const list = [vani, googleUs];
  assert.deepEqual(speech.desktopVoices(list), list);
  const plan = speech.planSpeech({ lang: 'ta', ta: 'வணக்கம்', en: 'Hello' }, list);
  assert.equal(plan.voice.name, 'Vani');
  assert.equal(plan.fallback, false);
});

test('desktop: when every voice was proven silent the line is not spoken at all', function () {
  setNavigator(NAV.win);
  speech.markVoiceBad(vani);
  speech.markVoiceBad(rishi);
  const plan = speech.planSpeech({ lang: 'ta', ta: 'வணக்கம்', en: 'Hello' }, [vani, rishi]);
  assert.equal(plan.speak, false);
  assert.equal(plan.fallback, true);
  setNavigator(NAV.android);
  const phone = speech.planSpeech({ lang: 'ta', ta: 'வணக்கம்', en: 'Hello' }, [vani, rishi]);
  assert.equal(phone.speak, true, 'a phone is never muted by a bad mark');
});

// ---- a silent local voice is detected while speaking and retried -----------

async function runClock(ms) {
  for (let i = 0; i < ms / 100; i++) {
    await Promise.resolve();
    await Promise.resolve();
    test.mock.timers.tick(100);
  }
  await Promise.resolve();
}

function installEngine(nav, voices, behaviour) {
  setNavigator(nav);
  const engine = {
    speaking: false, pending: false, spoken: [],
    getVoices: function () { return voices; },
    addEventListener: function () {}, resume: function () {}, pause: function () {},
    cancel: function () { engine.speaking = false; },
    speak: function (u) { engine.spoken.push(u); behaviour(engine, u); }
  };
  globalThis.window = { speechSynthesis: engine };
  globalThis.SpeechSynthesisUtterance = function (text) { this.text = text; };
  return engine;
}

test('desktop: a local voice that starts but never ends is marked bad and the line is spoken again with another voice', async function () {
  test.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  try {
    const engine = installEngine(NAV.win, [vani, rishi, googleUs], function (e, u) {
      e.speaking = true;
      setTimeout(function () { if (u.onstart) u.onstart(); }, 10);
      if (u.voice && u.voice.localService === false) {
        setTimeout(function () { e.speaking = false; u.onend(); }, 400); // the network voice plays
      } // local voices: silent, never end
    });
    let result = null;
    speech.speak({ lang: 'en', en: 'Hello there' }).then(function (r) { result = r; });
    await runClock(15000);
    assert.ok(result, 'speak() finished');
    assert.equal(result.spoken, true, 'the retry reached a voice that plays');
    assert.equal(speech.isVoiceBad(rishi), true);
    assert.ok(engine.spoken.some(function (u) { return u.voice === googleUs; }), 'second try used Google US English');
  } finally {
    test.mock.timers.reset();
    delete globalThis.window;
  }
});

test('desktop: after one silent local voice the next line goes straight to the working voice', async function () {
  test.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  try {
    speech.markVoiceBad(rishi);
    const engine = installEngine(NAV.win, [rishi, googleUs], function (e, u) {
      e.speaking = true;
      setTimeout(function () { e.speaking = false; u.onend(); }, 200);
    });
    let result = null;
    speech.speak({ lang: 'en', en: 'Next question' }).then(function (r) { result = r; });
    await runClock(3000);
    assert.ok(result && result.spoken);
    assert.equal(engine.spoken[0].voice, googleUs);
  } finally {
    test.mock.timers.reset();
    delete globalThis.window;
  }
});

test('Android: a voice that never ends is not marked bad and is not retried', async function () {
  test.mock.timers.enable({ apis: ['setTimeout', 'setInterval'] });
  try {
    const engine = installEngine(NAV.android, [vani, googleUs], function (e, u) {
      e.speaking = true;
      setTimeout(function () { if (u.onstart) u.onstart(); }, 10);
    });
    let result = null;
    speech.speak({ lang: 'ta', ta: 'வணக்கம்', en: 'Hello' }).then(function (r) { result = r; });
    await runClock(40000);
    assert.equal(result, null);
    assert.equal(speech.isVoiceBad(vani), false);
    assert.equal(engine.spoken.length, 1);
  } finally {
    test.mock.timers.reset();
    delete globalThis.window;
  }
});

// ---- correct grade on desktop ------------------------------------------------

test('after a correct grade desktop forces the recognizer to stop and waits for it; phones do not', function () {
  assert.deepEqual(listen.answerStopPlan({ desktop: true }), { force: true, waitForEnd: true });
  assert.deepEqual(listen.answerStopPlan({ desktop: false }), { force: false, waitForEnd: false });
  assert.deepEqual(listen.answerStopPlan(), { force: false, waitForEnd: false });
});
