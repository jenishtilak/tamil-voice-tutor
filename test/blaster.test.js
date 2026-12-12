'use strict';

/* Answer Blaster: targets come from the lesson, the child's spoken answer is
   matched with the lesson grader, rounds end kindly and nobody gets stuck. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const blaster = require('../js/blaster.js');
const grade = require('../js/grade.js');
const exercise = require('../js/exercise.js');
const content = require('../data/content.json');

const root = path.join(__dirname, '..');
const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');

function lessons() {
  const list = [];
  content.classes.forEach(function (cls) {
    cls.subjects.forEach(function (sub) {
      /* the game gets only the questions that work as a spoken answer (the app does the same) */
      sub.lessons.forEach(function (lesson) {
        list.push(Object.assign({}, lesson, { questions: lesson.questions.filter(exercise.gameOk) }));
      });
    });
  });
  return list;
}
function lessonById(id) { return lessons().find(function (l) { return l.id === id; }); }
function seeded(seed) {
  let s = seed >>> 0;
  return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
function body(name) {
  const start = app.indexOf('function ' + name + '(');
  assert.ok(start >= 0, name);
  return app.slice(start, app.indexOf('\n}\n', start) + 3);
}
function playToEnd(game, pick) {
  let guard = 0;
  while (!game.over && guard++ < 50) {
    pick(game.round);
    blaster.next(game);
  }
  return guard;
}

test('targets: the right answer plus distractors from the same lesson, no repeats, 3 or 4 stars', function () {
  lessons().forEach(function (lesson) {
    lesson.questions.forEach(function (q, qi) {
      for (let seed = 1; seed <= 6; seed++) {
        const targets = blaster.buildTargets(lesson, q, { rng: seeded(seed * 31 + qi) });
        assert.ok(targets.length >= 3 && targets.length <= 4, lesson.id + ' has ' + targets.length);
        assert.equal(targets.filter(function (t) { return t.right; }).length, 1);
        assert.equal(targets.find(function (t) { return t.right; }).qid, q.id);
        const keys = targets.map(function (t) { return t.label.en + '|' + t.label.ta; });
        assert.equal(new Set(keys).size, keys.length, 'no two stars with the same answer');
        const ids = new Set(lesson.questions.map(function (x) { return x.id; }));
        targets.forEach(function (t) { assert.ok(ids.has(t.qid), 'distractor from the same lesson'); });
        assert.deepEqual(targets.map(function (t) { return t.id; }), targets.map(function (_, i) { return 't' + i; }));
      }
    });
  });
});

test('targets: the right star is not always in the same place', function () {
  const lesson = lessonById('c2-evs-l1');
  const spots = new Set();
  for (let seed = 1; seed <= 20; seed++) {
    const targets = blaster.buildTargets(lesson, lesson.questions[0], { rng: seeded(seed) });
    spots.add(targets.findIndex(function (t) { return t.right; }));
  }
  assert.ok(spots.size >= 3);
});

test('targets: a tiny lesson borrows distractors from the pool so there are always choices', function () {
  const big = lessonById('c2-evs-l1');
  const tiny = { id: 'tiny', questions: [big.questions[0], big.questions[1]] };
  const pool = lessonById('c3-evs-l1').questions;
  const targets = blaster.buildTargets(tiny, tiny.questions[0], { rng: seeded(3), pool: pool });
  assert.ok(targets.length >= 3);
  const alone = blaster.buildTargets({ id: 'one', questions: [big.questions[0]] }, big.questions[0], {});
  assert.equal(alone.length, 1, 'with nothing to borrow, only the right star (one tap or word wins)');
});

test('matching: every accepted answer, in Tamil or English, hits the right star in every lesson', function () {
  lessons().forEach(function (lesson) {
    lesson.questions.forEach(function (q, qi) {
      const round = { status: 'live', question: q, targets: blaster.buildTargets(lesson, q, { rng: seeded(qi + 7) }) };
      const says = [q.answer.en, q.answer.ta].concat(q.keyPoints.flatMap(function (p) { return p.accept; }));
      says.forEach(function (said) {
        const m = blaster.matchHeard(grade, round, [said]);
        assert.ok(m && m.target.right, q.id + ' "' + said + '" -> ' + (m ? m.target.label.en : 'nothing'));
      });
    });
  });
});

test('matching: saying a distractor hits that distractor, even a word that is also in the question', function () {
  lessons().forEach(function (lesson) {
    lesson.questions.forEach(function (q, qi) {
      const round = { status: 'live', question: q, targets: blaster.buildTargets(lesson, q, { rng: seeded(qi + 11) }) };
      round.targets.filter(function (t) { return !t.right; }).forEach(function (t) {
        [t.label.en, t.label.ta].forEach(function (said) {
          const m = blaster.matchHeard(grade, round, [said]);
          assert.ok(m && m.target.id === t.id, q.id + ' "' + said + '"');
        });
      });
    });
  });
  const tn = lessonById('c9-ss-l1');
  const q = tn.questions.find(function (x) { return x.answer.en === 'Chennai'; });
  const round = { status: 'live', question: q, targets: blaster.buildTargets(tn, q, { rng: seeded(2) }) };
  const tamil = round.targets.find(function (t) { return t.label.en === 'Tamil'; });
  if (tamil) assert.equal(blaster.matchHeard(grade, round, ['Tamil']).target.id, tamil.id);
});

test('matching: Tanglish sentences, recogniser alternatives and mis-hearings still find the star', function () {
  const lesson = lessonById('c2-evs-l1');
  const q = lesson.questions[0];
  const round = { status: 'live', question: q, targets: blaster.buildTargets(lesson, q, { rng: seeded(5) }) };
  ['answer yaanai', 'adhu யானை', 'it is an elephant', 'elephant elephant'].forEach(function (said) {
    const m = blaster.matchHeard(grade, round, [said]);
    assert.ok(m && m.target.right, said);
  });
  const alt = blaster.matchHeard(grade, round, ['element', 'elephant']);
  assert.ok(alt && alt.target.right, 'a recogniser alternative counts');
  const nums = lessonById('c1-evs-l1');
  const five = nums.questions[0];
  const r2 = { status: 'live', question: five, targets: blaster.buildTargets(nums, five, { rng: seeded(1) }) };
  ['5', 'five', 'ஐந்து'].forEach(function (said) { assert.ok(blaster.matchHeard(grade, r2, [said]).target.right, said); });
});

test('matching: noise, blanks and "I do not know" hit nothing; a repeated question with the answer still wins', function () {
  const lesson = lessonById('c2-evs-l1');
  const q = lesson.questions[0];
  const round = { status: 'live', question: q, targets: blaster.buildTargets(lesson, q, { rng: seeded(9) }) };
  ['', '   ', "I don't know", 'தெரியலை', 'banana chocolate'].forEach(function (said) {
    assert.equal(blaster.matchHeard(grade, round, [said]), null, JSON.stringify(said));
  });
  const other = round.targets.find(function (t) { return !t.right; });
  const m = blaster.matchHeard(grade, round, [other.label.en + ' no wait elephant']);
  assert.ok(m.target.right, 'the right answer wins when both are heard');
  other.gone = true;
  assert.equal(blaster.matchHeard(grade, round, [other.label.en]), null, 'a faded star cannot be hit again');
  assert.equal(blaster.matchHeard(grade, Object.assign({}, round, { status: 'correct' }), ['elephant']), null);
});

test('round flow: right first try = 10 points and 3 stars; after a miss = 5 points and 2 stars', function () {
  const lesson = lessonById('c2-evs-l1');
  const game = blaster.createGame(lesson, { rng: seeded(4) });
  assert.equal(game.order.length, 4);
  const right = blaster.rightTarget(game.round);
  const out = blaster.hit(game, right.id, 'voice');
  assert.equal(out.type, 'correct');
  assert.equal(out.points, blaster.POINTS_FIRST);
  assert.equal(blaster.hit(game, right.id, 'tap').type, 'ignored', 'a finished round ignores more hits');
  assert.equal(blaster.next(game).type, 'round');
  const wrong = game.round.targets.find(function (t) { return !t.right; });
  assert.equal(blaster.hit(game, wrong.id, 'voice').type, 'miss');
  assert.equal(wrong.gone, true);
  assert.equal(blaster.hit(game, wrong.id, 'tap').type, 'ignored', 'a faded star does nothing');
  assert.equal(blaster.hit(game, blaster.rightTarget(game.round).id, 'tap').points, blaster.POINTS_LATER);
  assert.equal(game.score, 15);
  blaster.next(game);
  const s = blaster.summary(game);
  assert.deepEqual(s.results.map(function (r) { return r.stars; }), [3, 2]);
  assert.equal(s.results[1].hinted, true);
});

test('never stuck: two misses reveal the answer and the game moves on', function () {
  const lesson = lessonById('c2-evs-l1');
  const game = blaster.createGame(lesson, { rng: seeded(8) });
  const wrong = game.round.targets.filter(function (t) { return !t.right; });
  assert.equal(blaster.hit(game, wrong[0].id).type, 'miss');
  const out = blaster.hit(game, wrong[1].id);
  assert.equal(out.type, 'reveal');
  assert.equal(out.reason, 'misses');
  assert.ok(out.right && out.right.right);
  assert.equal(game.round.status, 'revealed');
  assert.equal(blaster.next(game).type, 'round');
});

test('never stuck: the round clock reveals kindly, and only counts while the child can answer', function () {
  const lesson = lessonById('c2-evs-l1');
  const game = blaster.createGame(lesson, { rng: seeded(6), roundMs: 3000 });
  let i;
  for (i = 0; i < 100; i++) assert.equal(blaster.tick(game, 100, true), null, 'paused while the tutor talks');
  assert.equal(game.round.elapsed, 0);
  assert.equal(blaster.tick(game, 60000), null, 'one huge frame (tab in background) is capped');
  let out = null;
  for (i = 0; i < 40 && !out; i++) out = blaster.tick(game, 100);
  assert.equal(out.type, 'reveal');
  assert.equal(out.reason, 'timeout');
  assert.equal(blaster.tick(game, 100), null, 'reveals once');
  assert.equal(blaster.timeLeft(game), 0);
  assert.equal(blaster.next(game).type, 'round');
  assert.equal(blaster.ROUND_MS >= 15000, true, 'default round leaves time for a 1 s speech delay and a retry');
});

test('never stuck: unmatched answers are not misses, and the second one suggests tapping', function () {
  const game = blaster.createGame(lessonById('c2-evs-l1'), { rng: seeded(2) });
  assert.equal(blaster.noMatch(game).type, 'again');
  assert.equal(blaster.noMatch(game).type, 'nudge');
  assert.equal(game.round.misses, 0);
  assert.equal(game.round.status, 'live');
});

test('never stuck: a live round cannot be skipped by accident, and every game finishes', function () {
  const game = blaster.createGame(lessonById('c9-ss-l1'), { rng: seeded(12) });
  assert.equal(blaster.next(game).type, 'ignored');
  const loops = playToEnd(game, function (round) {
    const wrong = round.targets.filter(function (t) { return !t.right; });
    wrong.forEach(function (t) { blaster.hit(game, t.id); });
    if (round.status === 'live') blaster.tick(game, 1e9);
    while (round.status === 'live') blaster.tick(game, 1000);
  });
  assert.ok(loops <= 6);
  assert.equal(game.over, true);
  assert.equal(blaster.next(game).type, 'done');
  const s = blaster.summary(game);
  assert.equal(s.total, 5);
  assert.equal(s.correct, 0);
  assert.equal(s.stars, 0);
  assert.equal(s.results.every(function (r) { return r.revealed; }), true);
});

test('short games: 5 rounds at most, every question once, stars from the score', function () {
  const big = { id: 'big', questions: lessonById('c9-ss-l1').questions.concat(lessonById('c9-ss-l2').questions) };
  const game = blaster.createGame(big, { rng: seeded(3) });
  assert.equal(game.order.length, blaster.ROUNDS);
  assert.equal(new Set(game.order).size, blaster.ROUNDS);
  playToEnd(game, function (round) { blaster.hit(game, blaster.rightTarget(round).id); });
  const s = blaster.summary(game);
  assert.equal(s.score, 50);
  assert.equal(s.stars, 3);
  assert.equal(s.firstTry, 5);
  assert.equal(s.lesson.questions.length, 5, 'the report lesson holds the questions played, in order');
  assert.equal(s.lesson.id, 'big');
  assert.equal(blaster.createGame({ id: 'empty', questions: [] }).over, true);
});

test('summary feeds the same parent report as a lesson', function () {
  const coach = require('../js/coach.js');
  const lesson = lessonById('c2-evs-l1');
  const game = blaster.createGame(lesson, { rng: seeded(1) });
  let n = 0;
  playToEnd(game, function (round) {
    if (n++ % 2 === 0) blaster.hit(game, blaster.rightTarget(round).id);
    else round.targets.filter(function (t) { return !t.right; }).forEach(function (t) { blaster.hit(game, t.id); });
  });
  const s = blaster.summary(game);
  const report = coach.parentReport({ cls: content.classes[1], sub: content.classes[1].subjects[0], lesson: s.lesson, results: s.results });
  assert.equal(report.strong.length, 2);
  assert.equal(report.practise.length, 2);
  assert.match(report.waUrl, /^https:\/\/wa\.me\/\?text=/);
});

test('motion: stars drift slowly, stay on screen and keep to their lanes', function () {
  const lesson = lessonById('c2-evs-l1');
  const targets = blaster.buildTargets(lesson, lesson.questions[0], { rng: seeded(1) });
  const motion = blaster.layout(targets, seeded(2));
  const lanes = motion.map(function (m) { return m.lane; });
  assert.equal(new Set(lanes).size, lanes.length);
  motion.forEach(function (m) { assert.ok(Math.abs(m.vx) <= blaster.MAX_SPEED && Math.abs(m.vx) > 0); });
  const start = motion.map(function (m) { return m.x; });
  let i;
  for (i = 0; i < 10; i++) blaster.step(motion, 100);
  motion.forEach(function (m, k) {
    assert.ok(Math.abs(m.x - start[k]) <= blaster.MAX_SPEED + 1e-9, 'under 5% of the width per second');
  });
  for (i = 0; i < 3000; i++) blaster.step(motion, 100);
  motion.forEach(function (m, k) {
    assert.ok(m.x >= 0 && m.x <= 1);
    assert.equal(m.lane, lanes[k]);
  });
});

test('app: Answer Blaster on the selection screen and the recap, named Answer Blaster, never "shooter"', function () {
  assert.match(app, /data-action="blaster" data-lesson="' \+ esc\(state\.lessonId\) \+ '"/);
  assert.match(app, /id="recap-blaster" data-action="blaster" data-lesson="' \+ esc\(recap\.lesson\.id\) \+ '"/);
  assert.match(app, /blaster: 'Answer Blaster'/);
  assert.match(app, /if \(action === 'blaster'\) \{ startBlaster\(el\.getAttribute\('data-lesson'\)\); return; \}/);
  /* what a child reads never says shooter, gun or kill (the brief game is "Shoot the words") */
  const copyText = app.slice(app.indexOf('var COPY'), app.indexOf('var state = {'));
  assert.doesNotMatch(copyText, /shooter|Shooter|\bgun\b|kill/);
  assert.match(html, /js\/blaster\.js\?v=vivamain-20261212ac3b/);
  assert.ok(html.indexOf('js/blaster.js') < html.indexOf('js/app.js'));
});

test('app: the game uses the lesson mic pipeline, and a mic tap works in the game', function () {
  assert.match(body('voiceView'), /state\.view === 'blaster'/);
  assert.match(body('toggleMic'), /phaseAsk: !!session && voiceView\(\) \? session\.phase === 'ask' : false/);
  assert.match(body('restartListeningFromTap'), /if \(!voiceView\(\)\) return;/);
  assert.match(body('openMicOrPulse'), /if \(!voiceView\(\)\) return;/);
  assert.match(body('sayThenListen'), /if \(!voiceView\(\)\) return info;/);
  assert.match(body('liveSession'), /if \(state\.view === 'blaster'\) return state\.blaster;/);
  assert.match(body('activeQuestion'), /state\.blaster\.game\.round\.question/);
  const submit = app.slice(app.indexOf('async function submitAnswer('), app.indexOf('function logGrade('));
  assert.match(submit, /blasterMatch = blasterMatchHeard\(best\.raw, alts\);/);
  assert.ok(submit.indexOf('blasterMatchHeard') < submit.indexOf('isEarlyFragment'), 'a star word is never dropped as an early fragment');
  assert.match(submit, /blasterHeard\(best, blasterMatch\);/);
  assert.match(body('blasterHtml'), /id="mic-btn"/);
  assert.match(body('blasterHtml'), /saidHtml\(\)/, 'live transcript shown');
  assert.doesNotMatch(app.slice(app.indexOf('function blasterHeard('), app.indexOf('function blasterReveal(')), /render\(\)/, 'no re-render while the mic may be open');
});

test('app: tap fallback, kind reveal, no buzzer, results into the parent report', function () {
  assert.match(body('blasterTap'), /releaseRecognizer\(\)\.then/);
  assert.match(body('blasterTap'), /blasterHit\(id, 'tap'\)/);
  assert.match(app, /if \(action === 'blast'\) \{ blasterTap\(el\.getAttribute\('data-id'\)\); return; \}/);
  assert.match(body('blasterRevealPaint'), /That's okay! The answer is/);
  const sfx = body('blasterSfx');
  assert.doesNotMatch(sfx, /sawtooth|square/, 'soft sounds only');
  assert.doesNotMatch(app.slice(app.indexOf('function blasterHit('), app.indexOf('function blasterReveal(')), /beep\(|playHud\('again'\)/);
  assert.match(body('openBlasterRecap'), /TVTCoach\.parentReport\(\{ cls: loc\.cls, sub: loc\.sub, lesson: sum\.lesson, results: results \}\)/);
  assert.match(body('goHome'), /cleanupBlaster\(\);/);
  assert.match(body('startLesson'), /cleanupBlaster\(\);/);
});

test('footer: a quiet "Built with Wispr Flow" line on the start and selection screens, no Whisper credit', function () {
  assert.match(body('gateHtml'), /builtWithHtml\(\)/);
  assert.match(body('homeHtml'), /builtWithHtml\(\)/);
  assert.match(app, /builtWith: 'Built with Wispr Flow'/);
  assert.doesNotMatch(body('builtWithHtml'), /Whisper|Powered/i);
  assert.equal((app.match(/Built with Wispr Flow/g) || []).length, 2, 'English and Tamil copy only, no in-app Wispr claim');
  assert.match(css, /\.built-with \{[\s\S]*?color: var\(--muted\);[\s\S]*?font-size: 0\.72rem;/);
});
