'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');

const root = path.join(__dirname, '..');
const { createServer } = require('../server.js');

test('TVTStore persists and restores whisperCached across reloads', function () {
  const bag = {};
  const prevStorage = globalThis.localStorage;
  globalThis.localStorage = {
    getItem(k) { return Object.prototype.hasOwnProperty.call(bag, k) ? bag[k] : null; },
    setItem(k, v) { bag[k] = String(v); }
  };
  try {
    delete require.cache[require.resolve('../js/store.js')];
    require('../js/store.js');
    const store = globalThis.TVTStore;
    assert.equal(store.blank().whisperCached, false);
    const data = store.blank();
    data.lang = 'ta';
    data.whisperCached = true;
    store.save(data);
    const loaded = store.load();
    assert.equal(loaded.whisperCached, true);
    assert.equal(loaded.lang, 'ta');
  } finally {
    if (prevStorage === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = prevStorage;
  }
});

test('server.js HEAD requests to JSON/404 endpoints return headers with an empty body', async function () {
  const srv = createServer();
  await new Promise(function (resolve) { srv.listen(0, '127.0.0.1', resolve); });
  const port = srv.address().port;
  try {
    const res = await new Promise(function (resolve, reject) {
      const req = http.request({ host: '127.0.0.1', port, method: 'HEAD', path: '/does-not-exist' }, function (r) {
        const chunks = [];
        r.on('data', function (c) { chunks.push(c); });
        r.on('end', function () { resolve({ status: r.statusCode, body: Buffer.concat(chunks) }); });
      });
      req.on('error', reject);
      req.end();
    });
    assert.equal(res.status, 404);
    assert.equal(res.body.length, 0);
  } finally {
    await new Promise(function (resolve) { srv.close(resolve); });
  }
});

test('app.js guards early start, restores alert banners, clears tipTimer, and clarifies recap stars', function () {
  const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  const css = fs.readFileSync(path.join(root, 'css/styles.css'), 'utf8');
  assert.match(app, /function locateLesson\(id\) \{\s*if \(!state\.content \|\| !state\.content\.classes\) return null;/);
  assert.match(app, /if \(!state\.content\) \{\s*state\.pendingStart = true;/);
  assert.match(app, /if \(state\.pendingStart && state\.content\) \{\s*startLesson\(\);/);
  assert.match(app, /if \(state\.view !== 'gate' && state\.tipTimer\) \{\s*clearInterval\(state\.tipTimer\);/);
  assert.match(app, /function afterRender\(\) \{[\s\S]*?showVoiceBanner\(\);[\s\S]*?showMicMessage\(state\.micProblemKind\);/);
  assert.match(app, /function playSummary\(\) \{\s*if \(!state\.recap \|\| state\.recap\.playing\) return;/);
  /* the parent summary moved from app.js buildSummary into coach.js parentReport; same stars-out-of-max wording */
  const coachSrc = fs.readFileSync(path.join(root, 'js/coach.js'), 'utf8');
  assert.match(coachSrc, /Stars ' \+ starSum \+ ' out of ' \+ maxStars/);
  assert.match(app, /TVTCoach\.parentReport\(/);
  assert.match(css, /\.btn-secondary\.is-on/);
});

test('desktop Chrome voice fixes: no competing meter stream, prearm resets patience/echo, and Whisper captures pre-roll at start', function () {
  const app = fs.readFileSync(path.join(root, 'js/app.js'), 'utf8');
  const whisper = fs.readFileSync(path.join(root, 'js/whisper.js'), 'utf8');
  // Meter only opens a second getUserMedia stream if ?meter=1 is explicitly requested
  assert.match(app, /if \(!isDesktop\(\) \|\| !state\.micGranted \|\| !meterExtraWanted\(\)\) return;/);
  // Tutor speech during pre-arming cannot trip heardSpeech or resultStallTimer
  assert.match(app, /rec\.onspeechstart = function \(\) \{\s*if \(state\.tutorSpeaking\)/);
  // Echo rejection also clears heardSpeech and resultStallTimer
  assert.match(app, /function rejectEcho\(text\) \{[\s\S]*?state\.heardSpeech = false;[\s\S]*?clearTimeout\(state\.resultStallTimer\)/);
  // Pre-armed sayThenListen refreshes turnOpenedAt and arms patience
  assert.match(app, /if \(state\.prearmed && \(state\.recRunning \|\| state\.holding \|\| state\.micLive\)\) \{[\s\S]*?state\.turnOpenedAt = Date\.now\(\);[\s\S]*?armPatience\(\);/);
  // Whisper takes pre-roll when capture starts, not at stop
  assert.match(whisper, /function startPcmCapture\(stream, onSpeech, opts\) \{[\s\S]*?var preRoll = takePreRoll\(\);[\s\S]*?prependPreRoll\(chunks, sampleRate, preRoll\)/);
  // Desktop Chrome speechstart-without-transcript falls back to Whisper when ready
  const listen = require('../js/listen.js');
  assert.equal(listen.speechResultStallAction({
    desktop: true, holding: true, heardSpeech: true, gotResult: false, userDone: false, graded: false, flipped: true, whisperReady: true
  }), 'whisper');
  assert.match(app, /speech without transcript again -> whisper/);
  // Start screen only shows 100% once Whisper is actually ready
  assert.doesNotMatch(app, /gateOptimistic/);
  // Whisper capture has max-duration safety cap and patience finish so it never hangs
  assert.match(app, /whisper max-duration -> finish/);
  assert.match(app, /whisper patience -> finish/);
});
