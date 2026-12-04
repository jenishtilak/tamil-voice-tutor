'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const listen = require('../js/listen.js');
const whisper = require('../js/whisper.js');

const root = path.join(__dirname, '..');
const read = function (file) { return fs.readFileSync(path.join(root, file), 'utf8'); };

function row(text, isFinal, extra) {
  return Object.assign({ isFinal: !!isFinal, alternatives: [text] }, extra || {});
}

/* ---- symptom 2: "I say it again and it shows twice" ---- */

test('a repeated answer shows once: final "Chennai" then a new row "Chennai" is not "Chennai Chennai"', function () {
  const out = listen.heardFromResults([row('Chennai', true), row('Chennai', false)]);
  assert.equal(out.text, 'Chennai');
  const both = listen.heardFromResults([row('Chennai', true), row('Chennai', true)]);
  assert.equal(both.text, 'Chennai');
  const phrase = listen.heardFromResults([row('the capital is Chennai', true), row('the capital is Chennai', false)]);
  assert.equal(phrase.text, 'the capital is Chennai');
});

test('the old display joined every row with a space (this is what doubled)', function () {
  const rows = [row('Chennai', true), row('Chennai', false)];
  const naive = rows.map(function (r) { return r.alternatives[0]; }).join(' ');
  assert.equal(naive, 'Chennai Chennai');
  assert.notEqual(listen.heardFromResults(rows).text, naive);
});

test('a repeat that adds words extends the answer instead of doubling it', function () {
  const out = listen.heardFromResults([row('Chennai', true), row('Chennai is the capital', false)]);
  assert.equal(out.text, 'Chennai is the capital');
});

test('each finished utterance stays available as its own gradeable alternative', function () {
  const out = listen.heardFromResults([row('Chennai', true), row('um', true)]);
  assert.ok(out.alternatives.indexOf('Chennai') >= 0);
  assert.equal(listen.cleanHeard('Tamil Tamil'), 'Tamil');
  assert.equal(listen.cleanHeard('Tamil Nadu Tamil Nadu'), 'Tamil Nadu');
  assert.equal(listen.cleanHeard('thirty eight'), 'thirty eight');
});

/* ---- symptom 1: "it recognises but does not show" ---- */

const tutorLine = 'Try again. The answer is Chennai. What is the capital of Tamil Nadu? Can you tell me?';

test('a student repeating the answer the tutor just said is shown, not thrown away as echo', function () {
  const ended = 10000;
  const said = listen.heardFromResults([
    row('the capital is Chennai', true, { seenAt: ended + 2500, wasSpeaking: false })
  ], { spoken: tutorLine, ttsEndedAt: ended });
  assert.equal(said.text, 'the capital is Chennai');
  assert.equal(said.dropped, 0);
});

test('the tutor\'s own voice while it talks is still dropped, and the answer after it is kept', function () {
  const ended = 10000;
  const out = listen.heardFromResults([
    row('what is the capital of Tamil Nadu', true, { seenAt: 9700, wasSpeaking: true }),
    row('Chennai', true, { seenAt: ended + 1800, wasSpeaking: false })
  ], { spoken: tutorLine, ttsEndedAt: ended });
  assert.equal(out.text, 'Chennai');
  assert.equal(out.dropped, 1);
  const only = listen.heardFromResults([
    row('the answer is chennai', false, { seenAt: 9900, wasSpeaking: true })
  ], { spoken: tutorLine, ttsEndedAt: 0 });
  assert.equal(only.text, '');
  assert.equal(only.dropped, 1);
});

test('echo is only suspected while the tutor talks and for a short window after', function () {
  assert.equal(listen.echoWindowOpen(5000, 0, true), true);
  assert.equal(listen.echoWindowOpen(5000, 4000, false), true);
  assert.equal(listen.echoWindowOpen(4000 + listen.ECHO_WINDOW_MS + 1, 4000, false), false);
  assert.equal(listen.echoWindowOpen(5000, 0, false), false);
  assert.equal(listen.rowMayBeEcho({ wasSpeaking: false, seenAt: 20000 }, 10000), false);
  assert.equal(listen.rowMayBeEcho({ wasSpeaking: false, seenAt: 10300 }, 10000), true);
});

test('the Chrome handler shows one clean transcript straight away and never silently drops a repeat', function () {
  const src = read('js/app.js');
  const fn = src.match(/rec\.onresult = function \(event\) \{[\s\S]*?\n  \};\n  rec\.onerror/)[0];
  assert.match(fn, /TVTListen\.heardFromResults\(/);
  assert.match(fn, /paintHeard\(live, 'live'\)/);
  assert.match(fn, /setListeningUI\(true, live\)/);
  assert.doesNotMatch(fn, /instant/);
  assert.doesNotMatch(fn, /rejectEcho/);
  assert.match(fn, /early grade/);
  assert.match(src, /function rejectEcho\(text\) \{\s*if \(!text \|\| !TVTListen\.echoWindowOpen\(/);
  assert.match(src, /TVTListen\.cleanHeard\(raw\)/);
});

test('every tutor line starts a fresh arm cycle so a stale flag cannot skip the mic or the cue', function () {
  const src = read('js/app.js');
  const say = src.match(/function say\(parts, opts\) \{[\s\S]*?return releaseForSpeech/)[0];
  assert.match(say, /state\.prearmed = false;/);
  assert.match(say, /state\.speakCued = false;/);
  assert.match(say, /state\.ttsEndedAt = 0;/);
  assert.match(src, /if \(!opts\.restart\) \{\s*state\.beeped = false;\s*state\.speakCued = false;/);
  assert.match(src, /if \(state\.speakCued\) \{\s*applyMicMode\(\);/);
});

/* ---- Whisper pre-roll must not copy the end of the answer onto the start ---- */

test('whisper pre-roll is frozen when capture starts and holds no tutor audio', function () {
  const src = read('js/whisper.js');
  const start = src.match(/function startPcmCapture\(stream, onSpeech, opts\) \{[\s\S]*?var recorder = startMediaRecorder\(stream\);[\s\S]*?if \(!AC\)/)[0];
  assert.match(start, /takePreRoll\(opts\.preRollSince\)/);
  assert.match(src, /chunks = prependPreRoll\(chunks, sampleRate, preRoll\)/);
  assert.doesNotMatch(src, /prependPreRoll\(chunks, sampleRate\)/);
  const entries = [{ at: 100 }, { at: 400 }, { at: 700 }];
  assert.deepEqual(whisper.sliceActivePreRoll(entries, 500).map(function (e) { return e.at; }), [700]);
  assert.deepEqual(whisper.sliceActivePreRoll(entries, 0).length, 3);
  assert.equal(whisper.sliceActivePreRoll(entries, undefined).length, 0);
  const app = read('js/app.js');
  assert.match(app, /preRollSince: state\.prearmed && state\.ttsEndedAt \? state\.ttsEndedAt : undefined/);
});
