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

test('Start on the ready screen plays the suit-up intro, then shows class and lesson selection', function () {
  const gs = body('gateStart');
  assert.match(gs, /if \(!\(whisperLib\(\) && whisperLib\(\)\.isReady\(\)\)\) return;/);
  assert.match(gs, /playSuitUp\(\);/);
  assert.match(gs, /setTimeout\(go, 180\)/);
  const go = gs.slice(gs.indexOf('var go = function ()'), gs.indexOf('state.greeted = true'));
  assert.match(go, /state\.view = 'home';/);
  assert.match(go, /render\(\);/);
  assert.doesNotMatch(go, /startLesson\(/);
});

test('Start with typing plays the intro, then shows class and lesson selection', function () {
  const gt = body('gateType');
  assert.match(gt, /playSuitUp\(\);/);
  assert.match(gt, /state\.typingUntilVoice = true;/);
  assert.match(gt, /state\.view = 'home';/);
  assert.doesNotMatch(gt, /startLesson\(/);
});

test('the first tap still unlocks audio and asks for the mic on desktop', function () {
  assert.match(body('gateStart'), /prepareDesktopVoice\(\);/);
  assert.match(body('gateStart'), /if \(isDesktop\(\)\) requestMicPermission\(\);/);
});

test('the lesson starts from the Start button on the selection screen', function () {
  assert.match(app, /data-action="start">/);
  assert.match(app, /if \(action === 'start'\) \{ startLesson\(\); return; \}/);
});
