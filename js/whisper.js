'use strict';

/* On-device Whisper. Audio is transcribed in the browser and is not uploaded.
   Android records raw samples. A WebM blob is only a fallback, because some
   phones never finish decoding one. */
(function (root) {
  var MODEL = 'Xenova/whisper-base';
  var TINY = 'Xenova/whisper-tiny';
  var TRANSCRIBE_MS = 30000;
  var pipelinePromise = null;
  var modelPicked = false;
  var switchedForSpeed = false;
  var deferBenchmark = false;
  var benchmarkLater = false;
  var ready = false;
  var failed = false;
  var failMessage = '';
  var progress = 0;
  var listeners = [];
  var queue = [];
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

  var files = {};
  var loadedBytes = 0;
  var totalBytes = 0;
  var lastLoggedPct = -10;
  var lastByteTime = 0;
  var stallTimer = null;
  var retries = 0;
  var loadGen = 0;

  function byteTotals() {
    var loaded = 0;
    var total = 0;
    var name;
    for (name in files) {
      if (!Object.prototype.hasOwnProperty.call(files, name)) continue;
      var file = files[name];
      if (!file.total) continue;
      total += file.total;
      loaded += file.done ? file.total : Math.min(file.loaded || 0, file.total);
    }
    return { loaded: loaded, total: total, pct: total ? Math.min(99, Math.round(100 * loaded / total)) : 0 };
  }

  function onProgress(info) {
    var status = info && info.status ? info.status : '';
    var file = info && (info.file || info.name) ? (info.file || info.name) : '';
    var pct = 0;
    if (info && typeof info.progress === 'number') pct = info.progress;
    else if (info && info.total) pct = Math.round(100 * info.loaded / info.total);
    if (!isFinite(pct)) pct = 0;
    if (file) {
      if (!files[file]) files[file] = { loaded: 0, total: 0, done: false };
      if (info && info.total) files[file].total = info.total;
      if (info && typeof info.loaded === 'number') files[file].loaded = info.loaded;
      else if (files[file].total && pct) files[file].loaded = Math.round(files[file].total * pct / 100);
      if (status === 'done') {
        files[file].done = true;
        if (files[file].total) files[file].loaded = files[file].total;
      }
    }
    var totals = byteTotals();
    if (ready) totals.pct = 100;
    if (totals.loaded !== loadedBytes) lastByteTime = Date.now();
    loadedBytes = totals.loaded;
    totalBytes = totals.total;
    progress = ready ? 100 : totals.pct;
    var jumped = progress >= lastLoggedPct + 5 || progress === 100;
    if (status === 'done' || jumped) {
      lastLoggedPct = progress;
      log('model progress ' + progress + '% ' + (loadedBytes / 1e6).toFixed(1) + ' MB / ' + (totalBytes / 1e6).toFixed(1) + ' MB' + (status === 'done' && file ? ' done ' + file : ''));
    }
    emit(status || 'progress');
  }

  function chooseWhisperModel(info) {
    var facts = info || {};
    var ua = facts.ua || '';
    var mobile = /Android|iPhone|iPad|iPod/i.test(ua);
    var lowMem = typeof facts.deviceMemory === 'number' && facts.deviceMemory <= 4;
    var lowCpu = typeof facts.hardwareConcurrency === 'number' && facts.hardwareConcurrency <= 8;
    if (mobile || lowMem || lowCpu) return 'Xenova/whisper-tiny';
    if (typeof facts.benchmarkMs === 'number' && facts.benchmarkMs > 2000) return 'Xenova/whisper-tiny';
    return 'Xenova/whisper-base';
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
    if (pending.length) log('transcribe processing queued');
    pending.forEach(function (item) {
      runTranscribe(pipe, item.audio, item.options).then(item.resolve, item.reject);
    });
  }

  function promptTokenIds(pipe, text) {
    if (!pipe || !pipe.tokenizer || !text) return null;
    try {
      var encoded = pipe.tokenizer(String(text).slice(0, 180), { add_special_tokens: false });
      var ids = encoded && encoded.input_ids;
      if (!ids) return null;
      if (ids.data) ids = Array.from(ids.data);
      else if (typeof ids.tolist === 'function') ids = ids.tolist();
      if (ids.length && Array.isArray(ids[0])) ids = ids[0];
      return ids.slice(0, 24);
    } catch (err) {
      log('prompt ids error ' + messageOf(err));
      return null;
    }
  }

  function decoderPrefix(pipe, language, promptIds) {
    var cfg = pipe && pipe.model && pipe.model.generation_config;
    if (!cfg) return null;
    var ids = [];
    if (cfg.decoder_start_token_id != null) ids.push(cfg.decoder_start_token_id);
    var code = language === 'tamil' || language === 'ta' ? 'ta' : 'en';
    if (cfg.lang_to_id) {
      var langId = cfg.lang_to_id['<|' + code + '|>'];
      if (langId != null) ids.push(langId);
    }
    if (cfg.task_to_id && cfg.task_to_id.transcribe != null) ids.push(cfg.task_to_id.transcribe);
    if (cfg.no_timestamps_token_id != null) ids.push(cfg.no_timestamps_token_id);
    (promptIds || []).forEach(function (id) { ids.push(id); });
    return ids;
  }

  function pickModel() {
    if (modelPicked) return;
    var nav = typeof navigator !== 'undefined' ? navigator : {};
    MODEL = chooseWhisperModel({
      ua: nav.userAgent || '',
      deviceMemory: nav.deviceMemory,
      hardwareConcurrency: nav.hardwareConcurrency
    });
    modelPicked = true;
    log('model choice ' + MODEL);
  }

  function armStall() {
    if (stallTimer) return;
    lastByteTime = Date.now();
    stallTimer = setInterval(function () {
      if (ready) {
        clearInterval(stallTimer);
        stallTimer = null;
        return;
      }
      if (Date.now() - lastByteTime < 45000) return;
      if (retries >= 3) {
        failMessage = 'Download stalled';
        log('model error ' + failMessage);
        emit('failed');
        return;
      }
      retries += 1;
      log('Slow network… retrying (' + retries + '/3)');
      emit('retrying');
      pipelinePromise = null;
      lastByteTime = Date.now();
      loadPipeline();
    }, 5000);
  }

  function benchmark(pipe) {
    var samples = new Float32Array(16000);
    var i;
    for (i = 0; i < samples.length; i++) samples[i] = Math.sin(i / 12) * 0.15;
    var started = Date.now();
    return pipe(samples, {
      language: 'english',
      task: 'transcribe',
      return_timestamps: false,
      max_new_tokens: 8,
      num_beams: 1
    }).then(function () {
      return Date.now() - started;
    }, function () {
      return Date.now() - started;
    });
  }

  function loadPipeline() {
    if (pipelinePromise) return pipelinePromise;
    pickModel();
    var gen = ++loadGen;
    log('model load start ' + MODEL);
    emit('loading');
    armStall();
    pipelinePromise = (async function () {
      var mod = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3/+esm');
      var runtime = configureRuntime(mod);
      var opts = { dtype: 'q8', progress_callback: onProgress, device: runtime.wasm ? 'wasm' : 'webgpu' };
      log('model device ' + opts.device + ' q8');
      try {
        return await mod.pipeline('automatic-speech-recognition', MODEL, opts);
      } catch (err) {
        if (opts.device === 'wasm') throw err;
        log('model webgpu error ' + messageOf(err) + ' — trying wasm');
        opts.device = 'wasm';
        return await mod.pipeline('automatic-speech-recognition', MODEL, opts);
      }
    })().then(function (pipe) {
      if (gen !== loadGen) return pipe;
      if (deferBenchmark) {
        benchmarkLater = true;
        ready = true;
        failed = false;
        failMessage = '';
        progress = 100;
        log('model ready, benchmark deferred');
        emit('ready');
        flushQueue(pipe);
        return pipe;
      }
      return benchmark(pipe).then(function (ms) {
        if (gen !== loadGen) return pipe;
        var expected = Math.max(1, Math.round(ms * 6 / 1000));
        log('benchmark no mic');
        log('benchmark 1s took ' + ms + 'ms, expected about ' + expected + 's for 6s speech');
        if (!switchedForSpeed && MODEL.indexOf('whisper-base') !== -1 && ms > 2000) {
          switchedForSpeed = true;
          log('benchmark slow, switching to whisper-tiny');
          MODEL = TINY;
          pipelinePromise = null;
          ready = false;
          return loadPipeline();
        }
        ready = true;
        failed = false;
        failMessage = '';
        progress = 100;
        loadedBytes = totalBytes || loadedBytes;
        log('model ready');
        emit('ready');
        flushQueue(pipe);
        return pipe;
      });
    }).catch(function (err) {
      if (gen !== loadGen) return null;
      failed = true;
      ready = false;
      failMessage = messageOf(err);
      pipelinePromise = null;
      log('model error ' + failMessage);
      emit('failed');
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
      logStats('audio before', samples);
      var out = resampleLinear(samples, rate, 16000);
      log('resample ok samples=' + out.length + ' sampleRate=16000');
      logStats('audio after', out);
      return out;
    }).catch(function (err) {
      try { ctx.close(); } catch (closeErr) { /* already closed */ }
      log('decode error ' + messageOf(err));
      throw err;
    });
  }

  function audioStats(samples) {
    var n = samples ? samples.length : 0;
    var peak = 0;
    var sum = 0;
    var nonzero = 0;
    var i;
    var value;
    for (i = 0; i < n; i++) {
      value = samples[i];
      if (value < 0) value = -value;
      if (value > peak) peak = value;
      if (value > 0.00001) nonzero += 1;
      sum += samples[i] * samples[i];
    }
    var rms = n ? Math.sqrt(sum / n) : 0;
    return {
      peak: peak,
      rms: rms,
      dbfs: rms > 0 ? 20 * Math.log(rms) / Math.LN10 : -100,
      nonzero: nonzero,
      fraction: n ? nonzero / n : 0,
      length: n
    };
  }

  function logStats(label, samples) {
    var stats = audioStats(samples);
    log(label + ' peak=' + stats.peak.toFixed(4) + ' rms=' + stats.dbfs.toFixed(1) + 'dBFS nonzero=' + (100 * stats.fraction).toFixed(1) + '% n=' + stats.length);
    return stats;
  }

  function frameRms(samples, start, end) {
    var sum = 0;
    var i;
    for (i = start; i < end; i++) sum += samples[i] * samples[i];
    return Math.sqrt(sum / Math.max(1, end - start));
  }

  function trimSilence(samples, rate) {
    rate = rate || 16000;
    var frame = Math.max(1, Math.round(rate * 0.03));
    var rmses = [];
    var i;
    for (i = 0; i + frame <= samples.length; i += frame) rmses.push(frameRms(samples, i, i + frame));
    if (!rmses.length) return samples.slice(0, Math.min(samples.length, Math.floor(rate * 6)));
    var sorted = rmses.slice().sort(function (a, b) { return a - b; });
    var floor = sorted[Math.floor(sorted.length * 0.2)] || 0;
    var thresh = floor > 0 ? floor * Math.pow(10, 10 / 20) : 0.01;
    var first = -1;
    var last = -1;
    for (i = 0; i < rmses.length; i++) {
      if (rmses[i] >= thresh) {
        if (first < 0) first = i;
        last = i;
      }
    }
    var cap = Math.min(samples.length, Math.floor(rate * 6));
    if (first < 0) return samples.slice(0, cap);
    var pad = Math.round(rate * 0.3);
    var start = Math.max(0, first * frame - pad);
    var end = Math.min(samples.length, (last + 1) * frame + pad);
    var voiced = Math.max(frame, (last - first + 1) * frame);
    var minKeep = Math.min(samples.length, Math.max(Math.floor(rate * 1), Math.floor(voiced * 0.5)));
    if (end - start < minKeep) {
      var mid = Math.floor((start + end) / 2);
      start = Math.max(0, mid - Math.floor(minKeep / 2));
      end = Math.min(samples.length, start + minKeep);
      start = Math.max(0, end - minKeep);
    }
    if (end - start < Math.floor(rate * 0.5)) return samples.slice(0, cap);
    if (end - start > cap) end = start + cap;
    return samples.slice(start, end);
  }

  function peakNormalize(samples) {
    var stats = audioStats(samples);
    if (!samples.length || stats.peak < 0.000001) return samples;
    var gain = Math.min(40, 0.9 / stats.peak);
    if (gain === 1) return samples;
    var out = new Float32Array(samples.length);
    var i;
    for (i = 0; i < samples.length; i++) {
      var value = samples[i] * gain;
      if (value > 1) value = 1;
      if (value < -1) value = -1;
      out[i] = value;
    }
    return out;
  }

  function conditionClip(samples, rate) {
    var clipped = trimSilence(samples, rate || 16000);
    var max = Math.floor((rate || 16000) * 6);
    if (clipped.length > max) clipped = clipped.slice(0, max);
    return peakNormalize(clipped);
  }

  function isHallucination(text) {
    var cleaned = String(text || '').toLowerCase();
    cleaned = cleaned.replace(/\[[^\]]*\]|\([^)]*\)/g, ' ');
    cleaned = cleaned.replace(/[.!?,:'"]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!cleaned) return /\[[^\]]+\]|\([^)]+\)/.test(String(text || ''));
    if (cleaned === 'laughing') return true;
    var bad = {
      'thank you': true,
      'thank you for watching': true,
      'thanks for watching': true,
      'thanks for listening': true,
      'you': true,
      'blank audio': true,
      'inaudible': true,
      'music': true,
      'silence': true,
      'bye': true,
      'goodbye': true,
      'subtitles by': true
    };
    return !!bad[cleaned];
  }

  var lastMeta = { quiet: false, peak: 0 };

  function prepare16k(audio) {
    var samples = audio && audio.samples;
    if (samples && samples.length) {
      var rate = audio.sampleRate || 16000;
      log('pcm start samples=' + samples.length + ' sampleRate=' + rate);
      logStats('audio before', samples);
      var out = resampleLinear(samples, rate, 16000);
      log('resample ok samples=' + out.length + ' sampleRate=16000');
      logStats('audio after', out);
      return Promise.resolve(finishClip(out));
    }
    var blob = audio && audio.blob ? audio.blob : audio;
    if (!blob || !blob.size) return Promise.reject(new Error('no audio samples'));
    return withTimeout(decodeBlob(blob), 8000, 'decode').then(finishClip);
  }

  function finishClip(samples) {
    var before = audioStats(samples);
    if (before.peak < 0.004) {
      log('Mic is very quiet');
      lastMeta = { quiet: true, peak: before.peak };
      return new Float32Array(0);
    }
    var ready = conditionClip(samples, 16000);
    logStats('audio trimmed', ready);
    if (!ready.length || ready.length < 1600) {
      lastMeta = { quiet: true, peak: before.peak };
      return new Float32Array(0);
    }
    lastMeta = { quiet: false, peak: before.peak };
    return ready;
  }

  function runTranscribe(pipe, audio, options) {
    var started = Date.now();
    var opts = options || {};
    return prepare16k(audio).then(function (samples) {
      if (lastMeta.quiet || !samples || samples.length < 1600) {
        log('skip transcribe no speech energy');
        return '';
      }
      var call = {
        language: opts.language || 'tamil',
        task: 'transcribe',
        return_timestamps: false,
        max_new_tokens: 32,
        num_beams: 1
      };
      log('transcribe start samples=' + samples.length + ' lang=' + call.language);
      var promptIds = promptTokenIds(pipe, opts.prompt);
      if (promptIds && promptIds.length) {
        var prefix = decoderPrefix(pipe, call.language, promptIds);
        if (prefix && prefix.length) {
          call.decoder_input_ids = prefix;
          log('prompt ids ' + promptIds.length);
        }
      }
      return withTimeout(pipe(samples, call), TRANSCRIBE_MS, 'transcribe').then(function (result) {
        var text = String(result && result.text || '').trim();
        var elapsed = Date.now() - started;
        log('transcribe ok ' + elapsed + 'ms "' + text + '"');
        if (elapsed > 8000 && MODEL === 'Xenova/whisper-base') {
          log('model slow ' + elapsed + 'ms, switching to whisper-tiny');
          MODEL = TINY;
          pipelinePromise = null;
          ready = false;
          warmUp();
        }
        if (isHallucination(text)) {
          log('hallucination ignored "' + text + '"');
          lastMeta.hallucination = true;
          return '';
        }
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
      log('transcribe requested ready=false queued');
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
      if (onSpeech && rmsOf(copy) >= 0.007) onSpeech();
    };
        source.connect(processor);
    processor.connect(mute);
    mute.connect(ctx.destination);
    if (liveCapture) {
      liveCapture.mute = mute;
      liveCapture.node = processor;
    }
    return function () {
      try { processor.disconnect(); } catch (err) { /* already stopped */ }
      try { mute.disconnect(); } catch (err) { /* already stopped */ }
    };
  }

  var liveCapture = null;

  function teardownGraph(record) {
    if (!record || record.torn) return Promise.resolve();
    record.torn = true;
    var states = [];
    if (record.stream && record.stream.getTracks && !record.keepStream) {
      record.stream.getTracks().forEach(function (track) {
        states.push(String(track.readyState || 'live'));
        try { track.stop(); } catch (err) { /* already stopped */ }
        states.push(String(track.readyState || 'ended'));
      });
    } else if (record.keepStream) {
      states.push('held');
    }
    try { if (record.stopProcessor) record.stopProcessor(); } catch (err) { /* already stopped */ }
    try { if (record.source) record.source.disconnect(); } catch (err) { /* already stopped */ }
    try { if (record.node) record.node.disconnect(); } catch (err) { /* already stopped */ }
    try { if (record.mute) record.mute.disconnect(); } catch (err) { /* already stopped */ }
    record.source = null;
    record.node = null;
    record.mute = null;
    var ctx = record.ctx;
    record.ctx = null;
    var done = Promise.resolve();
    if (ctx && typeof ctx.close === 'function' && ctx.state !== 'closed') {
      try { done = Promise.resolve(ctx.close()); } catch (err) { done = Promise.resolve(); }
    }
    return done.then(function () {
      log('mic released tracks=' + (states.join(',') || 'none'));
    }, function () {
      log('mic released tracks=' + (states.join(',') || 'none'));
    });
  }

  function closeAudio() {
    takePreRoll();
    var record = liveCapture;
    liveCapture = null;
    if (record) record.keepStream = false;
    return teardownGraph(record);
  }

  var preRollBuf = [];
  var preRollRate = 0;
  var preRollCap = 0;
  var preRollNode = null;
  var preRollMute = null;
  var preRollSource = null;
  var preRollCtx = null;

  function stopPreRoll() {
    try { if (preRollNode) preRollNode.disconnect(); } catch (e) {}
    try { if (preRollMute) preRollMute.disconnect(); } catch (e) {}
    try { if (preRollSource) preRollSource.disconnect(); } catch (e) {}
    preRollNode = null;
    preRollMute = null;
    preRollSource = null;
  }

  /* Keep only the pre-roll captured after the tutor's voice ended (so none of
     the tutor's own words reach Whisper), newest 400ms at most. */
  function sliceActivePreRoll(entries, sinceMs) {
    var out = [];
    var i;
    for (i = 0; i < (entries || []).length; i += 1) {
      var at = entries[i] && entries[i].at;
      if (typeof sinceMs === 'number' && typeof at === 'number' && at < sinceMs) continue;
      if (typeof sinceMs !== 'number') continue;
      out.push(entries[i]);
    }
    return out;
  }

  function takePreRoll(sinceMs) {
    stopPreRoll();
    var samples = sliceActivePreRoll(preRollBuf, sinceMs);
    var rate = preRollRate;
    preRollBuf = [];
    preRollRate = 0;
    preRollCap = 0;
    if (preRollCtx && preRollCtx !== (liveCapture && liveCapture.ctx)) {
      try { if (preRollCtx.state !== 'closed' && preRollCtx.close) preRollCtx.close(); } catch (e) {}
    }
    preRollCtx = null;
    return { samples: samples, sampleRate: rate };
  }

  function startPreRoll(stream) {
    if (!stream) return;
    stopPreRoll();
    if (preRollCtx) {
      try { if (preRollCtx.state !== 'closed' && preRollCtx.close) preRollCtx.close(); } catch (e) {}
      preRollCtx = null;
    }
    preRollBuf = [];
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      preRollCtx = ctx;
      if (ctx.state === 'suspended' && ctx.resume) ctx.resume();
      preRollSource = ctx.createMediaStreamSource(stream);
      var proc = ctx.createScriptProcessor(2048, 1, 1);
      var mute = ctx.createGain();
      mute.gain.value = 0;
      preRollRate = ctx.sampleRate;
      preRollCap = Math.round(preRollRate * 0.4);
      proc.onaudioprocess = function (ev) {
        if (!preRollCap) return;
        var raw = ev.inputBuffer.getChannelData(0);
        var copy = new Float32Array(raw.length);
        copy.set(raw);
        copy.at = Date.now();
        preRollBuf.push(copy);
        var total = 0;
        var i;
        for (i = 0; i < preRollBuf.length; i += 1) total += preRollBuf[i].length;
        while (total > preRollCap && preRollBuf.length > 1) {
          total -= preRollBuf[0].length;
          preRollBuf.shift();
        }
      };
      preRollSource.connect(proc);
      proc.connect(mute);
      mute.connect(ctx.destination);
      preRollNode = proc;
      preRollMute = mute;
    } catch (err) {
      stopPreRoll();
      preRollBuf = [];
    }
  }

  function prependPreRoll(chunks, rate, taken) {
    if (!taken.samples || !taken.samples.length) return chunks;
    var rolled = concatFloats(taken.samples);
    if (!rolled || !rolled.length) return chunks;
    if (taken.sampleRate && rate && Math.abs(taken.sampleRate - rate) > 40) {
      rolled = resampleLinear(rolled, taken.sampleRate, rate);
    }
    var out = [rolled];
    var i;
    for (i = 0; i < chunks.length; i += 1) out.push(chunks[i]);
    return out;
  }

  function startPcmCapture(stream, onSpeech, opts) {
    var AC = window.AudioContext || window.webkitAudioContext;
    var chunks = [];
    var ctx = null;
    var source = null;
    var stopProcessor = function () {};
    var recorder = startMediaRecorder(stream);
    /* Freeze the pre-roll NOW and stop its rolling buffer. Left running it
       keeps the LAST 400ms of the answer, and prepending that at the end
       played the end of the answer twice ("Chennai Chennai"). */
    var preRoll = (opts && typeof opts.preRollSince === 'number')
      ? takePreRoll(opts.preRollSince)
      : (takePreRoll(), { samples: [], sampleRate: 0 });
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
    liveCapture = {
      stream: stream,
      ctx: ctx,
      source: null,
      node: null,
      mute: null,
      stopProcessor: function () {},
      torn: false,
      keepStream: !!(opts && opts.keepStream)
    };
    var sampleRate = ctx.sampleRate || 48000;
    log('pcm capture start sampleRate=' + sampleRate + ' ctx.state=' + ctx.state);
    var workletReady = false;
    var usingScript = false;
    function armProcessor() {
      if (workletReady || usingScript || !source) return;
      usingScript = true;
      stopProcessor = startScriptProcessor(ctx, source, chunks, onSpeech);
      if (liveCapture) liveCapture.stopProcessor = stopProcessor;
      log('pcm script processor connected source->processor->mute->destination');
    }
    function connectGraph() {
      log('pcm ctx.state=' + ctx.state);
      source = ctx.createMediaStreamSource(stream);
      if (liveCapture) liveCapture.source = source;
      if (!(ctx.audioWorklet && typeof ctx.audioWorklet.addModule === 'function')) {
        armProcessor();
        return;
      }
      var code = [
        'class PcmProcessor extends AudioWorkletProcessor {',
        '  process(inputs) {',
        '    var channels = inputs[0] || [];',
        '    var best = null;',
        '    var bestPeak = 0;',
        '    var c, i, a, peak, ch;',
        '    for (c = 0; c < channels.length; c++) {',
        '      ch = channels[c];',
        '      if (!ch || !ch.length) continue;',
        '      peak = 0;',
        '      for (i = 0; i < ch.length; i++) {',
        '        a = ch[i] < 0 ? -ch[i] : ch[i];',
        '        if (a > peak) peak = a;',
        '      }',
        '      if (!best || peak > bestPeak) { best = ch; bestPeak = peak; }',
        '    }',
        '    if (best && best.length) {',
        '      var copy = new Float32Array(best.length);',
        '      copy.set(best);',
        '      this.port.postMessage(copy);',
        '    }',
        '    return true;',
        '  }',
        '}',
        "registerProcessor('pcm-processor', PcmProcessor);"
      ].join('\n');
      var url = URL.createObjectURL(new Blob([code], { type: 'application/javascript' }));
      ctx.audioWorklet.addModule(url).then(function () {
        if (workletReady || !source) return;
        if (usingScript) {
          stopProcessor();
          usingScript = false;
        }
        var node = new AudioWorkletNode(ctx, 'pcm-processor');
        node.port.onmessage = function (event) {
          var incoming = event.data;
          if (!(incoming && incoming.length)) return;
          var copy = new Float32Array(incoming.length);
          copy.set(incoming);
          chunks.push(copy);
          if (onSpeech && rmsOf(copy) >= 0.007) onSpeech();
        };
        var mute = ctx.createGain();
        mute.gain.value = 0;
        source.connect(node);
        node.connect(mute);
        mute.connect(ctx.destination);
        workletReady = true;
        if (liveCapture) {
          liveCapture.node = node;
          liveCapture.mute = mute;
        }
        stopProcessor = function () {
          try { node.port.onmessage = null; } catch (err) { /* already stopped */ }
          try { node.disconnect(); } catch (err) { /* already stopped */ }
          try { mute.disconnect(); } catch (err) { /* already stopped */ }
        };
        if (liveCapture) liveCapture.stopProcessor = stopProcessor;
        log('pcm worklet connected source->node->mute->destination ctx.state=' + ctx.state);
        URL.revokeObjectURL(url);
      }).catch(function (err) {
        log('pcm worklet error ' + messageOf(err));
        armProcessor();
      });
      setTimeout(function () {
        if (!workletReady) armProcessor();
      }, 700);
    }
    var resume = ctx.resume ? ctx.resume() : Promise.resolve();
    Promise.resolve(resume).then(connectGraph, function (err) {
      log('pcm resume error ' + messageOf(err));
      connectGraph();
    });
    return {
      stop: function () {
        chunks = prependPreRoll(chunks, sampleRate, preRoll);
        var samples = concatFloats(chunks);
        var rate = sampleRate;
        log('pcm stop samples=' + samples.length + ' sampleRate=' + rate + ' preroll=' + (preRoll.samples ? preRoll.samples.length : 0));
        if (liveCapture) liveCapture.stopProcessor = stopProcessor;
        var record = liveCapture;
        liveCapture = null;
        return teardownGraph(record).then(function () {
          return recorder.stop();
        }).then(function (blob) {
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
    bytes: function () { return { loaded: loadedBytes, total: totalBytes, pct: progress }; },
    chooseWhisperModel: chooseWhisperModel,
    trimSilence: function (samples, rate) { return trimSilence(samples, rate); },
    modelName: function () { return MODEL; },
    lastError: function () { return failMessage; },
    setLogger: function (fn) { logger = typeof fn === 'function' ? fn : function () {}; },
    resampleTo16k: function (samples, fromRate) { return resampleLinear(samples, fromRate, 16000); },
    audioStats: audioStats,
    conditionClip: function (samples, rate) { return conditionClip(samples, rate || 16000); },
    isHallucination: isHallucination,
    lastMeta: function () { return lastMeta; },
    transcribe: transcribe,
    startPcmCapture: startPcmCapture,
    startPreRoll: startPreRoll,
    stopPreRoll: stopPreRoll,
    takePreRoll: takePreRoll,
    sliceActivePreRoll: sliceActivePreRoll,
    closeAudio: closeAudio,
    deferBenchmark: function () { deferBenchmark = true; },
    runDeferredBenchmark: function () {
      if (!benchmarkLater) return Promise.resolve();
      benchmarkLater = false;
      deferBenchmark = false;
      return loadPipeline().then(function (pipe) { return benchmark(pipe); }).then(function (ms) {
        log('benchmark no mic');
        log('benchmark 1s took ' + ms + 'ms');
        return ms;
      });
    },
    retryLoad: function () {
      failed = false;
      failMessage = '';
      if (!pipelinePromise) return loadPipeline();
      return pipelinePromise;
    }
  };
  root.TVTWhisper = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
