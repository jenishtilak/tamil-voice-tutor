'use strict';

/*
 * Build v: near-instant answer checking.
 *
 * A correct answer is accepted as soon as an interim speech result already matches it, with the SAME rules as the
 * final result (js/grade.js, js/exercise.js decide what "correct" means). This file only adds the guards around
 * that early accept and the precomputed answer variants that make matching a lookup:
 *   - never a wrong mark on an interim result (a wrong answer waits for the final result or the silence timeout)
 *   - a short answer token must be a whole word ("no" is not in "north")
 *   - yes / no / true / false answers wait for the final result
 *   - a negation ("no, not Chennai") waits for the final result
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TVTInstant = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  /* after a FINAL result that was not accepted, a single-answer question is judged this long after it (the old wait was 4 s) */
  var FINAL_GRACE_MS = 1200;
  var SHORT = 3; /* an answer of this many letters or fewer needs a whole-word match */
  var YESNO = {
    yes: 1, no: 1, true: 1, false: 1, yeah: 1, yep: 1, nope: 1, correct: 1, wrong: 1, right: 1,
    ஆம்: 1, இல்லை: 1, சரி: 1, தவறு: 1, உண்மை: 1, பொய்: 1, ஆமாம்: 1
  };
  var NEGATION = {
    no: 1, not: 1, never: 1, nope: 1, nah: 1, dont: 1, didnt: 1, isnt: 1, wasnt: 1, cant: 1, wrong: 1, neither: 1,
    இல்லை: 1, இல்ல: 1, வேண்டாம்: 1, அல்ல: 1, இல்லீங்க: 1, illa: 1, illai: 1, illae: 1
  };

  function plain(text) {
    return String(text || '').toLowerCase().normalize('NFKC')
      .replace(/[’']/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim();
  }
  function textOf(v) {
    if (!v) return [];
    if (typeof v === 'string') return [v];
    return [v.ta, v.en].filter(Boolean);
  }
  function typeOf(q) { return (q && q.type) || 'speak'; }
  function isOption(q) { var t = typeOf(q); return t === 'mcq' || t === 'tf' || t === 'match'; }

  var cache = {};
  var cacheKeyed = typeof WeakMap === 'function' ? new WeakMap() : null;

  function addAll(list, seen, texts) {
    texts.forEach(function (t) {
      var p = plain(t);
      if (p && !seen[p]) { seen[p] = true; list.push(p); }
    });
  }

  /* Everything that counts as the right answer, normalised once. For a choice question: the correct option's own
     words and its "say" list. For a spoken answer: the answer and every key point's label and accept list. */
  function build(q) {
    var list = [];
    var seen = {};
    if (isOption(q)) {
      var o = q.options && q.options[q.correct];
      if (o) { addAll(list, seen, textOf(o)); addAll(list, seen, o.say || []); }
    } else {
      addAll(list, seen, textOf(q.answer));
      (q.keyPoints || []).forEach(function (k) {
        addAll(list, seen, textOf(k.label));
        addAll(list, seen, k.accept || []);
        addAll(list, seen, textOf(k.say));
      });
    }
    var yesno = typeOf(q) === 'tf' || (list.length > 0 && list.every(function (v) { return !!YESNO[v]; }));
    var shortest = list.reduce(function (m, v) { return Math.min(m, v.replace(/\s/g, '').length); }, 99);
    return { id: q.id || '', list: list, yesno: yesno, shortest: list.length ? shortest : 0, set: list.reduce(function (s, v) { s[v] = true; return s; }, {}) };
  }

  function variantsFor(q) {
    if (!q) return { list: [], yesno: false, shortest: 0, set: {} };
    if (cacheKeyed) { var hit = cacheKeyed.get(q); if (hit) return hit; var made = build(q); cacheKeyed.set(q, made); return made; }
    var key = q.id || '';
    if (!cache[key]) cache[key] = build(q);
    return cache[key];
  }
  function prime(questions) {
    var n = 0;
    (questions || []).forEach(function (q) { if (q) { variantsFor(q); n += 1; } });
    return n;
  }

  /* is `variant` in `heard` as whole words? ("no" is not in "north"; "கல்" is not in "கல்வி") */
  function hasWholeWords(heardPlain, variant) {
    if (!variant) return false;
    return (' ' + heardPlain + ' ').indexOf(' ' + variant + ' ') >= 0;
  }
  function lookup(q, heardList) {
    var v = variantsFor(q);
    var hits = [];
    (heardList || []).forEach(function (h) {
      var p = plain(h);
      if (!p) return;
      v.list.forEach(function (variant) { if (hasWholeWords(p, variant)) hits.push(variant); });
    });
    return { hit: hits.length > 0, variant: hits.sort(function (a, b) { return b.length - a.length; })[0] || '', variants: v };
  }
  function negated(text) {
    return plain(text).split(' ').some(function (w) { return !!NEGATION[w]; });
  }
  function isYesNo(q) { return variantsFor(q).yesno; }

  /* The caller has already graded `heard` with the final-result rules and got a pass. Is it safe to act on it before
     the final result? Returns { ok, why }. */
  function early(q, heardList) {
    if (!q) return { ok: false, why: 'no-question' };
    var v = variantsFor(q);
    if (v.yesno) return { ok: false, why: 'yes-no-waits-for-final' };
    var first = (heardList || [])[0] || '';
    if (negated(first)) return { ok: false, why: 'negation-waits-for-final' };
    var found = lookup(q, heardList);
    if (found.hit) {
      if (found.variant.replace(/\s/g, '').length <= SHORT && !isOption(q)) return { ok: true, why: 'short-whole-word' };
      return { ok: true, why: 'lookup' };
    }
    /* no exact variant in the words: the grader accepted a fuzzy spelling. Fine for a long answer, never for a short one */
    if (v.shortest && v.shortest <= SHORT) return { ok: false, why: 'short-token-needs-whole-word' };
    return { ok: true, why: 'fuzzy' };
  }

  /* a choice question: only the CORRECT option may be taken early, and never a yes/no one, never a negated phrase */
  function earlyOption(q, found, live) {
    if (!q || !found || found.index < 0) return { ok: false, why: 'no-option' };
    if (typeOf(q) === 'tf') return { ok: false, why: 'true-false-waits-for-final' };
    if (found.index !== q.correct) return { ok: false, why: 'wrong-waits-for-final' };
    if (negated(live)) return { ok: false, why: 'negation-waits-for-final' };
    if (found.via !== 'letter' && !lookup(q, [live]).hit) return { ok: false, why: 'not-a-whole-word' };
    return { ok: true, why: found.via === 'letter' ? 'letter' : 'lookup' };
  }

  return {
    FINAL_GRACE_MS: FINAL_GRACE_MS,
    plain: plain,
    variantsFor: variantsFor,
    prime: prime,
    lookup: lookup,
    hasWholeWords: hasWholeWords,
    negated: negated,
    isYesNo: isYesNo,
    early: early,
    earlyOption: earlyOption
  };
});
