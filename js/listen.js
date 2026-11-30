'use strict';

/* When to stop listening. Chrome often marks a short fragment "final"
   and then ends the session while the child is still talking. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TVTListen = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var SILENCE_MS = 2500;
  var PATIENCE_MS = 10000;
  var MAX_RESTARTS = 40;
  var DONE_WAIT_MS = 2500;
  var LISTEN_GAP_MS = 400;
  var WHISPER_SILENCE_MS = 2000;

  function decide(session, now) {
    if (!session) return 'wait';
    if (session.userDone) return session.heard ? 'finalize' : 'type';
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

  function recognitionMode(android) {
    return {
      continuous: !android,
      interimResults: true,
      maxAlternatives: 3
    };
  }

  function canStart(session) {
    return !(session && session.recRunning);
  }

  function shouldRestart(session) {
    if (!session || session.userDone || session.finalizing || session.finishing) return false;
    if ((session.restarts || 0) >= MAX_RESTARTS) return false;
    var error = session.error || '';
    if (error === 'not-allowed' || error === 'service-not-allowed' || error === 'audio-capture' || error === 'network') {
      return false;
    }
    if (error === 'language-not-supported') return false;
    // One utterance per session: restart only when that end had no words.
    if (session.oneShot) return !session.heard;
    if (!session.heard && (error === 'no-speech' || error === 'aborted' || error === '')) return true;
    return true;
  }

  return {
    SILENCE_MS: SILENCE_MS,
    PATIENCE_MS: PATIENCE_MS,
    MAX_RESTARTS: MAX_RESTARTS,
    DONE_WAIT_MS: DONE_WAIT_MS,
    LISTEN_GAP_MS: LISTEN_GAP_MS,
    WHISPER_SILENCE_MS: WHISPER_SILENCE_MS,
    combineTranscript: combineTranscript,
    decide: decide,
    shouldRestart: shouldRestart,
    recognitionMode: recognitionMode,
    canStart: canStart
  };
});
