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
  var HIT = 0.88;
  var STOP = {
    a: 1, an: 1, the: 1, is: 1, are: 1, was: 1, were: 1, be: 1, of: 1, to: 1, in: 1,
    on: 1, for: 1, and: 1, or: 1, what: 1, which: 1, who: 1, how: 1, many: 1, there: 1,
    this: 1, that: 1, it: 1, with: 1, did: 1, does: 1, do: 1, you: 1, your: 1, i: 1,
    me: 1, my: 1, we: 1, our: 1, from: 1, by: 1, at: 1, as: 1, not: 1, no: 1, yes: 1,
    think: 1, answer: 1, dont: 1, don: 1, know: 1, its: 1, than: 1, then: 1
  };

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
  function tamilLetters(token) {
    var n = 0;
    var i;
    for (i = 0; i < token.length; i++) {
      var code = token.charCodeAt(i);
      if (code >= 0x0B85 && code <= 0x0BBA) n += 1;
    }
    return n;
  }

  function tooShort(token) {
    if (!token || /^\d+$/.test(token)) return false;
    if (/[\u0B80-\u0BFF]/.test(token)) return tamilLetters(token) < 2;
    return token.replace(/[^a-z0-9]/g, '').length < 3;
  }

  function isProperPoint(point) {
    var en = point && point.label && point.label.en ? String(point.label.en) : '';
    return /[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+/.test(en);
  }

  function tokenSimilarity(token, alias, proper) {
    if (!token || !alias) return 0;
    if (/^\d+$/.test(token) || /^\d+$/.test(alias)) return token === alias ? 1 : 0;
    if (token === alias) return 1;
    if (token.indexOf(alias) === 0 && token.length >= alias.length + 2) return 0;
    if (alias.indexOf(token) === 0 && alias.length >= token.length + 2) return 0;
    var dist = levenshtein(token, alias);
    var allowed = Math.max(token.length, alias.length) <= 6 ? 1 : 2;
    if (dist > 0 && dist <= allowed) {
      return Math.max(HIT, 1 - dist / Math.max(token.length, alias.length));
    }
    if (latin(token) && latin(alias) && token.length >= 4 && alias.length >= 4) {
      var jw = jaroWinkler(token, alias);
      if (jw >= HIT) return jw;
      if (proper) {
        var left = skeleton(token);
        var right = skeleton(alias);
        if (left && left === right && left.length >= 4 && Math.abs(token.length - alias.length) <= 2) return 0.9;
      }
    }
    return 0;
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

  function scoreAlias(tokens, live, alias, proper) {
    var parts = alias.split(' ').filter(Boolean);
    var usable = live && live.length ? live : [];
    if (!parts.length) return { score: 0, token: '' };
    var best = 0;
    var bestToken = '';
    function keep(score, token) {
      if (score > best) {
        best = score;
        bestToken = token || '';
      }
    }
    var i;

    if (parts.length === 1) {
      for (i = 0; i < usable.length; i++) {
        keep(tokenSimilarity(usable[i], parts[0], proper), usable[i]);
      }
    } else {
      var scores = [];
      var names = [];
      var ok = true;
      parts.forEach(function (part) {
        if (STOP[part] || tooShort(part)) return;
        var partBest = 0;
        var partToken = '';
        usable.forEach(function (tok) {
          var sim = tokenSimilarity(tok, part, proper);
          if (sim > partBest) {
            partBest = sim;
            partToken = tok;
          }
        });
        if (partBest < HIT) ok = false;
        scores.push(partBest);
        if (partToken) names.push(partToken);
      });
      if (ok && scores.length) {
        var low = scores[0];
        scores.forEach(function (value) { if (value < low) low = value; });
        keep(Math.max(HIT, low), names.join(' '));
      }
    }

    var target = parts.join('');
    if (target.length >= 4 && tokens && tokens.length) {
      var widths = [parts.length];
      if (parts.length === 1) widths.push(2);
      widths.forEach(function (need) {
        var start;
        if (need > tokens.length) return;
        for (start = 0; start + need <= tokens.length; start++) {
          var joined = tokens.slice(start, start + need).join('');
          if (joined === target) keep(0.95, joined);
          else if (Math.abs(joined.length - target.length) <= 1) {
            var squash = tokenSimilarity(joined, target, proper);
            if (squash >= HIT) keep(squash, joined);
          }
        }
      });
    }
    return { score: best, token: bestToken };
  }

  function pointScore(tokens, live, point) {
    var aliases = aliasesOf(point);
    var proper = isProperPoint(point);
    var best = { score: 0, token: '', alias: '' };
    for (var i = 0; i < aliases.length; i++) {
      var found = scoreAlias(tokens, live, aliases[i], proper);
      if (found.score > best.score) {
        best = { score: found.score, token: found.token, alias: aliases[i] };
      }
      if (best.score > 0.97) break;
    }
    return best;
  }

  function questionWordSet(question) {
    var blob = '';
    if (question && question.prompt) blob = (question.prompt.ta || '') + ' ' + (question.prompt.en || '');
    var set = {};
    tokensOf(normalize(blob)).forEach(function (token) { set[token] = true; });
    return set;
  }

  function aliasWordSet(question) {
    var set = {};
    ((question && question.keyPoints) || []).forEach(function (point) {
      aliasesOf(point).forEach(function (alias) {
        if (alias.indexOf(' ') === -1) set[alias] = true;
      });
    });
    return set;
  }

  function liveTokens(tokens, question) {
    var asked = questionWordSet(question);
    var aliases = aliasWordSet(question);
    return tokens.filter(function (token) {
      if (aliases[token]) return true;
      if (tooShort(token) || STOP[token] || asked[token]) return false;
      return true;
    });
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
    var live = text ? liveTokens(tokens, question) : [];
    var detail = points.map(function (point) {
      var found = text ? pointScore(tokens, live, point) : { score: 0, token: '', alias: '' };
      return {
        id: point.id,
        score: found.score,
        hit: found.score >= HIT,
        token: found.token || '',
        alias: found.alias || '',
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
