'use strict';

/* Spelling practice (build j): spoken letter names -> letters, and the key words of a lesson.
   Pure functions, so they run in Node tests too. */
(function (root) {
  var NAMES = {
    a: 'A', ay: 'A', aye: 'A', eh: 'A', ae: 'A',
    b: 'B', be: 'B', bee: 'B', bea: 'B', bi: 'B',
    c: 'C', see: 'C', sea: 'C', cee: 'C', si: 'C',
    d: 'D', dee: 'D', di: 'D',
    e: 'E', ee: 'E',
    f: 'F', ef: 'F', eff: 'F',
    g: 'G', gee: 'G', jee: 'G', ji: 'G',
    h: 'H', aitch: 'H', aich: 'H', haitch: 'H', edge: 'H', etch: 'H',
    i: 'I', eye: 'I', aye_i: 'I',
    j: 'J', jay: 'J', jai: 'J',
    k: 'K', kay: 'K', okay: 'K', ok: 'K', kai: 'K',
    l: 'L', el: 'L', ell: 'L', elle: 'L',
    m: 'M', em: 'M', emm: 'M',
    n: 'N', en: 'N', enn: 'N',
    o: 'O', oh: 'O', owe: 'O',
    p: 'P', pee: 'P', pea: 'P', pi: 'P',
    q: 'Q', cue: 'Q', queue: 'Q', kyu: 'Q', que: 'Q',
    r: 'R', are: 'R', ar: 'R', our: 'R',
    s: 'S', es: 'S', ess: 'S',
    t: 'T', tee: 'T', tea: 'T', ti: 'T',
    u: 'U', you: 'U', yu: 'U', yoo: 'U',
    v: 'V', vee: 'V', we: 'V', vi: 'V',
    w: 'W',
    x: 'X', ex: 'X', eks: 'X',
    y: 'Y', why: 'Y', wai: 'Y',
    z: 'Z', zed: 'Z', zee: 'Z', zad: 'Z'
  };
  /* words said around letters that are not letters themselves */
  var FILLER = { capital: 1, small: 1, letter: 1, the: 1, and: 1, then: 1, um: 1, uh: 1, is: 1, its: 1, "it's": 1, comma: 1, next: 1 };

  function clean(text) {
    return String(text || '').toLowerCase().replace(/double[\s-]+(u|you)\b/g, ' w ').replace(/[^a-z'\s-]/g, ' ').replace(/-/g, ' ');
  }

  /* "bee see dee" -> B C D; "capital X" -> X; "double S" -> S S; "double u" / "double you" -> W */
  function lettersFrom(text) {
    var toks = clean(text).split(/\s+/).filter(Boolean);
    var out = [];
    for (var i = 0; i < toks.length; i++) {
      var tk = toks[i];
      if (tk === 'double' && i + 1 < toks.length && NAMES[toks[i + 1]]) {
        var d = NAMES[toks[i + 1]];
        out.push(d, d);
        i++;
        continue;
      }
      if (NAMES[tk]) { out.push(NAMES[tk]); continue; }
      if (FILLER[tk]) continue;
      /* a run of single letters said quickly can arrive as one token ("abc"): only short all-letter runs */
      if (/^[a-z]{2,3}$/.test(tk) && !NAMES[tk]) { out.push.apply(out, tk.toUpperCase().split('')); continue; }
      out.push(null); /* a word that is not a letter */
    }
    return out;
  }

  function letterFrom(text) {
    var l = lettersFrom(text).filter(Boolean);
    return l.length === 1 ? l[0] : null;
  }

  function norm(w) { return String(w || '').toUpperCase().replace(/[^A-Z]/g, ''); }

  /* the whole word said at once counts too */
  function saysWord(text, word) {
    var want = norm(word);
    if (want.length < 3) return false;
    return String(text || '').split(/\s+/).some(function (tk) { return norm(tk) === want; }) || norm(text) === want;
  }

  var STOP = ('about above after again against among their there these those which while would could should other into from with have this that were been being they them then than what when where your yours also only very more most such some many much each both either neither every called known first second third because between during before under over until people world india indian statement statements following correct choose match given title answer answers reason reasons give define explain write short note true false option options').split(' ');

  function en(x) { return x && typeof x === 'object' ? (x.en || '') : String(x || ''); }

  /* 8-12 key words of a lesson: answers first (key terms, names), then proper nouns from the questions and
     answers; longer and harder words first; letters only, no duplicates. */
  function wordsFor(lesson, opts) {
    var max = (opts && opts.max) || 12;
    var seen = {};
    var cands = [];
    function add(word, bonus, at) {
      var w = String(word || '').replace(/^[^A-Za-z]+|[^A-Za-z]+$/g, '');
      if (!/^[A-Za-z]+$/.test(w) || w.length < 5 || w.length > 14) return;
      var key = w.toLowerCase();
      if (STOP.indexOf(key) >= 0) return;
      /* one form of a word: "Earthquake" and "Earthquakes" are the same practice word */
      if (seen[key + 's'] || seen[key + 'es']) return;
      if (/s$/.test(key) && (seen[key.slice(0, -1)] || seen[key.replace(/es$/, '')])) return;
      var hard = w.length + bonus + (/[A-Z]/.test(w[0]) ? 2 : 0) + ((w.match(/[^aeiou]{3}|ph|gh|ae|eo|ou|ie|ei|y/gi) || []).length * 0.5);
      if (seen[key]) { seen[key].score = Math.max(seen[key].score, hard); return; }
      seen[key] = { word: w, score: hard, at: at };
      cands.push(seen[key]);
    }
    var n = 0;
    (lesson && lesson.questions || []).forEach(function (q) {
      var ans = en(q.answer);
      ans.split(/[\s/,;:().]+/).forEach(function (w) { add(w, q.type === 'brief' ? 0 : 3, n++); });
      if (q.type === 'brief') {
        (q.keyPoints || []).forEach(function (p) {
          en(p.full).split(/[\s/,;:().]+/).forEach(function (w, i) { if (i > 0 && /^[A-Z][a-z]/.test(w)) add(w, 1, n++); });
        });
      }
      en(q.prompt).split(/[\s/,;:().]+/).forEach(function (w, i) { if (i > 0 && /^[A-Z][a-z]/.test(w)) add(w, 1, n++); });
    });
    cands.sort(function (a, b) { return b.score - a.score || a.at - b.at; });
    var pick = cands.slice(0, max);
    pick.sort(function (a, b) { return a.at - b.at; });
    return pick.map(function (c) { return c.word; });
  }

  root.TVTSpell = { NAMES: NAMES, lettersFrom: lettersFrom, letterFrom: letterFrom, saysWord: saysWord, norm: norm, wordsFor: wordsFor };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.TVTSpell;
})(typeof globalThis !== 'undefined' ? globalThis : this);
