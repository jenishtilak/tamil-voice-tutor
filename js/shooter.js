'use strict';

/*
 * Answer in brief: the shooting game.
 *
 * This is the shooting game from StudyBuddy (joshistudies.in, "blitz"),
 * brought over to Tamil Voice Tutor. One key idea of the textbook answer is
 * one "bite": a short sentence. Every word of the sentence is a target, in
 * reading order. Each wave drops three words in three lanes: the right next
 * word and two wrong ones taken from the same answer. A tap fires the ship's
 * laser at a word. Right: the word fills its blank. Wrong: the word pops and
 * a heart is lost, and nothing is revealed. The right word reaching the ship
 * also costs a heart. Hearts: 3 (5 for a bite of more than 20 words).
 *
 * Voice is an extra way to fire: saying the next word fires at its pill.
 * Our key-point keywords (English, Tamil, Tanglish) count as saying it.
 * Speech never costs a heart: a word that was not the next one is ignored.
 *
 * Pure logic only (no DOM), so it can be tested in Node.
 */
(function (root, factory) {
  var api = factory(root.TVTGrade || (typeof require === 'function' ? safeRequire('./grade.js') : null));
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TVTShooter = api;
  function safeRequire(p) { try { return require(p); } catch (err) { return null; } }
})(typeof globalThis !== 'undefined' ? globalThis : this, function (grade) {
  var LANES = 3;
  var SPEED_BASE = 70;          // px per second, StudyBuddy level 1
  var LONG_BITE = 20;           // more than this many words: 5 hearts, else 3
  var DECOYS = 2;               // wrong words with each right word
  var OUT_REVEAL = 2;           // a bite that runs out of hearts this often is shown and counted as missed

  function clean(w) {
    return String(w || '').normalize('NFC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
  }

  /* Split a sentence into word targets. Punctuation stays with its word on the board. */
  function tokens(text) {
    var out = [];
    String(text || '').split(/\s+/).forEach(function (raw) {
      if (!raw) return;
      var core = raw.replace(/^[^\p{L}\p{M}\p{N}]+|[^\p{L}\p{M}\p{N}]+$/gu, '');
      if (!core) {
        if (out.length) out[out.length - 1].post += raw;
        return;
      }
      var at = raw.indexOf(core);
      out.push({ w: core, pre: raw.slice(0, at), post: raw.slice(at + core.length), n: clean(core) });
    });
    return out;
  }

  function lives(count) { return count > LONG_BITE ? 5 : 3; }
  /* StudyBuddy: 70 px/s at level 1, +6 per level, capped at 110. After a bite ran out of hearts: 0.8 x. */
  function speed(slow, level) {
    var lv = Math.max(1, level || 1);
    var v = Math.min(110, SPEED_BASE + 6 * (lv - 1));
    return slow ? v * 0.8 : v;
  }
  /* StudyBuddy pbMult: x1 up to x5, one more every 4 words in a row */
  function mult(combo) { return Math.min(5, 1 + Math.floor((combo || 0) / 4)); }
  /* StudyBuddy points for a right word */
  function points(combo, wordMiss, firstHalf) { return wordMiss ? 10 : 20 * mult(combo) + (firstHalf ? 10 : 0); }

  function edit(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      for (j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      prev = cur;
    }
    return prev[b.length];
  }

  function latin(s) {
    try { return grade && grade.romanize ? String(grade.romanize(s) || '') : ''; } catch (err) { return ''; }
  }

  /* Is the spoken word this target? Exact, a near spelling, or the same sound in another script. */
  function sameWord(heard, target) {
    var h = clean(heard), t = clean(target);
    if (!h || !t) return false;
    if (h === t) return true;
    var len = Math.min(h.length, t.length);
    if (len >= 5 && edit(h, t, 2) <= (Math.max(h.length, t.length) >= 8 ? 2 : 1)) return true;
    if (len >= 4 && /[\u0B80-\u0BFF]/.test(t) && /[\u0B80-\u0BFF]/.test(h)) {
      var k = 0;
      while (k < len && h.charAt(k) === t.charAt(k)) k++;
      if (k >= 4 && k >= len * 0.75) return true;
    }
    var ht = /[\u0B80-\u0BFF]/.test(t), hh = /[\u0B80-\u0BFF]/.test(h);
    if (ht !== hh) {
      var a = latin(ht ? t : h).replace(/[^a-z0-9]/g, ''), b = ht ? h : t;
      b = String(b).replace(/[^a-z0-9]/g, '');
      if (a && b && a.length >= 3 && (a === b || (Math.min(a.length, b.length) >= 5 && edit(a, b, 1) <= 1))) return true;
    }
    return false;
  }

  /* The key point's own keywords and aliases (English, Tamil, Tanglish) also count as saying a keyword word. */
  function aliasWords(point) {
    var out = [];
    ((point && point.accept) || []).forEach(function (a) {
      var c = clean(a);
      if (c && String(a).trim().indexOf(' ') < 0) out.push(c);
    });
    return out;
  }
  function heardTarget(heard, target, point) {
    if (sameWord(heard, target)) return true;
    var list = aliasWords(point);
    if (!list.length) return false;
    var isKey = list.some(function (a) { return sameWord(a, target); });
    return isKey && list.some(function (a) { return sameWord(a, heard); });
  }

  /* Wrong words for one target: later words of the same sentence first, then the rest of the answer. */
  function decoys(bite, pos, extra, max) {
    var target = bite[pos].n, seen = {}, out = [];
    seen[target] = true;
    function add(w) {
      var n = clean(w);
      if (!n || seen[n] || sameWord(n, target)) return;
      seen[n] = true;
      out.push(w);
    }
    var i;
    for (i = pos + 1; i < bite.length; i++) add(bite[i].w);
    for (i = 0; i < pos; i++) add(bite[i].w);
    tokens(extra).forEach(function (tk) { add(tk.w); });
    return out.slice(0, max || 8);
  }

  /* Small words a recogniser often drops. If one of these is the next target and the child says the word AFTER it,
     the small word is counted too, so a missed "the" never blocks the game. */
  var SMALL = { the: 1, a: 1, an: 1, of: 1, and: 1, to: 1, in: 1, is: 1, are: 1, was: 1, were: 1, at: 1, on: 1, as: 1, by: 1, for: 1, it: 1, that: 1, this: 1, or: 1, be: 1 };
  function skipOver(word, bite, p, point) {
    for (var k = 1; k <= 2 && p + k < bite.length; k++) {
      if (!SMALL[bite[p + k - 1].n]) return -1;
      if (heardTarget(word, bite[p + k].w, point)) return k;
    }
    return -1;
  }

  /* Read what was said, from word number `from` (a per-utterance cursor: the caller keeps `used`).
     Fires at each next word that was said, in order. Words that are not the next target are ignored
     (never a miss). The last word of a still-growing line may be half said, so it is left for the next call
     unless `final` is true. Returns how many words are used up, how many hits, and the new position. */
  /* build ac1 (read-along, strict): the last word of a still-growing line may be half said. It counts only when it is
     final, or STABLE (the same last word in two interim updates), and never when it is just the beginning of the
     target word ("photosynth" is not "photosynthesis"). A word followed by a later word is complete, so it counts. */
  function isPartOf(h, t) { h = clean(h); t = clean(t); return !!h && h.length < t.length && t.indexOf(h) === 0; }
  function tailWord(text) { var w = String(text || '').split(/\s+/).filter(function (x) { return clean(x); }); return w.length ? clean(w[w.length - 1]) : ''; }
  function listen(heardText, from, bite, pos, point, final, strict, stable) {
    var words = String(heardText || '').split(/\s+/).filter(function (w) { return clean(w); });
    var i = from, hits = 0, p = pos;
    if (words.length < i) i = words.length;
    while (i < words.length && p < bite.length) {
      if (strict && !final && i === words.length - 1) {
        if (!stable || isPartOf(words[i], bite[p].w)) break;
      }
      if (heardTarget(words[i], bite[p].w, point)) { hits++; p++; i++; continue; }
      var k = skipOver(words[i], bite, p, point);
      if (k > 0) { hits += k + 1; p += k + 1; i++; continue; }
      if (i < words.length - 1 || final) i++;
      else break;
    }
    return { used: i, hits: hits, pos: p };
  }

  return {
    LANES: LANES, DECOYS: DECOYS, OUT_REVEAL: OUT_REVEAL,
    tokens: tokens, clean: clean, lives: lives, speed: speed, mult: mult, points: points, sameWord: sameWord,
    heardTarget: heardTarget, decoys: decoys, listen: listen, tailWord: tailWord, isPartOf: isPartOf
  };
});
