'use strict';
/* Build r: the mic visibly reacts while the student speaks, on Subjects, the tutor answer screen and the flashcard.
   Simulated recogniser results drive it; no second mic stream is ever opened. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const { skip, sleep, launch } = require('./browser-kit.js');
const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'js', 'app.js'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css', 'styles.css'), 'utf8');

test('wiring: the reaction uses recogniser events and words, never opens its own stream, and respects reduced motion', () => {
  assert.match(app, /orbWords\(/);
  assert.match(app, /is-speaking/);
  assert.match(css, /\.ux-orb\.is-speaking/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)[\s\S]*is-speaking/);
  const block = css.slice(css.indexOf('Build r mic'));
  assert.doesNotMatch(block.slice(0, 6000), /animation:[^;]*\beq\b[^;]*infinite/);
});

/* count getUserMedia calls so a second mic stream shows up */
const countGum = () => {
  window.__gum = 0;
  try {
    const md = navigator.mediaDevices;
    if (md && md.getUserMedia) { const o = md.getUserMedia.bind(md); md.getUserMedia = (c) => { window.__gum++; return o(c); }; }
  } catch (e) { /* no media */ }
};
const speak = (text, final) => {
  const all = window.__srs || [];
  const r = all.filter((x) => x.running).pop() || all[all.length - 1];
  if (!r) throw new Error('no recogniser is running');
  if (r.onspeechstart) r.onspeechstart();
  if (text) r.emit([{ t: text, f: !!final }]);
};
const snap = (sel) => {
  const e = document.querySelector(sel);
  if (!e) return null;
  return { speaking: e.classList.contains('is-speaking'), lvl: parseFloat(getComputedStyle(e).getPropertyValue('--lvl')) || 0 };
};

test('Subjects: interim words light the orb, the bars and the live transcript, then it calms down', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800);
  try {
    const { page } = s;
    await s.gate();
    await page.evaluate(countGum);
    await sleep(400);
    await s.click('#subj-mic');
    await sleep(600);
    const idle = await page.evaluate(snap, '#subj-mic');
    await page.evaluate(speak, 'tell me', false);
    await sleep(250);
    await page.evaluate(speak, 'tell me about', false);
    await sleep(350);
    const mid = await page.evaluate(snap, '.ux-orb');
    const say = await page.evaluate(() => (document.getElementById('subj-say') || {}).textContent || '');
    const bars = await page.evaluate(() => [...document.querySelectorAll('.ux-wave i')].map((b) => parseFloat(b.style.height) || 0));
    assert.equal(mid.speaking, true, 'orb is-speaking while words arrive');
    assert.ok(mid.lvl > (idle.lvl || 0), 'level rises: ' + JSON.stringify({ idle, mid }));
    assert.match(say, /tell me about/i, 'live transcript fills in');
    assert.ok(Math.max(...bars) > 60, 'waveform bars rise: ' + bars.join(','));
    await sleep(2600);
    const after = await page.evaluate(snap, '.ux-orb');
    assert.equal(after.speaking, false, 'calm again after speech stops');
    assert.equal(await page.evaluate(() => window.__gum), 0, 'no extra mic stream');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('lesson list: the orb reacts to interim words', { skip, timeout: 300000 }, async () => {
  const s = await launch(390, 844);
  try {
    const { page } = s;
    await s.gate();
    await page.evaluate(() => { state.lang = 'en'; });
    await s.click('.subj-card[data-accent="civics"]');
    assert.ok(await s.waitFor(() => state.view === 'home', 8000), 'lesson list opens');
    await sleep(1200);
    const has = await page.evaluate(() => !!document.querySelector('.ux-orb'));
    assert.ok(has, 'lesson list shows the orb: view ' + (await page.evaluate(() => state.view)));
    await sleep(800);
    if (!(await page.evaluate(() => (window.__srs || []).some((r) => r.running)))) { await s.click('#pick-mic'); await sleep(800); }
    await page.evaluate(speak, 'tell me', false);
    await sleep(250);
    await page.evaluate(speak, 'tell me more', false);
    await sleep(400);
    const mid = await page.evaluate(snap, '.ux-orb');
    assert.equal(mid.speaking, true, 'orb reacts on the lesson list: ' + JSON.stringify(mid));
    await sleep(2600);
    assert.equal((await page.evaluate(snap, '.ux-orb')).speaking, false);
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

async function toTutor(s, brief) {
  const { page } = s;
  await s.gate();
  await page.evaluate((b) => {
    state.lang = 'en'; chooseClass('c9'); state.view = 'home'; render(); chooseLesson('c9-ss-l4'); startLesson();
  }, brief);
  await s.waitFor(() => state.view === 'tutor' && state.tutor && state.tutor.phase === 'ask', 40000);
  if (brief) {
    await page.evaluate((n) => {
      const qs = tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions;
      const idx = qs.map((q, i) => (q.type === 'brief' ? i : -1)).filter((i) => i >= 0)[n];
      state.tutor.index = idx; state.tutor.results = Array.from({ length: idx }, () => ({ stars: 3, matchedIds: [], missedIds: [] }));
      state.tutor.phase = 'ask'; state.busy = false; state.gradedThisTurn = false; askCurrentQuestion();
    }, 0);
  } else {
    await page.evaluate(() => {
      const qs = tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions;
      const idx = qs.findIndex((q) => q.type !== 'brief' && q.options && q.options.length > 1);
      if (idx >= 0) { state.tutor.index = idx; state.tutor.results = []; state.tutor.phase = 'ask'; askCurrentQuestion(); }
    });
  }
}

test('tutor answer screen: the mic panel reacts while the student answers', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800);
  try {
    const { page } = s;
    await toTutor(s, false);
    await s.waitFor(() => !!document.getElementById('mic-wrap'), 10000);
    await s.waitFor(() => state.holding && !state.tutorSpeaking, 20000);
    await sleep(800);
    const idle = await page.evaluate(snap, '#mic-wrap');
    await page.evaluate(speak, 'the', false);
    await sleep(250);
    await page.evaluate(speak, 'the answer is', false);
    await sleep(250);
    const mid = await page.evaluate(snap, '#mic-wrap');
    const bars = await page.evaluate(() => [...document.querySelectorAll('#mic-wrap .level i')].map((b) => parseFloat(b.style.height) || 0));
    assert.equal(mid.speaking, true, 'panel is-speaking: ' + JSON.stringify({ idle, mid }));
    assert.ok(bars.length && Math.max(...bars) > 50, 'level bars rise: ' + bars.join(','));
    await sleep(3000);
    assert.equal((await page.evaluate(snap, '#mic-wrap')).speaking, false, 'calm after');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('flashcard: the voice mark reacts while the student reads along', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800);
  try {
    const { page } = s;
    await toTutor(s, true);
    assert.ok(await s.waitFor(() => !!document.getElementById('fc-voice'), 10000), 'voice mark on the card');
    await sleep(1500);
    await page.evaluate(speak, 'the', false);
    await sleep(250);
    await page.evaluate(speak, 'the answer is', false);
    await sleep(250);
    const mid = await page.evaluate(snap, '#fc-voice');
    assert.equal(mid.speaking, true, 'fc-voice is-speaking: ' + JSON.stringify(mid));
    await sleep(3200);
    assert.equal((await page.evaluate(snap, '#fc-voice')).speaking, false, 'calm after');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
