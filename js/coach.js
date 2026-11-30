'use strict';

/* Hands-free tutor turns. Templates only: GitHub Pages has no model key.
   A real key can replace the spoken lines later; the stars stay here. */
(function (root, factory) {
  var gradeApi = root.TVTGrade;
  if (!gradeApi && typeof require === 'function') gradeApi = require('./grade.js');
  var api = factory(gradeApi);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TVTCoach = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (grade) {
  function normalize(text) {
    return grade.normalize(text || '');
  }

  function isBlankAnswer(text) {
    var n = normalize(text);
    if (!n) return true;
    if (/[0-9]/.test(n)) return false;
    var core = n.replace(/[^\p{L}\p{N}]/gu, '');
    return core.length < 2;
  }

  function isDontKnow(text) {
    var n = normalize(text);
    if (!n) return false;
    var flat = n.replace(/ /g, '');
    if (flat.indexOf('dontknow') !== -1 || flat.indexOf('donotknow') !== -1 || flat === 'idk') return true;
    if (n.indexOf('i don t know') !== -1 || n.indexOf('i dont know') !== -1) return true;
    if (n.indexOf('தெரியல') !== -1 || n.indexOf('தெரியா') !== -1) return true;
    return false;
  }

  function byId(question) {
    var map = {};
    (question.keyPoints || []).forEach(function (point) { map[point.id] = point; });
    return map;
  }

  function labelOf(point, lang) {
    if (!point || !point.label) return '';
    if (lang === 'en') return point.label.en || point.label.ta || '';
    return point.label.ta || point.label.en || '';
  }

  function guidingQuestion(question, lang) {
    var hint = '';
    if (question.hint) hint = lang === 'en' ? (question.hint.en || question.hint.ta) : (question.hint.ta || question.hint.en);
    hint = String(hint || '').trim();
    if (!hint) {
      return lang === 'en' ? 'Can you say a little more?' : 'இன்னும் கொஞ்சம் சொல்லுங்கள்.';
    }
    if (/[?？]$/.test(hint)) return hint;
    if (lang === 'en') return hint.replace(/[.]+$/, '') + '. Can you tell me?';
    return hint.replace(/[.]+$/, '') + ' இதைச் சொல்ல முடியுமா?';
  }

  function ack(question, matchedIds, lang) {
    var map = byId(question);
    var names = [];
    matchedIds.forEach(function (id) {
      var name = labelOf(map[id], lang);
      if (name) names.push(name);
    });
    if (!names.length) return lang === 'en' ? "That's okay." : 'பரவாயில்லை.';
    if (lang === 'en') return names.join(' and ') + ' is right, nearly there.';
    return names.join(', ') + ' சரி.';
  }

  function lines(ta, en) {
    return { ta: ta, en: en };
  }

  function correctSpeech(stars) {
    if (stars >= 3) return lines('நன்று! சரியான பதில்.', 'Correct!');
    return lines('சரி!', 'Correct!');
  }

  function tryAgainSpeech(question) {
    var answerTa = question && question.answer && (question.answer.ta || question.answer.en) || '';
    var answerEn = question && question.answer && (question.answer.en || question.answer.ta) || '';
    return lines(
      'மீண்டும் முயலுங்கள். பதில் ' + answerTa + '.',
      'Try again. The answer is ' + answerEn + '.'
    );
  }

  function withFeedback(plan, kind) {
    plan.feedback = kind;
    return plan;
  }

  function planReply(opts) {
    var question = opts.question;
    var transcript = String(opts.transcript || '');
    if (isBlankAnswer(transcript)) {
      return {
        action: 'ignore',
        stars: 0,
        speech: null,
        matchedIds: opts.previousMatched || [],
        missedIds: (question.keyPoints || []).map(function (point) { return point.id; }),
        advance: false
      };
    }
    var dontKnow = isDontKnow(transcript);
    var graded = opts.graded || grade.gradeAnswer(question, transcript);
    var previous = opts.previousMatched || [];
    var matched = [];
    var seen = {};
    previous.concat(graded.matchedIds || []).forEach(function (id) {
      if (!seen[id]) {
        seen[id] = true;
        matched.push(id);
      }
    });
    var missed = [];
    (question.keyPoints || []).forEach(function (point) {
      if (!seen[point.id]) missed.push(point.id);
    });
    var attempt = opts.attempt || 0;

    if (opts.explained) {
      if ((graded.stars || 0) >= 2) {
        return withFeedback({
          action: 'credit',
          stars: 1,
          speech: lines(
            'சரி! என்னுடன் சேர்ந்து சொன்னீர்கள்.',
            'Correct! You said it with me.'
          ),
          matchedIds: matched,
          missedIds: missed,
          advance: true
        }, 'correct');
      }
      return withFeedback({
        action: 'retry',
        stars: 0,
        speech: tryAgainSpeech(question),
        matchedIds: matched,
        missedIds: missed,
        advance: false
      }, 'try-again');
    }

    if (dontKnow) {
      if (attempt >= 1) return reveal(question, matched, missed);
      return guide(question, matched, missed, true);
    }

    var full = missed.length === 0 && graded.stars >= 2;
    if (full) {
      var stars = attempt === 0 && !opts.hintUsed ? 3 : 2;
      return withFeedback({
        action: 'pass',
        stars: stars,
        speech: correctSpeech(stars),
        matchedIds: matched,
        missedIds: [],
        advance: true
      }, 'correct');
    }

    if ((graded.stars || 0) < 2 && !(graded.matchedIds && graded.matchedIds.length)) {
      if (attempt >= 1) return reveal(question, matched, missed);
      return withFeedback({
        action: 'retry',
        stars: 0,
        speech: tryAgainSpeech(question),
        matchedIds: matched,
        missedIds: missed,
        advance: false
      }, 'try-again');
    }

    if (attempt >= 1) return reveal(question, matched, missed);
    return guide(question, matched, missed, false);
  }

  function guide(question, matched, missed, fromBlank) {
    var leadTa = fromBlank ? 'பரவாயில்லை.' : ack(question, matched, 'ta');
    var leadEn = fromBlank ? "That's okay." : ack(question, matched, 'en');
    return withFeedback({
      action: 'guide',
      stars: 0,
      speech: lines(
        leadTa + ' ' + guidingQuestion(question, 'ta'),
        leadEn + ' ' + guidingQuestion(question, 'en')
      ),
      matchedIds: matched,
      missedIds: missed,
      advance: false
    }, 'guide');
  }

  function reveal(question, matched, missed) {
    var answerTa = question.answer && (question.answer.ta || question.answer.en) || '';
    var answerEn = question.answer && (question.answer.en || question.answer.ta) || '';
    return withFeedback({
      action: 'reveal',
      stars: 0,
      speech: lines(
        'பரவாயில்லை. பதில் ' + answerTa + '. என்னுடன் சேர்ந்து சொல்லுங்கள்.',
        "That's okay. The answer is " + answerEn + '. Say it with me.'
      ),
      matchedIds: matched,
      missedIds: missed,
      advance: false
    }, 'sayitwithme');
  }

  function youSaid(transcript, lang) {
    var label = lang === 'en' ? 'You said' : 'நீங்கள் சொன்னது';
    return label + ': ' + String(transcript || '').trim();
  }

  function appendHeard(chat, transcript, lang, tutorText) {
    var next = (chat || []).slice();
    next.push({ role: 'student', text: youSaid(transcript, lang) });
    if (tutorText) next.push({ role: 'tutor', text: tutorText });
    return next;
  }

  function bubbleMarkup(item) {
    return '<div class="bubble ' + item.role + '"><p>' + String(item.text || '') + '</p></div>';
  }

  return {
    isBlankAnswer: isBlankAnswer,
    isDontKnow: isDontKnow,
    guidingQuestion: guidingQuestion,
    planReply: planReply,
    youSaid: youSaid,
    appendHeard: appendHeard,
    bubbleMarkup: bubbleMarkup
  };
});
