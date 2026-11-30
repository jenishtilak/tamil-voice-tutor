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
    if (opts.whisperReady && !opts.whisperFailed) return 'whisper';
    if (opts.webSpeech && !opts.whisperReady) return 'webspeech';
    if (!opts.webSpeech && !opts.whisperFailed) return 'whisper';
    if (opts.webSpeech) return 'webspeech';
    return 'type';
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
    questionVocab: questionVocab,
    postCorrect: postCorrect
  };
});
