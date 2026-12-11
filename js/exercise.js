'use strict';

/*
 * Textbook exercise types for one lesson: choose the correct answer, fill in
 * the blanks, match the following, true or false, answer in brief.
 *
 *  - mcq / tf / match: plain answer OPTIONS. The child taps one or says its
 *    letter or its words. Nothing here shoots.
 *  - fill: spoken, graded by the lesson grader like any other question.
 *  - brief: the Answer Blaster look. Every key point of the textbook answer is
 *    a star with a 1-3 word hint. What the child says is checked against the
 *    key points; each point covered gets blasted. Two tries, then the missed
 *    points and the model answer are read kindly and the lesson moves on.
 *
 * Pure logic only (no DOM) so it can be tested in Node.
 */
(function (root, factory) {
  var gradeApi = root.TVTGrade;
  if (!gradeApi && typeof require === 'function') gradeApi = require('./grade.js');
  var api = factory(gradeApi);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TVTExercise = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (grade) {
  var MAX_TRIES = 2;         // spoken tries for an answer in brief
  var NUDGE_AFTER = 2;       // unclear option answers before "or tap one"
  var MAX_UNCLEAR = 3;       // then the unclear answer counts as one try

  var KIND = {
    mcq: { ta: 'சரியான விடையைத் தேர்வு செய்க', en: 'Choose the correct answer' },
    fill: { ta: 'கோடிட்ட இடங்களை நிரப்புக', en: 'Fill in the blanks' },
    tf: { ta: 'சரியா, தவறா?', en: 'True or False' },
    match: { ta: 'பொருத்துக', en: 'Match the following' },
    brief: { ta: 'சுருக்கமான விடை தருக', en: 'Answer in brief' }
  };
  var LETTERS_EN = ['A', 'B', 'C', 'D', 'E'];
  var LETTERS_TA = ['அ', 'ஆ', 'இ', 'ஈ', 'உ'];

  function typeOf(q) { return (q && q.type) || 'speak'; }
  function isOptionType(q) { var t = typeOf(q); return t === 'mcq' || t === 'tf' || t === 'match'; }
  function isBrief(q) { return typeOf(q) === 'brief'; }
  function isTyped(q) { return !!(q && q.type && KIND[q.type]); }
  /* Mini-games (Answer Blaster, Voice Quiz) only use questions that make sense on their own. */
  function gameOk(q) { return !q || q.games !== false && typeOf(q) !== 'brief' && typeOf(q) !== 'tf' && typeOf(q) !== 'match'; }
  function kindLabel(q, lang) {
    var k = KIND[typeOf(q)];
    if (!k) return '';
    return lang === 'en' ? k.en : k.ta;
  }
  function pick(obj, lang) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return lang === 'en' ? (obj.en || obj.ta || '') : (obj.ta || obj.en || '');
  }
  function letterOf(i, lang) { return (lang === 'en' ? LETTERS_EN : LETTERS_TA)[i] || String(i + 1); }
  function plain(text) {
    return String(text || '').toLowerCase().normalize('NFKC')
      .replace(/[’']/g, '').replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ').replace(/\s+/g, ' ').trim();
  }
  function optionLabel(q, i, lang) { return pick(q && q.options && q.options[i], lang); }

  /* ---------------- options: which one did the child say? ---------------- */
  var FILLER = {};
  ['option', 'options', 'answer', 'choice', 'letter', 'number', 'is', 'it', 'its', 'the', 'i', 'think', 'say', 'will',
    'go', 'with', 'my', 'ans', 'this', 'that', 'please', 'ஆப்ஷன்', 'விடை', 'எண்'].forEach(function (w) { FILLER[w] = true; });
  var PREFIX = { option: 1, options: 1, number: 1, answer: 1, choice: 1, letter: 1, ஆப்ஷன்: 1, எண்: 1 };
  var LETTER = {
    a: 0, ay: 0, eh: 0, hey: 0, aye: 0, ei: 0, b: 1, be: 1, bee: 1, bi: 1, bean: 1, c: 2, see: 2, sea: 2, si: 2, cee: 2, she: 2, ci: 2,
    d: 3, dee: 3, di: 3, de: 3, the: 3, e: 4, ee: 4,
    அ: 0, ஆ: 1, இ: 2, ஈ: 3, உ: 4, ஏ: 0, எ: 0, பி: 1, பீ: 1, சி: 2, சீ: 2, டி: 3, டீ: 3, 'ஏ.': 0
  };
  /* words that may sound like a letter but are also ordinary words: only a pick in a very short utterance */
  var SOFT = { hey: 1, she: 1, the: 1, be: 1, de: 1 };
  var ORDINAL = {
    first: 0, second: 1, third: 2, fourth: 3, fifth: 4, '1st': 0, '2nd': 1, '3rd': 2, '4th': 3, '5th': 4,
    முதல்: 0, இரண்டாவது: 1, மூன்றாவது: 2, நான்காவது: 3, ஐந்தாவது: 4
  };
  var NUMBER = {
    '1': 1, '2': 2, '3': 3, '4': 4, '5': 5, one: 1, two: 2, three: 3, four: 4, five: 5,
    ஒன்று: 1, ஒன்னு: 1, இரண்டு: 2, ரெண்டு: 2, மூன்று: 3, மூணு: 3, நான்கு: 4, நாலு: 4, ஐந்து: 5, அஞ்சு: 5
  };
  var ROMAN = { i: 1, ii: 2, iii: 3, iv: 4, v: 5 };

  function cleanLead(norm) {
    return norm.replace(/^(i think|i guess|i say|i feel|i will say|i would say|my answer is)\s+/, '');
  }

  function letterPick(norm, count, allowBare) {
    var tokens = cleanLead(norm).split(' ').filter(Boolean);
    var hadPrefix = tokens.some(function (t) { return PREFIX[t]; });
    var rest = tokens.filter(function (t) { return !FILLER[t]; });
    if (rest.length === 2 && Object.prototype.hasOwnProperty.call(ORDINAL, rest[0]) && (rest[1] === 'one' || rest[1] === 'ones')) rest = [rest[0]];
    /* "the" is a filler, but on its own ("the", "option the") it is how en-IN often writes the letter D */
    if (!rest.length && !hadPrefix && tokens.length === 1 && tokens[0] === 'the') rest = ['the'];
    if (!rest.length && hadPrefix && tokens.length <= 2 && tokens.indexOf('the') >= 0) rest = ['the'];
    if (rest.length !== 1) return -1;
    var t = rest[0];
    /* a letter-ish everyday word only counts when the whole utterance is short (1-3 words) or starts with "option" */
    if (SOFT[t] && !hadPrefix && tokens.length > 2) return -1;
    if (!hadPrefix && tokens.length > 3) return -1;
    var idx = -1;
    if (Object.prototype.hasOwnProperty.call(LETTER, t)) idx = LETTER[t];
    else if (Object.prototype.hasOwnProperty.call(ORDINAL, t)) idx = ORDINAL[t];
    else if ((hadPrefix || allowBare) && Object.prototype.hasOwnProperty.call(NUMBER, t)) idx = NUMBER[t] - 1;
    return idx >= 0 && idx < count ? idx : -1;
  }

  /* "(i) and (iv) are correct": the numbers named, whatever way they were said. */
  function numeralSet(text) {
    var set = [];
    cleanLead(plain(text)).split(' ').forEach(function (t) {
      var n = 0;
      if (Object.prototype.hasOwnProperty.call(ROMAN, t)) n = ROMAN[t];
      else if (Object.prototype.hasOwnProperty.call(NUMBER, t)) n = NUMBER[t];
      if (n && n <= 4 && set.indexOf(n) < 0) set.push(n);
    });
    return set.sort().join(',');
  }
  function optionNumerals(option) { return numeralSet(pick(option, 'en')); }

  var TF_FALSE = /\b(false|wrong|incorrect|untrue|not true|not correct|not right|isnt true|isnt correct|isnt right|no|nope|never)\b/;
  var TF_TRUE = /\b(true|correct|right|yes|yeah|yep|sure)\b/;
  var TF_FALSE_TA = ['தவறு', 'தவறானது', 'பொய்', 'தப்பு', 'பிழை', 'இல்லை', 'அல்ல', 'தவறா'];
  var TF_TRUE_TA = ['சரி', 'சரியானது', 'உண்மை', 'ஆம்', 'ஆமாம்', 'ஆமா'];

  function tfPick(norm) {
    var text = cleanLead(norm);
    if (!text) return -1;
    var lastFalse = -1;
    var lastTrue = -1;
    var m;
    var reF = new RegExp(TF_FALSE.source, 'g');
    var reT = new RegExp(TF_TRUE.source, 'g');
    while ((m = reF.exec(text))) lastFalse = m.index + m[0].length;
    var stripped = text.replace(/\b(not true|not correct|not right|isnt true|isnt correct|isnt right)\b/g, ' false ');
    while ((m = reT.exec(stripped))) lastTrue = m.index + m[0].length;
    var f2 = -1;
    var t2 = -1;
    var tokens = text.split(' ');
    tokens.forEach(function (tok, i) {
      TF_FALSE_TA.forEach(function (w) { if (tok.indexOf(w) === 0) f2 = Math.max(f2, 1000 + i); });
      TF_TRUE_TA.forEach(function (w) { if (tok === w || tok.indexOf(w) === 0 && w.length > 2) t2 = Math.max(t2, 1000 + i); });
    });
    var latinFalse = new RegExp(TF_FALSE.source).test(stripped.replace(/\bfalse\b/g, 'false')) || /\bfalse\b/.test(stripped);
    var latinTrue = new RegExp(TF_TRUE.source).test(stripped);
    var falseAt = Math.max(latinFalse ? lastFalse : -1, f2);
    var trueAt = Math.max(latinTrue ? lastTrue : -1, t2);
    if (falseAt < 0 && trueAt < 0) return -1;
    /* "not true" etc. are already folded into false; a later word wins ("true... no, false") */
    if (falseAt >= 0 && trueAt >= 0) return falseAt >= trueAt ? 1 : 0;
    return falseAt >= 0 ? 1 : 0;
  }

  function pseudo(option) {
    var accept = [pick(option, 'ta'), pick(option, 'en')].concat(option.say || []).filter(Boolean);
    return {
      id: 'opt',
      prompt: { ta: '', en: '' },
      keyPoints: [{ id: 'o', label: { ta: pick(option, 'ta'), en: pick(option, 'en') }, accept: accept }]
    };
  }

  function wordCount(alias) {
    return String(alias || '').split(' ').filter(Boolean).length;
  }

  function matchOne(q, text, exclude) {
    var norm = plain(text);
    if (!norm) return { index: -1, via: '' };
    var options = q.options || [];
    var blocked = exclude || [];
    function free(i) { return blocked.indexOf(i) < 0; }

    var li = letterPick(norm, options.length, !q.statements && typeOf(q) !== 'tf');
    if (li >= 0 && free(li)) return { index: li, via: 'letter' };

    if (typeOf(q) === 'tf') {
      var tf = tfPick(norm);
      return tf >= 0 && free(tf) ? { index: tf, via: 'word' } : { index: -1, via: '' };
    }

    if (q.statements) {
      var said = numeralSet(norm);
      if (said) {
        var hits = [];
        options.forEach(function (o, i) { if (free(i) && optionNumerals(o) === said) hits.push(i); });
        if (hits.length === 1) return { index: hits[0], via: 'numbers' };
      }
    }

    var found = [];
    var heardTokens = norm.split(' ').filter(Boolean);
    options.forEach(function (option, i) {
      if (!free(i)) return;
      var res = grade.gradeAnswer(pseudo(option), text, []);
      if (!res || (res.stars || 0) < 2) return;
      var alias = (res.detail && res.detail[0] && res.detail[0].alias) || '';
      var aliasTokens = alias.split(' ').filter(Boolean);
      var shared = heardTokens.filter(function (t) { return aliasTokens.indexOf(t) >= 0; }).length;
      var union = heardTokens.length + aliasTokens.length - shared;
      found.push({ index: i, score: res.bestScore || 0, words: aliasTokens.length, like: union ? shared / union : 0 });
    });
    if (!found.length) return { index: -1, via: '' };
    /* the clearest score wins; when scores are level, the answer whose words are closest to what was said
       ("both correct but R does not explain A" is not "R explains A") */
    function order(a, b) {
      if (Math.abs(a.score - b.score) >= 0.02) return b.score - a.score;
      if (Math.abs(a.like - b.like) > 0.01) return b.like - a.like;
      return b.words - a.words;
    }
    found.sort(order);
    if (found.length > 1 && order(found[0], found[1]) === 0 && found[0].words === found[1].words) {
      return { index: -1, via: '', ambiguous: true };
    }
    return { index: found[0].index, via: 'words' };
  }

  /* The text first, then the other things the recognizer heard. */
  function matchOption(q, heard, exclude) {
    var list = (Array.isArray(heard) ? heard : [heard]).map(function (x) { return String(x || '').trim(); }).filter(Boolean);
    var i;
    for (i = 0; i < list.length; i++) {
      var res = matchOne(q, list[i], exclude);
      if (res.index >= 0) return res;
    }
    return { index: -1, via: '' };
  }

  /* One tap or one spoken option becomes the same graded result a spoken answer gets. */
  function gradeChoice(q, index) {
    var right = index === q.correct;
    var id = (q.keyPoints && q.keyPoints[0] && q.keyPoints[0].id) || 'ans';
    return {
      stars: right ? 3 : 0,
      kind: right ? 'great' : 'wrong',
      matchedIds: right ? [id] : [],
      missedIds: right ? [] : [id],
      detail: [],
      bestScore: right ? 1 : 0,
      choice: index
    };
  }

  /* What the tutor says out loud for a question, options included. */
  function spokenFor(q, opts) {
    var o = opts || {};
    var used = o.used || [];
    var out = { ta: pick(q.prompt, 'ta'), en: pick(q.prompt, 'en') };
    var type = typeOf(q);
    if (type === 'tf') {
      out.ta += ' சரியா, தவறா?';
      out.en += ' True or false?';
      return out;
    }
    if (type === 'mcq' || type === 'match') {
      var ta = [];
      var en = [];
      (q.options || []).forEach(function (opt, i) {
        if (used.indexOf(i) >= 0) return;
        ta.push(letterOf(i, 'ta') + ', ' + pick(opt, 'ta'));
        en.push(letterOf(i, 'en') + ', ' + pick(opt, 'en'));
      });
      out.ta += ' ' + ta.join('. ') + '.';
      out.en += ' ' + en.join('. ') + '.';
      return out;
    }
    if (type === 'brief') {
      out.ta += ' சொற்களைச் சொல்லுங்கள், அல்லது தட்டுங்கள்.';
      out.en += ' Say the words, or tap them.';
      return out;
    }
    return out;
  }

  function noOptionSpeech(q) {
    var type = typeOf(q);
    if (type === 'tf') {
      return { ta: 'புரியவில்லை. சரி அல்லது தவறு என்று சொல்லுங்கள், அல்லது தட்டுங்கள்.', en: 'I did not catch that. Say true or false, or tap one.' };
    }
    return {
      ta: 'எந்த விடை என்று புரியவில்லை. அ, ஆ, இ, ஈ என்று சொல்லுங்கள், அல்லது தட்டுங்கள்.',
      en: 'I did not catch which one. Say the letter or the answer, or tap one.'
    };
  }

  /* ---------------- answer in brief: key-point stars ---------------- */
  function briefTotal(q) { return ((q && q.keyPoints) || []).length; }
  function briefPassAt(q) {
    var n = briefTotal(q);
    return (q && q.passAt) || Math.ceil(n / 2);
  }
  function briefNew() {
    return { hit: [], tapped: [], tries: 0, unclear: 0, said: [], over: false, outcome: '' };
  }
  function pointOf(q, id) {
    return ((q && q.keyPoints) || []).filter(function (p) { return p.id === id; })[0] || null;
  }
  function briefLeft(b, q) {
    return ((q && q.keyPoints) || []).map(function (p) { return p.id; })
      .filter(function (id) { return b.hit.indexOf(id) < 0 && b.tapped.indexOf(id) < 0; });
  }

  /* Check what was said against the key points; the ones already covered stay covered. */
  function briefHear(b, q, text, extras) {
    var res = grade.gradeAnswer(q, text, extras || []);
    var ids = (res && res.matchedIds) || [];
    var newly = ids.filter(function (id) { return b.hit.indexOf(id) < 0 && b.tapped.indexOf(id) < 0; });
    b.hit = b.hit.concat(newly);
    b.tries += 1;
    b.said.push(String(text || '').trim());
    return { newly: newly, graded: res };
  }

  /* A tap on a star shows that idea. It is read out but not counted as said. */
  function briefTap(b, q, id) {
    if (b.over || !pointOf(q, id) || b.hit.indexOf(id) >= 0 || b.tapped.indexOf(id) >= 0) return false;
    b.tapped.push(id);
    return true;
  }

  function briefStars(b, q) {
    var total = briefTotal(q);
    var got = b.hit.length;
    if (total && got === total) return b.tries <= 1 ? 3 : 2;
    if (got >= briefPassAt(q)) return 2;
    return got > 0 ? 1 : 0;
  }

  /* 'full' all covered, 'reveal' show the rest, '' keep going. */
  function briefState(b, q) {
    var left = briefLeft(b, q);
    if (!briefTotal(q)) return 'reveal';
    if (b.hit.length === briefTotal(q)) return 'full';
    if (!left.length) return 'reveal';
    if (b.tries >= MAX_TRIES) return 'reveal';
    return '';
  }

  function labelsOf(q, ids, lang) {
    return ids.map(function (id) { return pick((pointOf(q, id) || {}).label, lang); }).filter(Boolean);
  }
  function fullsOf(q, ids, lang) {
    return ids.map(function (id) { return pick((pointOf(q, id) || {}).full, lang); }).filter(Boolean);
  }

  function briefSpeech(kind, b, q, newly) {
    var total = briefTotal(q);
    var got = b.hit.length;
    var left = briefLeft(b, q);
    var nm = newly || [];
    if (kind === 'full') {
      return {
        ta: 'அருமை! எல்லா ' + total + ' கருத்துகளையும் சொல்லிவிட்டீர்கள்.',
        en: 'Wonderful! You covered all ' + total + ' ideas.'
      };
    }
    if (kind === 'more') {
      if (nm.length) {
        return {
          ta: 'நல்லது! ' + labelsOf(q, nm, 'ta').join(', ') + ' சொன்னீர்கள். ' + total + ' இல் ' + got + '. இன்னொரு கருத்து?',
          en: 'Good! You covered ' + labelsOf(q, nm, 'en').join(' and ') + '. That is ' + got + ' of ' + total + '. One more idea?'
        };
      }
      return {
        ta: 'பரவாயில்லை. நட்சத்திரங்களைப் பாருங்கள். இன்னொரு கருத்தைச் சொல்ல முடியுமா?',
        en: "That's okay. Look at the stars. Can you tell me one more idea?"
      };
    }
    if (kind === 'reveal') {
      var taFull = fullsOf(q, left, 'ta').join(' ');
      var enFull = fullsOf(q, left, 'en').join(' ');
      var gotTa = got ? total + ' இல் ' + got + ' கருத்துகளைச் சொன்னீர்கள். ' : '';
      var gotEn = got ? 'You covered ' + got + ' of ' + total + ' ideas. ' : '';
      return {
        ta: 'நல்ல முயற்சி. ' + gotTa + (left.length ? 'விட்டுப்போன கருத்துகள்: ' + taFull + ' ' : '') +
          'முழுப் பதில்: ' + pick(q.answer, 'ta') + ' அடுத்த கேள்விக்குப் போகலாம்.',
        en: 'Good try. ' + gotEn + (left.length ? 'Here are the ideas we missed: ' + enFull + ' ' : '') +
          'The full answer: ' + pick(q.answer, 'en') + " Let's go on."
      };
    }
    if (kind === 'tap') {
      var id = nm[0];
      return { ta: pick((pointOf(q, id) || {}).full, 'ta'), en: pick((pointOf(q, id) || {}).full, 'en') };
    }
    return { ta: '', en: '' };
  }

  /* The text a parent sees for what to practise in a brief answer: the ideas that were missed. */
  function missedText(q, ids, lang) {
    var list = fullsOf(q, ids || [], lang);
    return list.join(' ');
  }

  return {
    MAX_TRIES: MAX_TRIES,
    NUDGE_AFTER: NUDGE_AFTER,
    MAX_UNCLEAR: MAX_UNCLEAR,
    KIND: KIND,
    typeOf: typeOf,
    isTyped: isTyped,
    isOptionType: isOptionType,
    isBrief: isBrief,
    gameOk: gameOk,
    kindLabel: kindLabel,
    letterOf: letterOf,
    optionLabel: optionLabel,
    plain: plain,
    matchOption: matchOption,
    gradeChoice: gradeChoice,
    spokenFor: spokenFor,
    noOptionSpeech: noOptionSpeech,
    briefTotal: briefTotal,
    briefPassAt: briefPassAt,
    briefNew: briefNew,
    briefLeft: briefLeft,
    briefHear: briefHear,
    briefTap: briefTap,
    briefStars: briefStars,
    briefState: briefState,
    briefSpeech: briefSpeech,
    pointOf: pointOf,
    missedText: missedText
  };
});
