'use strict';
/* Build u: Avvai's brain. Level 0 (keyword intents) and Level 1 (sentence embeddings) with a MOCKED model. */
const test = require('node:test');
const assert = require('node:assert/strict');
const { skip, sleep, launch } = require('./browser-kit.js');
const Brain = require('../js/avvai-brain.js');
const content = require('../data/content.json');

/* a tiny deterministic "embedding": hashed bag of words, 64 dims, normalised */
function mockSource() {
  return '(' + function () {
    window.__avvaiTransformers = {
      env: { backends: { onnx: { wasm: {} } } },
      pipeline: async function () {
        window.__mockLoads = (window.__mockLoads || 0) + 1;
        return async function (texts) {
          await new Promise(function (r) { setTimeout(r, window.__mockDelay || 0); });
          window.__mockCalls = (window.__mockCalls || 0) + 1;
          var D = 1024, data = new Float32Array(texts.length * D);
          texts.forEach(function (t, i) {
            (String(t).toLowerCase().match(/[a-z0-9]+/g) || []).forEach(function (w) {
              if (w.length < 3) return;
              var h = 7; for (var c = 0; c < w.length; c++) h = (h * 31 + w.charCodeAt(c)) % D;
              data[i * D + h] += 1;
            });
            var n = 0, k; for (k = 0; k < D; k++) n += data[i * D + k] * data[i * D + k];
            n = Math.sqrt(n) || 1; for (k = 0; k < D; k++) data[i * D + k] /= n;
          });
          return { data: data, dims: [texts.length, D] };
        };
      }
    };
  }.toString() + ')();';
}
const nodeMock = {
  env: { backends: { onnx: { wasm: {} } } },
  pipeline: async () => async (texts) => {
    const D = 1024, data = new Float32Array(texts.length * D);
    texts.forEach((t, i) => {
      (String(t).toLowerCase().match(/[a-z0-9]+/g) || []).forEach((w) => { if (w.length < 3) return; let h = 7; for (const c of w) h = (h * 31 + c.charCodeAt(0)) % D; data[i * D + h] += 1; });
      let n = 0; for (let k = 0; k < D; k++) n += data[i * D + k] ** 2; n = Math.sqrt(n) || 1; for (let k = 0; k < D; k++) data[i * D + k] /= n;
    });
    return { data, dims: [texts.length, D] };
  }
};

/* ---------- Level 0 ---------- */
const INTENT_CASES = {
  greet: ['hello', 'hi avvai', 'வணக்கம்', 'vanakkam'],
  who: ['who are you', 'நீ யார்', 'nee yaar', 'what is your name'],
  bored: ['I am bored', 'நான் சோர்வாக இருக்கேன்', 'enakku bore adikuthu', 'I am tired'],
  confused: ["I don't understand", 'எனக்கு புரியல', 'enakku puriyala', 'too hard'],
  fact: ['tell me a fact', 'ஒரு தகவல் சொல்', 'oru thagaval sollu'],
  quiz: ['quiz me', 'என்னை சோதி', 'kelvi kelu'],
  progress: ['my progress', 'என் முன்னேற்றம்', 'munnetram'],
  thanks: ['thank you', 'நன்றி', 'nandri'],
  bye: ['bye', 'goodbye', 'poitu varen'],
  open: ['open civics', 'குடிமையியல் திற', 'varalaru', 'show me geography']
};
test('Level 0: every intent in English, Tamil script and Tanglish', () => {
  Object.keys(INTENT_CASES).forEach((id) => INTENT_CASES[id].forEach((t) => {
    const r = Brain.intentOf(t);
    assert.ok(r && r.id === id, t + ' -> ' + JSON.stringify(r) + ' (want ' + id + ')');
  }));
  assert.equal(Brain.intentOf('zebra quantum banana'), null);
});
test('Level 0: replies are warm, at most 2 sentences, end with a follow-up question, in both languages', () => {
  ['greet', 'who', 'bored', 'confused', 'quiz', 'progress', 'thanks', 'bye', 'help', 'open', 'unsure', 'later'].forEach((id) => {
    ['en', 'ta'].forEach((lang) => {
      const r = Brain.replyFor(id, lang, { subject: 'Civics' });
      const text = r[lang];
      assert.ok(text.trim().endsWith('?'), id + ' ' + lang + ' ends with a question: ' + text);
      assert.ok((text.match(/[.!?]/g) || []).length <= 2, id + ' ' + lang + ' has at most 2 sentences: ' + text);
      assert.equal(r.lang, lang);
    });
  });
  assert.match(Brain.replyFor('unsure', 'en').en, /not sure.*lesson/i);
});
test('reply language follows the language spoken: Tamil script gets Tamil, English gets English', async () => {
  const a = await Brain.respond('நான் சோர்வாக இருக்கேன்', { lang: 'en' });
  assert.equal(a.reply.lang, 'ta'); assert.match(a.reply.ta, /[\u0B80-\u0BFF]/);
  const b = await Brain.respond('I am bored', { lang: 'ta' });
  assert.equal(b.reply.lang, 'en');
});
test('facts come from the lesson answers, never invented', async () => {
  const ps = Brain.buildPassages(content);
  assert.ok(ps.length > 100);
  const r = await Brain.respond('tell me a fact', { lang: 'en', passages: ps });
  const text = r.reply.en;
  const body = text.split(': ').slice(1).join(': ').replace(/ Would you like another fact\?$/, '');
  assert.ok(ps.some((p) => p.a.replace(/\s+/g, ' ').indexOf(body.replace(/…$/, '').slice(0, 30)) >= 0), 'fact text is in a lesson answer: ' + body);
});

/* ---------- Level 1 with a mocked model ---------- */
test('Level 1 (mock): precomputed vectors round-trip, the threshold answers and falls back honestly', async () => {
  const ps = Brain.buildPassages(content);
  await Brain.loadLevel1({ transformers: nodeMock, modelBase: '', modelId: 'mock' });
  assert.equal(Brain.level1.state, 'ready');
  await Brain.prepare(ps, null);
  assert.equal(Brain.level1.precomputed, false);
  const hit = await Brain.respond('what is human right', { lang: 'en', passages: ps });
  assert.equal(hit.intent, 'answer'); assert.ok(hit.score >= Brain.THRESHOLD, 'score ' + hit.score);
  assert.match(hit.reply.en, /\?$/);
  const miss = await Brain.respond('zebra quantum banana', { lang: 'en', passages: ps });
  assert.equal(miss.intent, 'unsure'); assert.match(miss.reply.en, /not sure.*lesson/i);
  const strict = await Brain.respond('what is human right', { lang: 'en', passages: ps, threshold: 0.99 });
  assert.equal(strict.intent, 'unsure', 'below the threshold: honest fallback');
  /* the shipped precomputed file matches the content and is small */
  const pre = require('../data/avvai-embeddings.json');
  assert.equal(pre.sig, Brain.signature(ps)); assert.equal(pre.count, ps.length);
  assert.ok(JSON.stringify(pre).length < 400000, 'embeddings JSON is small');
  const vecs = Brain.decodeVectors(pre.b64, pre.count, pre.dim);
  let n = 0; for (let i = 0; i < pre.dim; i++) n += vecs[i] * vecs[i];
  assert.ok(Math.abs(Math.sqrt(n) - 1) < 0.05, 'unit-ish vectors');
});

const STUB_WHISPER = 'window.TVTWhisper = { MODEL: "stub", isReady: function () { return true; }, hasFailed: function () { return false; }, progress: function () { return 100; }, bytes: function () { return { loaded: 1, total: 1, pct: 100 }; }, warmUp: function () { return Promise.resolve(); }, closeAudio: function () {}, startPreRoll: function () {}, stopPreRoll: function () {}, startPcmCapture: function () { return Promise.reject(new Error("stub")); }, transcribe: function () { return Promise.reject(new Error("stub")); }, isHallucination: function () { return false; }, lastMeta: function () { return null; }, retryLoad: function () { return Promise.resolve(); }, setLogger: function () {}, deferBenchmark: function () {}, runDeferredBenchmark: function () { return Promise.resolve(0); } };';

/* ---------- in the browser ---------- */
async function boot(q, opts) {
  opts = opts || {};
  const s = await launch(opts.w || 1280, opts.h || 800, q || '');
  /* serve a tiny stand-in for whisper.js: the real model takes ~25 s to load per launch, and these tests
     never use Whisper. The stub reports ready at once so the loading screen hands over to Subjects. */
  await s.page.setRequestInterception(true);
  s.page.on('request', (req) => {
    if (/\/js\/whisper\.js/.test(req.url())) {
      req.respond({ status: 200, contentType: 'text/javascript', body: STUB_WHISPER });
    } else req.continue();
  });
  await s.page.evaluateOnNewDocument(mockSource());
  if (opts.pre) await s.page.evaluateOnNewDocument(opts.pre);
  await s.page.reload({ waitUntil: 'load' });
  /* no need to wait for the Whisper model here: it alone costs ~25 s per launch */
  await s.waitFor(() => typeof state !== 'undefined' && !!state.content && state.view === 'subjects', 60000); await sleep(1200);
  await s.page.evaluate(() => { window.__spoken = []; const o = TVTSpeech.speak; TVTSpeech.speak = function (r) { window.__spoken.push({ lang: r.lang, text: r[r.lang] }); return o.apply(TVTSpeech, arguments); }; });
  return s;
}
const openTalk = async (s) => { await s.page.evaluate(() => document.getElementById('talk-btn').click()); await sleep(600); };
const type = async (s, t, ms) => { await s.page.evaluate((x) => { document.getElementById('talk-input').value = x; document.getElementById('talk-form').requestSubmit(); }, t); await sleep(ms || 1200); };
const lastLine = (s) => s.page.evaluate(() => { const l = document.querySelectorAll('#avvai-talk .talk-line.is-avvai'); return l.length ? l[l.length - 1].textContent : ''; });






