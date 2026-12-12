'use strict';

/* One speak() path for questions, hints, feedback, recap and the quiz.
   A voice with no Tamil must never be handed Tamil text: it skips the
   letters and reads a lone question mark. */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.TVTSpeech = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  var BUILD = 'vivamain-20261212ac3b';
  var VOICE_WAIT_MS = 1200;
  var DESKTOP_VOICE_WAIT_MS = 1000;
  var voicesSeen = false;

  var prompts = {
    'no-speech': {
      ta: 'பரவாயில்லை! மீண்டும் சொல்லலாம், அல்லது கீழே தட்டச்சு செய்யலாம்.',
      en: 'No problem! Say it once more, or type it below.'
    },
    missed: {
      ta: 'பரவாயில்லை, மீண்டும் ஒருமுறை சொல்லுங்கள்.',
      en: "That's okay, let's try once more."
    },
    catch: {
      ta: 'பரவாயில்லை, மீண்டும் ஒருமுறை சொல்லுங்கள்.',
      en: "That's okay, say it once more."
    },
    unclear: {
      ta: 'பரவாயில்லை! மெதுவாக ஒருமுறை சொல்லுங்கள்.',
      en: 'No worries! Say it once more, nice and slow.'
    },
    noise: {
      ta: 'சத்தம் அதிகம். அமைதியான இடத்தில் மீண்டும் சொல்லுங்கள்.',
      en: 'That was too noisy. Try again somewhere quieter.'
    },
    timeout: {
      ta: 'நேரம் முடிந்தது. சுருக்கமாகச் சொல்லுங்கள்.',
      en: 'Time is up. Say it in a few words.'
    },
    denied: {
      ta: 'மைக் அனுமதி இல்லை. கீழே தட்டச்சு செய்யுங்கள்.',
      en: 'Mic permission was denied. Type your answer below.'
    },
    'not-allowed': {
      ta: 'மைக் அனுமதி இல்லை. கீழே தட்டச்சு செய்யுங்கள்.',
      en: 'Mic permission was denied. Type your answer below.'
    },
    'service-not-allowed': {
      ta: 'இந்த உலாவியில் மைக் அனுமதி இல்லை. கீழே தட்டச்சு செய்யுங்கள்.',
      en: 'This browser blocked the mic. Type your answer below.'
    },
    'audio-capture': {
      ta: 'மைக் கிடைக்கவில்லை. கீழே தட்டச்சு செய்யுங்கள்.',
      en: 'No microphone was found. Type your answer below.'
    },
    network: {
      ta: 'குரல் சேவை இப்போது இல்லை. கீழே தட்டச்சு செய்யுங்கள்.',
      en: 'Voice service is unavailable. Type your answer below.'
    },
    'language-not-supported': {
      ta: 'இந்தக் குரல் மொழி இல்லை. ஆங்கிலத்தில் கேட்கிறோம், அல்லது தட்டச்சு செய்யுங்கள்.',
      en: 'That recognition language is not supported. You can type the answer.'
    },
    chrome: {
      ta: 'குரல் பதிலுக்கு Chrome வேண்டும். கீழே தட்டச்சு செய்யுங்கள்.',
      en: 'Voice answers need Chrome. Type your answer below.'
    },
    takeTime: {
      ta: 'பொறுமையாகச் சொல்லுங்கள். உங்கள் பதிலைச் சொல்லுங்கள்.',
      en: 'Take your time — say your answer.'
    },
    unsupported: {
      ta: 'குரல் பதிலுக்கு Chrome வேண்டும். கீழே தட்டச்சு செய்யுங்கள்.',
      en: 'Voice answers need Chrome. Type your answer below.'
    }
  };

  function langCode(value) {
    return String(value || '').toLowerCase().replace(/_/g, '-');
  }

  function pickVoiceFrom(voices, want) {
    var list = voices || [];
    var pref = String(want || 'ta').toLowerCase().slice(0, 2);
    var exact = pref === 'en' ? 'en-in' : pref + '-in';
    var i;
    var loose = null;
    for (i = 0; i < list.length; i++) {
      var code = langCode(list[i] && list[i].lang);
      if (!code) continue;
      if (code === exact) return list[i];
      if (!loose && code.indexOf(pref) === 0) loose = list[i];
    }
    return loose;
  }

  /* Desktop voices. On some Macs every local macOS voice (Vani, Rishi...)
     starts in Chrome, prints onstart, and then makes no sound and never ends.
     A network voice (Google) plays. So on a Mac with any network voice, only
     those are used, and a local voice that starts but stays silent is marked
     bad and skipped from then on. Phones are never filtered. */
  var badVoices = {};

  function voiceKey(voice) {
    return voice ? String(voice.voiceURI || voice.name || '') : '';
  }

  function markVoiceBad(voice) {
    var key = voiceKey(voice);
    if (key) badVoices[key] = true;
  }

  function isVoiceBad(voice) {
    var key = voiceKey(voice);
    return !!(key && badVoices[key]);
  }

  function resetBadVoices() {
    badVoices = {};
  }

  function isMacClient() {
    if (typeof navigator === 'undefined') return false;
    var ua = navigator.userAgent || '';
    return /Macintosh|Mac OS X/i.test(ua) && !isMobileClient();
  }

  function desktopVoices(voices) {
    var list = voices || [];
    if (isMobileClient()) return list;
    var usable = list.filter(function (voice) { return !isVoiceBad(voice); });
    if (isMacClient()) {
      var network = usable.filter(function (voice) { return voice && voice.localService === false; });
      if (network.length) return network;
    }
    return usable;
  }

  function sanitizeForSpeech(text) {
    var cleaned = String(text || '');
    cleaned = cleaned.replace(/[?？⁇‽¡]/g, ' ');
    cleaned = cleaned.replace(/[\u200B-\u200D\uFEFF]/g, '');
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    if (!cleaned) return '';
    if (!/[\p{L}\p{N}]/u.test(cleaned)) return '';
    return cleaned;
  }

  function defaultVoice(voices) {
    var list = voices || [];
    var i;
    for (i = 0; i < list.length; i++) {
      if (list[i] && list[i].default) return list[i];
    }
    return list.length ? list[0] : null;
  }

  function englishVoiceOrDefault(voices) {
    return pickVoiceFrom(voices, 'en') || defaultVoice(voices);
  }

  function planSpeech(request, voices) {
    var offered = voices || [];
    voices = desktopVoices(offered);
    if (offered.length && !voices.length) {
      /* every voice on this desktop was proven silent: do not speak into the void */
      return { text: '', speak: false, fallback: true, lang: 'en-IN', voice: null };
    }
    var lang = request && request.lang === 'en' ? 'en' : 'ta';
    var ta = sanitizeForSpeech(request && request.ta);
    var en = sanitizeForSpeech(request && request.en);
    var tamilVoice = pickVoiceFrom(voices, 'ta');
    var englishVoice = englishVoiceOrDefault(voices);
    if (lang === 'en') {
      if (!en) return { text: '', speak: false, fallback: false, lang: 'en-IN', voice: englishVoice };
      return { text: en, speak: true, fallback: false, lang: 'en-IN', voice: englishVoice };
    }
    if (tamilVoice && ta) {
      return { text: ta, speak: true, fallback: false, lang: 'ta-IN', voice: tamilVoice };
    }
    if (en) {
      return { text: en, speak: true, fallback: true, lang: 'en-IN', voice: englishVoice };
    }
    return { text: '', speak: false, fallback: true, lang: 'ta-IN', voice: null };
  }

  function synth() {
    return typeof window !== 'undefined' ? window.speechSynthesis : null;
  }

  function voiceList() {
    var engine = synth();
    if (!engine) return [];
    try { return engine.getVoices() || []; }
    catch (err) { return []; }
  }

  function pickVoice(lang) {
    return pickVoiceFrom(voiceList(), lang);
  }

  function hasTamilVoice() {
    return !!pickVoiceFrom(desktopVoices(voiceList()), 'ta');
  }

  function recognitionSupported() {
    return typeof window !== 'undefined' && !!(window.SpeechRecognition || window.webkitSpeechRecognition);
  }

  var keepAlive = null;
  var queueToken = 0;
  var queueBusy = false;
  /* Desktop Chrome can drop onend for an utterance that was garbage collected,
     so the live one is held here until it ends. */
  var heldUtterance = null;
  var DROP_CHECK_MS = 2500;

  function cancel() {
    if (queueBusy) return;
    queueToken += 1;
    if (keepAlive) clearInterval(keepAlive);
    keepAlive = null;
    var engine = synth();
    if (!engine) return;
    try { engine.cancel(); } catch (err) { /* already idle */ }
    try { engine.resume(); } catch (err) { /* chrome stays paused after cancel */ }
  }

  /* Force-stop whatever is speaking, even when a line is stuck open. cancel()
     skips while a queue is busy; a stuck desktop line needs this instead. */
  function abort() {
    queueToken += 1;
    queueBusy = false;
    heldUtterance = null;
    if (keepAlive) clearInterval(keepAlive);
    keepAlive = null;
    var engine = synth();
    if (!engine) return;
    try { engine.cancel(); } catch (err) { /* already idle */ }
    try { engine.resume(); } catch (err) { /* chrome stays paused after cancel */ }
  }

  function splitForSpeech(text) {
    var clean = String(text || '').replace(/\s+/g, ' ').trim();
    if (!clean) return [];
    var parts = [];
    try { parts = clean.split(/(?<=[.!?।])\s+/); }
    catch (err) { parts = [clean]; }
    var out = [];
    var i;
    for (i = 0; i < parts.length; i++) {
      var rest = parts[i].trim();
      while (rest.length > 150) {
        var cut = rest.lastIndexOf(' ', 150);
        if (cut < 40) cut = 150;
        out.push(rest.slice(0, cut).trim());
        rest = rest.slice(cut).trim();
      }
      if (rest) out.push(rest);
    }
    return out;
  }

  function isMobileClient() {
    if (typeof navigator === 'undefined') return true;
    var ua = navigator.userAgent || '';
    var platform = navigator.platform || '';
    if (/Android|iPhone|iPad|iPod/i.test(ua)) return true;
    if (platform === 'MacIntel' && navigator.maxTouchPoints > 1) return true;
    return false;
  }

  function prime() {
    var engine = synth();
    if (!engine) return;
    try { engine.resume(); } catch (err) { /* ignore */ }
    try { engine.getVoices(); } catch (err) { /* ignore */ }
    armVoiceWatch();
  }

  function armVoiceWatch() {
    var engine = synth();
    if (!engine || armVoiceWatch.done) return;
    armVoiceWatch.done = true;
    function mark() {
      if (voiceList().length) voicesSeen = true;
    }
    if (typeof engine.addEventListener === 'function') engine.addEventListener('voiceschanged', mark);
    else engine.onvoiceschanged = mark;
    mark();
  }

  function whenDesktopVoices(engine) {
    armVoiceWatch();
    var existing = voiceList();
    if (voicesSeen && existing.length) return Promise.resolve(existing);
    return new Promise(function (resolve) {
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        voicesSeen = true;
        resolve(voiceList());
      }
      var timer = setTimeout(finish, DESKTOP_VOICE_WAIT_MS);
      function onChange() {
        clearTimeout(timer);
        finish();
      }
      if (typeof engine.addEventListener === 'function') {
        engine.addEventListener('voiceschanged', onChange, { once: true });
      } else {
        engine.onvoiceschanged = onChange;
      }
      try { engine.getVoices(); } catch (err) { /* ignore */ }
    });
  }

  function whenVoices(engine) {
    return new Promise(function (resolve) {
      var existing = [];
      try { existing = engine.getVoices() || []; } catch (err) { existing = []; }
      if (existing.length) {
        resolve(existing);
        return;
      }
      var done = false;
      function finish() {
        if (done) return;
        done = true;
        var list = [];
        try { list = engine.getVoices() || []; } catch (err) { list = []; }
        resolve(list);
      }
      var timer = setTimeout(finish, VOICE_WAIT_MS);
      function onChange() {
        clearTimeout(timer);
        finish();
      }
      if (typeof engine.addEventListener === 'function') {
        engine.addEventListener('voiceschanged', onChange, { once: true });
      } else {
        engine.onvoiceschanged = onChange;
      }
      try { engine.getVoices(); } catch (err) { /* ignore */ }
    });
  }

  function speakNow(plan, rate, onTail) {
    return new Promise(function (resolve) {
      var engine = synth();
      var pieces = plan && plan.text ? splitForSpeech(plan.text) : [];
      if (!engine || !plan || !plan.speak || !pieces.length) {
        resolve({ spoken: false, fallback: !!(plan && plan.fallback), reason: 'empty' });
        return;
      }
      var token = ++queueToken;
      var index = 0;
      var spoke = false;
      var done = false;
      function finish(info) {
        if (done) return;
        done = true;
        if (token === queueToken) queueBusy = false;
        if (keepAlive) clearInterval(keepAlive);
        keepAlive = null;
        resolve(info);
      }
      function payload(reason) {
        return {
          spoken: spoke,
          fallback: !!plan.fallback,
          voice: plan.voice ? plan.voice.lang : '',
          lang: plan.lang || 'ta-IN',
          reason: reason || ''
        };
      }
      function arm() {
        if (keepAlive) clearInterval(keepAlive);
        keepAlive = setInterval(function () {
          if (token !== queueToken || !engine.speaking) return;
          try { engine.pause(); } catch (err) { /* ignore */ }
          try { engine.resume(); } catch (err) { /* ignore */ }
        }, 10000);
      }
      function step() {
        if (done || token !== queueToken) return;
        if (index >= pieces.length) {
          finish(payload(spoke ? '' : 'error'));
          return;
        }
        var utterance = new SpeechSynthesisUtterance(pieces[index]);
        index += 1;
        utterance.lang = plan.lang || 'ta-IN';
        if (!isMobileClient() && plan.voice && plan.voice.lang) utterance.lang = plan.voice.lang;
        if (plan.voice) utterance.voice = plan.voice;
        utterance.rate = rate || 0.92;
        utterance.pitch = 1;
        utterance.volume = 1;
        if (isMobileClient()) {
          /* build ad: Chrome on Android can drop onend / onerror. Every way an utterance can finish moves on exactly once:
             onend, onerror, a cancel() / newer utterance (engine goes idle), a poll of speaking / pending, and a cap
             estimated from the text length. */
          var mAdvanced = false, mStart = Date.now(), mPoll = null, mCap = null;
          var mAdvance = function (wasSpoken) {
            if (mAdvanced) return;
            mAdvanced = true;
            if (mPoll) clearInterval(mPoll);
            if (mCap) clearTimeout(mCap);
            if (wasSpoken) spoke = true;
            step();
          };
          utterance.onend = function () { mAdvance(true); };
          utterance.onerror = function () { mAdvance(false); };
          mPoll = setInterval(function () {
            if (mAdvanced) { clearInterval(mPoll); return; }
            if (done || token !== queueToken) { mAdvance(false); return; }
            if (Date.now() - mStart > 2500 && !engine.speaking && !engine.pending) mAdvance(spoke || Date.now() - mStart > 4000);
          }, 500);
          mCap = setTimeout(function () {
            if (mAdvanced || done || token !== queueToken) return;
            try { engine.cancel(); } catch (err) { /* already idle */ }
            mAdvance(true);
          }, 4000 + String(pieces[index - 1] || '').length * 140);
        } else {
          /* Desktop: every way an utterance can finish moves on exactly once,
             including a dropped utterance and one that never reports an end. */
          var started = false;
          var advanced = false;
          var dropTimer = null;
          var capTimer = null;
          var stallTimer = null;
          var localVoice = !!(plan.voice && plan.voice.localService === true);
          var advance = function (wasSpoken) {
            if (advanced) return;
            advanced = true;
            if (dropTimer) clearTimeout(dropTimer);
            if (capTimer) clearTimeout(capTimer);
            if (stallTimer) clearTimeout(stallTimer);
            if (heldUtterance === utterance) heldUtterance = null;
            if (wasSpoken) spoke = true;
            step();
          };
          utterance.onstart = function () {
            started = true;
            if (typeof onTail === 'function' && index >= pieces.length) {
              var words = String(pieces[index - 1] || '').trim().split(/\s+/).filter(Boolean).length;
              var remain = Math.max(0, Math.round(words * 400 / (rate || 0.92)) - 320);
              setTimeout(function () {
                if (advanced || done || token !== queueToken) return;
                try { onTail(); } catch (err) { /* pre-arm is optional */ }
              }, remain);
            }
            if (!localVoice || spoke) return;
            /* A local voice that started but never ends is silent. Mark it bad,
               stop it, and let speak() retry with a voice that plays. */
            stallTimer = setTimeout(function () {
              if (advanced || done || token !== queueToken) return;
              advanced = true;
              markVoiceBad(plan.voice);
              try { engine.cancel(); } catch (err) { /* already idle */ }
              try { engine.resume(); } catch (err) { /* chrome stays paused after cancel */ }
              if (capTimer) clearTimeout(capTimer);
              if (dropTimer) clearTimeout(dropTimer);
              if (heldUtterance === utterance) heldUtterance = null;
              finish(payload('voice-silent'));
            }, 1500 + pieces[index - 1].length * 130);
          };
          utterance.onend = function () { advance(true); };
          utterance.onerror = function () { advance(false); };
          heldUtterance = utterance;
          dropTimer = setTimeout(function () {
            if (advanced || done || token !== queueToken) return;
            if (started || engine.speaking || engine.pending) return;
            advance(false);
          }, DROP_CHECK_MS);
          capTimer = setTimeout(function () {
            if (advanced || done || token !== queueToken) return;
            try { engine.cancel(); } catch (err) { /* already idle */ }
            try { engine.resume(); } catch (err) { /* chrome stays paused after cancel */ }
            advance(started);
          }, 4000 + pieces[index - 1].length * 220);
        }
        queueBusy = true;
        try { engine.resume(); } catch (err) { /* chrome stays paused after cancel */ }
        try { engine.speak(utterance); }
        catch (err) { if (!isMobileClient() && heldUtterance === utterance) heldUtterance = null; step(); return; }
        try { engine.resume(); } catch (err) { /* chrome stays paused after cancel */ }
      }
      function start() {
        if (done || token !== queueToken) return;
        arm();
        queueBusy = true;
        try { engine.cancel(); } catch (err) { /* clear the previous line only */ }
        try { engine.resume(); } catch (err) { /* chrome stays paused after cancel */ }
        step();
      }
      if (isMobileClient()) start();
      else setTimeout(start, 50);
    });
  }

  function speak(request) {
    var engine = synth();
    var rate = request && request.rate;
    if (!engine) {
      var offline = planSpeech(request || {}, []);
      return Promise.resolve({ spoken: false, reason: 'no-synth', fallback: !!offline.fallback });
    }
    prime();
    if (!isMobileClient()) {
      return whenDesktopVoices(engine).then(function (voices) {
        return speakNow(planSpeech(request || {}, voices), rate, request && request.onTail).then(function (info) {
          if (!info || info.reason !== 'voice-silent') return info;
          /* the first voice was silent: speak the same line once more with the
             next best voice, which may be English with the usual banner */
          return speakNow(planSpeech(request || {}, voiceList()), rate, request && request.onTail);
        });
      });
    }
    var ready = voiceList();
    if (ready.length) return speakNow(planSpeech(request || {}, ready), rate, request && request.onTail);
    return whenVoices(engine).then(function (voices) {
      return speakNow(planSpeech(request || {}, voices), rate, request && request.onTail);
    });
  }

  return {
    BUILD: BUILD,
    prompts: prompts,
    sanitizeForSpeech: sanitizeForSpeech,
    pickVoiceFrom: pickVoiceFrom,
    planSpeech: planSpeech,
    splitForSpeech: splitForSpeech,
    speak: speak,
    cancel: cancel,
    abort: abort,
    markVoiceBad: markVoiceBad,
    isVoiceBad: isVoiceBad,
    resetBadVoices: resetBadVoices,
    desktopVoices: desktopVoices,
    prime: prime,
    hasTamilVoice: hasTamilVoice,
    recognitionSupported: recognitionSupported,
    pickVoice: pickVoice
  };
});
