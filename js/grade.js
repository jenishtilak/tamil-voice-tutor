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
  var HIT = 0.92;
  var STOP = {
    a: 1, an: 1, the: 1, is: 1, are: 1, was: 1, were: 1, be: 1, of: 1, to: 1, in: 1,
    on: 1, for: 1, and: 1, or: 1, what: 1, which: 1, who: 1, how: 1, many: 1, there: 1,
    this: 1, that: 1, it: 1, with: 1, did: 1, does: 1, do: 1, you: 1, your: 1, i: 1,
    me: 1, my: 1, we: 1, our: 1, from: 1, by: 1, at: 1, as: 1, not: 1, no: 1, yes: 1,
    think: 1, answer: 1, dont: 1, don: 1, know: 1, its: 1, than: 1, then: 1
  };

  function normalize(raw) {
    var text = String(raw || '').toLowerCase().normalize('NFKC');
    text = text.replace(/[௦-௯]/g, function (ch) {
      return String('௦௧௨௩௪௫௬௭௮௯'.indexOf(ch));
    });
    // Tamil vowel signs and the pulli are marks, not letters. Keep them
    // attached to the consonant or the word falls apart.
    text = text.replace(/[\u200B-\u200D\uFEFF]/g, '');
    text = text.replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ');
    text = text.replace(/\s+/g, ' ').trim();
    return collapseSpelled(text);
  }

  function collapseSpelled(text) {
    var parts = text.split(' ').filter(Boolean);
    var out = [];
    var run = [];
    function flush() {
      if (run.length >= 2) out.push(run.join(''));
      else if (run.length === 1) out.push(run[0]);
      run = [];
    }
    var i;
    for (i = 0; i < parts.length; i++) {
      if (/^[a-z]$/.test(parts[i])) run.push(parts[i]);
      else { flush(); out.push(parts[i]); }
    }
    flush();
    return out.join(' ');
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

  function compact(text) {
    return String(text || '').toLowerCase().replace(/[^a-z0-9\u0B80-\u0BFF]+/g, '');
  }

  function soundKey(text) {
    var s = compact(text).replace(/[^a-z]/g, '');
    if (!s) return '';
    s = s.replace(/ph/g, 'f')
      .replace(/([tdbkg])h/g, '$1')
      .replace(/ck/g, 'k')
      .replace(/q/g, 'k')
      .replace(/x/g, 'ks')
      .replace(/z/g, 's')
      .replace(/[vw]/g, 'v');
    return (s.charAt(0) + s.slice(1).replace(/[aeiouy]/g, '')).replace(/(.)\1+/g, '$1');
  }

  /* English Chrome often splits Tamil or Indian names into everyday words
     ("Nilgiris" → "Neil guitar"). Kept next to the lesson accept lists. */
  var STT_ALIASES = {
    nilgiris: [
      'neil guitar', 'neil greater', 'nilgreat', 'nil giri', 'nilgiri', 'neelgiri',
      'neil greet', 'neil greetar', 'neilgiri', 'neel giri', 'nilghiris',
      'the nilgiris', 'nilgiri hills'
    ],
    nilgiri: [
      'neil guitar', 'neil greater', 'nilgreat', 'nil giri', 'nilgiris', 'neelgiri',
      'neil greet', 'neil greetar', 'neilgiri', 'neel giri', 'nilghiris', 'the nilgiris'
    ],
    chennai: ['shennai', 'chennay', 'chenaai', 'chen na', 'chinai', 'sennai'],
    madras: ['medras', 'madrass', 'madaras'],
    delhi: ['dilli', 'dehli', 'deli', 'dhilli', 'new deli', 'new dilli', 'new dehli'],
    dandi: ['dandy', 'dhandi'],
    bengal: ['bangal', 'bengol', 'bay of bangal'],
    ambedkar: ['amedkar', 'ambedakar'],
    hargreaves: ['hargreeves', 'hard greaves'],
    tamil: [
      'thamile', 'thamizh than', 'tamil than', 'tha mizh', 'the mizh',
      'the thing on', 'one thing on', 'one thing', 'thumb ish', 'the miss',
      'tum itch', 'tha miss'
    ],
    thamizh: [
      'thamile', 'thamizh than', 'tamil than', 'tha mizh', 'the mizh',
      'the thing on', 'one thing on', 'one thing', 'thumb ish', 'the miss',
      'tum itch', 'tha miss'
    ],
    tamizh: [
      'thamile', 'tha mizh', 'the mizh', 'the thing on', 'one thing on', 'one thing'
    ],
    thamil: [
      'thamile', 'tha mizh', 'the thing on', 'one thing on', 'one thing'
    ],
    rupee: ['rupey', 'ruppee'],
    chlorophyll: ['clorophyll', 'chlorophyl', 'chlorofil'],
    newton: ['newtan', 'nuton', 'newtom'],
    photosynthesis: ['photo sinthesis']
  };

  function aliasKeysOf(alias) {
    var keys = [];
    var packed = compact(alias);
    Object.keys(STT_ALIASES).forEach(function (key) {
      if (key.length < 5) return;
      if (packed === compact(key)) keys.push(key);
      else if ((' ' + alias + ' ').indexOf(' ' + key + ' ') !== -1) keys.push(key);
    });
    return keys;
  }

  function spokenSimilarity(heard, alias) {
    if (!heard || !alias) return 0;
    var a = compact(heard);
    var b = compact(alias);
    if (!a || !b) return 0;
    if (a === b) return 1;
    if (/^\d+$/.test(a) || /^\d+$/.test(b)) return 0;
    if (a + 's' === b || b + 's' === a) return 1;
    /* "engineer" must not count as "engine"; "mon" must not count as "moon". */
    if (a.indexOf(b) === 0 || b.indexOf(a) === 0) return 0;
    var r = ratio(a, b);
    if (a.length >= 7 && b.length >= 7 && a.charAt(0) === b.charAt(0) && r >= 0.84) return r;
    var sa = soundKey(a);
    var sb = soundKey(b);
    if (a.length >= 7 && b.length >= 7 && a.charAt(0) === b.charAt(0) && r >= 0.7 && sa && sa === sb && sa.length >= 4) {
      return Math.max(r, HIT);
    }
    return 0;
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
    if (!token || /^\d+$/.test(token) || numberValue(token) != null) return false;
    if (/[\u0B80-\u0BFF]/.test(token)) return tamilLetters(token) < 2;
    return token.replace(/[^a-z0-9]/g, '').length < 3;
  }

  var WORD_NUM = {
    zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, fife: 5, fiv: 5, fyve: 5,
    six: 6, seven: 7, eight: 8, nine: 9,
    ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16,
    seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50,
    sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100,
    naangu: 4, naanku: 4, nalu: 4, naalu: 4, anju: 5, ainthu: 5, aindu: 5, ettu: 8, pathu: 10,
    moonru: 3, moondru: 3, ezhu: 7, yezhu: 7, aaru: 6, ondru: 1, onru: 1, irandu: 2
  };
  var TA_NUM = {
    '\u0B9A\u0BC1\u0BB4\u0BBF\u0BAF\u0BAE\u0BCD': 0,
    '\u0B92\u0BA9\u0BCD\u0BB1\u0BC1': 1,
    '\u0B87\u0BB0\u0BA3\u0BCD\u0B9F\u0BC1': 2,
    '\u0BAE\u0BC2\u0BA9\u0BCD\u0BB1\u0BC1': 3,
    '\u0BA8\u0BBE\u0BA9\u0BCD\u0B95\u0BC1': 4,
    '\u0BA8\u0BBE\u0BB2\u0BC1': 4,
    '\u0B90\u0BA8\u0BCD\u0BA4\u0BC1': 5,
    '\u0B86\u0BB1\u0BC1': 6,
    '\u0B8F\u0BB4\u0BC1': 7,
    '\u0B8E\u0B9F\u0BCD\u0B9F\u0BC1': 8,
    '\u0B92\u0BA9\u0BCD\u0BAA\u0BA4\u0BC1': 9,
    '\u0BAA\u0BA4\u0BCD\u0BA4\u0BC1': 10,
    '\u0BAA\u0BA4\u0BBF\u0BA9\u0BCA\u0BA9\u0BCD\u0BB1\u0BC1': 11,
    '\u0BAA\u0BA9\u0BCD\u0BA9\u0BBF\u0BB0\u0BA3\u0BCD\u0B9F\u0BC1': 12,
    '\u0BAA\u0BA4\u0BBF\u0BAE\u0BC2\u0BA9\u0BCD\u0BB1\u0BC1': 13,
    '\u0BAA\u0BA4\u0BBF\u0BA9\u0BBE\u0BA9\u0BCD\u0B95\u0BC1': 14,
    '\u0BAA\u0BA4\u0BBF\u0BA9\u0BC8\u0BA8\u0BCD\u0BA4\u0BC1': 15,
    '\u0BAA\u0BA4\u0BBF\u0BA9\u0BBE\u0BB1\u0BC1': 16,
    '\u0BAA\u0BA4\u0BBF\u0BA9\u0BC7\u0BB4\u0BC1': 17,
    '\u0BAA\u0BA4\u0BBF\u0BA9\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1': 18,
    '\u0BAA\u0BA4\u0BCD\u0BA4\u0BCA\u0BA9\u0BCD\u0BAA\u0BA4\u0BC1': 19,
    '\u0B87\u0BB0\u0BC1\u0BAA\u0BA4\u0BC1': 20,
    '\u0BAE\u0BC1\u0BAA\u0BCD\u0BAA\u0BA4\u0BC1': 30,
    '\u0BAE\u0BC1\u0BAA\u0BCD\u0BAA\u0BA4\u0BCD\u0BA4\u0BC6\u0B9F\u0BCD\u0B9F\u0BC1': 38,
    '\u0BA8\u0BBE\u0BB1\u0BCD\u0BAA\u0BA4\u0BC1': 40,
    '\u0B90\u0BAE\u0BCD\u0BAA\u0BA4\u0BC1': 50,
    '\u0B85\u0BB1\u0BC1\u0BAA\u0BA4\u0BC1': 60,
    '\u0B8E\u0BB4\u0BC1\u0BAA\u0BA4\u0BC1': 70,
    '\u0B8E\u0BA3\u0BCD\u0BAA\u0BA4\u0BC1': 80,
    '\u0BA4\u0BCA\u0BA3\u0BCD\u0BA3\u0BC2\u0BB1\u0BC1': 90,
    '\u0BA8\u0BC2\u0BB1\u0BC1': 100
  };
  var TENS_WORD = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

  function numberValue(token) {
    if (token == null || token === '') return null;
    if (/^\d+$/.test(token)) {
      var asNum = parseInt(token, 10);
      if (asNum <= 100) return String(asNum);
      return token;
    }
    if (Object.prototype.hasOwnProperty.call(WORD_NUM, token)) return String(WORD_NUM[token]);
    if (Object.prototype.hasOwnProperty.call(TA_NUM, token)) return String(TA_NUM[token]);
    return null;
  }

  function combineTens(left, right) {
    var tens = TENS_WORD[left];
    var ones = numberValue(right);
    if (tens == null || ones == null) return null;
    var n = parseInt(ones, 10);
    if (n < 1 || n > 9) return null;
    return String(tens + n);
  }

  function dedupeRepeated(tokens) {
    var out = [];
    var i;
    for (i = 0; i < tokens.length; i++) {
      var token = tokens[i];
      if (out.length && out[out.length - 1] === token) continue;
      out.push(token);
      var same = /^(\d)\1+$/.exec(token);
      if (same) out.push(same[1]);
    }
    return out;
  }

  function withNumberForms(tokens) {
    var out = tokens.slice();
    var seen = {};
    var i;
    out.forEach(function (token) { seen[token] = true; });
    function push(value) {
      if (value && !seen[value]) {
        seen[value] = true;
        out.push(value);
      }
    }
    for (i = 0; i < tokens.length; i++) {
      push(numberValue(tokens[i]));
      if (i + 1 < tokens.length) push(combineTens(tokens[i], tokens[i + 1]));
    }
    return out;
  }

  function isProperPoint(point) {
    var en = point && point.label && point.label.en ? String(point.label.en) : '';
    return /[A-Z][a-z]+(?:\s+[A-Z][a-z]+)+/.test(en);
  }

  function tokenSimilarity(token, alias, proper) {
    if (!token || !alias) return 0;
    var tokenNum = numberValue(token);
    var aliasNum = numberValue(alias);
    if (tokenNum != null || aliasNum != null) {
      return tokenNum != null && aliasNum != null && tokenNum === aliasNum ? 1 : 0;
    }
    if (token === alias) return 1;
    if (token + 's' === alias || alias + 's' === token) return 1;
    if (token.length <= 4 || alias.length <= 4) return 0;
    if (token.indexOf(alias) === 0 || alias.indexOf(token) === 0) return 0;
    if (!(latin(token) && latin(alias))) return 0;
    var jw = jaroWinkler(token, alias);
    var need = Math.max(token.length, alias.length) >= 8 ? HIT : 0.94;
    if (jw >= need) return jw;
    if (proper) {
      var left = skeleton(token);
      var right = skeleton(alias);
      if (left && left === right && left.length >= 5 && Math.abs(token.length - alias.length) <= 1 && jw >= 0.9) return jw;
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
      var asNumber = numberValue(norm) || combineTens((norm.split(' ')[0] || ''), (norm.split(' ')[1] || ''));
      if (asNumber && !seen[asNumber]) {
        seen[asNumber] = true;
        list.push(asNumber);
      }
    }
    (point.accept || []).forEach(add);
    if (point.label) {
      add(point.label.ta);
      add(point.label.en);
    }
    list.slice().forEach(function (alias) {
      aliasKeysOf(alias).forEach(function (key) {
        add(key);
        (STT_ALIASES[key] || []).forEach(add);
      });
    });
    return list;
  }

  function scoreAlias(tokens, live, alias, proper, asked) {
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
        if (STOP[part]) return;
        var partBest = 0;
        var partToken = '';
        usable.forEach(function (tok) {
          var sim = tokenSimilarity(tok, part, proper);
          if (sim > partBest) {
            partBest = sim;
            partToken = tok;
          }
        });
        if (partBest < HIT) {
          if (!(asked && asked[part])) ok = false;
        } else {
          scores.push(partBest);
          if (partToken) names.push(partToken);
        }
      });
      if (ok && scores.length) {
        var low = scores[0];
        scores.forEach(function (value) { if (value < low) low = value; });
        keep(Math.max(HIT, low), names.join(' '));
      }
    }

    var target = parts.join('');
    if (target.length >= 5 && usable.length) {
      var widths = [parts.length];
      if (parts.length === 1) widths.push(2);
      widths.forEach(function (need) {
        var start;
        if (need > usable.length) return;
        for (start = 0; start + need <= usable.length; start++) {
          var joined = usable.slice(start, start + need).join('');
          if (joined === target) keep(1, joined);
          else if (Math.abs(joined.length - target.length) <= 1) {
            var squash = tokenSimilarity(joined, target, proper);
            if (squash >= HIT) keep(squash, joined);
          }
        }
      });
    }

    var heardAll = (usable || []).join('');
    var aliasAll = parts.join('');
    if (heardAll && aliasAll) {
      if (heardAll === aliasAll) keep(1, heardAll);
      else keep(spokenSimilarity(heardAll, aliasAll), heardAll);
    }
    return { score: best, token: bestToken };
  }

  function pointScore(tokens, live, point, asked) {
    var aliases = aliasesOf(point);
    var proper = isProperPoint(point);
    var best = { score: 0, token: '', alias: '' };
    for (var i = 0; i < aliases.length; i++) {
      var found = scoreAlias(tokens, live, aliases[i], proper, asked);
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
        alias.split(' ').forEach(function (part) {
          if (!part) return;
          if (STOP[part] && alias !== part) return;
          set[part] = true;
        });
      });
    });
    return set;
  }

  function liveTokens(tokens, question, text) {
    var asked = questionWordSet(question);
    var aliases = aliasWordSet(question);
    return tokens.filter(function (token) {
      if (aliases[token]) return true;
      if (asked[token]) return false;
      if (STOP[token] && text !== token) return false;
      if (tooShort(token) || STOP[token]) return false;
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
      if (best >= 0.96) return 3;
      if (best >= HIT) return 2;
      return 0;
    }
    if (hits.length === detail.length && minHit >= 0.96) return 3;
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

  function gradeOne(question, transcript) {
    var text = normalize(transcript);
    var tokens = withNumberForms(dedupeRepeated(tokensOf(text)));
    var points = (question && question.keyPoints) || [];
    var asked = questionWordSet(question);
    var live = text ? liveTokens(tokens, question, text) : [];
    var detail = points.map(function (point) {
      var found = text ? pointScore(tokens, live, point, asked) : { score: 0, token: '', alias: '' };
      if (text && found.score < HIT) {
        var aliases = aliasesOf(point);
        var ti;
        for (ti = 0; ti < tokens.length && found.score < HIT; ti++) {
          var heardNum = numberValue(tokens[ti]);
          if (heardNum == null) continue;
          var ai;
          for (ai = 0; ai < aliases.length; ai++) {
            var wantNum = numberValue(aliases[ai].split(' ')[0]);
            if (wantNum != null && wantNum === heardNum) {
              found = { score: 1, token: tokens[ti], alias: aliases[ai] };
              break;
            }
          }
        }
      }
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

  function collectTranscripts(transcript, extras) {
    var list = [];
    var seen = {};
    function add(value) {
      var raw = String(value || '').trim();
      if (!raw) return;
      var key = raw.toLowerCase();
      if (seen[key]) return;
      seen[key] = true;
      list.push(raw);
    }
    add(transcript);
    if (Array.isArray(extras)) extras.forEach(add);
    else if (extras && typeof extras === 'object') {
      (extras.alternatives || extras.alts || []).forEach(add);
      (extras.interims || extras.interim || []).forEach(add);
    }
    return list;
  }

  function gradeAnswer(question, transcript, extras) {
    var candidates = collectTranscripts(transcript, extras);
    if (!candidates.length) return gradeOne(question, transcript);
    var best = null;
    var i;
    for (i = 0; i < candidates.length; i++) {
      var result = gradeOne(question, candidates[i]);
      if (!best || result.stars > best.stars || (result.stars === best.stars && result.bestScore > best.bestScore)) {
        best = result;
      }
      if (best.stars >= 3 && best.bestScore >= 0.97) break;
    }
    return best;
  }

  return {
    normalize: normalize,
    romanize: romanize,
    gradeAnswer: gradeAnswer
  };
});
