'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const whisper = require('../js/whisper.js');

test('resampling to 16 kHz keeps the length of the recording', function () {
  var input = new Float32Array(48000);
  input[0] = 1;
  var out = whisper.resampleTo16k(input, 48000);
  assert.equal(out.length, 16000);
  assert.ok(Math.abs(out[0] - 1) < 0.001);
});

test('silence is not sent to Whisper and stock phrases are ignored', function () {
  var quiet = new Float32Array(16000);
  var stats = whisper.audioStats(quiet);
  assert.ok(stats.peak < 0.02);
  var tone = new Float32Array(16000);
  var i;
  for (i = 0; i < tone.length; i++) tone[i] = i > 4000 && i < 12000 ? 0.05 : 0;
  var shaped = whisper.conditionClip(tone, 16000);
  var after = whisper.audioStats(shaped);
  assert.ok(after.peak > 0.8 && after.peak <= 1);
  assert.ok(shaped.length < tone.length);
  assert.equal(whisper.isHallucination('Thank you.'), true);
  assert.equal(whisper.isHallucination('[BLANK_AUDIO]'), true);
  assert.equal(whisper.isHallucination('[INAUDIBLE]'), true);
  assert.equal(whisper.isHallucination('(music)'), true);
  assert.equal(whisper.isHallucination('Thanks for watching'), true);
  assert.equal(whisper.isHallucination('you'), true);
  assert.equal(whisper.isHallucination('peacock'), false);
});

test('16 kHz audio is not stretched', function () {
  var input = new Float32Array([0.2, -0.2, 0.5]);
  var out = whisper.resampleTo16k(input, 16000);
  assert.equal(out.length, 3);
  assert.equal(out[2], 0.5);
});
