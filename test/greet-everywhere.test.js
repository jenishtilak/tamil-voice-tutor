'use strict';
/* Build ac3b: a bare "Hey Teacher" speaks the greeting plus a prompt that fits the screen on EVERY screen, whichever
   recogniser holds the mic there (the wake recogniser, the subjects / lesson-list one, the question's, the shooter's). */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');

const LESSON = () => { const l = unitsSorted(subjectLessons('History'))[0]; return l.id; };
const atType = (ty) => {
  const qs = tutorLesson(state.tutor, locateLesson(state.tutor.lessonId).lesson).questions;
  const i = qs.map((q) => q.type).indexOf(ty);
  state.tutor.index = i; state.tutor.results = Array.from({ length: i }, () => ({ stars: 3, matchedIds: [], missedIds: [] }));
  state.tutor.phase = 'ask'; state.busy = false; state.gradedThisTurn = false; askCurrentQuestion();
};
const SCREENS = [
  ['splash', 'Say a subject to begin', async (p) => p.evaluate(() => { state.view = 'gate'; render(); })],
  ['subjects', 'Which subject', async (p) => p.evaluate(() => { showSubjects(); })],
  ['lesson list', 'Which lesson', async (p) => p.evaluate(() => { chooseSubject('History'); })],
  ['lesson page', 'Say a section name', async (p) => p.evaluate((f) => { chooseLesson(eval(f)()); }, '(' + LESSON + ')')],
  ['question (mcq)', 'Say your answer, next, repeat', async (p) => p.evaluate((f, g) => { chooseLesson(eval(f)()); startLesson(); }, '(' + LESSON + ')')],
  ['question (fill)', 'Say your answer, next, repeat', async (p) => p.evaluate((g) => { eval(g)('fill'); }, '(' + atType + ')')],
  ['read-along', 'Read the words aloud', async (p) => p.evaluate((g) => { eval(g)('match'); setTimeout(() => { try { fcLaunch(); } catch (e) {} }, 300); }, '(' + atType + ')')],
  ['shooter', 'Say a word to shoot', async (p) => p.evaluate((g) => { eval(g)('brief'); setTimeout(() => { try { fcFlipToPlay('hints', true); setTimeout(() => shooterGo(), 600); } catch (e) {} }, 400); }, '(' + atType + ')')],
  ['results', 'Well done', async (p) => p.evaluate(() => { finishLesson(); })],
];

test('"Hey Teacher" greets with a screen-fit prompt on every screen (phone)', { skip, timeout: 600000 }, async () => {
  const s = await launch(390, 844, '?brain=0');
  const report = [];
  try {
    const { page } = s; await s.gate(); await sleep(500);
    await page.evaluate(() => { state.lang = 'en'; render(); });
    await page.mouse.click(2, 2); await page.evaluate(() => wakeGesture()); await sleep(1200);
    const hr = new Date().getHours();
    const want = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
    for (const [name, prompt, go] of SCREENS) {
      await go(page); await sleep(2500);
      /* let any line the screen speaks finish first, as a student would */
      for (let k = 0; k < 3; k++) {
        await s.waitFor(() => !state.tutorSpeaking && Date.now() >= (wake.ignoreUntil || 0) && window.__srs.some((x) => x.running), 20000);
        await sleep(700);
      }
      const via = await page.evaluate(() => {
        wakeDisarm(); wake.lastWake = 0; wake.greeting = false; wake.ignoreUntil = 0; window.__said = [];
        const r = window.__srs.filter((x) => x.running).pop();
        /* as Chrome does: the event carries its recogniser (event.target) */
        const ev = (f) => { const a = [{ transcript: 'hey teacher' }]; a.isFinal = f; return { resultIndex: 0, results: [a], target: r }; };
        if (r) { r.onresult(ev(false)); r.onresult(ev(true)); return r.continuous ? 'wake-rec' : 'screen-rec'; }
        wakeHeard([['hey teacher']], true); return 'wake (no rec running)';
      });
      const ok = await s.waitFor((w) => window.__said.join(' ').indexOf(w) >= 0, 8000, prompt);
      const said = await page.evaluate(() => window.__said.join(' | ') + ' {' + JSON.stringify({ recs: window.__srs.map((r) => [r.running, r.continuous]), rr: state.recRunning, wakeRec: !!wake.rec, armed: wake.armed, gr: wake.greeting, sp: state.tutorSpeaking, ign: wake.ignoreUntil - Date.now(), lw: Date.now() - wake.lastWake, ph: state.tutor && state.tutor.phase }) + '}');
      report.push(name + ' [' + via + ']: ' + (ok ? 'OK' : 'MISSING') + ' — ' + said);
      assert.ok(ok && said.indexOf(want) >= 0, name + ': greeting + "' + prompt + '" spoken, got: ' + said + ' (view ' + await page.evaluate(() => state.view) + ')');
      await s.waitFor(() => !wake.greeting && !state.tutorSpeaking, 10000);
      await page.evaluate(() => { wakeDisarm(); });
    }
    assert.deepEqual(s.errors, []);
  } finally { console.log(report.join('\n')); await s.close(); }
});
