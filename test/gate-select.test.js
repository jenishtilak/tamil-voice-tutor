'use strict';

/* After the start screen is ready and Start is tapped, the suit-up intro plays
   and the app opens the class and lesson selection, not a lesson. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');
function body(name) {
  const start = app.indexOf('function ' + name + '(');
  assert.ok(start >= 0, name);
  return app.slice(start, app.indexOf('\n}\n', start) + 3);
}

test('no Start gate: when loading is ready the app opens Subjects by itself, silently', function () {
  const gs = body('gateMaybeEnter');
  assert.match(gs, /gateDone\(\)/);
  assert.match(body('gateDone'), /whisperLib\(\)\.isReady\(\)/);
  assert.match(gs, /showSubjects\(\);/);
  assert.doesNotMatch(gs, /startLesson\(|speak|say\(/);
  assert.doesNotMatch(body('gateHtml'), /id="gate-start"/);
  assert.match(body('gateHtml'), /id="gate-type"/, 'a slow network still offers the Type way in');
});

test('the first tap on Subjects still unlocks audio and asks for the mic on desktop', function () {
  assert.match(body('unlockVoice'), /prepareDesktopVoice\(\);/);
  assert.match(body('unlockVoice'), /TVTSpeech\.prime\(\)/);
  assert.match(body('unlockVoice'), /if \(isDesktop\(\)\) requestMicPermission\(\);/);
});

test('the lesson starts from the Start button on the selection screen', function () {
  assert.match(app, /data-action="start">/);
  assert.match(app, /if \(action === 'start'\) \{ startLesson\(\); return; \}/);
});
