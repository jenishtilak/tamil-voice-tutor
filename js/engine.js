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
    if ((opts.forceWhisper || opts.preferWhisper) && !opts.whisperFailed) return 'whisper';
    if (opts.webSpeech) return 'webspeech';
    if (!opts.whisperFailed) return 'whisper';
    return 'type';
  }

  function shouldSwitchToWhisper(reason) {
    return reason === 'nomatch' || reason === 'empty-speech' || reason === 'network' || reason === 'service-not-allowed';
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

  function questionVocab(question) {
    var bits = [];
    var seen = {};
    function add(value) {
      var text = String(value || '').trim();
      if (!text || seen[text]) return;
      seen[text] = true;
      bits.push(text);
    }
    ((question && question.keyPoints) || []).forEach(function (point) {
      (point.accept || []).forEach(add);
      if (point.label) {
        add(point.label.ta);
        add(point.label.en);
      }
      if (grade && grade.romanize) {
        (point.accept || []).forEach(function (value) { add(grade.romanize(value)); });
        if (point.label) add(grade.romanize(point.label.ta));
      }
    });
    return bits.slice(0, 24).join(', ').slice(0, 220);
  }

  function postCorrect(transcript, question) {
    var text = String(transcript || '').trim();
    if (!text || !question || !grade) return text;
    var graded = grade.gradeAnswer(question, text);
    var best = null;
    (graded.detail || []).forEach(function (item) {
      if (!best || item.score > best.score) best = item;
    });
    if (!best || best.score < 0.62 || best.score >= 0.9 || !best.label) return text;
    var words = text.split(/\s+/).filter(Boolean);
    if (words.length > 6) return text;
    return best.label.en || best.label.ta || text;
  }

  return {
    chooseEngine: chooseEngine,
    shouldSwitchToWhisper: shouldSwitchToWhisper,
    shouldCapture: shouldCapture,
    allowSecondOpinion: allowSecondOpinion,
    pickHeard: pickHeard,
    questionVocab: questionVocab,
    postCorrect: postCorrect
  };
});
