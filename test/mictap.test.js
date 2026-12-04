'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const listen = require('../js/listen.js');

const app = fs.readFileSync(path.join(__dirname, '..', 'js/app.js'), 'utf8');

const base = { busy: false, checking: false, phaseAsk: true, talking: false, holding: false, micLive: false, hasText: false, heardSpeech: false, finishing: false, doneCommitted: false };
const plan = function (over) { return listen.micTapPlan(Object.assign({}, base, over)); };

test('a tap while the tutor is talking is never a no-op: it restarts listening', function () {
  assert.deepEqual(plan({ talking: true }), { action: 'restart', why: 'tutor-talking' });
  // a pre-armed recognizer is already holding, but the tutor is still talking
  assert.equal(plan({ talking: true, holding: true, micLive: true, hasText: true }).action, 'restart');
});

test('a tap on an armed or pre-armed mic with nothing heard listens again instead of speaking "say it once more"', function () {
  assert.deepEqual(plan({ holding: true, micLive: true }), { action: 'restart', why: 'armed-empty' });
  assert.deepEqual(plan({ holding: true, micLive: false }), { action: 'restart', why: 'arming' });
  assert.deepEqual(plan({}), { action: 'restart', why: 'idle' });
});

test('a tap after the student spoke finishes the answer; grading and finishing taps are ignored but logged', function () {
  assert.equal(plan({ holding: true, micLive: true, hasText: true }).action, 'finish');
  assert.equal(plan({ holding: true, micLive: true, heardSpeech: true }).action, 'finish');
  assert.equal(plan({ busy: true }).action, 'ignore');
  assert.equal(plan({ checking: true }).action, 'ignore');
  assert.equal(plan({ phaseAsk: false }).action, 'ignore');
  assert.equal(plan({ holding: true, finishing: true, hasText: true }).action, 'ignore');
  assert.equal(plan({ holding: true, doneCommitted: true, hasText: true }).action, 'ignore');
});

test('the mic button is only disabled while grading, so a tap during Wait reaches the handler', function () {
  assert.match(app, /mic\.disabled = mode === 'think';/);
  assert.doesNotMatch(app, /mic\.disabled = mode === 'wait'/);
});

test('toggleMic logs every tap and restarts listening fresh: stops the tutor, resets arm state, shows the listening UI', function () {
  const toggle = app.match(/function toggleMic\(\) \{[\s\S]*?\n\}\n/)[0];
  assert.match(toggle, /TVTListen\.micTapPlan\(/);
  assert.match(toggle, /noteStt\('mic tap ' \+ plan\.action/);
  assert.match(toggle, /userStop\(\)/);
  assert.match(toggle, /restartListeningFromTap\(plan\.why\)/);
  const restart = app.match(/function restartListeningFromTap\(why\) \{[\s\S]*?\n\}\n/)[0];
  assert.match(restart, /noteStt\('mic tap restart '/);
  assert.match(restart, /discardCapture\(\)/);
  assert.match(restart, /releaseRecognizer\(\)/);
  assert.match(restart, /state\.prearmed = false;[\s\S]*state\.speakCued = false;/);
  assert.match(restart, /beginFreshListen\(\)/);
  assert.match(restart, /setListeningUI\(true, ''\)/);
  assert.match(restart, /openMicOrPulse\(\{ forceFresh: true, tap: true \}\)/);
  // releaseRecognizer is the piece that cancels the tutor's voice and bumps the speech token
  const release = app.match(/function releaseRecognizer\(\) \{[\s\S]*?TVTSpeech\.cancel\(\)/)[0];
  assert.match(release, /state\.speakGen = \(state\.speakGen \|\| 0\) \+ 1/);
});
