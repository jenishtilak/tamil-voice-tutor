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
      return giveAnswer(question, matched, missed);
    }

    /* Viva rule: one gentle hint, one more try, then the answer and move on. */
    var hinted = attempt >= 1 || !!opts.hintUsed;

    if (dontKnow) {
      if (hinted) return giveAnswer(question, matched, missed);
      return guide(question, matched, missed, 'blank');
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

    var wrong = (graded.stars || 0) < 2 && !(graded.matchedIds && graded.matchedIds.length);
    if (hinted) return giveAnswer(question, matched, missed);
    return guide(question, matched, missed, wrong ? 'wrong' : 'partial');
  }

  function guide(question, matched, missed, why) {
    var leadTa = 'பரவாயில்லை.';
    var leadEn = "That's okay.";
    if (why === 'wrong') {
      leadTa = 'நல்ல முயற்சி.';
      leadEn = 'Good try.';
    } else if (why === 'partial') {
      leadTa = ack(question, matched, 'ta');
      leadEn = ack(question, matched, 'en');
    }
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
    }, 'hint');
  }

  /* After the hint try: say the answer kindly and go on. Never wait for a repeat. */
  function giveAnswer(question, matched, missed) {
    var answerTa = question.answer && (question.answer.ta || question.answer.en) || '';
    var answerEn = question.answer && (question.answer.en || question.answer.ta) || '';
    return withFeedback({
      action: 'answer',
      stars: matched.length ? 1 : 0,
      speech: lines(
        'நல்ல முயற்சி. சரியான பதில், ' + answerTa + '. அடுத்த கேள்விக்குப் போகலாம்.',
        'Good try. The answer is ' + answerEn + ". Let's go on."
      ),
      matchedIds: matched,
      missedIds: missed,
      advance: true,
      revealed: true
    }, 'answer');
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

  function pick(obj, lang) {
    if (!obj) return '';
    if (lang === 'en') return obj.en || obj.ta || '';
    return obj.ta || obj.en || '';
  }

  /* Parent report after a viva: what was covered, what the child explained well,
     what to practise. Plain templates from the lesson, so it works offline. */
  function parentReport(info) {
    var lesson = info.lesson || { questions: [] };
    var results = info.results || [];
    var questions = lesson.questions || [];
    var strong = [];
    var practise = [];
    var hinted = 0;
    results.forEach(function (item, i) {
      var q = questions[i];
      if (!q) return;
      if (item.hinted || item.revealed) hinted += 1;
      if ((item.stars || 0) >= 2) {
        strong.push({ index: i + 1, ta: pick(q.answer, 'ta'), en: pick(q.answer, 'en'), firstTry: (item.stars || 0) >= 3 });
      } else {
        practise.push({ index: i + 1, prompt: q.prompt, answer: q.answer });
      }
    });
    var total = results.length;
    var correct = strong.length;
    var starSum = results.reduce(function (sum, item) { return sum + (item.stars || 0); }, 0);
    var maxStars = total * 3;
    var clsTa = pick(info.cls && info.cls.label, 'ta');
    var clsEn = pick(info.cls && info.cls.label, 'en');
    var subTa = pick(info.sub && info.sub.label, 'ta');
    var subEn = pick(info.sub && info.sub.label, 'en');
    var number = lesson.number || 1;
    var coveredTa = clsTa + ', ' + subTa + ', பாடம் ' + number + ': ' + pick(lesson.title, 'ta');
    var coveredEn = clsEn + ', ' + subEn + ', Lesson ' + number + ': ' + pick(lesson.title, 'en');

    var strongTa = strong.length
      ? 'நன்றாக விளக்கியது: ' + strong.slice(0, 3).map(function (x) { return x.ta; }).join(', ') + '.'
      : 'இன்று எல்லாக் கேள்விகளுக்கும் கொஞ்சம் உதவி தேவைப்பட்டது.';
    var strongEn = strong.length
      ? 'Explained well: ' + strong.slice(0, 3).map(function (x) { return x.en; }).join(', ') + '.'
      : 'Every question needed a little help today.';
    var practiseTa = practise.length
      ? 'பயிற்சி செய்ய வேண்டியது: ' + practise.slice(0, 2).map(function (x) {
        return pick(x.prompt, 'ta') + ' பதில், ' + pick(x.answer, 'ta') + '.';
      }).join(' ')
      : 'பயிற்சி: எல்லாம் தெளிவாக இருந்தது. மிக நன்று.';
    var practiseEn = practise.length
      ? 'To practise: ' + practise.slice(0, 2).map(function (x) {
        return pick(x.prompt, 'en') + ' Answer: ' + pick(x.answer, 'en') + '.';
      }).join(' ')
      : 'To practise: nothing new, everything was clear.';
    if (practise.length > 2) {
      practiseTa += ' மேலும் ' + (practise.length - 2) + ' கேள்விகள் உள்ளன.';
      practiseEn += ' ' + (practise.length - 2) + ' more questions to look at.';
    }

    var ta = [
      'வணக்கம்.',
      'இன்று படித்தது: ' + coveredTa + '.',
      total + ' கேள்விகளில் ' + correct + ' கேள்விகளுக்கு உங்கள் பிள்ளை சரியாகப் பதில் சொன்னது.',
      maxStars ? (maxStars + ' நட்சத்திரங்களில் ' + starSum + ' நட்சத்திரங்கள்.') : '',
      strongTa,
      practiseTa,
      practise.length ? 'இன்று மாலை இதைப் பற்றி உங்கள் பிள்ளையிடம் கேளுங்கள். நன்றி.' : 'நன்றி.'
    ].filter(Boolean).join(' ');
    var en = [
      'Hello.',
      'Covered today: ' + coveredEn + '.',
      'Your child answered ' + correct + ' of ' + total + ' questions correctly.',
      maxStars ? ('Stars ' + starSum + ' out of ' + maxStars + '.') : '',
      strongEn,
      practiseEn,
      practise.length ? 'Please ask your child about this this evening. Thank you.' : 'Thank you.'
    ].filter(Boolean).join(' ');
    var wa = 'Tamil Voice Tutor\n\n' + ta + '\n\n' + en;
    return {
      ta: ta,
      en: en,
      wa: wa,
      waUrl: 'https://wa.me/?text=' + encodeURIComponent(wa),
      covered: { ta: coveredTa, en: coveredEn },
      strong: strong,
      practise: practise,
      correct: correct,
      total: total,
      starSum: starSum,
      maxStars: maxStars,
      hinted: hinted
    };
  }

  /* A class is shown only when every question can be asked, graded and hinted. */
  function classProblems(cls) {
    var problems = [];
    if (!cls || !cls.label || !cls.label.ta || !cls.label.en) problems.push('label');
    var subjects = (cls && cls.subjects) || [];
    if (!subjects.length) problems.push('no subjects');
    subjects.forEach(function (sub) {
      if (!sub.label || !sub.label.ta || !sub.label.en) problems.push(sub.id + ' label');
      if (!sub.lessons || !sub.lessons.length) problems.push(sub.id + ' no lessons');
      (sub.lessons || []).forEach(function (lesson) {
        if (!lesson.title || !lesson.title.ta || !lesson.title.en) problems.push(lesson.id + ' title');
        if (!lesson.questions || !lesson.questions.length) problems.push(lesson.id + ' no questions');
        (lesson.questions || []).forEach(function (q) {
          var id = q.id || lesson.id;
          if (!q.prompt || !q.prompt.ta || !q.prompt.en) { problems.push(id + ' prompt'); return; }
          if (!q.answer || !q.answer.ta || !q.answer.en) { problems.push(id + ' answer'); return; }
          if (!q.keyPoints || !q.keyPoints.length) { problems.push(id + ' keyPoints'); return; }
          ['ta', 'en'].forEach(function (lang) {
            var result = grade.gradeAnswer(q, q.answer[lang]);
            if (!result || (result.stars || 0) < 2) problems.push(id + ' ' + lang + ' answer does not grade');
          });
        });
      });
    });
    return problems;
  }

  function classPlayable(cls) {
    return classProblems(cls).length === 0;
  }

  function bubbleMarkup(item) {
    return '<div class="bubble ' + item.role + '"><p>' + String(item.text || '') + '</p></div>';
  }

  return {
    isBlankAnswer: isBlankAnswer,
    isDontKnow: isDontKnow,
    guidingQuestion: guidingQuestion,
    planReply: planReply,
    parentReport: parentReport,
    classProblems: classProblems,
    classPlayable: classPlayable,
    youSaid: youSaid,
    appendHeard: appendHeard,
    bubbleMarkup: bubbleMarkup
  };
});
