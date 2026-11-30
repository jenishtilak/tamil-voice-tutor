'use strict';

/* On-device Whisper. Audio is transcribed in the browser and is not uploaded.
   Android records raw samples. A WebM blob is only a fallback, because some
   phones never finish decoding one. */
(function (root) {
  var MODEL = 'Xenova/whisper-base';
  var TRANSCRIBE_MS = 30000;
  var pipelinePromise = null;
  var ready = false;
  var failed = false;
  var failMessage = '';
  var progress = 0;
  var listeners = [];
  var queue = [];
  var fileProgress = {};
  var logger = function () {};

  function log(message) {
    try { logger(String(message)); } catch (err) { /* the page log must not break transcription */ }
  }

  function messageOf(err) {
    if (!err) return 'unknown error';
    if (err.message) return err.message;
    return String(err);
  }

  function withTimeout(promise, ms, label) {
    return new Promise(function (resolve, reject) {
      var timer = setTimeout(function () {
        reject(new Error(label + ' timed out after ' + ms + 'ms'));
      }, ms);
      Promise.resolve(promise).then(function (value) {
        clearTimeout(timer);
        resolve(value);
      }, function (err) {
        clearTimeout(timer);
        reject(err);
      });
    });
  }

  function resampleLinear(input, fromRate, toRate) {
    var source = input || new Float32Array(0);
    var from = fromRate || 16000;
    var to = toRate || 16000;
    if (!source.length) return new Float32Array(0);
    if (from === to) return source;
    var outLen = Math.max(1, Math.round(source.length * to / from));
    var out = new Float32Array(outLen);
    var i;
    for (i = 0; i < outLen; i++) {
      var pos = i * from / to;
      var i0 = Math.floor(pos);
      var i1 = Math.min(i0 + 1, source.length - 1);
      var frac = pos - i0;
      out[i] = source[i0] * (1 - frac) + source[i1] * frac;
    }
    return out;
  }

  function emit(status) {
    listeners.slice().forEach(function (fn) {
      try { fn(progress, status || (ready ? 'ready' : failed ? 'failed' : 'loading'), failMessage); }
      catch (err) { /* a UI listener must not break loading */ }
    });
  }

  function onProgress(info) {
    var status = info && info.status ? info.status : '';
    var file = info && (info.file || info.name) ? (info.file || info.name) : '';
    var pct = 0;
    if (info && typeof info.progress === 'number') pct = info.progress;
    else if (info && info.total) pct = Math.round(100 * info.loaded / info.total);
    if (!isFinite(pct)) pct = 0;
    pct = Math.max(0, Math.min(100, Math.round(pct)));
    if (file) {
      if (fileProgress[file] == null) fileProgress[file] = 0;
      if (status === 'progress' || status === 'download') fileProgress[file] = pct;
      if (status === 'done') fileProgress[file] = 100;
    }
    var names = Object.keys(fileProgress);
    if (names.length) {
      var sum = 0;
      names.forEach(function (name) { sum += fileProgress[name]; });
      progress = Math.round(sum / names.length);
    }
    log('model ' + (status || 'progress') + ' ' + progress + '%' + (file ? ' ' + file : ''));
    emit(status || 'progress');
  }

  function configureRuntime(mod) {
    var env = mod && mod.env;
    if (!env) {
      log('model env missing');
      return { threads: 0, wasm: true };
    }
    env.allowLocalModels = false;
    var isolated = typeof crossOriginIsolated !== 'undefined' && crossOriginIsolated;
    var android = typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '');
    var wasm = android || !isolated;
    try {
      if (!env.backends) env.backends = {};
      if (!env.backends.onnx) env.backends.onnx = {};
      if (!env.backends.onnx.wasm) env.backends.onnx.wasm = {};
      if (wasm) {
        env.backends.onnx.wasm.numThreads = 1;
        env.backends.onnx.wasm.proxy = false;
      }
    } catch (err) {
      log('model env error ' + messageOf(err));
    }
    log('model runtime ' + (wasm ? 'wasm' : 'webgpu-ok') + ' threads=' + (wasm ? 1 : 'default') + ' isolated=' + isolated);
    return { threads: wasm ? 1 : 0, wasm: wasm };
  }

  function flushQueue(pipe) {
    var pending = queue.splice(0);
    pending.forEach(function (item) {
      runTranscribe(pipe, item.audio, item.options).then(item.resolve, item.reject);
    });
  }

  function loadPipeline() {
    if (pipelinePromise) return pipelinePromise;
    log('model load start ' + MODEL);
    emit('loading');
    pipelinePromise = (async function () {
      var mod = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3/+esm');
      var runtime = configureRuntime(mod);
      var opts = { dtype: 'q8', progress_callback: onProgress, device: runtime.wasm ? 'wasm' : 'webgpu' };
      log('model device ' + opts.device);
      try {
        return await mod.pipeline('automatic-speech-recognition', MODEL, opts);
      } catch (err) {
        if (opts.device === 'wasm') throw err;
        log('model webgpu error ' + messageOf(err) + ' — trying wasm');
        opts.device = 'wasm';
        return await mod.pipeline('automatic-speech-recognition', MODEL, opts);
      }
    })().then(function (pipe) {
      ready = true;
      failed = false;
      failMessage = '';
      progress = 100;
      log('model ready');
      emit('ready');
      flushQueue(pipe);
      return pipe;
    }).catch(function (err) {
      failed = true;
      ready = false;
      failMessage = messageOf(err);
      pipelinePromise = null;
      log('model error ' + failMessage);
      emit('failed');
      var pending = queue.splice(0);
      pending.forEach(function (item) { item.reject(err); });
      throw err;
    });
    return pipelinePromise;
  }

  function warmUp(onUpdate) {
    if (typeof onUpdate === 'function') listeners.push(onUpdate);
    emit(ready ? 'ready' : 'loading');
    return loadPipeline().catch(function (err) {
      log('model warm error ' + messageOf(err));
      return null;
    });
  }

  function decodeBlob(blob) {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return Promise.reject(new Error('no AudioContext'));
    log('decode start bytes=' + (blob && blob.size ? blob.size : 0) + ' type=' + (blob && blob.type ? blob.type : ''));
    var ctx = new AC();
    return blob.arrayBuffer().then(function (buffer) {
      return new Promise(function (resolve, reject) {
        var result = ctx.decodeAudioData(buffer.slice(0), resolve, reject);
        if (result && typeof result.then === 'function') result.then(resolve, reject);
      });
    }).then(function (decoded) {
      var rate = decoded.sampleRate;
      var samples = decoded.getChannelData(0);
      log('decode ok samples=' + samples.length + ' sampleRate=' + rate);
      try { ctx.close(); } catch (err) { /* already closed */ }
      var out = resampleLinear(samples, rate, 16000);
      log('resample ok samples=' + out.length + ' sampleRate=16000');
      return out;
    }).catch(function (err) {
      try { ctx.close(); } catch (closeErr) { /* already closed */ }
      log('decode error ' + messageOf(err));
      throw err;
    });
  }

  function prepare16k(audio) {
    var samples = audio && audio.samples;
    if (samples && samples.length) {
      var rate = audio.sampleRate || 16000;
      log('pcm start samples=' + samples.length + ' sampleRate=' + rate);
      var out = resampleLinear(samples, rate, 16000);
      log('resample ok samples=' + out.length + ' sampleRate=16000');
      return Promise.resolve(out);
    }
    var blob = audio && audio.blob ? audio.blob : audio;
    if (!blob || !blob.size) return Promise.reject(new Error('no audio samples'));
    return withTimeout(decodeBlob(blob), 8000, 'decode');
  }

  function runTranscribe(pipe, audio, options) {
    var started = Date.now();
    var opts = options || {};
    return prepare16k(audio).then(function (samples) {
      if (!samples || samples.length < 1600) {
        throw new Error('audio too short (' + (samples ? samples.length : 0) + ' samples)');
      }
      var call = {
        language: opts.language || 'tamil',
        task: 'transcribe',
        return_timestamps: false
      };
      log('transcribe start samples=' + samples.length + ' lang=' + call.language);
      return withTimeout(pipe(samples, call), TRANSCRIBE_MS, 'transcribe').then(function (result) {
        var text = String(result && result.text || '').trim();
        log('transcribe ok ' + (Date.now() - started) + 'ms "' + text + '"');
        return text;
      });
    }).catch(function (err) {
      var msg = messageOf(err);
      log('transcribe error ' + (Date.now() - started) + 'ms ' + msg);
      throw new Error(msg);
    });
  }

  function transcribe(audio, options) {
    log('transcribe requested ready=' + ready);
    if (!ready) {
      log('queued until model ready ' + progress + '%');
      return new Promise(function (resolve, reject) {
        queue.push({ audio: audio, options: options || {}, resolve: resolve, reject: reject });
        warmUp();
      });
    }
    return loadPipeline().then(function (pipe) {
      return runTranscribe(pipe, audio, options || {});
    });
  }

  function concatFloats(chunks) {
    var length = 0;
    var i;
    for (i = 0; i < chunks.length; i++) length += chunks[i].length;
    var out = new Float32Array(length);
    var offset = 0;
    for (i = 0; i < chunks.length; i++) {
      out.set(chunks[i], offset);
      offset += chunks[i].length;
    }
    return out;
  }

  function rmsOf(samples) {
    if (!samples || !samples.length) return 0;
    var sum = 0;
    var i;
    for (i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
    return Math.sqrt(sum / samples.length);
  }

  function startMediaRecorder(stream) {
    var chunks = [];
    if (typeof MediaRecorder === 'undefined') return { stop: function () { return Promise.resolve(null); } };
    var rec;
    try { rec = new MediaRecorder(stream); }
    catch (err) {
      log('recorder error ' + messageOf(err));
      return { stop: function () { return Promise.resolve(null); } };
    }
    rec.ondataavailable = function (event) {
      if (event.data && event.data.size) chunks.push(event.data);
    };
    try { rec.start(250); }
    catch (err) {
      log('recorder start error ' + messageOf(err));
      return { stop: function () { return Promise.resolve(null); } };
    }
    return {
      stop: function () {
        return new Promise(function (resolve) {
          var timer = setTimeout(function () { resolve(null); }, 1500);
          rec.onstop = function () {
            clearTimeout(timer);
            resolve(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
          };
          try {
            if (rec.state !== 'inactive') rec.stop();
            else {
              clearTimeout(timer);
              resolve(new Blob(chunks, { type: rec.mimeType || 'audio/webm' }));
            }
          } catch (err) {
            clearTimeout(timer);
            resolve(chunks.length ? new Blob(chunks, { type: 'audio/webm' }) : null);
          }
        });
      }
    };
  }

  function startScriptProcessor(ctx, source, chunks, onSpeech) {
    var processor = ctx.createScriptProcessor(4096, 1, 1);
    var mute = ctx.createGain();
    mute.gain.value = 0;
    processor.onaudioprocess = function (event) {
      var input = event.inputBuffer.getChannelData(0);
      var copy = new Float32Array(input.length);
      copy.set(input);
      chunks.push(copy);
      if (onSpeech && rmsOf(copy) >= 0.02) onSpeech();
    };
    source.connect(processor);
    processor.connect(mute);
    mute.connect(ctx.destination);
    return function () {
      try { processor.disconnect(); } catch (err) { /* already stopped */ }
      try { mute.disconnect(); } catch (err) { /* already stopped */ }
    };
  }

  function startPcmCapture(stream, onSpeech) {
    var AC = window.AudioContext || window.webkitAudioContext;
    var chunks = [];
    var ctx = null;
    var source = null;
    var stopProcessor = function () {};
    var recorder = startMediaRecorder(stream);
    if (!AC) {
      log('pcm error no AudioContext, recorder only');
      return {
        stop: function () {
          return recorder.stop().then(function (blob) {
            return { samples: new Float32Array(0), sampleRate: 0, blob: blob };
          });
        }
      };
    }
    ctx = new AC();
    source = ctx.createMediaStreamSource(stream);
    var sampleRate = ctx.sampleRate || 48000;
    log('pcm capture start sampleRate=' + sampleRate);
    var workletReady = false;
    var usingScript = false;
    function armProcessor() {
      if (workletReady || usingScript) return;
      usingScript = true;
      stopProcessor = startScriptProcessor(ctx, source, chunks, onSpeech);
      log('pcm script processor');
    }
    if (ctx.audioWorklet && typeof ctx.audioWorklet.addModule === 'function') {
      var code = [
        'class PcmProcessor extends AudioWorkletProcessor {',
        '  process(inputs) {',
        '    var ch = inputs[0] && inputs[0][0];',
        '    if (ch && ch.length) {',
        '      var copy = new Float32Array(ch.length);',
        '      copy.set(ch);',
        '      this.port.postMessage(copy);',
        '    }',
        '    return true;',
        '  }',
        '}',
        "registerProcessor('pcm-processor', PcmProcessor);"
      ].join('\n');
      var url = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
      ctx.audioWorklet.addModule(url).then(function () {
        if (workletReady) return;
        if (usingScript) {
          stopProcessor();
          usingScript = false;
        }
        var node = new AudioWorkletNode(ctx, 'pcm-processor');
        node.port.onmessage = function (event) {
          if (!(event.data && event.data.length)) return;
          chunks.push(event.data);
          if (onSpeech && rmsOf(event.data) >= 0.02) onSpeech();
        };
        var mute = ctx.createGain();
        mute.gain.value = 0;
        source.connect(node);
        node.connect(mute);
        mute.connect(ctx.destination);
        workletReady = true;
        stopProcessor = function () {
          try { node.disconnect(); } catch (err) { /* already stopped */ }
          try { mute.disconnect(); } catch (err) { /* already stopped */ }
        };
        log('pcm worklet');
        URL.revokeObjectURL(url);
      }).catch(function (err) {
        log('pcm worklet error ' + messageOf(err));
        armProcessor();
      });
      setTimeout(function () {
        if (!workletReady) armProcessor();
      }, 700);
    } else {
      armProcessor();
    }
    return {
      stop: function () {
        stopProcessor();
        try { source.disconnect(); } catch (err) { /* already stopped */ }
        var samples = concatFloats(chunks);
        var rate = sampleRate;
        log('pcm stop samples=' + samples.length + ' sampleRate=' + rate);
        try { ctx.close(); } catch (err) { /* already closed */ }
        return recorder.stop().then(function (blob) {
          return { samples: samples, sampleRate: rate, blob: blob };
        });
      }
    };
  }

  var api = {
    MODEL: MODEL,
    TRANSCRIBE_MS: TRANSCRIBE_MS,
    warmUp: warmUp,
    isReady: function () { return ready; },
    hasFailed: function () { return failed; },
    progress: function () { return progress; },
    lastError: function () { return failMessage; },
    setLogger: function (fn) { logger = typeof fn === 'function' ? fn : function () {}; },
    resampleTo16k: function (samples, fromRate) { return resampleLinear(samples, fromRate, 16000); },
    transcribe: transcribe,
    startPcmCapture: startPcmCapture,
    closeAudio: function () {}
  };
  root.TVTWhisper = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
