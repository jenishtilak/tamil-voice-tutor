'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const listen = require('../js/listen.js');

test('a short final fragment does not end the turn before the silence gap', function () {
  var session = { heard: true, lastSpeechAt: 1000, openedAt: 0, userDone: false, reprompted: false };
  assert.equal(listen.decide(session, 1000 + listen.SILENCE_MS - 1), 'wait');
  assert.equal(listen.decide(session, 1000 + listen.SILENCE_MS), 'finalize');
});

test('silence resets: later speech waits another full gap', function () {
  var session = { heard: true, lastSpeechAt: 5000, openedAt: 0, userDone: false, reprompted: false };
  assert.equal(listen.decide(session, 7000), 'wait');
  assert.equal(listen.decide(session, 5000 + listen.SILENCE_MS), 'finalize');
});

test('a done tap keeps interim text when Android never sent a final', function () {
  assert.equal(listen.combineTranscript([], [], 'சென்னை'), 'சென்னை');
  assert.equal(listen.combineTranscript(['peacock'], [], ' national'), 'peacock national');
  assert.equal(listen.DONE_WAIT_MS, 2500);
});

test('Android listens one utterance at a time and does not restart after done', function () {
  assert.deepEqual(listen.recognitionMode(true), {
    continuous: false,
    interimResults: true,
    maxAlternatives: 3
  });
  assert.equal(listen.shouldRestart({ oneShot: true, heard: false, userDone: false, error: '', restarts: 0 }), true);
  assert.equal(listen.shouldRestart({ oneShot: true, heard: true, userDone: false, error: '' }), false);
  assert.equal(listen.shouldRestart({ oneShot: true, heard: false, finishing: true, error: '' }), false);
});

test('recognition matches the setup that heard the phone, and will not start twice', function () {
  assert.deepEqual(listen.recognitionMode(false), {
    continuous: true,
    interimResults: true,
    maxAlternatives: 3
  });
  assert.equal(listen.canStart({ recRunning: true }), false);
  assert.equal(listen.canStart({ recRunning: false }), true);
  assert.ok(listen.LISTEN_GAP_MS >= 300 && listen.LISTEN_GAP_MS <= 500);
});

test('patience is at least 10 seconds before the re-prompt', function () {
  assert.ok(listen.PATIENCE_MS >= 10000);
});

test('nothing heard re-prompts once, then offers typing', function () {
  var session = { heard: false, openedAt: 0, reprompted: false, userDone: false };
  assert.equal(listen.decide(session, listen.PATIENCE_MS - 1), 'wait');
  assert.equal(listen.decide(session, listen.PATIENCE_MS), 'reprompt');
  session.reprompted = true;
  session.repromptAt = 8000;
  assert.equal(listen.decide(session, 8000 + listen.PATIENCE_MS - 1), 'wait');
  assert.equal(listen.decide(session, 8000 + listen.PATIENCE_MS), 'type');
});

test('tapping done finalizes only when something was said', function () {
  assert.equal(listen.decide({ userDone: true, heard: true, lastSpeechAt: 9000 }, 9010), 'finalize');
  assert.equal(listen.decide({ userDone: true, heard: false, openedAt: 0 }, 1000), 'type');
});

test('Chrome ending the session early is restarted until the silence window is done', function () {
  assert.equal(listen.shouldRestart({ userDone: false, restarts: 0, error: '', heard: true }), true);
  assert.equal(listen.shouldRestart({ userDone: false, restarts: 0, error: 'no-speech', heard: false }), true);
  assert.equal(listen.shouldRestart({ userDone: false, restarts: 12, error: 'aborted', heard: false }), true);
  assert.equal(listen.shouldRestart({ userDone: false, restarts: 0, error: '', heard: false }), true);
  assert.equal(listen.shouldRestart({ userDone: true, restarts: 0, error: 'no-speech' }), false);
  assert.equal(listen.shouldRestart({ userDone: false, restarts: 0, error: 'not-allowed' }), false);
  assert.equal(listen.shouldRestart({ userDone: false, restarts: listen.MAX_RESTARTS, error: '' }), false);
  assert.equal(listen.shouldRestart({ userDone: false, restarts: 0, error: 'language-not-supported' }), false);
});
