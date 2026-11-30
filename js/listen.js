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

  function shouldRestart(session) {
    if (!session || session.userDone || session.finalizing) return false;
    if ((session.restarts || 0) >= MAX_RESTARTS) return false;
    var error = session.error || '';
    if (error === 'not-allowed' || error === 'service-not-allowed' || error === 'audio-capture' || error === 'network') {
      return false;
    }
    if (error === 'language-not-supported') return false;
    // An empty end (no-speech, aborted, or Chrome just stopping) must
    // reopen the mic. It must not be treated as an answer.
    if (!session.heard && (error === 'no-speech' || error === 'aborted' || error === '')) return true;
    return true;
  }

  return {
    SILENCE_MS: SILENCE_MS,
    PATIENCE_MS: PATIENCE_MS,
    MAX_RESTARTS: MAX_RESTARTS,
    decide: decide,
    shouldRestart: shouldRestart
  };
});
