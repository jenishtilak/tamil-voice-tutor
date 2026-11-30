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

test('16 kHz audio is not stretched', function () {
  var input = new Float32Array([0.2, -0.2, 0.5]);
  var out = whisper.resampleTo16k(input, 16000);
  assert.equal(out.length, 3);
  assert.equal(out[2], 0.5);
});
