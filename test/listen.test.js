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

test('Android keeps listening and iOS uses one alternative', function () {
  assert.deepEqual(listen.recognitionMode({ ios: false, android: true }), {
    continuous: true,
    interimResults: true,
    maxAlternatives: 3
  });
  assert.equal(listen.recognitionMode({ ios: false, android: false }).continuous, true);
  assert.deepEqual(listen.recognitionMode({ ios: true }), {
    continuous: false,
    interimResults: true,
    maxAlternatives: 1
  });
  assert.equal(listen.RESTART_MS, 90);
  assert.equal(listen.IOS_RESTART_MS, 180);
  assert.equal(listen.MAX_RESTARTS, 35);
  assert.equal(listen.SILENCE_MS, 4000);
  assert.equal(listen.shouldRestart({ heard: false, userDone: false, finishing: true, error: '' }), false);
});

test('repeated Android phrases are merged instead of doubled', function () {
  var list = listen.mergeWords([], 'the French');
  listen.mergeWords(list, 'the French Revolution began');
  assert.equal(list.join(' '), 'the French Revolution began');
  var repeated = listen.mergeWords(listen.wordsOf('peacock is the national bird'), 'peacock is the national bird');
  assert.equal(repeated.join(' '), 'peacock is the national bird');
  var folded = listen.foldResults([
    { isFinal: true, alternatives: ['the French', 'the France'] },
    { isFinal: true, alternatives: ['the French Revolution began', 'the French revolution began', 'French Revolution'] }
  ], '');
  assert.equal(folded.text, 'the French Revolution began');
  assert.equal(folded.alternatives.length, 3);
  assert.match(folded.alternatives[1], /revolution/i);
  var continued = listen.foldResults([
    { isFinal: true, alternatives: ['Chennai'] }
  ], 'the capital is');
  assert.equal(continued.text, 'the capital is Chennai');
});

test('no-speech is ignored and one miss does not start Whisper', function () {
  assert.equal(listen.shouldIgnoreError('no-speech'), true);
  assert.equal(listen.shouldIgnoreError('aborted'), true);
  assert.equal(listen.shouldIgnoreError('network'), false);
  assert.equal(listen.shouldFallback('nomatch', false), false);
  assert.equal(listen.shouldFallback('network', false), true);
  assert.equal(listen.shouldFallback('network', true), false);
  assert.equal(listen.shouldFallback('start-failed', false), true);
  assert.equal(listen.shouldRestart({
    userDone: false, restarts: 0, error: '', lastResultAt: 1
  }, 30001), false);
  assert.equal(listen.shouldRestart({
    userDone: false, restarts: 34, error: '', lastResultAt: 29000
  }, 30000), true);
});

test('recognition matches the setup that heard the phone, and will not start twice', function () {
  assert.deepEqual(listen.recognitionMode({ ios: false, android: false }), {
    continuous: true,
    interimResults: true,
    maxAlternatives: 3
  });
  assert.equal(listen.canStart({ recRunning: true }), false);
  assert.equal(listen.canStart({ recRunning: false }), true);
  assert.equal(listen.LISTEN_GAP_MS, 600);
});

test('the tutor\'s own words are echo and a nomatch keeps the turn open', function () {
  assert.equal(listen.isEcho('can you tell me', 'Can you tell me?'), true);
  assert.equal(listen.isEcho('can you tell me', 'What is the capital? Can you tell me?'), true);
  assert.equal(listen.isEcho('chennai', 'What is the capital of Tamil Nadu? Can you tell me?'), false);
  assert.equal(listen.isEcho('moon', "What is Earth's natural satellite?"), false);
  assert.equal(listen.isEcho('moon', 'moon'), true);
  assert.equal(listen.isEcho('can you tell me chennai', 'Can you tell me?'), false);
  assert.equal(listen.shouldRestart({
    userDone: false,
    restarts: 1,
    error: '',
    hadNomatch: true,
    submitted: false
  }, 1000), true);
  assert.equal(listen.decide({
    heard: false,
    openedAt: 0,
    userDone: false,
    speechStarted: true
  }, listen.PATIENCE_MS + 5), 'wait');
});

test('replayed Android results do not double the answer', function () {
  assert.equal(listen.collapseRepeats('moon moon'), 'moon');
  assert.equal(listen.collapseRepeats('chennai chennai'), 'chennai');
  assert.equal(listen.collapseRepeats('the capital is the capital is'), 'the capital is');
  var replay = listen.foldResults([
    { isFinal: true, alternatives: ['moon'] },
    { isFinal: true, alternatives: ['moon'] }
  ], 'moon');
  assert.equal(replay.text, 'moon');
  var contained = listen.foldResults([
    { isFinal: true, alternatives: ['chennai'] }
  ], 'I think chennai');
  assert.equal(contained.text, 'I think chennai');
  var kept = listen.joinSession('', 'moon moon');
  assert.equal(kept, 'moon');
});

test('Done uses the latest final even when the box is empty', function () {
  assert.equal(listen.pickDoneText(['', '4 4', '4']), '4 4');
  assert.equal(listen.pickDoneText(['4']), '4');
  assert.equal(listen.pickDoneText(['', '  ']), '');
});

test('a class change mid-listen resets the ear and listens again', function () {
  var live = {
    recRunning: true,
    holding: true,
    userDone: false,
    suppressCommit: true,
    submitted: true,
    lastTutorLine: 'What is the capital?',
    accumulated: 'moon',
    draftAnswer: 'moon',
    micLive: true,
    heardSpeech: true
  };
  var next = listen.resetListenFlags(live);
  assert.equal(next.abort, true);
  assert.equal(next.recRunning, false);
  assert.equal(next.holding, false);
  assert.equal(next.userDone, false);
  assert.equal(next.suppressCommit, false);
  assert.equal(next.restartTimer, null);
  assert.equal(next.submitted, false);
  assert.equal(next.lastTutorLine, '');
  assert.equal(next.accumulated, '');
  assert.equal(next.micLive, false);
  assert.equal(next.heardSpeech, false);
  assert.equal(next.then, 'speak-and-listen');
  assert.equal(listen.canStart({ recRunning: next.recRunning }), true);
});

test('a new turn drops the previous answer from the recogniser', function () {
  var fresh = listen.blankTranscript();
  assert.equal(fresh.draftAnswer, '');
  assert.equal(fresh.accumulated, '');
  assert.deepEqual(fresh.alternatives, []);
  assert.deepEqual(fresh.finals, []);
  assert.equal(fresh.interimOnly, '');
  assert.deepEqual(fresh.bank, []);
  var carried = listen.foldResults([
    { isFinal: true, alternatives: ['chennai'] }
  ], fresh.accumulated);
  assert.equal(carried.text, 'chennai');
  var dirty = listen.foldResults([
    { isFinal: true, alternatives: ['chennai'] }
  ], 'moon');
  assert.equal(dirty.text, 'moon chennai');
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

test('wrong answer then retry then correct grades the second answer', function () {
  var afterWrong = { gradedThisTurn: true, saidText: 'four', userDone: true, suppressCommit: true, heard: true };
  var ready = listen.prepareRetry(afterWrong);
  assert.equal(ready.stopRecognizer, true);
  assert.equal(ready.startFresh, true);
  assert.equal(ready.gradedThisTurn, false);
  assert.equal(ready.saidText, '');
  assert.equal(ready.userDone, false);
  assert.equal(ready.suppressCommit, false);
  assert.equal(ready.heard, false);
  assert.notEqual(ready.saidText, afterWrong.saidText);
  var now = 20000;
  assert.equal(listen.shouldWatchdog({
    saidText: 'five',
    graded: ready.gradedThisTurn,
    fired: ready.watchdogFired,
    receiving: false,
    saidAt: now - listen.SILENCE_MS - 2000,
    silenceMs: listen.SILENCE_MS
  }, now), true);
  assert.equal(listen.endShouldGrade({
    pending: 'five',
    graded: ready.gradedThisTurn,
    userDone: ready.userDone,
    suppressCommit: ready.suppressCommit,
    finalizing: ready.finalizing,
    silenceElapsed: true,
    restart: true
  }), true);
});

test('onend without a final promotes the interim', function () {
  assert.equal(listen.promoteInterim({ sessionHasFinal: false, lastInterim: 'eyes' }), 'eyes');
  assert.equal(listen.promoteInterim({ sessionHasFinal: true, lastInterim: 'eyes' }), '');
  assert.equal(listen.promoteInterim({ sessionHasFinal: false, lastInterim: '  ' }), '');
});

test('stuck flags still grade a pending answer and the watchdog fires once', function () {
  assert.equal(listen.endShouldGrade({
    pending: 'eyes',
    graded: false,
    finishing: true,
    doneWait: false,
    suppressCommit: true,
    userDone: true,
    finalizing: true
  }), true);
  assert.equal(listen.endShouldGrade({
    pending: 'eyes',
    graded: true,
    userDone: true
  }), false);
  assert.equal(listen.endShouldGrade({
    pending: 'eyes',
    graded: false,
    restart: true,
    silenceElapsed: true
  }), true);
  assert.equal(listen.endShouldGrade({ pending: '', graded: false, userDone: true }), false);
  var now = 10000;
  var session = {
    saidText: 'eyes',
    graded: false,
    fired: false,
    receiving: false,
    saidAt: now - listen.SILENCE_MS - 2000,
    silenceMs: listen.SILENCE_MS
  };
  assert.equal(listen.shouldWatchdog(session, now), true);
  assert.equal(listen.shouldWatchdog(session, now - 1), false);
  session.receiving = true;
  assert.equal(listen.shouldWatchdog(session, now), false);
  session.receiving = false;
  session.fired = true;
  assert.equal(listen.shouldWatchdog(session, now), false);
  var flags = listen.resetTurnFlags();
  assert.equal(flags.finalizing, false);
  assert.equal(flags.userDone, false);
  assert.equal(flags.suppressCommit, false);
  assert.equal(flags.doneWait, false);
  assert.equal(flags.gradedThisTurn, false);
});


test('post-speech gap is zero on desktop and only a short settle on phone', function () {
  assert.equal(listen.postSpeechGapMs(true), 0);
  assert.equal(listen.postSpeechGapMs(false), 80);
  assert.ok(listen.postSpeechGapMs(false) < listen.LISTEN_GAP_MS);
});

test('isEarlyFragment retries a clipped first miss, not a correct short answer', function () {
  assert.equal(listen.isEarlyFragment({
    text: 'ta', stars: 0, firstOfTurn: true, retried: false, resultAt: 200, readyAt: 0
  }), true);
  assert.equal(listen.isEarlyFragment({
    text: '', stars: 0, firstOfTurn: true, retried: false, resultAt: 100, readyAt: 0, heardSpeech: true
  }), true);
  assert.equal(listen.isEarlyFragment({
    text: 'Tamil', stars: 3, firstOfTurn: true, retried: false, resultAt: 80, readyAt: 0
  }), false);
  assert.equal(listen.isEarlyFragment({
    text: '38', stars: 2, firstOfTurn: true, retried: false, resultAt: 40, readyAt: 0
  }), false);
  assert.equal(listen.isEarlyFragment({
    text: 'ta', stars: 0, firstOfTurn: true, retried: true, resultAt: 100, readyAt: 0
  }), false);
  assert.equal(listen.isEarlyFragment({
    text: 'chennai is the capital', stars: 0, firstOfTurn: true, retried: false, resultAt: 800, readyAt: 0
  }), false);
  assert.equal(listen.isEarlyFragment({
    text: 'ta', stars: 0, firstOfTurn: false, retried: false, resultAt: 100, readyAt: 0
  }), false);
});
