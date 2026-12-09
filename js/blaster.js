'use strict';

/*
 * Answer Blaster: a short voice game built from one lesson.
 * The question shows at the top. Three or four answer stars drift slowly
 * across a night sky: the right answer plus other answers from the same
 * lesson. The child says an answer (Tamil, English or a mix) and the ship
 * fires at that star. Right: it bursts into sparkles. Wrong: it wobbles and
 * fades, and the child tries another. After two misses, or when the round
 * runs out of time, the right star glows and the tutor says the answer
 * kindly, then the next round starts. Nobody is ever stuck.
 *
 * Pure logic only (no DOM), so it can be tested in Node.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TVTBlaster = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var ROUNDS = 5;            // questions per game
  var MAX_TARGETS = 4;       // right answer + up to 3 others
  var MAX_MISSES = 2;        // then the answer is shown kindly
  var ROUND_MS = 25000;      // listening time per round before a kind reveal
  var NUDGE_AFTER = 2;       // unmatched answers before "or tap a star"
  var MAX_SPEED = 0.05;      // field widths per second (about 15-20 px/s on a phone)
  var MIN_SPEED = 0.025;
  var POINTS_FIRST = 10;
  var POINTS_LATER = 5;

  function pick(obj, lang) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return lang === 'en' ? (obj.en || obj.ta || '') : (obj.ta || obj.en || '');
  }

  function plain(text) {
    return String(text || '').toLowerCase().normalize('NFKC')
      .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim();
  }

  function answerKey(question) {
    var a = question && question.answer;
    return plain(pick(a, 'en')) + '|' + plain(pick(a, 'ta'));
  }

  function isNumeric(question) {
    var en = pick(question && question.answer, 'en');
    return /\d|^(one|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(en);
  }

  function shuffle(list, rng) {
    var r = rng || Math.random;
    var arr = list.slice();
    var i;
    for (i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(r() * (i + 1));
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function targetFrom(question, right, n) {
    return {
      id: 't' + n,
      qid: question.id,
      label: question.answer,
      keyPoints: question.keyPoints || [],
      right: !!right,
      gone: false
    };
  }

  /* The right answer plus distractors: other answers in the same lesson,
     numbers with numbers first, never two stars with the same answer.
     `pool` (questions from other lessons) only fills in when a lesson is
     too small to give at least two others. */
  function buildTargets(lesson, question, opts) {
    var o = opts || {};
    var rng = o.rng || Math.random;
    var max = Math.max(2, Math.min(o.max || MAX_TARGETS, MAX_TARGETS));
    var seen = {};
    seen[answerKey(question)] = true;
    function fresh(list) {
      return (list || []).filter(function (q) {
        if (!q || !q.answer || q.id === question.id) return false;
        var key = answerKey(q);
        if (seen[key]) return false;
        seen[key] = true;
        return true;
      });
    }
    var own = fresh((lesson && lesson.questions) || []);
    var wantNum = isNumeric(question);
    var same = own.filter(function (q) { return isNumeric(q) === wantNum; });
    var rest = own.filter(function (q) { return isNumeric(q) !== wantNum; });
    var others = shuffle(same, rng).concat(shuffle(rest, rng));
    if (others.length < 2 && o.pool) others = others.concat(shuffle(fresh(o.pool), rng));
    others = others.slice(0, max - 1);
    var list = [question].concat(others);
    var targets = list.map(function (q, i) { return targetFrom(q, i === 0, i); });
    return shuffle(targets, rng).map(function (t, i) {
      t.id = 't' + i;
      return t;
    });
  }

  function makeRound(game, qIndex) {
    var question = game.lesson.questions[qIndex];
    return {
      qIndex: qIndex,
      question: question,
      targets: buildTargets(game.lesson, question, { rng: game.rng, pool: game.pool }),
      misses: 0,
      unmatched: 0,
      elapsed: 0,
      status: 'live',      // live -> correct | revealed
      reason: '',
      via: '',
      points: 0
    };
  }

  function createGame(lesson, opts) {
    var o = opts || {};
    var rng = o.rng || Math.random;
    var count = (lesson && lesson.questions && lesson.questions.length) || 0;
    var rounds = Math.min(o.rounds || ROUNDS, count);
    var order = shuffle(Array.from({ length: count }, function (_, i) { return i; }), rng).slice(0, rounds);
    var game = {
      lesson: lesson,
      lessonId: lesson && lesson.id,
      pool: o.pool || null,
      rng: rng,
      roundMs: o.roundMs || ROUND_MS,
      maxMisses: o.maxMisses || MAX_MISSES,
      order: order,
      cursor: 0,
      played: [],
      score: 0,
      streak: 0,
      bestStreak: 0,
      over: rounds === 0,
      round: null
    };
    if (!game.over) game.round = makeRound(game, order[0]);
    return game;
  }

  function liveTargets(round) {
    return ((round && round.targets) || []).filter(function (t) { return !t.gone; });
  }

  function rightTarget(round) {
    return ((round && round.targets) || []).filter(function (t) { return t.right; })[0] || null;
  }

  /* Which star did the child say? Each live star is graded with the same
     offline grader as the lesson (Tamil, English, Tanglish, number words,
     split words). The right star is graded against the question on screen,
     exactly like a lesson answer. If the right answer is in what was heard,
     it wins, so a child who repeats the question first is never marked
     wrong. Other stars are graded on their own words (a wrong answer can be
     a word that is also in the question, like "Tamil" in "Tamil Nadu"). */
  function matchHeard(grade, round, heard) {
    if (!grade || !round || round.status !== 'live') return null;
    var list = (Array.isArray(heard) ? heard : [heard]).map(function (x) { return String(x || '').trim(); }).filter(Boolean);
    if (!list.length) return null;
    var main = list[0];
    var extras = list.slice(1);
    var right = null;
    var best = null;
    liveTargets(round).forEach(function (target) {
      var q = {
        id: round.question.id,
        prompt: target.right ? round.question.prompt : { ta: '', en: '' },
        answer: target.label,
        keyPoints: target.keyPoints
      };
      var res = grade.gradeAnswer(q, main, extras);
      if (!res || (res.stars || 0) < 1) return;
      var found = { target: target, score: res.bestScore || 0, stars: res.stars };
      if (target.right) { right = found; return; }
      if (!best || found.score > best.score) best = found;
    });
    return right || best;
  }

  function finishRound(game, status, reason) {
    var round = game.round;
    round.status = status;
    round.reason = reason || '';
    game.played.push({
      qIndex: round.qIndex,
      question: round.question,
      status: status,
      misses: round.misses,
      via: round.via,
      points: round.points
    });
  }

  /* A star was hit, by voice or by a tap. */
  function hit(game, targetId, via) {
    var round = game && game.round;
    if (!round || game.over || round.status !== 'live') return { type: 'ignored' };
    var target = round.targets.filter(function (t) { return t.id === targetId; })[0];
    if (!target || target.gone) return { type: 'ignored' };
    round.via = via || 'voice';
    if (target.right) {
      round.points = round.misses === 0 ? POINTS_FIRST : POINTS_LATER;
      game.score += round.points;
      game.streak += 1;
      game.bestStreak = Math.max(game.bestStreak, game.streak);
      finishRound(game, 'correct', round.misses === 0 ? 'first' : 'retry');
      return { type: 'correct', target: target, points: round.points, firstTry: round.misses === 0 };
    }
    round.misses += 1;
    target.gone = true;
    game.streak = 0;
    if (round.misses >= game.maxMisses || liveTargets(round).length <= 1) {
      finishRound(game, 'revealed', 'misses');
      return { type: 'reveal', target: target, right: rightTarget(round), reason: 'misses' };
    }
    return { type: 'miss', target: target, missesLeft: game.maxMisses - round.misses };
  }

  /* The child said something that matches no star. Not a miss; after a
     couple, the screen also suggests tapping a star. */
  function noMatch(game) {
    var round = game && game.round;
    if (!round || round.status !== 'live') return { type: 'ignored' };
    round.unmatched += 1;
    return { type: round.unmatched >= NUDGE_AFTER ? 'nudge' : 'again', unmatched: round.unmatched };
  }

  /* Round clock. Time only counts while the child can answer (not while
     the tutor talks or an answer is being checked). */
  function tick(game, dtMs, paused) {
    var round = game && game.round;
    if (!round || game.over || round.status !== 'live' || paused) return null;
    round.elapsed += Math.max(0, Math.min(dtMs || 0, 1000));
    if (round.elapsed >= game.roundMs) {
      game.streak = 0;
      finishRound(game, 'revealed', 'timeout');
      return { type: 'reveal', right: rightTarget(round), reason: 'timeout' };
    }
    return null;
  }

  function timeLeft(game) {
    var round = game && game.round;
    if (!round) return 0;
    return Math.max(0, game.roundMs - round.elapsed);
  }

  function next(game) {
    if (!game || game.over) return { type: 'done' };
    if (game.round && game.round.status === 'live') return { type: 'ignored' };
    game.cursor += 1;
    if (game.cursor >= game.order.length) {
      game.over = true;
      game.round = null;
      return { type: 'done' };
    }
    game.round = makeRound(game, game.order[game.cursor]);
    return { type: 'round', round: game.round };
  }

  /* Stars per question feed the same parent report as a lesson:
     3 = hit first try, 2 = hit after a miss, 0 = shown the answer. */
  function summary(game) {
    var played = (game && game.played) || [];
    var questions = played.map(function (p) { return p.question; });
    var results = played.map(function (p) {
      var stars = p.status === 'correct' ? (p.misses === 0 ? 3 : 2) : 0;
      return {
        stars: stars,
        hinted: p.status === 'correct' && p.misses > 0,
        revealed: p.status !== 'correct',
        via: p.via || '',
        game: 'blaster'
      };
    });
    var total = results.length;
    var correct = results.filter(function (r) { return r.stars >= 2; }).length;
    var firstTry = results.filter(function (r) { return r.stars >= 3; }).length;
    var max = total * POINTS_FIRST;
    var share = max ? (game.score || 0) / max : 0;
    var stars = 0;
    if (total && share >= 0.85) stars = 3;
    else if (total && share >= 0.5) stars = 2;
    else if (total && correct > 0) stars = 1;
    var lesson = game && game.lesson ? Object.assign({}, game.lesson, { questions: questions }) : { questions: questions };
    return {
      score: game ? game.score : 0,
      maxScore: max,
      correct: correct,
      firstTry: firstTry,
      total: total,
      stars: stars,
      bestStreak: game ? game.bestStreak : 0,
      results: results,
      lesson: lesson
    };
  }

  /* Motion: each star keeps to its own lane and drifts side to side,
     slowly enough that a one-second speech delay never matters. Positions
     are fractions of the field so any screen size works. */
  function layout(targets, rng) {
    var r = rng || Math.random;
    var n = Math.max(1, targets.length);
    return targets.map(function (t, i) {
      var speed = MIN_SPEED + r() * (MAX_SPEED - MIN_SPEED);
      return {
        id: t.id,
        x: r(),
        lane: n > 1 ? i / (n - 1) : 0.5,
        vx: (r() < 0.5 ? -1 : 1) * speed,
        phase: r() * Math.PI * 2
      };
    });
  }

  function step(motion, dtMs) {
    var dt = Math.max(0, Math.min(dtMs || 0, 100)) / 1000;
    (motion || []).forEach(function (m) {
      m.x += m.vx * dt;
      if (m.x < 0) { m.x = -m.x; m.vx = Math.abs(m.vx); }
      if (m.x > 1) { m.x = 2 - m.x; m.vx = -Math.abs(m.vx); }
      m.x = Math.max(0, Math.min(1, m.x));
      m.phase += dt * 1.6;
    });
    return motion;
  }

  return {
    ROUNDS: ROUNDS,
    MAX_TARGETS: MAX_TARGETS,
    MAX_MISSES: MAX_MISSES,
    ROUND_MS: ROUND_MS,
    MAX_SPEED: MAX_SPEED,
    POINTS_FIRST: POINTS_FIRST,
    POINTS_LATER: POINTS_LATER,
    pick: pick,
    answerKey: answerKey,
    buildTargets: buildTargets,
    createGame: createGame,
    liveTargets: liveTargets,
    rightTarget: rightTarget,
    matchHeard: matchHeard,
    hit: hit,
    noMatch: noMatch,
    tick: tick,
    timeLeft: timeLeft,
    next: next,
    summary: summary,
    layout: layout,
    step: step
  };
});
