'use strict';
/* Build ac3: the ONE shared matcher (js/match.js). Every visible heading in History, Geography, Civics and Economics is
   found by its own title (both languages), by an en-IN mishearing, with filler and number words; negatives open nothing;
   two close headings ask "Did you mean X or Y?"; a short stem never opens a longer word (Biosphere is not Biology). The
   "Hey Teacher" greeting is time-aware, fits the screen, and its own voice is never taken as an answer. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');
const M = require('../js/match.js');

test('short-stem rule and ambiguity (pure matcher)', () => {
  const subj = [{ id: 'Biology', labels: ['Biology'] }, { id: 'Geography', labels: ['Geography'] }, { id: 'History', labels: ['History'] }];
  assert.equal(M.pick(['biosphere'], subj).kind, 'none', 'Biosphere must not open Biology');
  assert.equal(M.pick(['bio'], subj).kind, 'none', 'a three-letter stem is not enough');
  assert.equal(M.pick(['open geography please'], subj).id, 'Geography');
  assert.equal(M.pick(['jiography'], subj).id, 'Geography', 'en-IN mishearing');
  assert.equal(M.pick(['history', 'hystery'], subj).id, 'History', 'alternatives are used');
  const l = [{ id: 'u1', n: 1, labels: ['Early Tamil Society'] }, { id: 'u2', n: 2, labels: ['Early Tamil Culture'] }, { id: 'u3', n: 3, labels: ['The Middle Ages'] }];
  assert.equal(M.pick(['early tamil'], l).kind, 'ambiguous'); assert.equal(M.pick(['the middle ages', 'the middle age'], l).kind, 'match'); assert.deepEqual(M.pick(['early tamil'], l).ids.sort(), ['u1', 'u2']);
  assert.equal(M.pick(['unit three'], l).id, 'u3'); assert.equal(M.pick(['unit 3'], l).id, 'u3'); assert.equal(M.pick(['open lesson third please'], l).id, 'u3');
  assert.equal(M.pick(['what is the weather'], l).kind, 'none');
});

const slip = (w) => { const i = Math.max(1, Math.floor(w.length / 2)); return w.slice(0, i) + w.slice(i + 1); }; /* drop a letter */
const swap = (w) => { const i = Math.max(1, Math.floor(w.length / 2)); return w.slice(0, i) + (w[i + 1] || '') + w[i] + w.slice(i + 2); };

test('every visible title on every lesson list: exact, mishearing, filler, number; negatives open nothing', { skip, timeout: 240000 }, async () => {
  const s = await launch(1280, 800, '?brain=0');
  try {
    const { page } = s; await s.gate(); await sleep(500);
    const r = await page.evaluate(() => {
      const out = { n: 0, bad: [], neg: [] };
      ['History', 'Geography', 'Civics', 'Economics'].forEach((part) => {
        const ls = subjectLessons(part);
        ls.forEach((l) => {
          const u = unitInfo(l); out.n++;
          const same = (x) => TVTMatch.tokens(unitInfo(x).title).w.join(' ') === TVTMatch.tokens(u.title).w.join(' ') && x.id !== l.id;
          const twin = ls.some(same);
          const ok = (res, what) => { if (!((res.kind === 'match' && res.id === l.id) || (twin && res.kind === 'ambiguous' && res.ids.indexOf(l.id) >= 0))) out.bad.push(part + ' | ' + u.title + ' | ' + what + ' -> ' + res.kind + ' ' + JSON.stringify(res.ids)); };
          ok(parseUnitVoiceEx([u.title], ls), 'exact');
          ok(parseUnitVoiceEx(['open ' + u.title + ' please'], ls), 'filler');
          if (u.n) { ok(parseUnitVoiceEx(['unit ' + u.n], ls), 'number'); ok(parseUnitVoiceEx(['lesson number ' + u.n], ls), 'number2'); }
          ['ta'].forEach((lg) => { const raw = l.title && l.title[lg]; if (raw && raw !== (l.title.en || '')) ok(parseUnitVoiceEx([unitInfo({ title: { en: raw, ta: raw } }).title], ls), 'tamil'); });
          const words = u.title.split(/\s+/).filter((w) => w.replace(/[^A-Za-z]/g, '').length >= 7);
          if (words.length) { const w = words.sort((a, b) => b.length - a.length)[0].replace(/[^A-Za-z]/g, ''); window.__w = w; }
        });
        ['how are you', 'good morning', 'what is photosynthesis', 'play a game', 'banana smoothie', 'blah blah']
          .forEach((t) => { const x = parseUnitVoiceEx([t], ls); if (x.kind === 'match') out.neg.push(part + ' | ' + t + ' -> ' + x.id); });
      });
      return out;
    });
    assert.ok(r.n >= 26, 'saw every visible title: ' + r.n);
    assert.deepEqual(r.bad, [], 'every title found: ' + JSON.stringify(r.bad, null, 1));
    assert.deepEqual(r.neg, [], 'negatives open nothing');
    /* en-IN mishearings of one long heading word, fed as the only utterance, other alternatives as noise */
    const mis = await page.evaluate((slipS, swapS) => {
      const sl = eval('(' + slipS + ')'), sw = eval('(' + swapS + ')'); const bad = []; let n = 0;
      ['History', 'Geography', 'Civics', 'Economics'].forEach((part) => {
        const ls = subjectLessons(part);
        ls.forEach((l) => {
          const t = unitInfo(l).title; const toks = t.split(/\s+/); const long = toks.map((w, i) => [w.replace(/[^A-Za-z]/g, ''), i]).filter((x) => x[0].length >= 8).sort((a, b) => b[0].length - a[0].length)[0];
          if (!long) return;
          [sl, sw].forEach((f) => { const m = toks.slice(); m[long[1]] = f(long[0]); n++;
            const res = parseUnitVoiceEx([m.join(' ')], ls); if (!(res.kind === 'match' && res.id === l.id) && !(res.kind === 'ambiguous' && res.ids.indexOf(l.id) >= 0)) bad.push(part + ' | ' + m.join(' ') + ' -> ' + res.kind); });
        });
      });
      return { n, bad };
    }, slip.toString(), swap.toString());
    assert.ok(mis.n >= 20, 'mishearings tried ' + mis.n);
    assert.deepEqual(mis.bad, [], 'mishearings are found (or asked about): ' + JSON.stringify(mis.bad));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('"Hey Teacher": a time-aware greeting that fits the screen, then listening; its own voice is not an answer', { skip, timeout: 240000 }, async () => {
  const s = await launch(390, 844, '?brain=0&wake=1');
  try {
    const { page } = s; await s.gate(); await sleep(500);
    await page.evaluate(() => { state.lang = 'en'; render(); }); await page.mouse.click(2, 2); await page.evaluate(() => wakeGesture()); await sleep(1500);
    await page.evaluate(() => { window.__said = []; });
    const hr = await page.evaluate(() => new Date().getHours());
    const want = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    await page.evaluate(() => wakeHeard([['hey teacher']], true));
    assert.ok(await s.waitFor(() => (window.__said || []).length > 0, 10000), 'it speaks');
    /* while it speaks, a result (its own voice) is ignored */
    const before = await page.evaluate(() => state.view);
    await page.evaluate(() => wakeHeard([['open history']], true));
    assert.equal(await page.evaluate(() => state.view), before, 'its own voice is not taken as an answer');
    assert.ok(await s.waitFor(() => wake.armed && !state.tutorSpeaking && Date.now() >= wake.ignoreUntil, 20000), 'then it listens right away');
    let said = await page.evaluate(() => window.__said.join(' | '));
    assert.ok(said.indexOf(want + '!') >= 0 && said.indexOf('Which subject') >= 0, 'subjects screen: ' + said);
    /* the lesson list asks for a lesson; Tamil mode uses the Tamil greeting */
    await page.evaluate(() => { wakeDisarm(); chooseSubject('History'); }); await sleep(1000);
    await page.evaluate(() => { wakeDisarm(); window.__said = []; wake.lastWake = 0; wake.greeting = false; wake.ignoreUntil = 0; wakeHeard([['hey teacher']], true); });
    assert.ok(await s.waitFor(() => (window.__said || []).length > 0, 10000));
    assert.ok(await s.waitFor(() => window.__said.join(' ').indexOf('Which lesson') >= 0, 10000), 'the prompt is spoken');
    said = await page.evaluate(() => window.__said.join(' | '));
    assert.ok(said.indexOf(want + '!') >= 0 && said.indexOf('Which lesson') >= 0, 'lesson list: ' + said);
    assert.ok(await s.waitFor(() => !state.tutorSpeaking && Date.now() >= (wake.ignoreUntil || 0), 20000), 'quiet before the Tamil turn');
    await page.evaluate(() => { wakeDisarm(); state.lang = 'ta'; render(); window.__said = []; wake.lastWake = 0; wake.greeting = false; wake.ignoreUntil = 0; wakeHeard([['ஹே டீச்சர்']], true); });
    assert.ok(await s.waitFor(() => /(காலை|மதிய|மாலை) வணக்கம்/.test(window.__said.join(' ')), 15000), 'Tamil greeting: ' + await page.evaluate(() => window.__said.join(' | ')));
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});

test('integrated teacher: on the lesson list, after "Hey Teacher", "how are you" is answered aloud and stays; "Industrial Revolution" opens the lesson; no talk button or panel', { skip, timeout: 300000 }, async () => {
  const s = await launch(1280, 800, '?brain=0&wake=1');
  try {
    const { page } = s; await s.gate(); await sleep(500);
    await page.evaluate(() => { state.lang = 'en'; render(); }); await page.mouse.click(2, 2); await page.evaluate(() => wakeGesture()); await sleep(1200);
    assert.equal(await page.evaluate(() => !!document.getElementById('talk-btn') || !!document.getElementById('avvai-talk') || !!document.querySelector('[data-action="talk-avvai"]')), false, 'no Talk button or panel on subjects');
    await page.evaluate(() => { chooseSubject('History'); }); await sleep(1000);
    assert.equal(await page.evaluate(() => !!document.getElementById('talk-btn')), false, 'no Talk button on the lesson list');
    const hit = (t) => page.evaluate((t) => { wakeDisarm(); wake.lastWake = 0; wake.greeting = false; wake.ignoreUntil = 0; window.__said = []; wakeHeard([[t]], true); }, t);
    await hit('hey teacher how are you');
    assert.ok(await s.waitFor(() => (window.__said || []).join(' ').indexOf('doing great') >= 0, 15000), 'a spoken reply');
    assert.equal(await page.evaluate(() => state.view + ' ' + state.part), 'home History', 'stays on the lesson list');
    assert.equal(await page.evaluate(() => !!document.getElementById('avvai-talk') || talk.lines.length > 0), false, 'no chat transcript');
    assert.ok(await s.waitFor(() => wake.armed && !state.tutorSpeaking, 15000), 'listens again');
    await hit('hey teacher industrial revolution');
    assert.ok(await s.waitFor(() => /c9-ss/.test(state.lessonId || '') && state.view !== 'home' || (wakeHeadChoice.ids && wakeHeadChoice.ids.length), 15000), 'opened, or asked between the two Industrial Revolution units');
    assert.deepEqual(s.errors, []);
  } finally { await s.close(); }
});
