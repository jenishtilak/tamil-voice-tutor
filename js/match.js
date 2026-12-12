'use strict';
/* Build ad1: ONE fuzzy matcher for subjects, lesson headings and the sections inside a lesson. It only ever sees the
   options that are visible on the current screen. Several recogniser alternatives are scored together.
   - filler words (open, start, go to, lesson, unit, the, please ...) are dropped; number words and digits are alike
   - a spoken word scores 1 for an exact word, or by edit distance scaled to the word length (about one slip per five
     letters); a short stem is never enough: "bio" or "biosphere" is not "biology" (a prefix counts only when it is at
     least 5 letters and 70% of the word)
   - the option score is token overlap both ways (what was said is in the option, and what the option has was said)
   Result: { kind: 'match' | 'ambiguous' | 'none', id, ids, ranked: [{id, score}] } */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TVTMatch = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var NUM = {
    zero: 0, one: 1, two: 2, to: 0, too: 2, three: 3, four: 4, for: 0, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
    first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10,
    '\u0B92\u0BA9\u0BCD\u0BB1\u0BC1': 1, '\u0B87\u0BB0\u0BA3\u0BCD\u0B9F\u0BC1': 2, '\u0BAE\u0BC2\u0BA9\u0BCD\u0BB1\u0BC1': 3, '\u0BA8\u0BBE\u0BA9\u0BCD\u0B95\u0BC1': 4, '\u0B90\u0BA8\u0BCD\u0BA4\u0BC1': 5,
    '\u0B86\u0BB1\u0BC1': 6, '\u0B8F\u0BB4\u0BC1': 7, '\u0B8E\u0B9F\u0BCD\u0B9F\u0BC1': 8, '\u0B92\u0BA9\u0BCD\u0BAA\u0BA4\u0BC1': 9, '\u0BAA\u0BA4\u0BCD\u0BA4\u0BC1': 10,
    '\u0B92\u0BA9\u0BCD\u0BB1\u0BBE\u0BAE\u0BCD': 1, '\u0B87\u0BB0\u0BA3\u0BCD\u0B9F\u0BBE\u0BAE\u0BCD': 2, '\u0BAE\u0BC2\u0BA9\u0BCD\u0BB1\u0BBE\u0BAE\u0BCD': 3, '\u0BA8\u0BBE\u0BA9\u0BCD\u0B95\u0BBE\u0BAE\u0BCD': 4, '\u0B90\u0BA8\u0BCD\u0BA4\u0BBE\u0BAE\u0BCD': 5
  };
  /* "to" and "for" are ambiguous filler/number words: only the clear ones are numbers */
  delete NUM.to; delete NUM.for; delete NUM.zero;
  var FILLER = /^(open|opens|opened|start|starts|begin|go|goto|to|take|me|show|play|select|choose|pick|lesson|lessons|unit|units|chapter|chapters|number|no|section|sections|the|a|an|please|plz|hey|hi|ok|okay|teacher|avvai|can|you|i|want|would|like|let|lets|let's|now|and|of|in|on|for|about|on|\u0B85\u0BB2\u0B95\u0BC1|\u0BAA\u0BBE\u0B9F\u0BAE\u0BCD|\u0BA4\u0BBF\u0BB1|\u0BA4\u0BCA\u0B9F\u0B99\u0BCD\u0B95\u0BC1|\u0B95\u0BBE\u0B9F\u0BCD\u0B9F\u0BC1)$/i;

  function norm(s) { return String(s || '').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim(); }
  /* tokens: { w: words (fillers out), n: numbers } */
  function tokens(s) {
    var words = [], nums = [];
    norm(s).split(' ').forEach(function (t) {
      if (!t) return;
      if (/^\d+$/.test(t)) { nums.push(parseInt(t, 10)); return; }
      if (NUM[t] !== undefined) { nums.push(NUM[t]); return; }
      if (FILLER.test(t)) return;
      words.push(t);
    });
    return { w: words, n: nums };
  }
  function edit(a, b) {
    var prev = [], cur, i, j;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      cur = [i];
      for (j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      prev = cur;
    }
    return prev[b.length];
  }
  /* one spoken word against one option word -> 0..1 */
  function wordScore(h, o) {
    if (h === o) return 1;
    var L = Math.max(h.length, o.length), m = Math.min(h.length, o.length);
    /* a short stem is not the word: "bio" is not "biology"; a prefix needs 5+ letters and 70% of the word */
    if (m >= 5 && o.indexOf(h) === 0 && h.length >= o.length * 0.7) return 0.9;
    if (m < 4) return 0;
    var d = edit(h, o);
    var allowed = L >= 9 ? 2 : (L >= 5 ? 1 : 0);
    if (/[^\x00-\x7f]/.test(h + o)) allowed = L >= 6 ? 1 : 0;
    if (d > allowed) return 0;
    return Math.max(0, 1 - d / L) ;
  }
  function optionTokens(opt) {
    var out = { w: [], n: opt.n ? [opt.n] : [] };
    (opt.labels || []).forEach(function (lab) {
      var t = tokens(lab);
      out.w.push(t.w);
      t.n.forEach(function (x) { if (out.n.indexOf(x) < 0) out.n.push(x); });
    });
    return out;
  }
  /* score one utterance against one label's word list */
  function scoreLabel(q, ow) {
    if (!ow.length) return 0;
    var sum = 0, hit = 0;
    q.forEach(function (h) {
      var b = 0; ow.forEach(function (o) { var s = wordScore(h, o); if (s > b) b = s; });
      if (b > 0) { sum += b; hit++; }
    });
    if (!hit) return 0;
    var cover = 0;
    ow.forEach(function (o) { var b = 0; q.forEach(function (h) { var s = wordScore(h, o); if (s > b) b = s; }); cover += b; });
    return (sum / q.length) * 0.6 + (cover / ow.length) * 0.4;
  }
  function pick(utterances, options, cfg) {
    cfg = cfg || {};
    var texts = (utterances || []).filter(function (t) { return t && String(t).trim(); });
    var ranked = (options || []).map(function (opt) { return { id: opt.id, score: 0, opt: opt }; });
    var otoks = (options || []).map(optionTokens);
    texts.forEach(function (text) {
      var q = tokens(text);
      ranked.forEach(function (r, i) {
        var s = 0, ot = otoks[i];
        if (q.n.length && ot.n.length) {
          var numHit = q.n.some(function (x) { return ot.n.indexOf(x) >= 0; });
          if (numHit && !q.w.length) s = 1;
          else if (numHit) s = Math.max(s, 0.5 + 0.5 * Math.max.apply(null, ot.w.map(function (ow) { return scoreLabel(q.w, ow); }).concat([0])));
          else if (q.w.length) s = 0; /* a different number: it is another unit */
        }
        if (q.w.length && !(q.n.length && ot.n.length && !q.n.some(function (x) { return ot.n.indexOf(x) >= 0; }))) {
          ot.w.forEach(function (ow) { s = Math.max(s, scoreLabel(q.w, ow)); });
        }
        if (s > r.score) r.score = s;
      });
    });
    ranked.sort(function (a, b) { return b.score - a.score; });
    var minScore = cfg.min || 0.6, gap = cfg.gap || 0.12;
    var best = ranked[0];
    if (!best || best.score < minScore) return { kind: 'none', ids: [], ranked: ranked.map(function (r) { return { id: r.id, score: r.score }; }) };
    var near = ranked.filter(function (r) { return r.score >= minScore && r.score >= best.score - gap; });
    var rk = ranked.map(function (r) { return { id: r.id, score: r.score }; });
    if (near.length > 1) return { kind: 'ambiguous', ids: near.slice(0, 3).map(function (r) { return r.id; }), id: best.id, ranked: rk, many: near.length > 3 };
    return { kind: 'match', id: best.id, ids: [best.id], ranked: rk };
  }
  return { pick: pick, tokens: tokens, wordScore: wordScore, norm: norm };
});
