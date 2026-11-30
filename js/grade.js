'use strict';

/*
 * Offline grader for short spoken answers.
 * A child may answer in Tamil, English, or a mix, and the browser's
 * speech recogniser often drops a letter or splits a word. Each key
 * point lists the phrases we accept. We compare tokens, short phrases,
 * and words that were split apart, then turn the hits into 0-3 stars.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TVTGrade = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var HIT = 0.7;

  function normalize(raw) {
    var text = String(raw || '').toLowerCase().normalize('NFC');
    text = text.replace(/[௦-௯]/g, function (ch) {
      return String('௦௧௨௩௪௫௬௭௮௯'.indexOf(ch));
    });
    // Tamil vowel signs and the pulli are marks, not letters. Keep them
    // attached to the consonant or the word falls apart.
    text = text.replace(/[\u200B-\u200D\uFEFF]/g, '');
    text = text.replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ');
    return text.replace(/\s+/g, ' ').trim();
  }

  function levenshtein(a, b) {
    if (a === b) return 0;
    if (!a) return b.length;
    if (!b) return a.length;
    if (a.length > 80) a = a.slice(0, 80);
    if (b.length > 80) b = b.slice(0, 80);
    var prev = new Array(b.length + 1);
    var curr = new Array(b.length + 1);
    var i, j, cost;
    for (j = 0; j <= b.length; j++) prev[j] = j;
    for (i = 1; i <= a.length; i++) {
      curr[0] = i;
      for (j = 1; j <= b.length; j++) {
        cost = a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1;
        curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      }
      var swap = prev;
      prev = curr;
      curr = swap;
    }
    return prev[b.length];
  }

  function ratio(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    var dist = levenshtein(a, b);
    return 1 - dist / Math.max(a.length, b.length);
  }

  var CONS = {
    '\u0B95': 'k', '\u0B99': 'ng', '\u0B9A': 'ch', '\u0B9E': 'ny', '\u0B9F': 't',
    '\u0BA3': 'n', '\u0BA4': 'th', '\u0BA8': 'n', '\u0BA9': 'n', '\u0BAA': 'p',
    '\u0BAE': 'm', '\u0BAF': 'y', '\u0BB0': 'r', '\u0BB1': 'r', '\u0BB2': 'l',
    '\u0BB3': 'l', '\u0BB4': 'zh', '\u0BB5': 'v', '\u0B9C': 'j', '\u0BB7': 'sh',
    '\u0BB8': 's', '\u0BB9': 'h'
  };
  var VOWEL = {
    '\u0B85': 'a', '\u0B86': 'aa', '\u0B87': 'i', '\u0B88': 'ii', '\u0B89': 'u',
    '\u0B8A': 'uu', '\u0B8E': 'e', '\u0B8F': 'ee', '\u0B90': 'ai', '\u0B92': 'o',
    '\u0B93': 'oo', '\u0B94': 'au'
  };
  var SIGN = {
    '\u0BBE': 'aa', '\u0BBF': 'i', '\u0BC0': 'ii', '\u0BC1': 'u', '\u0BC2': 'uu',
    '\u0BC6': 'e', '\u0BC7': 'ee', '\u0BC8': 'ai', '\u0BCA': 'o', '\u0BCB': 'oo',
    '\u0BCC': 'au'
  };

  function romanize(raw) {
    var text = String(raw || '');
    var out = '';
    var i;
    for (i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (VOWEL[ch]) {
        out += VOWEL[ch];
        continue;
      }
      if (CONS[ch]) {
        var next = text.charAt(i + 1);
        if (next === '\u0BCD') {
          out += CONS[ch];
          i += 1;
        } else if (SIGN[next]) {
          out += CONS[ch] + SIGN[next];
          i += 1;
        } else {
          out += CONS[ch] + 'a';
        }
        continue;
      }
      out += ch;
    }
    return normalize(out);
  }

  function jaroWinkler(a, b) {
    if (!a || !b) return 0;
    if (a === b) return 1;
    var al = a.length;
    var bl = b.length;
    var matchDist = Math.max(0, Math.floor(Math.max(al, bl) / 2) - 1);
    var aMatch = [];
    var bMatch = [];
    var matches = 0;
    var i, j;
    for (i = 0; i < al; i++) {
      var start = Math.max(0, i - matchDist);
      var end = Math.min(i + matchDist + 1, bl);
      for (j = start; j < end; j++) {
        if (bMatch[j]) continue;
        if (a.charAt(i) !== b.charAt(j)) continue;
        aMatch[i] = true;
        bMatch[j] = true;
        matches += 1;
        break;
      }
    }
    if (!matches) return 0;
    var transpositions = 0;
    var k = 0;
    for (i = 0; i < al; i++) {
      if (!aMatch[i]) continue;
      while (!bMatch[k]) k += 1;
      if (a.charAt(i) !== b.charAt(k)) transpositions += 1;
      k += 1;
    }
    var jaro = (matches / al + matches / bl + (matches - transpositions / 2) / matches) / 3;
    var prefix = 0;
    for (i = 0; i < Math.min(4, al, bl); i++) {
      if (a.charAt(i) !== b.charAt(i)) break;
      prefix += 1;
    }
    return jaro + prefix * 0.1 * (1 - jaro);
  }

  function skeleton(text) {
    return String(text || '').replace(/ph/g, 'f').replace(/[aeiouy]/g, '').replace(/(.)\1+/g, '$1');
  }

  function latin(text) {
    return /^[a-z0-9]+$/.test(text);
  }

  // "தமிழ்" must not count as a hit inside "தமிழ்நாட்டின்", and "6" must not
  // count inside "16". A one-character suffix such as "engines" still matches "engine".
  function tokenSimilarity(token, alias) {
    if (!token || !alias) return 0;
    if (token === alias) return 1;
    if (token.startsWith(alias) && token.length > alias.length + 1) return 0.42;
    if (alias.startsWith(token) && alias.length > token.length + 2) return 0.4;
    var lev = ratio(token, alias);
    var close = lev;
    if (latin(token) && latin(alias) && token.length >= 4 && alias.length >= 4) {
      var left = skeleton(token);
      var right = skeleton(alias);
      if (left && left === right && left.length >= 3) close = Math.max(close, 0.86);
      else if (lev >= 0.55) close = Math.max(close, jaroWinkler(token, alias));
    }
    if (Math.min(token.length, alias.length) <= 3) return lev;
    return close;
  }

  function aliasesOf(point) {
    var list = [];
    var seen = {};
    function add(value) {
      var norm = normalize(value);
      if (!norm || seen[norm]) return;
      seen[norm] = true;
      list.push(norm);
      var latinForm = romanize(norm);
      if (latinForm && latinForm !== norm && !seen[latinForm]) {
        seen[latinForm] = true;
        list.push(latinForm);
      }
    }
    (point.accept || []).forEach(add);
    if (point.label) {
      add(point.label.ta);
      add(point.label.en);
    }
    return list;
  }

  function scoreAlias(tokens, alias) {
    var parts = alias.split(' ').filter(Boolean);
    if (!tokens.length || !parts.length) return 0;
    var best = 0;
    var w, i, width, slice, phrase, joined, target;

    if (parts.length === 1) {
      for (i = 0; i < tokens.length; i++) {
        best = Math.max(best, tokenSimilarity(tokens[i], parts[0]));
      }
    }

    // Compare a window of the same length as the alias. A shorter window
    // ("vitamin" against "vitamin d") would look wrongly close.
    for (width = parts.length; width <= parts.length + 1; width++) {
      if (width > tokens.length) continue;
      if (width === 1 && parts.length === 1) continue;
      for (i = 0; i + width <= tokens.length; i++) {
        slice = tokens.slice(i, i + width);
        phrase = slice.join(' ');
        var phraseScore = ratio(phrase, alias);
        if (parts.length > 1 && phraseScore < 0.9) {
          var covered = 0;
          var main = parts.slice().sort(function (a, b) { return b.length - a.length; })[0];
          var mainBest = 0;
          parts.forEach(function (part) {
            var partBest = 0;
            slice.forEach(function (tok) {
              partBest = Math.max(partBest, tokenSimilarity(tok, part));
            });
            if (part === main) mainBest = partBest;
            if (partBest >= HIT) covered += 1;
          });
          if (mainBest >= HIT) phraseScore = Math.max(phraseScore, 0.74);
          else if (covered < parts.length) phraseScore = Math.min(phraseScore, 0.55);
        }
        best = Math.max(best, phraseScore);
      }
    }

    if (parts.length > 1) {
      var idx = 0;
      for (i = 0; i < tokens.length; i++) {
        if (tokenSimilarity(tokens[i], parts[idx]) >= HIT) idx += 1;
        if (idx === parts.length) {
          best = Math.max(best, 0.92);
          break;
        }
      }
    }

    target = parts.join('');
    if (target.length >= 5) {
      // Also glue a word the recogniser split ("chen" + "nai", "சென்" + "னை").
      var widths = [parts.length];
      if (parts.length === 1) widths.push(2);
      widths.forEach(function (need) {
        var start;
        if (need > tokens.length) return;
        for (start = 0; start + need <= tokens.length; start++) {
          joined = tokens.slice(start, start + need).join('');
          if (joined === target) best = Math.max(best, 0.95);
          else if (Math.abs(joined.length - target.length) <= 1) {
            var squashScore = ratio(joined, target);
            if (squashScore >= 0.9) best = Math.max(best, squashScore);
          }
        }
      });
    }

    return best;
  }

  function pointScore(tokens, point) {
    var aliases = aliasesOf(point);
    var best = 0;
    for (var i = 0; i < aliases.length; i++) {
      best = Math.max(best, scoreAlias(tokens, aliases[i]));
      if (best > 0.97) break;
    }
    return best;
  }

  function starsFor(detail) {
    if (!detail.length) return 0;
    var hits = detail.filter(function (item) { return item.hit; });
    var best = 0;
    var minHit = 1;
    detail.forEach(function (item) {
      if (item.score > best) best = item.score;
      if (item.hit && item.score < minHit) minHit = item.score;
    });
    if (detail.length === 1) {
      if (best >= 0.9) return 3;
      if (best >= HIT) return 2;
      return 0;
    }
    if (hits.length === detail.length && minHit >= 0.88) return 3;
    if (hits.length === detail.length) return 2;
    if (hits.length > 0) return 1;
    return 0;
  }

  function tokensOf(text) {
    var base = text ? text.split(' ').filter(Boolean) : [];
    var latin = romanize(text);
    if (!latin || latin === text) return base;
    var extra = latin.split(' ').filter(Boolean);
    var seen = {};
    base.forEach(function (token) { seen[token] = true; });
    extra.forEach(function (token) {
      if (!seen[token]) {
        seen[token] = true;
        base.push(token);
      }
    });
    return base;
  }

  function gradeAnswer(question, transcript) {
    var text = normalize(transcript);
    var tokens = tokensOf(text);
    var points = (question && question.keyPoints) || [];
    var detail = points.map(function (point) {
      var score = text ? pointScore(tokens, point) : 0;
      return {
        id: point.id,
        score: score,
        hit: score >= HIT,
        label: point.label || null
      };
    });
    var stars = starsFor(detail);
    var bestScore = detail.reduce(function (max, item) {
      return item.score > max ? item.score : max;
    }, 0);
    var kind = 'wrong';
    if (!text) kind = 'empty';
    else if (stars === 0 && tokens.length >= 8 && bestScore < 0.55) kind = 'noise';
    else if (stars >= 2) kind = 'great';
    else if (stars === 1) kind = 'partial';

    return {
      stars: stars,
      kind: kind,
      transcript: text,
      bestScore: bestScore,
      matchedIds: detail.filter(function (item) { return item.hit; }).map(function (item) { return item.id; }),
      missedIds: detail.filter(function (item) { return !item.hit; }).map(function (item) { return item.id; }),
      detail: detail,
      usedAi: false
    };
  }

  return {
    normalize: normalize,
    romanize: romanize,
    gradeAnswer: gradeAnswer
  };
});
