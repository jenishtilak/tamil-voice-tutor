'use strict';

/* Which ear grades the answer. Pure logic so it can be tested without a mic. */
(function (root, factory) {
  var gradeApi = root.TVTGrade;
  if (!gradeApi && typeof require === 'function') gradeApi = require('./grade.js');
  var api = factory(gradeApi);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TVTEngine = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (grade) {
  function chooseEngine(options) {
    var opts = options || {};
    if (opts.forceWhisper && !opts.whisperFailed) return 'whisper';
    if (opts.webSpeech && !opts.webSpeechFailed) return 'webspeech';
    if (!opts.whisperFailed) return 'whisper';
    return 'type';
  }

  function applyStoredEar(stored, options) {
    var opts = options || {};
    var force = !!opts.forceWhisper;
    var remembered = !!(stored && (stored.useWhisper || stored.whisperPref));
    return chooseEngine({
      webSpeech: opts.webSpeech,
      webSpeechFailed: opts.webSpeechFailed,
      forceWhisper: force,
      preferWhisper: force && remembered,
      whisperFailed: opts.whisperFailed,
      whisperReady: opts.whisperReady
    });
  }

  function shouldSwitchToWhisper(reason, gotResult) {
    if (gotResult) return false;
    return reason === 'not-allowed' || reason === 'service-not-allowed' || reason === 'network' || reason === 'audio-capture' || reason === 'language-not-supported' || reason === 'start-failed';
  }

  function freshQuestionEar(options) {
    var opts = options || {};
    return chooseEngine({
      webSpeech: opts.webSpeech,
      webSpeechFailed: false,
      forceWhisper: !!opts.forceWhisper,
      whisperFailed: opts.whisperFailed
    });
  }

  function biasPrompt(lang, vocab) {
    if (lang === 'en') return '';
    return String(vocab || '');
  }

  function shouldCapture(options) {
    return chooseEngine(options) === 'whisper';
  }

  function allowSecondOpinion(options) {
    var opts = options || {};
    if (opts.android || opts.forceWhisper) return false;
    if (opts.captureActive || opts.micOpen) return false;
    if (chooseEngine(opts) !== 'webspeech') return false;
    if (!opts.whisperReady || opts.whisperFailed) return false;
    return !!opts.micReleased;
  }

  function isShort(text) {
    return String(text || '').replace(/[^\p{L}\p{N}]/gu, '').length < 3;
  }

  function pickHeard(options) {
    var opts = options || {};
    var whisperText = String(opts.whisperText || '').trim();
    var webText = String(opts.webText || '').trim();
    var engine = opts.engine === 'whisper' ? 'whisper' : 'webspeech';
    if (engine === 'whisper') {
      if (!isShort(whisperText)) return { text: whisperText, used: 'whisper', relisten: false };
      if (!isShort(webText)) return { text: webText, used: 'webspeech', relisten: false };
      return { text: '', used: 'whisper', relisten: true };
    }
    if (!isShort(webText)) return { text: webText, used: 'webspeech', relisten: false };
    if (!isShort(whisperText)) return { text: whisperText, used: 'whisper', relisten: false };
    return { text: '', used: 'webspeech', relisten: true };
  }

  function questionVocab(question, lesson) {
    if (!question || !lesson || !lesson.questions) return '';
    var blocked = {};
    function block(value) {
      var text = String(value || '').trim().toLowerCase();
      if (!text) return;
      blocked[text] = true;
      text.split(/\s+/).forEach(function (word) { if (word) blocked[word] = true; });
    }
    ((question.keyPoints) || []).forEach(function (point) {
      (point.accept || []).forEach(block);
      if (point.label) {
        block(point.label.ta);
        block(point.label.en);
      }
    });
    if (question.answer) {
      block(question.answer.ta);
      block(question.answer.en);
    }
    var bits = [];
    var seen = {};
    function add(value) {
      var text = String(value || '').trim();
      if (!text || seen[text.toLowerCase()] || blocked[text.toLowerCase()]) return;
      var words = text.toLowerCase().split(/\s+/);
      if (words.some(function (word) { return blocked[word]; })) return;
      seen[text.toLowerCase()] = true;
      bits.push(text);
    }
    lesson.questions.forEach(function (item) {
      if (!item || item.id === question.id) return;
      ((item.keyPoints) || []).forEach(function (point) {
        if (point.label) add(point.label.en);
      });
    });
    return bits.slice(0, 12).join(', ').slice(0, 180);
  }

  function postCorrect(transcript, question) {
    var text = String(transcript || '').trim();
    if (!text || !question || !grade) return text;
    var graded = grade.gradeAnswer(question, text);
    var best = null;
    (graded.detail || []).forEach(function (item) {
      if (!best || item.score > best.score) best = item;
    });
    if (!best || best.score < 0.88 || best.score >= 0.9 || !best.label) return text;
    var words = text.split(/\s+/).filter(Boolean);
    if (words.length > 6) return text;
    return best.label.en || best.label.ta || text;
  }

  return {
    chooseEngine: chooseEngine,
    applyStoredEar: applyStoredEar,
    shouldSwitchToWhisper: shouldSwitchToWhisper,
    freshQuestionEar: freshQuestionEar,
    biasPrompt: biasPrompt,
    shouldCapture: shouldCapture,
    allowSecondOpinion: allowSecondOpinion,
    pickHeard: pickHeard,
    questionVocab: questionVocab,
    postCorrect: postCorrect
  };
});
