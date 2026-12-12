/* Build u: Avvai's on-device conversation brain.
   Level 0 (no download): intent and keyword matcher for Tamil script, Tanglish and English, with replies written by us.
   Level 1 (optional, ~23 MB, loaded in the background): all-MiniLM-L6-v2 sentence embeddings (quantized) via transformers.js,
   used to find the lesson passage that answers a subject question. No API key, no server of ours. */
(function (root) {
  'use strict';

  function norm(t) {
    return String(t || '').toLowerCase().normalize('NFC').replace(/[.,!?;:"“”'’]/g, ' ').replace(/\s+/g, ' ').trim();
  }
  var TAMIL = /[\u0B80-\u0BFF]/;

  /* ---------- Level 0: intents ---------- */
  var INTENTS = [
    /* build ad1: small talk. These sit first so "good morning" is a greeting, never a subject or a lesson. */
    { id: 'timegreet', re: /\b(good (morning|afternoon|evening)|gud (morning|afternoon|evening)|good day)\b|காலை வணக்கம்|மதிய வணக்கம்|மாலை வணக்கம்|மத்தியான வணக்கம்|காலை வணக்கம்|kaalai vanakkam|kalai vanakkam|madhiya vanakkam|mathiya vanakkam|maalai vanakkam/ },
    { id: 'how_are_you', re: /\b(how are you|how r u|how are u|how re you|how do you do|how you doing|how s it going|hows it going)\b|எப்படி இருக்கீங்க|எப்படி இருக்கிறீர்கள்|எப்படி இருக்க|எப்படி இருக்கீங்க|eppadi irukka|eppadi irukeenga|eppadi irukkinga|eppadi irukkeenga|eppadi irukeega|eppadi irukinga/ },
    { id: 'im_fine', re: /^(i m fine|i am fine|i m good|i am good|i m okay|i am okay|fine|im fine|fine thanks|i m doing well|all good)\b|நல்லா இருக்கேன்|நன்றாக இருக்கிறேன்|நல்லா இருக்கேன்|நலம்|nalla irukken|nalla irukken|nalla irukkaen|nalla iruken|nalla irukkane/ },
    { id: 'whats_up', re: /\b(what s up|whats up|wassup|sup|what is up|what s happening)\b|என்ன விசேஷம்|என்ன புது|என்ன செய்தி|enna visesham|enna vishesham|enna puthusu|enna newsu/ },
    { id: 'who', re: /\b(who are you|what are you|what is your name|what s your name|your name|introduce yourself)\b|யார் நீ|நீ யார்|நீங்க யார்|உன் பெயர்|உங்கள் பெயர்|yaar nee|nee yaar|un per|unga per/ },
    { id: 'greet', re: /^(hi|hello|hey|hai|vanakkam|vanakam)\b|வணக்கம்|ஹலோ|ஹாய்|ஹாய்/ },
    { id: 'bored', re: /\b(bored|boring|tired|sleepy|exhausted|lazy)\b|சோர்வ|சலிப்பா|சலிப்பு|அலுப்பா|அலுப்பு|தூக்கம்|bore adik|sova|sorva|aluppa|salippa/ },
    { id: 'confused', re: /\b(don t understand|do not understand|dont understand|didn t understand|not understand|confused|don t get it|dont get it|explain again|too hard|difficult)\b|புரியல|புரியவில்லை|புரியலே|குழப்ப|கஷ்டமா|puriyala|puriyalae|purila|kashtama/ },
    { id: 'fact', re: /\b(tell me a fact|a fact|fun fact|tell me something|something interesting|did you know)\b|ஒரு தகவல்|சுவாரஸ்ய|தகவல் சொல்|oru thagaval|thagaval sollu/ },
    { id: 'quiz', re: /\b(quiz me|ask me|quiz|test me|ask me a question)\b|கேள்வி கேள்|வினாடி வினா|என்னை சோதி|kelvi kelu|kelvi kel/ },
    { id: 'progress', re: /\b(my progress|progress|my score|how am i doing|my stars)\b|முன்னேற்ற|munnetram|munnetra/ },
    { id: 'thanks', re: /\b(thank you|thanks|thank u|thankyou)\b|நன்றி|nandri/ },
    { id: 'bye', re: /\b(bye|goodbye|good bye|see you|see ya|good night)\b|போய்ட்டு வரேன்|பிரியாவிடை|சென்று வருகிறேன்|poyitu varen|poitu varen/ },
    { id: 'help', re: /\b(help|what can you do|what can i say)\b|உதவி|என்ன செய்யலாம்|udhavi/ }
  ];
  var SUBJECTS = [
    { id: 'History', re: /\bhistory\b|வரலாறு|வரலாற்று|varalaru|varalaaru/ },
    { id: 'Geography', re: /\bgeography\b|புவியியல்|புவி|puviyiyal|puvi/ },
    { id: 'Civics', re: /\bcivics?\b|குடிமையியல்|குடிமை|kudimai/ },
    { id: 'Economics', re: /\beconomics?\b|பொருளியல்|poruliyal|poruliaal/ }
  ];
  function subjectIn(t) {
    for (var i = 0; i < SUBJECTS.length; i++) if (SUBJECTS[i].re.test(t)) return SUBJECTS[i].id;
    return '';
  }
  function intentOf(text) {
    var t = norm(text);
    if (!t) return null;
    var open = /\b(open|go to|goto|start|show|take me to|study)\b|திற|போக|காட்டு|படிக்க|thira|pogalam|kaatu/.test(t);
    var sub = subjectIn(t);
    if (sub && (open || t.split(' ').length <= 2)) return { id: 'open', subject: sub };
    for (var i = 0; i < INTENTS.length; i++) if (INTENTS[i].re.test(t)) return { id: INTENTS[i].id };
    if (sub) return { id: 'open', subject: sub };
    return null;
  }

  /* replies: warm, at most 2 sentences, each ending with a follow-up question */
  var R = {
    greet: { en: 'Hello, I am your teacher! What would you like to learn today?', ta: 'வணக்கம், நான் உங்கள் ஆசிரியர்! இன்று எதைப் படிக்க விரும்புகிறீர்கள்?' },
    how_are_you: { en: 'I am doing great, thank you for asking! Shall we learn something?', ta: 'நான் நன்றாக இருக்கிறேன், கேட்டதற்கு நன்றி! ஏதாவது கற்றுக்கொள்ளலாமா?' },
    im_fine: { en: 'Glad to hear that! Shall we start with a subject?', ta: 'கேட்க மகிழ்ச்சி! ஒரு பாடத்துடன் தொடங்கலாமா?' },
    whats_up: { en: 'All good here, ready to study with you! Which subject shall we open?', ta: 'இங்கே எல்லாம் நன்றாக இருக்கிறது, உங்களுடன் படிக்கத் தயார்! எந்தப் பாடத்தைத் திறக்கலாம்?' },
    timegreet: { en: '{g}! Shall we learn something?', ta: '{g}! ஏதாவது கற்றுக்கொள்ளலாமா?' },
    who: { en: 'I am your teacher, here to help you study. Shall we study a subject together?', ta: 'நான் உங்கள் ஆசிரியர், நீங்கள் படிக்க உதவுகிறேன். நாம் சேர்ந்து ஒரு பாடத்தைப் படிக்கலாமா?' },
    bored: { en: 'That is okay, everyone feels bored sometimes. Shall we play a quick quiz or hear a fun fact?', ta: 'பரவாயில்லை, சில நேரம் சலிப்பாக இருக்கும். ஒரு சிறிய வினாடி வினா விளையாடலாமா, அல்லது ஒரு சுவாரஸ்ய தகவல் கேட்கலாமா?' },
    confused: { en: 'No problem, we can go slowly, one idea at a time. Shall I open the lesson so we can look at it together?', ta: 'பரவாயில்லை, மெதுவாக, ஒவ்வொன்றாகப் பார்க்கலாம். பாடத்தைத் திறந்து சேர்ந்து பார்க்கலாமா?' },
    quiz: { en: 'Sure, let us have a quiz! Which subject should I pick the questions from?', ta: 'சரி, வினாடி வினா வைக்கலாம்! எந்தப் பாடத்திலிருந்து கேள்விகள் கேட்கட்டும்?' },
    progress: { en: 'Let us look at how far you have come. Shall I open My progress?', ta: 'நீங்கள் எவ்வளவு படித்திருக்கிறீர்கள் என்று பார்க்கலாம். என் முன்னேற்றத்தைத் திறக்கட்டுமா?' },
    thanks: { en: 'You are welcome! What shall we do next?', ta: 'மகிழ்ச்சி! அடுத்து என்ன செய்யலாம்?' },
    bye: { en: 'Bye, you did well today! Shall we continue next time?', ta: 'போய்ட்டு வாங்க, இன்று நன்றாகப் படித்தீர்கள்! அடுத்த முறை தொடரலாமா?' },
    help: { en: 'You can ask me to open a subject, tell a fact, quiz you, or show your progress. What would you like?', ta: 'ஒரு பாடத்தைத் திறக்க, தகவல் சொல்ல, வினாடி வினா கேட்க, அல்லது முன்னேற்றத்தைக் காட்ட என்னிடம் சொல்லலாம். என்ன வேண்டும்?' },
    open: { en: 'Sure, let us open {s}. Shall I start it now?', ta: 'சரி, {s} பாடத்தைத் திறக்கலாம். இப்போது தொடங்கட்டுமா?' },
    unsure: { en: 'I am not sure, let us look at it in the lesson. Shall I open the lesson for you?', ta: 'எனக்கு உறுதியாகத் தெரியவில்லை, பாடத்தில் பார்க்கலாம். பாடத்தைத் திறக்கட்டுமா?' },
    later: { en: 'Let us try that in a moment. Shall we look at a lesson meanwhile?', ta: 'சிறிது நேரத்தில் முயற்சி செய்யலாம். அதற்குள் ஒரு பாடத்தைப் பார்க்கலாமா?' },
    found: { en: '{a} Shall I open the {s} lesson to read more?', ta: '{a} மேலும் படிக்க {s} பாடத்தைத் திறக்கட்டுமா?' }
  };
  var YES = /^(yes|yeah|yep|yup|ok|okay|sure|please|go ahead|do it|open it|start it)\b|ஆம்|ஆமா|சரி|ஓகே|aama|aamam|sari|seri/;
  var SUBJ_TA = { History: 'வரலாறு', Geography: 'புவியியல்', Civics: 'குடிமையியல்', Economics: 'பொருளியல்' };

  function replyFor(intent, lang, extra) {
    var L = lang === 'ta' ? 'ta' : 'en';
    var r = R[intent] || R.unsure;
    var s = extra && extra.subject ? (L === 'ta' ? SUBJ_TA[extra.subject] || extra.subject : extra.subject) : '';
    var hr = (extra && typeof extra.hour === 'number') ? extra.hour : new Date().getHours();
    var gi = hr < 12 ? 0 : (hr < 17 ? 1 : 2);
    var gEn = ['Good morning', 'Good afternoon', 'Good evening'][gi];
    var gTa = ['\u0B95\u0BBE\u0BB2\u0BC8 \u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD', '\u0BAE\u0BA4\u0BBF\u0BAF \u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD', '\u0BAE\u0BBE\u0BB2\u0BC8 \u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD'][gi];
    return { en: r.en.replace('{g}', gEn).replace('{s}', extra && extra.subject || '').replace('{a}', extra && extra.answer || ''),
      ta: r.ta.replace('{g}', gTa).replace('{s}', s).replace('{a}', extra && (extra.answerTa || extra.answer) || ''), lang: L };
  }

  /* ---------- facts: taken from the lesson answers themselves (never invented) ---------- */
  function shorten(text, maxSentences) {
    var s = String(text || '').replace(/\s+/g, ' ').trim();
    var safe = s.replace(/\b([A-Z])\.\s*(?=[A-Z]\b)/g, '$1\u0001').replace(/\b(Dr|Mr|Mrs|St|No|vs|etc)\./g, '$1\u0001');
    var parts = (safe.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [safe]).map(function (x) { return x.replace(/\u0001/g, '.'); });
    var out = parts.slice(0, maxSentences || 2).join(' ').trim();
    if (out.length > 260) out = out.slice(0, 257).replace(/\s+\S*$/, '') + '…';
    return out;
  }
  function factReply(passages, lang, seed) {
    if (!passages || !passages.length) return replyFor('later', lang);
    var p = passages[Math.abs(seed || 0) % passages.length];
    var a = shorten(p.a, 2);
    return { en: 'Here is a fact from ' + p.subject + ': ' + a + ' Would you like another fact?',
      ta: (SUBJ_TA[p.subject] || p.subject) + ' பாடத்திலிருந்து ஒரு தகவல்: ' + shorten(p.aTa || p.a, 2) + ' இன்னொரு தகவல் வேண்டுமா?', lang: lang };
  }

  /* ---------- passages from the lesson content ---------- */
  function buildPassages(content) {
    var out = [];
    var cls = ((content && content.classes) || []).filter(function (c) { return c.id === 'c9'; })[0];
    if (!cls) return out;
    (cls.subjects || []).forEach(function (sub) {
      (sub.lessons || []).forEach(function (lesson) {
        (lesson.questions || []).forEach(function (q) {
          if (q.type === 'match' || !q.prompt || !q.answer) return;
          var p = String(q.prompt.en || q.prompt.ta || '').trim();
          var a = String(q.answer.en || q.answer.ta || '').trim();
          if (!p || !a) return;
          if (q.type === 'mcq' && /_{2,}/.test(p)) p = p.replace(/_{2,}/g, a);
          out.push({ id: q.id, lessonId: lesson.id, subject: lesson.part || '', q: p, a: a,
            qTa: String(q.prompt.ta || p), aTa: String(q.answer.ta || a), brief: q.type === 'brief' });
        });
      });
    });
    return out;
  }

  function passageText(p) { return p.q + ' ' + shorten(p.a, 2); }
  /* a short fingerprint of the passages, so precomputed vectors are only used when they match the content */
  function signature(passages) {
    var h = 5381, n = 0;
    passages.forEach(function (p) {
      var t = p.id + '|' + passageText(p);
      for (var i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
      n++;
    });
    return n + ':' + h.toString(16);
  }
  function decodeVectors(b64, count, dim) {
    var raw;
    if (typeof Buffer !== 'undefined') raw = Buffer.from(b64, 'base64');
    else { var bin = atob(b64); raw = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i); }
    var out = new Float32Array(count * dim);
    for (var k = 0; k < out.length; k++) { var v = raw[k]; out[k] = (v > 127 ? v - 256 : v) / 127; }
    return out;
  }
  function encodeVectors(floats) {
    var b = new Int8Array(floats.length);
    for (var i = 0; i < floats.length; i++) b[i] = Math.max(-127, Math.min(127, Math.round(floats[i] * 127)));
    return Buffer.from(b.buffer).toString('base64');
  }

  /* ---------- Level 1: embeddings ---------- */
  var L1 = { state: 'idle', extractor: null, vecs: null, passages: null, loadMs: 0, embedMs: 0, error: '', precomputed: false };
  var THRESHOLD = 0.45;

  function cosine(a, b, off, dim) {
    var s = 0;
    for (var i = 0; i < dim; i++) s += a[i] * b[off + i];
    return s;
  }

  async function loadLevel1(opts) {
    if (L1.state === 'ready' || L1.state === 'loading') return L1;
    L1.state = 'loading';
    var t0 = Date.now();
    try {
      var tf = opts.transformers || await import(opts.libUrl);
      tf.env.allowRemoteModels = false;
      tf.env.allowLocalModels = true;
      tf.env.localModelPath = opts.modelBase;
      if (opts.wasmBase && tf.env.backends && tf.env.backends.onnx && tf.env.backends.onnx.wasm) tf.env.backends.onnx.wasm.wasmPaths = opts.wasmBase;
      L1.extractor = await tf.pipeline('feature-extraction', opts.modelId || 'minilm', { dtype: 'q8' });
      L1.loadMs = Date.now() - t0;
      L1.state = 'ready';
    } catch (err) {
      L1.state = 'failed';
      L1.error = String(err && err.message || err);
    }
    return L1;
  }

  async function embed(texts) {
    var out = await L1.extractor(texts, { pooling: 'mean', normalize: true });
    return { data: out.data, dim: out.dims[out.dims.length - 1] };
  }

  async function prepare(passages, pre) {
    L1.passages = passages;
    var t0 = Date.now();
    if (pre && pre.sig === signature(passages) && pre.b64 && pre.dim) {
      L1.vecs = decodeVectors(pre.b64, passages.length, pre.dim);
      L1.dim = pre.dim;
      L1.precomputed = true;
      L1.embedMs = Date.now() - t0;
      return;
    }
    var all = [], dim = 384;
    for (var i = 0; i < passages.length; i += 32) {
      var e = await embed(passages.slice(i, i + 32).map(passageText));
      dim = e.dim;
      for (var k = 0; k < e.data.length; k++) all.push(e.data[k]);
    }
    L1.vecs = Float32Array.from(all);
    L1.dim = dim;
    L1.precomputed = false;
    L1.embedMs = Date.now() - t0;
  }

  async function search(query) {
    if (L1.state !== 'ready' || !L1.vecs) return null;
    var e = await embed([query]);
    var best = -1, score = -1, dim = L1.dim;
    for (var i = 0; i < L1.passages.length; i++) {
      var s = cosine(e.data, L1.vecs, i * dim, dim);
      if (s > score) { score = s; best = i; }
    }
    return { passage: L1.passages[best], score: score };
  }

  /* ---------- one turn ---------- */
  var factSeed = 0;
  async function respond(text, ctx) {
    ctx = ctx || {};
    var lang = TAMIL.test(text) ? 'ta' : 'en'; /* reply in the language the student spoke */
    var intent = intentOf(text);
    if (intent && intent.id === 'fact') { factSeed++; return { intent: 'fact', reply: factReply((ctx.passages || []).filter(function (p) { return p.brief; }), lang, factSeed * 7 + String(text).length) }; }
    if (intent) return { intent: intent.id, subject: intent.subject, reply: replyFor(intent.id, lang, { subject: intent.subject }) };
    if (TAMIL.test(text) && L1.state === 'ready') {
      /* MiniLM is English-only: Tamil-script questions are matched by keyword overlap with Tamil passages */
      var kw = keywordTamil(text, ctx.passages || []);
      if (kw) return found(kw, lang, 1);
      return { intent: 'unsure', reply: replyFor('unsure', lang) };
    }
    if (L1.state === 'ready' && L1.vecs) {
      var hit = await search(text);
      if (hit && hit.score >= (ctx.threshold || THRESHOLD)) { var f = found(hit.passage, lang, hit.score); return f; }
      return { intent: 'unsure', score: hit ? hit.score : 0, reply: replyFor('unsure', lang) };
    }
    return { intent: 'unsure', reply: replyFor('unsure', lang), level: 0 };
  }
  function found(p, lang, score) {
    var a = shorten(p.a, 2);
    return { intent: 'answer', passage: p, subject: p.subject, lessonId: p.lessonId, score: score,
      reply: replyFor('found', lang, { subject: p.subject, answer: a, answerTa: shorten(p.aTa || p.a, 2) }) };
  }
  function keywordTamil(text, passages) {
    var words = norm(text).split(' ').filter(function (w) { return w.length >= 3 && !/^(என்ன|எது|யார்|எப்படி|ஏன்|எங்கே)$/.test(w); });
    var best = null, bs = 0;
    passages.forEach(function (p) {
      var hay = norm(p.qTa + ' ' + p.aTa);
      var s = 0;
      words.forEach(function (w) { if (hay.indexOf(w) >= 0) s++; });
      if (s > bs) { bs = s; best = p; }
    });
    return bs >= 1 ? best : null;
  }

  var api = { passageText: passageText, signature: signature, decodeVectors: decodeVectors, encodeVectors: encodeVectors, norm: norm, intentOf: intentOf, replyFor: replyFor, buildPassages: buildPassages, shorten: shorten,
    isYes: function (t) { return YES.test(norm(t)); }, loadLevel1: loadLevel1, prepare: prepare, search: search, respond: respond, level1: L1, THRESHOLD: THRESHOLD };
  root.AvvaiBrain = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
