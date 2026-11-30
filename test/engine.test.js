'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const engine = require('../js/engine.js');

const content = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/content.json'), 'utf8'));
const capital = content.classes.find(function (cls) { return cls.id === 'c9'; }).subjects[0].lessons[0].questions[0];

test('Android Chrome keeps Web Speech even when Whisper is ready', function () {
  assert.equal(engine.chooseEngine({
    android: true,
    webSpeech: true,
    whisperReady: true,
    whisperFailed: false
  }), 'webspeech');
  assert.equal(engine.shouldCapture({
    android: true,
    webSpeech: true,
    whisperReady: true
  }), false);
});

test('iPhone and Firefox, with no Web Speech, use Whisper', function () {
  assert.equal(engine.chooseEngine({
    android: false,
    webSpeech: false,
    whisperReady: false,
    whisperFailed: false
  }), 'whisper');
  assert.equal(engine.chooseEngine({
    android: false,
    webSpeech: false,
    whisperReady: true,
    whisperFailed: false
  }), 'whisper');
  assert.equal(engine.shouldCapture({ webSpeech: false, whisperFailed: false }), true);
});

test('?whisper=1 forces Whisper even on Android Chrome', function () {
  assert.equal(engine.chooseEngine({
    android: true,
    webSpeech: true,
    whisperReady: true,
    forceWhisper: true
  }), 'whisper');
});

test('a single nomatch stays on Chrome; Whisper is only a real failure', function () {
  assert.equal(engine.shouldSwitchToWhisper('nomatch', false), false);
  assert.equal(engine.shouldSwitchToWhisper('empty-speech', false), false);
  assert.equal(engine.shouldSwitchToWhisper('no-speech', false), false);
  assert.equal(engine.shouldSwitchToWhisper('network', false), true);
  assert.equal(engine.shouldSwitchToWhisper('service-not-allowed', false), true);
  assert.equal(engine.shouldSwitchToWhisper('not-allowed', false), true);
  assert.equal(engine.shouldSwitchToWhisper('audio-capture', false), true);
  assert.equal(engine.shouldSwitchToWhisper('language-not-supported', false), true);
  assert.equal(engine.shouldSwitchToWhisper('start-failed', false), true);
  assert.equal(engine.shouldSwitchToWhisper('network', true), false);
  assert.equal(engine.chooseEngine({
    android: true,
    webSpeech: true,
    preferWhisper: true,
    whisperReady: false,
    whisperFailed: false
  }), 'webspeech');
});

test('a saved Whisper flag does not take the ear while Chrome can hear', function () {
  assert.equal(engine.applyStoredEar(
    { useWhisper: true, whisperPref: true },
    { webSpeech: true, forceWhisper: false, whisperReady: false }
  ), 'webspeech');
  assert.equal(engine.applyStoredEar(
    { useWhisper: true },
    { webSpeech: true, forceWhisper: true }
  ), 'whisper');
  assert.equal(engine.applyStoredEar(
    { useWhisper: true },
    { webSpeech: true, webSpeechFailed: true, whisperFailed: false }
  ), 'whisper');
});

test('a new question tries Chrome again and English does not bias Whisper', function () {
  assert.equal(engine.freshQuestionEar({
    webSpeech: true,
    forceWhisper: false,
    whisperFailed: false
  }), 'webspeech');
  assert.equal(engine.shouldSwitchToWhisper('unknown', false), false);
  assert.equal(engine.shouldSwitchToWhisper('', false), false);
  assert.equal(engine.shouldSwitchToWhisper('start-failed', false), true);
  assert.equal(engine.biasPrompt('en', 'Chennai, cow'), '');
  assert.equal(engine.biasPrompt('ta', 'cow'), 'cow');
});

test('Chrome stays the ear until a hard speech error', function () {
  assert.equal(engine.chooseEngine({
    webSpeech: true,
    whisperReady: true,
    whisperFailed: false
  }), 'webspeech');
  assert.equal(engine.chooseEngine({
    android: true,
    webSpeech: true,
    webSpeechFailed: true,
    whisperReady: false,
    whisperFailed: false
  }), 'whisper');
});

test('a second opinion never runs on Android or while the mic is open', function () {
  assert.equal(engine.allowSecondOpinion({
    android: true,
    webSpeech: true,
    whisperReady: true,
    micReleased: true
  }), false);
  assert.equal(engine.allowSecondOpinion({
    android: false,
    webSpeech: true,
    whisperReady: true,
    micOpen: true,
    micReleased: true
  }), false);
  assert.equal(engine.allowSecondOpinion({
    android: false,
    webSpeech: true,
    whisperReady: true,
    micReleased: true
  }), true);
});

test('an empty Whisper result keeps the Chrome transcript, or listens again', function () {
  var kept = engine.pickHeard({ engine: 'whisper', whisperText: 'ok', webText: 'Chennai' });
  assert.equal(kept.text, 'Chennai');
  assert.equal(kept.used, 'webspeech');
  assert.equal(kept.relisten, false);
  var again = engine.pickHeard({ engine: 'whisper', whisperText: '', webText: '' });
  assert.equal(again.relisten, true);
  assert.equal(again.text, '');
});

test('typing is the last resort when both ears fail', function () {
  assert.equal(engine.chooseEngine({
    whisperReady: false,
    whisperFailed: true,
    webSpeech: false
  }), 'type');
});

test('a near miss of a key point is snapped to that point', function () {
  var corrected = engine.postCorrect('cheni', capital);
  assert.equal(corrected, 'Chennai');
});

test('a clear answer is not rewritten', function () {
  assert.equal(engine.postCorrect('Chennai', capital), 'Chennai');
});

test('the Whisper prompt does not contain this question\'s answer', function () {
  var lesson = content.classes.find(function (cls) { return cls.id === 'c9'; }).subjects[0].lessons[0];
  var vocab = engine.questionVocab(capital, lesson);
  assert.doesNotMatch(vocab, /chennai/i);
  assert.doesNotMatch(vocab, /சென்னை/);
  assert.equal(engine.questionVocab(capital), '');
  assert.ok(vocab.length < 200);
});
