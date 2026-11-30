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
  assert.ok(shaped.length >= 16000);
  assert.equal(whisper.isHallucination('Thank you.'), true);
  assert.equal(whisper.isHallucination('[BLANK_AUDIO]'), true);
  assert.equal(whisper.isHallucination('[INAUDIBLE]'), true);
  assert.equal(whisper.isHallucination('(music)'), true);
  assert.equal(whisper.isHallucination('Thanks for watching'), true);
  assert.equal(whisper.isHallucination('you'), true);
  assert.equal(whisper.isHallucination('peacock'), false);
});

test('phones use the small Whisper model and a loud blip is not trimmed away', function () {
  assert.equal(whisper.chooseWhisperModel({ ua: 'Mozilla/5.0 (Linux; Android 13; Pixel)' }), 'Xenova/whisper-tiny');
  assert.equal(whisper.chooseWhisperModel({ ua: 'Mozilla/5.0 (X11)', hardwareConcurrency: 4, deviceMemory: 8 }), 'Xenova/whisper-tiny');
  assert.equal(whisper.chooseWhisperModel({ ua: 'Mozilla/5.0 (X11)', hardwareConcurrency: 16, deviceMemory: 16 }), 'Xenova/whisper-base');
  var samples = new Float32Array(32000);
  var i;
  for (i = 8000; i < 8000 + 3051; i++) samples[i] = 0.9;
  var trimmed = whisper.trimSilence(samples, 16000);
  assert.ok(trimmed.length >= 16000, 'trimmed to ' + trimmed.length);
  assert.equal(whisper.isHallucination('(laughing)'), true);
});

test('16 kHz audio is not stretched', function () {
  var input = new Float32Array([0.2, -0.2, 0.5]);
  var out = whisper.resampleTo16k(input, 16000);
  assert.equal(out.length, 3);
  assert.equal(out[2], 0.5);
});
