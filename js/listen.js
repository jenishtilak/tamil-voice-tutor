'use strict';

/* When to stop listening. Chrome often marks a short fragment "final"
   and then ends the session while the child is still talking. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TVTListen = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var SILENCE_MS = 4000;
  var PATIENCE_MS = 10000;
  var MAX_RESTARTS = 35;
  var DONE_WAIT_MS = 2500;
  var LISTEN_GAP_MS = 600;
  var WHISPER_SILENCE_MS = 2000;
  var RESTART_MS = 90;
  var IOS_RESTART_MS = 180;
  var RESULT_WINDOW_MS = 30000;

  function isEcho(heard, spoken) {
    var heardWords = wordsOf(heard).map(wordKey).filter(Boolean);
    var spokenWords = wordsOf(spoken).map(wordKey).filter(Boolean);
    if (heardWords.length < 2) {
      if (!heardWords.length || !spokenWords.length) return false;
      return heardWords.join(' ') === spokenWords.join(' ');
    }
    var tutor = {};
    wordsOf(spoken).forEach(function (word) {
      var key = wordKey(word);
      if (key) tutor[key] = true;
    });
    var matched = 0;
    var extra = false;
    heardWords.forEach(function (word) {
      if (tutor[word]) matched += 1;
      else if (word.length >= 4) extra = true;
    });
    if (extra) return false;
    return matched / heardWords.length >= 0.6;
  }

  function decide(session, now) {
    if (!session) return 'wait';
    if (session.userDone) return session.heard ? 'finalize' : 'type';
    if (session.speechStarted && !session.heard) return 'wait';
    if (session.heard) {
      if (now - session.lastSpeechAt >= SILENCE_MS) return 'finalize';
      return 'wait';
    }
    var anchor = session.reprompted ? session.repromptAt : session.openedAt;
    if (now - anchor >= PATIENCE_MS) return session.reprompted ? 'type' : 'reprompt';
    return 'wait';
  }

  function combineTranscript(bank, finals, interim) {
    var parts = [];
    (bank || []).forEach(function (piece) { if (piece) parts.push(piece); });
    (finals || []).forEach(function (piece) { if (piece) parts.push(piece); });
    if (interim) parts.push(interim);
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }

  function blankTranscript() {
    return {
      draftAnswer: '',
      accumulated: '',
      alternatives: [],
      finals: [],
      interimOnly: '',
      bank: []
    };
  }

  function wordsOf(text) {
    return String(text || '').trim().split(/\s+/).filter(Boolean);
  }

  function wordKey(word) {
    return String(word).toLowerCase().replace(/[^a-z0-9\u0B80-\u0BFF]/g, '');
  }

  // "the French" + "the French Revolution began" → "the French Revolution began".
  function mergeWords(list, text) {
    var add = wordsOf(text);
    if (!add.length) return list;
    var k = 0;
    var n, j, same;
    for (n = Math.min(list.length, add.length); n > 0 && !k; n--) {
      same = true;
      for (j = 0; j < n; j++) {
        if (wordKey(list[list.length - n + j]) !== wordKey(add[j])) {
          same = false;
          break;
        }
      }
      if (same) k = n;
    }
    for (j = k; j < add.length; j++) list.push(add[j]);
    return list;
  }

  function foldResults(results, accumulated) {
    var fin = [[], [], []];
    var tail = [[], [], []];
    (results || []).forEach(function (result) {
      var alts = [0, 1, 2].map(function (index) {
        var list = result.alternatives || [];
        return String(list[index] || list[0] || '');
      });
      alts.forEach(function (text, index) {
        mergeWords(result.isFinal ? fin[index] : tail[index], text);
      });
    });
    function whole(index) {
      return mergeWords(mergeWords(wordsOf(accumulated), fin[index].join(' ')), tail[index].join(' ')).join(' ');
    }
    var alternatives = [whole(0), whole(1), whole(2)].filter(Boolean);
    return { text: alternatives[0] || '', alternatives: alternatives };
  }

  function recognitionMode(options) {
    var ios = !!(options && options.ios);
    return {
      continuous: !ios,
      interimResults: true,
      maxAlternatives: ios ? 1 : 3
    };
  }

  function shouldIgnoreError(error) {
    return error === 'no-speech' || error === 'aborted';
  }

  function shouldFallback(error, gotResult) {
    if (gotResult) return false;
    return error === 'not-allowed' || error === 'service-not-allowed' || error === 'network' || error === 'audio-capture' || error === 'language-not-supported' || error === 'start-failed';
  }

  function canStart(session) {
    return !(session && session.recRunning);
  }

  function shouldRestart(session, now) {
    if (!session || session.userDone || session.finalizing || session.finishing) return false;
    if ((session.restarts || 0) >= MAX_RESTARTS) return false;
    var error = session.error || '';
    if (error === 'not-allowed' || error === 'service-not-allowed' || error === 'audio-capture' || error === 'network') {
      return false;
    }
    if (error === 'language-not-supported') return false;
    if (session.lastResultAt && now && (now - session.lastResultAt >= RESULT_WINDOW_MS)) return false;
    return true;
  }

  return {
    SILENCE_MS: SILENCE_MS,
    PATIENCE_MS: PATIENCE_MS,
    MAX_RESTARTS: MAX_RESTARTS,
    DONE_WAIT_MS: DONE_WAIT_MS,
    LISTEN_GAP_MS: LISTEN_GAP_MS,
    WHISPER_SILENCE_MS: WHISPER_SILENCE_MS,
    RESTART_MS: RESTART_MS,
    IOS_RESTART_MS: IOS_RESTART_MS,
    RESULT_WINDOW_MS: RESULT_WINDOW_MS,
    blankTranscript: blankTranscript,
    wordsOf: wordsOf,
    isEcho: isEcho,
    mergeWords: mergeWords,
    foldResults: foldResults,
    shouldIgnoreError: shouldIgnoreError,
    shouldFallback: shouldFallback,
    combineTranscript: combineTranscript,
    decide: decide,
    shouldRestart: shouldRestart,
    recognitionMode: recognitionMode,
    canStart: canStart
  };
});
