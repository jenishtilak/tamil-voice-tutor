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
  /* After the tutor finishes speaking, open the mic at once. Desktop: no
     extra pause (the recognizer may already be pre-armed). Phone: a tiny
     gap so the speaker can settle and not echo into the answer. */
  var POST_TTS_GAP_DESKTOP_MS = 0;
  var POST_TTS_GAP_PHONE_MS = 80;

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

  function pickDoneText(parts) {
    var list = parts || [];
    var i;
    for (i = 0; i < list.length; i++) {
      if (list[i] && String(list[i]).trim()) return String(list[i]).trim();
    }
    return '';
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

  function keysOf(text) {
    var out = [];
    wordsOf(text).forEach(function (word) {
      var key = wordKey(word);
      if (key) out.push(key);
    });
    return out;
  }

  function sameKeys(a, b) {
    if (a.length !== b.length) return false;
    var i;
    for (i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
    return true;
  }

  function containedKeys(needle, hay) {
    if (!needle.length || needle.length > hay.length) return false;
    var i, j, ok;
    for (i = 0; i + needle.length <= hay.length; i++) {
      ok = true;
      for (j = 0; j < needle.length; j++) {
        if (hay[i + j] !== needle[j]) { ok = false; break; }
      }
      if (ok) return true;
    }
    return false;
  }

  function collapseRepeats(text) {
    var words = wordsOf(text);
    var changed = true;
    var n, i, j, same;
    while (changed && words.length > 1) {
      changed = false;
      for (n = Math.min(6, Math.floor(words.length / 2)); n >= 1; n--) {
        for (i = 0; i + n * 2 <= words.length; i++) {
          same = true;
          for (j = 0; j < n; j++) {
            if (wordKey(words[i + j]) !== wordKey(words[i + n + j])) { same = false; break; }
          }
          if (same) {
            words.splice(i + n, n);
            changed = true;
            break;
          }
        }
        if (changed) break;
      }
    }
    return words.join(' ');
  }

  function joinSession(accumulated, sessionText) {
    var acc = keysOf(accumulated);
    var ses = keysOf(sessionText);
    if (!ses.length) return collapseRepeats(wordsOf(accumulated).join(' '));
    if (!acc.length) return collapseRepeats(sessionText);
    if (sameKeys(acc, ses) || containedKeys(ses, acc)) return collapseRepeats(wordsOf(accumulated).join(' '));
    var list = wordsOf(accumulated).slice();
    mergeWords(list, sessionText);
    return collapseRepeats(list.join(' '));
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
    function sessionText(index) {
      var list = [];
      mergeWords(list, fin[index].join(' '));
      mergeWords(list, tail[index].join(' '));
      return list.join(' ');
    }
    var alternatives = [0, 1, 2].map(function (index) {
      return joinSession(accumulated, sessionText(index));
    }).filter(Boolean);
    var seen = {};
    alternatives = alternatives.filter(function (text) {
      var key = keysOf(text).join(' ');
      if (seen[key]) return false;
      seen[key] = true;
      return true;
    });
    return { text: alternatives[0] || '', alternatives: alternatives };
  }


  /* ---- what the student said, built from a Chrome results list --------
     Chrome's continuous mode returns EVERY result of the session on each
     event, one row per utterance. Joining all rows with a space showed and
     graded "Chennai Chennai" when the student said it twice (or said it
     once, was not shown, and said it again). Build the text with overlap
     merging and drop an identical phrase that simply repeats. */
  var ECHO_GRACE_MS = 900;

  function cleanHeard(text) {
    return collapseRepeats(wordsOf(text).join(' '));
  }

  /* A row can only be the tutor's own voice if it first appeared while the
     tutor was talking or in the instant after. A student who repeats the
     answer the tutor just said ("say it with me") arrives later and must
     never be thrown away as echo. */
  function rowMayBeEcho(row, ttsEndedAt) {
    if (!row) return false;
    if (row.wasSpeaking) return true;
    if (!ttsEndedAt || typeof row.seenAt !== 'number') return false;
    return row.seenAt <= ttsEndedAt + ECHO_GRACE_MS;
  }

  /* The tutor's voice can leak into the mic only while it talks and for a
     moment after. Later, the same words are the student repeating the answer. */
  var ECHO_WINDOW_MS = 2500;
  function echoWindowOpen(now, ttsEndedAt, tutorSpeaking) {
    if (tutorSpeaking) return true;
    if (!ttsEndedAt) return false;
    return now - ttsEndedAt <= ECHO_WINDOW_MS;
  }

  function heardFromResults(rows, opts) {
    var o = opts || {};
    var list = rows || [];
    var kept = [];
    var dropped = 0;
    list.forEach(function (row) {
      var top = row && row.alternatives && row.alternatives[0];
      if (o.spoken && top && rowMayBeEcho(row, o.ttsEndedAt) && isEcho(top, o.spoken)) {
        dropped += 1;
        return;
      }
      kept.push(row);
    });
    var folded = foldResults(kept, '');
    var text = cleanHeard(folded.text);
    var alternatives = [];
    var seen = {};
    function add(value) {
      var clean = cleanHeard(value);
      var key = keysOf(clean).join(' ');
      if (!clean || seen[key]) return;
      seen[key] = true;
      alternatives.push(clean);
    }
    add(text);
    (folded.alternatives || []).forEach(add);
    /* Each finished utterance on its own, newest first, so a clean first
       answer is still gradeable if a later row only adds noise. */
    kept.slice().reverse().forEach(function (row) {
      if (row && row.isFinal && row.alternatives) {
        add(row.alternatives[0]);
      }
    });
    return { text: text, alternatives: alternatives, dropped: dropped, kept: kept.length };
  }

  /* What a tap on the mic button does. It must never be a silent no-op:
     - busy grading / not an asking phase / already finishing: ignore (logged)
     - listening and something was heard: finish the answer (Done)
     - everything else (tutor talking, armed or pre-armed with nothing heard,
       stuck waiting, not listening): stop the tutor and listen again, fresh. */
  function micTapPlan(info) {
    var i = info || {};
    if (i.busy || i.checking) return { action: 'ignore', why: 'busy' };
    if (i.phaseAsk === false) return { action: 'ignore', why: 'phase' };
    if (i.finishing || i.doneCommitted) return { action: 'ignore', why: 'finishing' };
    if (i.holding && !i.talking && (i.hasText || i.heardSpeech)) return { action: 'finish', why: 'heard' };
    var why = i.talking ? 'tutor-talking' : (i.holding ? (i.micLive ? 'armed-empty' : 'arming') : 'idle');
    return { action: 'restart', why: why };
  }

  function recognitionMode(options) {
    var opts = options || {};
    var ios = !!opts.ios;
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

  function resetListenFlags(session) {
    var live = !!(session && (session.recRunning || session.holding));
    return {
      abort: live,
      recRunning: false,
      holding: false,
      userDone: false,
      suppressCommit: false,
      restartTimer: null,
      submitted: false,
      lastTutorLine: '',
      accumulated: '',
      draftAnswer: '',
      micLive: false,
      heardSpeech: false,
      then: 'speak-and-listen'
    };
  }

  function canStart(session) {
    return !(session && session.recRunning);
  }

  function promoteInterim(session) {
    if (!session || session.sessionHasFinal) return '';
    return String(session.lastInterim || '').trim();
  }

  function endShouldGrade(session) {
    var text = String(session && session.pending || '').trim();
    if (!text || session.graded) return false;
    if (session.finishing || session.doneWait || session.suppressCommit || session.userDone || session.finalizing) return true;
    if (session.restart && session.silenceElapsed) return true;
    return false;
  }

  function shouldWatchdog(session, now) {
    if (!session || session.graded || session.fired) return false;
    if (!String(session.saidText || '').trim()) return false;
    if (session.receiving) return false;
    if (!session.saidAt) return false;
    var wait = (session.silenceMs || SILENCE_MS) + 2000;
    return now - session.saidAt >= wait;
  }

  function prepareRetry() {
    var flags = resetTurnFlags();
    flags.saidText = '';
    flags.saidMode = '';
    flags.saidAt = 0;
    flags.lastInterim = '';
    flags.draftAnswer = '';
    flags.accumulated = '';
    flags.heard = false;
    flags.heardSpeech = false;
    flags.sessionHasFinal = false;
    flags.gotResult = false;
    flags.restarts = 0;
    flags.finals = [];
    flags.bank = [];
    flags.interimOnly = '';
    flags.alternatives = [];
    flags.stopRecognizer = true;
    flags.startFresh = true;
    return flags;
  }

  function resetTurnFlags() {
    return {
      finalizing: false,
      userDone: false,
      doneCommitted: false,
      suppressCommit: false,
      doneWait: false,
      finishing: false,
      finishStopped: false,
      watchdogFired: false,
      gradedThisTurn: false,
      checkingSilence: false
    };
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

  /* Desktop mic recovery. Desktop Chrome (most of all on macOS) can leave
     speechSynthesis.speaking stuck at true, never fire utterance.onend, and
     leave the recognizer silent after a mic permission probe. These helpers
     keep each of those from blocking the mic. Android and iOS pass
     desktop=false and keep the original limits. */
  var QUIET_TRIES = 50;
  var DESKTOP_QUIET_TRIES = 20;
  var QUIET_TICK_MS = 100;
  var MIC_PROBE_TIMEOUT_MS = 6000;
  var MIC_SETTLE_MS = 400;
  var AUDIO_STALL_MS = 3500;
  var SPEECH_RESULT_STALL_MS = 3500;
  var DESKTOP_SPEECH_MIN_MS = 7000;
  var DESKTOP_SPEECH_EXTRA_MS = 6000;

  function quietMaxTries(desktop) {
    return desktop ? DESKTOP_QUIET_TRIES : QUIET_TRIES;
  }

  /* Resolves { stuck } once the speaker is quiet or the wait runs out.
     stuck is true only when speaking was still reported after the wait. */
  function postSpeechGapMs(desktop) {
    return desktop ? POST_TTS_GAP_DESKTOP_MS : POST_TTS_GAP_PHONE_MS;
  }

  /* A first result that arrived the instant the mic opened, failed to grade,
     and is very short is almost always a clipped beginning, not a wrong
     answer. The lesson should ask once more, not mark a miss. A short
     but correct answer (stars >= 2) is never treated as a fragment. */
  function isEarlyFragment(info) {
    var i = info || {};
    if (i.retried || (i.stars || 0) >= 2) return false;
    if (!i.firstOfTurn) return false;
    var text = String(i.text || '').replace(/\s+/g, '');
    var waited = (i.resultAt || 0) - (i.readyAt || 0);
    if (text && waited > 450) return false;
    if (!text && i.heardSpeech) return true;
    if (waited >= 0 && waited <= 450 && text.length > 0 && text.length <= 10 && (i.stars || 0) < 2) return true;
    return false;
  }

  function waitForQuiet(env) {
    var e = env || {};
    var engine = e.engine;
    var timer = e.setTimeout || setTimeout;
    var gap = typeof e.gapMs === 'number' ? e.gapMs : postSpeechGapMs(!!e.desktop);
    var max = quietMaxTries(!!e.desktop);
    return new Promise(function (resolve) {
      var tries = 0;
      function tick() {
        var speaking = !!(engine && engine.speaking);
        if (!speaking || tries > max) {
          timer(function () { resolve({ stuck: speaking }); }, gap);
          return;
        }
        tries += 1;
        timer(tick, QUIET_TICK_MS);
      }
      tick();
    });
  }

  /* Phone: a speaker that still reports speaking means a newer line is on,
     so do not open the mic (the original rule). Desktop: after the whole wait
     the flag is stuck, so clear it and open the mic anyway. */
  function micAfterSpeech(info) {
    var i = info || {};
    if (!i.speaking) return { open: true, clear: false };
    /* build aa: phones too. A speaking flag that never went false after the whole wait is stuck, so clear it and open the mic. */
    if (i.stuck) return { open: true, clear: true };
    return { open: false, clear: false };
  }

  /* Resolve with the promise, or with fallback when it takes longer than ms.
     The promise keeps running; its late result is ignored. */
  function withTimeout(promise, ms, fallback, env) {
    var e = env || {};
    var timer = e.setTimeout || setTimeout;
    var clear = e.clearTimeout || clearTimeout;
    return new Promise(function (resolve) {
      var done = false;
      var handle = timer(function () {
        if (done) return;
        done = true;
        resolve(typeof fallback === 'function' ? fallback() : fallback);
      }, ms);
      Promise.resolve(promise).then(function (value) {
        if (done) return;
        done = true;
        clear(handle);
        resolve(value);
      }, function () {
        if (done) return;
        done = true;
        clear(handle);
        resolve(typeof fallback === 'function' ? fallback() : fallback);
      });
    });
  }

  function speechTimeoutMs(words, desktop) {
    if (!desktop) return 0;
    var n = Math.max(0, Number(words) || 0);
    return Math.max(DESKTOP_SPEECH_MIN_MS, Math.min(40000, n * 520 + DESKTOP_SPEECH_EXTRA_MS));
  }

  /* One short mic permission check for desktop. Never holds the mic open and
     never waits forever: a granted permission skips getUserMedia, a stuck
     prompt times out, and a short pause follows a release so the recognizer
     starts on a free device.
     Resolves { ok, reason, granted }. reason: 'granted' | 'probed' | 'timeout'
     | 'no-device' | 'denied' | 'unsupported' | 'skipped'. */
  function probeMic(env) {
    var e = env || {};
    if (!e.desktop) return Promise.resolve({ ok: true, reason: 'skipped', granted: false });
    var md = e.mediaDevices;
    if (!md || typeof md.getUserMedia !== 'function') {
      return Promise.resolve({ ok: false, reason: 'unsupported', granted: false });
    }
    var timer = e.setTimeout || setTimeout;
    var settle = typeof e.settleMs === 'number' ? e.settleMs : MIC_SETTLE_MS;
    var limit = typeof e.timeoutMs === 'number' ? e.timeoutMs : MIC_PROBE_TIMEOUT_MS;
    function pause(ms) {
      return new Promise(function (resolve) { timer(resolve, ms); });
    }
    var already = Promise.resolve(false);
    if (e.permissions && typeof e.permissions.query === 'function') {
      already = Promise.resolve().then(function () {
        return e.permissions.query({ name: 'microphone' });
      }).then(function (status) {
        return !!(status && status.state === 'granted');
      }, function () { return false; });
    }
    return already.then(function (granted) {
      if (granted) return { ok: true, reason: 'granted', granted: true };
      var request;
      try { request = Promise.resolve(md.getUserMedia({ audio: true })); }
      catch (err) { request = Promise.reject(err); }
      var settled = false;
      var job = request.then(function (stream) {
        var tracks = stream && stream.getAudioTracks ? stream.getAudioTracks() : [];
        if (stream && stream.getTracks) {
          stream.getTracks().forEach(function (track) {
            try { track.stop(); } catch (err) { /* already stopped */ }
          });
        }
        if (!tracks.length) return { ok: false, reason: 'no-device', granted: false };
        return pause(settle).then(function () {
          return { ok: true, reason: 'probed', granted: true };
        });
      }, function (err) {
        var name = err && err.name ? err.name : '';
        var missing = name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError';
        return { ok: false, reason: missing ? 'no-device' : 'denied', granted: false };
      }).then(function (result) {
        settled = true;
        return result;
      });
      return withTimeout(job, limit, function () {
        return settled ? { ok: true, reason: 'probed', granted: false } : { ok: true, reason: 'timeout', granted: false };
      }, e);
    });
  }

  /* An answer is in. Desktop must really stop the recognizer (even while the
     child is still "hearing") and free the mic before the tutor speaks, or the
     feedback is refused and continuous recognition hears the word again. */
  function answerStopPlan(info) {
    var i = info || {};
    return { force: !!i.desktop, waitForEnd: !!i.desktop };
  }

  /* After the recognizer starts: if the browser never reports audio, try one
     clean restart, then hand over to the Whisper ear. Only when the mic is
     known to be allowed, so a pending permission prompt is never disturbed. */
  function audioStallAction(info) {
    var i = info || {};
    if (!i.desktop || !i.micGranted || !i.holding) return 'none';
    if (i.audioStarted || i.heardSpeech) return 'none';
    return (i.attempts || 0) < 1 ? 'restart' : 'whisper';
  }

  /* Chrome's English recognizer often fires speechstart for Tamil speech
     and then emits nothing, or a late English garble. After a short wait
     with no transcript, try the other language once. */
  function speechResultStallAction(info) {
    var i = info || {};
    if (!i.desktop || !i.holding) return 'none';
    if (!i.heardSpeech || i.gotResult || i.userDone || i.graded) return 'none';
    if (i.flipped) return i.whisperReady ? 'whisper' : 'none';
    return 'flip';
  }

  function otherSttLang(lang) {
    return lang === 'ta-IN' ? 'en-IN' : 'ta-IN';
  }

  return {
    SILENCE_MS: SILENCE_MS,
    PATIENCE_MS: PATIENCE_MS,
    MAX_RESTARTS: MAX_RESTARTS,
    DONE_WAIT_MS: DONE_WAIT_MS,
    LISTEN_GAP_MS: LISTEN_GAP_MS,
    POST_TTS_GAP_DESKTOP_MS: POST_TTS_GAP_DESKTOP_MS,
    POST_TTS_GAP_PHONE_MS: POST_TTS_GAP_PHONE_MS,
    postSpeechGapMs: postSpeechGapMs,
    isEarlyFragment: isEarlyFragment,
    ECHO_GRACE_MS: ECHO_GRACE_MS,
    ECHO_WINDOW_MS: ECHO_WINDOW_MS,
    echoWindowOpen: echoWindowOpen,
    micTapPlan: micTapPlan,
    cleanHeard: cleanHeard,
    rowMayBeEcho: rowMayBeEcho,
    heardFromResults: heardFromResults,
    WHISPER_SILENCE_MS: WHISPER_SILENCE_MS,
    RESTART_MS: RESTART_MS,
    IOS_RESTART_MS: IOS_RESTART_MS,
    RESULT_WINDOW_MS: RESULT_WINDOW_MS,
    AUDIO_STALL_MS: AUDIO_STALL_MS,
    SPEECH_RESULT_STALL_MS: SPEECH_RESULT_STALL_MS,
    MIC_PROBE_TIMEOUT_MS: MIC_PROBE_TIMEOUT_MS,
    MIC_SETTLE_MS: MIC_SETTLE_MS,
    quietMaxTries: quietMaxTries,
    waitForQuiet: waitForQuiet,
    micAfterSpeech: micAfterSpeech,
    withTimeout: withTimeout,
    speechTimeoutMs: speechTimeoutMs,
    probeMic: probeMic,
    audioStallAction: audioStallAction,
    speechResultStallAction: speechResultStallAction,
    otherSttLang: otherSttLang,
    answerStopPlan: answerStopPlan,
    blankTranscript: blankTranscript,
    pickDoneText: pickDoneText,
    wordsOf: wordsOf,
    isEcho: isEcho,
    mergeWords: mergeWords,
    collapseRepeats: collapseRepeats,
    joinSession: joinSession,
    foldResults: foldResults,
    shouldIgnoreError: shouldIgnoreError,
    shouldFallback: shouldFallback,
    combineTranscript: combineTranscript,
    decide: decide,
    shouldRestart: shouldRestart,
    recognitionMode: recognitionMode,
    resetListenFlags: resetListenFlags,
    canStart: canStart,
    promoteInterim: promoteInterim,
    endShouldGrade: endShouldGrade,
    shouldWatchdog: shouldWatchdog,
    resetTurnFlags: resetTurnFlags,
    prepareRetry: prepareRetry
  };
});
