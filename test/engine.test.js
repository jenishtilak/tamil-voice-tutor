'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const engine = require('../js/engine.js');

const content = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/content.json'), 'utf8'));
const capital = content.classes.find(function (cls) { return cls.id === 'c9'; }).subjects[0].lessons[0].questions[0];

test('Whisper grades once it is loaded, even if Chrome speech exists', function () {
  assert.equal(engine.chooseEngine({
    whisperReady: true,
    whisperFailed: false,
    webSpeech: true
  }), 'whisper');
});

test('Chrome speech is the instant fallback while Whisper is still loading', function () {
  assert.equal(engine.chooseEngine({
    whisperReady: false,
    whisperFailed: false,
    webSpeech: true
  }), 'webspeech');
});

test('a failed model falls back to Chrome speech', function () {
  assert.equal(engine.chooseEngine({
    whisperReady: false,
    whisperFailed: true,
    webSpeech: true
  }), 'webspeech');
});

test('Safari without Web Speech keeps Whisper as the primary ear', function () {
  assert.equal(engine.chooseEngine({
    whisperReady: false,
    whisperFailed: false,
    webSpeech: false
  }), 'whisper');
  assert.equal(engine.chooseEngine({
    whisperReady: true,
    whisperFailed: false,
    webSpeech: false
  }), 'whisper');
});

test('typing is the last resort when both ears fail', function () {
  assert.equal(engine.chooseEngine({
    whisperReady: false,
    whisperFailed: true,
    webSpeech: false
  }), 'type');
});

test('a near miss of a key point is snapped to that point', function () {
  var corrected = engine.postCorrect('chnnai', capital);
  assert.equal(corrected, 'Chennai');
});

test('a clear answer is not rewritten', function () {
  assert.equal(engine.postCorrect('Chennai', capital), 'Chennai');
});

test('question vocab includes accepted answers', function () {
  var vocab = engine.questionVocab(capital);
  assert.match(vocab, /chennai/i);
  assert.ok(vocab.length < 230);
});
