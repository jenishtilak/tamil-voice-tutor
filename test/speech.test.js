'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const speech = require('../js/speech.js');

function voice(lang, name) {
  return { lang: lang, name: name || lang };
}

test('voice picker prefers an exact ta-IN voice', function () {
  var chosen = speech.pickVoiceFrom([
    voice('en-US'),
    voice('ta'),
    voice('ta-IN', 'Tamil India')
  ], 'ta');
  assert.equal(chosen.name, 'Tamil India');
});

test('voice picker accepts any ta voice when ta-IN is missing', function () {
  var chosen = speech.pickVoiceFrom([voice('en-IN'), voice('ta-LK')], 'ta');
  assert.equal(chosen.lang, 'ta-LK');
  assert.equal(speech.pickVoiceFrom([voice('en-US')], 'ta'), null);
});

test('english picker prefers en-IN', function () {
  var chosen = speech.pickVoiceFrom([voice('en-US'), voice('en-IN')], 'en');
  assert.equal(chosen.lang, 'en-IN');
});

test('spoken text drops question marks and never keeps a lone mark', function () {
  assert.equal(speech.sanitizeForSpeech('தமிழ்நாட்டின் தலைநகரம் எது?'), 'தமிழ்நாட்டின் தலைநகரம் எது');
  assert.equal(speech.sanitizeForSpeech('Hello?'), 'Hello');
  assert.equal(speech.sanitizeForSpeech('?'), '');
  assert.equal(speech.sanitizeForSpeech(' ? '), '');
  assert.equal(speech.sanitizeForSpeech(''), '');
});

test('without a Tamil voice the plan speaks English and not a question mark', function () {
  var plan = speech.planSpeech({
    lang: 'ta',
    ta: 'தமிழ்நாட்டின் தலைநகரம் எது?',
    en: 'What is the capital of Tamil Nadu?'
  }, [voice('en-US')]);
  assert.equal(plan.speak, true);
  assert.equal(plan.fallback, true);
  assert.equal(plan.lang, 'en-IN');
  assert.equal(plan.text, 'What is the capital of Tamil Nadu');
  assert.equal(plan.text.indexOf('?'), -1);
});

test('a Tamil voice keeps the Tamil sentence without the question mark', function () {
  var tamil = voice('ta-IN');
  var plan = speech.planSpeech({
    lang: 'ta',
    ta: 'எது?',
    en: 'What?'
  }, [tamil, voice('en-IN')]);
  assert.equal(plan.fallback, false);
  assert.equal(plan.lang, 'ta-IN');
  assert.equal(plan.voice, tamil);
  assert.equal(plan.text, 'எது');
});

test('long speech is split into short chunks', function () {
  var text = 'Try again. The answer is five. ' + new Array(20).join('Please listen carefully to the next part of this hint. ');
  var parts = speech.splitForSpeech(text);
  assert.ok(parts.length > 1);
  parts.forEach(function (part) { assert.ok(part.length <= 150, part.length); });
  assert.equal(speech.splitForSpeech('Correct!').join(' '), 'Correct!');
});

test('english mode does not speak Tamil', function () {
  var plan = speech.planSpeech({
    lang: 'en',
    ta: 'எது?',
    en: 'What is it?'
  }, [voice('ta-IN'), voice('en-GB')]);
  assert.equal(plan.text, 'What is it');
  assert.equal(plan.lang, 'en-IN');
});
