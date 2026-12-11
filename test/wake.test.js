'use strict';
/* Build t: hands-free wake phrase. Mocked SpeechRecognition (browser-kit). */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { skip, sleep, launch } = require('./browser-kit.js');
const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

function loadParse() {
  const a = app.indexOf('var WAKE_GREET');
  const b = app.indexOf('function wakeWanted');
  return new Function(app.slice(a, b) + '; return wakeParse;')();
}

test('wakeParse: every phrase family wakes, including Tamil script and ASR spellings', () => {
  const p = loadParse();
  const yes = ['hey guru', 'hi guru', 'Hey Guru, open civics', 'ஹே குரு', 'hey avvai', 'hi avvai', 'vanakkam avvai', 'வணக்கம் ஔவை', 'வணக்கம் அவ்வை',
    'hey avai', 'hey avvaiyar', 'hey ovvai', 'hey owai', 'hey ow wai', 'hey a why', 'ஹே அவ்வை', 'hey அவை', 'vanakkam அவை', 'hey tutor', 'ஹே டியூட்டர்', 'hey teacher'];
  yes.forEach((t) => assert.notEqual(p(t), null, 'should wake: ' + t));
  assert.equal(p('hey guru open civics'), 'open civics');
  assert.equal(p('hey avvai'), '');
});

test('wakeParse: chat, bare names and "அவை" in a sentence never wake', () => {
  const p = loadParse();
  const no = ['guru', 'avvai', 'அவை', 'the guru said so', 'my teacher is Guru Prasad', 'guru prasad is my friend', 'I like guru movies',
    'அவை மிகவும் பழமையானவை', 'அவை எங்கே', 'avvai was a poet', 'civics', 'hey', 'open civics', 'hey guys', 'hey google', 'vanakkam', 'tutor'];
  no.forEach((t) => assert.equal(p(t), null, 'should not wake: ' + t));
});

const running = () => (window.__srs || []).filter((r) => r.running);
async function armed(s) {
  return s.waitFor(() => !!window.__wakeRec, 8000);
}
async function mark(page) {
  await page.evaluate(() => { window.__wakeRec = (window.__srs || []).filter((r) => r.running && r.continuous).pop() || null; });
}
const emit = (page, text, final) => page.evaluate((t, f) => { window.__wakeRec.emit([{ t, f }]); }, text, final);

test('default is off: no toggle pressed, no wake recogniser; the toggle turns it on', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800);
  try {
    const { page } = s;
    await s.gate(); await sleep(1200);
    assert.equal(await page.evaluate(() => document.getElementById('wake-toggle').getAttribute('aria-pressed')), 'false');
    assert.equal(await page.evaluate(() => (window.__srs || []).some((r) => r.continuous)), false, 'no continuous recogniser while off');
    await s.click('#wake-toggle'); await sleep(1200);
    assert.equal(await page.evaluate(() => document.getElementById('wake-toggle').getAttribute('aria-pressed')), 'true');
    assert.ok(await page.evaluate(() => (window.__srs || []).some((r) => r.running && r.continuous)), 'wake recogniser runs when on');
    assert.match(await page.evaluate(() => document.getElementById('wake-hint').textContent), /Hey Guru.*Hey Avvai/);
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('?wake=1 starts hands-free ON; waking with a command in one breath opens Civics', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await s.gate(); await sleep(1500);
    assert.equal(await page.evaluate(() => document.getElementById('wake-toggle').getAttribute('aria-pressed')), 'true');
    await mark(page);
    assert.ok(await armed(s), 'wake recogniser running');
    await emit(page, 'hey guru open civics', true);
    assert.ok(await s.waitFor(() => state.view === 'home' && /civics/i.test(state.part || ''), 6000), 'Civics opened: ' + (await page.evaluate(() => state.view + ' ' + state.part)));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('waking with the phrase alone, then the next utterance is the command (Tamil script)', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await s.gate(); await sleep(1500);
    await mark(page); assert.ok(await armed(s));
    await emit(page, 'ஹே அவ்வை', true);
    await sleep(300);
    assert.equal(await page.evaluate(() => state.view), 'subjects', 'still on Subjects, waiting for the command');
    assert.match(await page.evaluate(() => document.getElementById('subj-say').textContent), /Listening|கேட்கிறது/);
    await emit(page, 'geography', true);
    assert.ok(await s.waitFor(() => state.view === 'home' && /geography/i.test(state.part || ''), 6000), 'Geography opened');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('speech without the wake phrase is ignored silently', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await s.gate(); await sleep(1500);
    await mark(page); assert.ok(await armed(s));
    for (const t of ['open civics', 'civics', 'guru prasad is my friend', 'அவை எங்கே', 'avvai']) { await emit(page, t, true); await sleep(250); }
    assert.equal(await page.evaluate(() => state.view), 'subjects');
    assert.equal(await page.evaluate(() => document.querySelectorAll('.toast:not([hidden])').length), 0, 'no toast');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('wake listening restarts after the recogniser ends', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await s.gate(); await sleep(1500);
    await mark(page); assert.ok(await armed(s));
    const before = await page.evaluate(() => window.__srs.length);
    await page.evaluate(() => { const r = window.__wakeRec; r.running = false; if (r.onend) r.onend(); });
    assert.ok(await s.waitFor((n) => window.__srs.length > n && window.__srs.some((r) => r.running && r.continuous), 8000, before), 'restarted');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('wake listening pauses while the tutor speaks (TTS)', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await s.gate(); await sleep(1500);
    await mark(page); assert.ok(await armed(s));
    await page.evaluate(() => { state.tutorSpeaking = true; });
    assert.ok(await s.waitFor(() => !(window.__srs || []).some((r) => r.running && r.continuous), 4000), 'paused during TTS');
    await page.evaluate(() => { state.tutorSpeaking = false; });
    assert.ok(await s.waitFor(() => (window.__srs || []).some((r) => r.running && r.continuous), 6000), 'resumes after TTS');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('tap-to-talk still works with hands-free on, and only one recogniser holds the mic', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?wake=1');
  try {
    const { page } = s;
    await s.gate(); await sleep(1500);
    await s.click('#subj-mic'); await sleep(900);
    assert.equal(await page.evaluate(() => (window.__srs || []).filter((r) => r.running && r.continuous).length), 0, 'wake recogniser stopped for tap-to-talk');
    await s.say('civics', true);
    assert.ok(await s.waitFor(() => state.view === 'home', 6000), 'tap-to-talk opens Civics');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
