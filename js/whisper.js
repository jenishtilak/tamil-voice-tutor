'use strict';

/* On-device Whisper. The model is downloaded once by the browser and cached.
   Audio is transcribed locally. Nothing is uploaded. */
(function (root) {
  var MODEL = 'Xenova/whisper-base';
  var pipelinePromise = null;
  var ready = false;
  var failed = false;
  var progress = 0;
  var listeners = [];
  var liveContexts = [];

  function trackContext(ctx) {
    if (ctx) liveContexts.push(ctx);
    return ctx;
  }

  function closeAudio() {
    var list = liveContexts.splice(0);
    list.forEach(function (ctx) {
      try { ctx.close(); } catch (err) { /* already closed */ }
    });
  }

  function emit(status) {
    listeners.slice().forEach(function (fn) {
      try { fn(progress, status || (ready ? 'ready' : failed ? 'failed' : 'loading')); }
      catch (err) { /* a UI listener must not break loading */ }
    });
  }

  function onProgress(info) {
    var pct = 0;
    if (info && typeof info.progress === 'number') pct = info.progress;
    else if (info && info.total) pct = Math.round(100 * info.loaded / info.total);
    if (!isFinite(pct)) return;
    progress = Math.max(progress, Math.min(100, Math.round(pct)));
    emit(info && info.status);
  }

  function loadPipeline() {
    if (pipelinePromise) return pipelinePromise;
    pipelinePromise = (async function () {
      var mod = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3/+esm');
      var base = { dtype: 'q8', progress_callback: onProgress };
      try {
        if (typeof navigator !== 'undefined' && navigator.gpu) {
          return await mod.pipeline('automatic-speech-recognition', MODEL, Object.assign({ device: 'webgpu' }, base));
        }
      } catch (err) { /* WebGPU missing or rejected; WASM is next */ }
      return await mod.pipeline('automatic-speech-recognition', MODEL, base);
    })().then(function (pipe) {
      ready = true;
      progress = 100;
      emit('ready');
      return pipe;
    }).catch(function (err) {
      failed = true;
      ready = false;
      pipelinePromise = null;
      emit('failed');
      throw err;
    });
    return pipelinePromise;
  }

  function warmUp(onUpdate) {
    if (typeof onUpdate === 'function') listeners.push(onUpdate);
    emit(ready ? 'ready' : 'loading');
    return loadPipeline().catch(function () { return null; });
  }

  function decodeTo16k(blob) {
    var AC = window.AudioContext || window.webkitAudioContext;
    var ctx = trackContext(new AC());
    return blob.arrayBuffer().then(function (buffer) {
      return new Promise(function (resolve, reject) {
        var result = ctx.decodeAudioData(buffer, resolve, reject);
        if (result && typeof result.then === 'function') result.then(resolve, reject);
      });
    }).then(function (decoded) {
      var rate = 16000;
      var OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
      var offline = new OAC(1, Math.max(1, Math.ceil(decoded.duration * rate)), rate);
      var src = offline.createBufferSource();
      src.buffer = decoded;
      src.connect(offline.destination);
      src.start(0);
      return new Promise(function (resolve, reject) {
        var rendering = offline.startRendering();
        if (rendering && typeof rendering.then === 'function') rendering.then(resolve, reject);
        else offline.oncomplete = function (event) { resolve(event.renderedBuffer); };
      });
    }).then(function (rendered) {
      try { ctx.close(); } catch (err) { /* already closed */ }
      return rendered.getChannelData(0);
    });
  }

  function transcribe(blob, options) {
    var opts = options || {};
    return Promise.all([loadPipeline(), decodeTo16k(blob)]).then(function (pair) {
      var call = {
        language: opts.language || 'tamil',
        task: 'transcribe',
        return_timestamps: false,
        chunk_length_s: 30,
        stride_length_s: 5
      };
      if (opts.prompt) call.prompt = String(opts.prompt).slice(0, 220);
      return pair[0](pair[1], call);
    }).then(function (result) {
      return String(result && result.text || '').trim();
    });
  }

  function watchLevel(stream, onSpeech) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return { stop: function () {} };
    var ctx = trackContext(new AC());
    var source = ctx.createMediaStreamSource(stream);
    var analyser = ctx.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    var data = new Float32Array(analyser.fftSize);
    var timer = setInterval(function () {
      analyser.getFloatTimeDomainData(data);
      var sum = 0;
      var i;
      for (i = 0; i < data.length; i++) sum += data[i] * data[i];
      if (Math.sqrt(sum / data.length) >= 0.035) onSpeech();
    }, 100);
    return {
      stop: function () {
        clearInterval(timer);
        try { source.disconnect(); } catch (err) { /* ignore */ }
        try { ctx.close(); } catch (err) { /* ignore */ }
      }
    };
  }

  root.TVTWhisper = {
    MODEL: MODEL,
    warmUp: warmUp,
    isReady: function () { return ready; },
    hasFailed: function () { return failed; },
    progress: function () { return progress; },
    transcribe: transcribe,
    watchLevel: watchLevel,
    closeAudio: closeAudio
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
