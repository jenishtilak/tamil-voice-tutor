'use strict';

/* Tamil Voice Tutor. One page, three steps: pick a lesson, answer by voice, tell a parent. */

var COPY = {
  en: {
    appTitle: 'Tamil Voice Tutor',
    appSub: 'Speak your answers · learn with your voice',
    pick: 'Pick a lesson to begin',
    start: 'Start lesson',
    quiz: 'Voice Quiz Game',
    quizMin: '2 min',
    tutor: 'Tutor session',
    hold: 'Tap to answer',
    listening: 'Listening… tap when done',
    tapSpeak: 'Tap and speak',
    type: 'Type instead',
    typeLabel: 'Or type your answer',
    typePlaceholder: 'Type your answer here…',
    check: 'Check',
    hint: 'Hint',
    retry: 'Try again',
    next: 'Next',
    recap: 'Recap',
    send: 'Share on WhatsApp',
    covered: 'Covered today',
    explainedWell: 'Explained well',
    toPractise: 'To practise',
    noneYet: 'Needed a little help on every question today.',
    allClear: 'Nothing new. Everything was clear.',
    statusHint: 'Hint',
    statusAnswer: 'Good try',
    revise: 'Questions to revise',
    home: 'Home',
    soon: 'Soon',
    emptyClass: 'No lessons in this class yet.',
    today: "Today's best",
    streak: 'Streak',
    score: 'Score',
    time: 'Time',
    playAgain: 'Play again',
    timesUp: "Time's up",
    newHigh: 'New high score!',
    heard: 'You said',
    allClear: 'All points clear',
    back: 'Back',
    classes: 'Choose a class',
    subjects: 'Choose a subject',
    lessons: 'Choose a lesson',
    voiceMissing: 'Tamil voice not installed on this device - reading in English',
    questionWord: 'Question',
    questionsCount: '{n} questions',
    quizStopped: 'Quiz stopped',
    parentOpened: 'WhatsApp opens with the summary. Press send there.',
    parentBlocked: 'The WhatsApp window was blocked. Copy the summary instead.',
    copied: 'Summary copied.',
    copyLabel: 'Copy summary',
    copyLog: 'Copy log',
    playRec: 'Play back last recording',
    retryRec: 'Retry recognition',
    loading: 'Getting the lesson ready…',
    loadFail: 'The lessons did not load. Refresh and try again.',
    hintCap: 'Hint used · maximum 2 stars',
    readSummary: 'Read the summary',
    endGame: 'End game',
    last: 'Last',
    point: 'point',
    andMore: 'and {n} more',
    correctBang: 'Correct!',
    answerIs: 'Answer',
    bestStreak: 'Best streak',
    checking: 'Checking…',
    play: 'Play the summary',
    repeatQuestion: 'Repeat question',
    earphones: 'Best with earphones',
    startTyping: 'Start with typing now',
    loadVoice: 'Loading voice engine',
    prepLesson: 'Preparing lesson',
    readyLabel: 'Ready to begin',
    statusWait: 'Wait…',
    statusListen: 'Speak now',
    statusHear: 'Hearing you…',
    statusThink: 'Thinking…',
    statusCheck: 'Checking…',
    statusYes: 'Correct!',
    statusAgain: 'Try again',
    choicesLabel: 'Or tap your answer',
    blaster: 'Answer Blaster',
    blasterMeta: '5 rounds',
    blasterPlay: 'Play Answer Blaster with this lesson',
    blasterSay: 'Say the answer, or tap a star',
    blasterTapNudge: 'Not sure? Tap the star you think is right.',
    blasterHeard: 'Heard',
    blasterRound: 'Round',
    blasterDone: 'Blaster complete!',
    blasterReport: 'See the parent report',
    blasterRight: 'Right answers',
    optNotQuite: 'Not quite. Try another option.',
    optCorrect: 'Correct!',
    optGreat: 'Great job!',
    optTapNudge: 'Not sure? Tap one.',
    ideasLabel: 'Ideas',
    moreN: '+{n} more',
    sectionWord: 'Section',
    briefSay: 'Shoot the words in order. Tap a word, or say it.',
    shootIdea: 'Idea {n} of {t}',
    fcCard: 'Card {n} of {t}',
    fcListen: 'Listen',
    fcFlip: 'Flip to play',
    fcHints: 'Practice with hints',
    fcStudyHint: 'Read the answer, then flip the card and shoot the words from memory.',
    fcFlipSay: 'Tap the card, press Space, or say "flip" or "ready".',
    fcResultTitle: 'Your turn from memory',
    fcMissed: 'Words in orange were missed.',
    fcAllGot: 'You remembered every word!',
    fcBack: 'Flip back to study',
    fcAgain: 'Try again',
    fcNext: 'Next',
    fcQuestion: 'Question',
    fcAnswer: 'Answer',
    shootLook: 'Get ready. Shoot the words in order.',
    shootGo: 'Shoot',
    shootPlay: 'Tap the next word, or say it.',
    shootOut: 'Out of hearts. Look once more.',
    shootShown: 'Here is that idea. Let us go on.',
    shootRight: 'Idea done!',
    shootHeard: 'Heard:',
    shootLevel: 'Level {n}',
    shootCleared: 'IDEA {n}/{t} CLEARED',
    shootCombo: '{n} COMBO!',
    shootLevelUp: 'LEVEL {n}',
    shootHeartsLabel: 'Hearts',
    briefTap: 'Tap a star to see that idea.',
    briefAll: 'All ideas covered!',
    builtWith: 'Built with Wispr Flow'
  },
  ta: {
    appTitle: 'குரல் ஆசிரியர்',
    appSub: 'குரலால் பதில் சொல்லுங்கள் · எளிதாகப் படியுங்கள்',
    pick: 'தொடங்க ஒரு பாடத்தைத் தேர்ந்தெடு',
    start: 'பாடத்தைத் தொடங்கு',
    quiz: 'குரல் வினாடி வினா',
    quizMin: '2 நிமிடம்',
    tutor: 'ஆசிரியர் நேரம்',
    hold: 'பதில் சொல்ல தட்டவும்',
    listening: 'கேட்கிறேன்… முடிந்ததும் தட்டவும்',
    tapSpeak: 'தட்டிப் பேசுங்கள்',
    type: 'தட்டச்சு செய்',
    typeLabel: 'அல்லது பதிலை எழுது',
    typePlaceholder: 'உங்கள் பதிலை இங்கே எழுதுங்கள்…',
    check: 'சரிபார்',
    hint: 'குறிப்பு',
    retry: 'மீண்டும் முயற்சி',
    next: 'அடுத்து',
    recap: 'சுருக்கம்',
    send: 'வாட்ஸ்அப்பில் பகிர்',
    covered: 'இன்று படித்தது',
    explainedWell: 'நன்றாக விளக்கியது',
    toPractise: 'பயிற்சி செய்ய',
    noneYet: 'இன்று எல்லாக் கேள்விகளுக்கும் கொஞ்சம் உதவி தேவைப்பட்டது.',
    allClear: 'எல்லாம் தெளிவாக இருந்தது.',
    statusHint: 'குறிப்பு',
    statusAnswer: 'நல்ல முயற்சி',
    revise: 'திருத்த வேண்டியவை',
    home: 'முகப்பு',
    soon: 'விரைவில்',
    emptyClass: 'இந்த வகுப்பில் பாடம் இல்லை.',
    today: 'இன்றைய அதிகபட்சம்',
    streak: 'தொடர்ச்சி',
    score: 'மதிப்பெண்',
    time: 'நேரம்',
    playAgain: 'மீண்டும் விளையாடு',
    timesUp: 'நேரம் முடிந்தது',
    newHigh: 'புதிய சாதனை!',
    heard: 'நீங்கள் சொன்னது',
    allClear: 'எல்லாம் தெளிவு',
    back: 'பின்செல்',
    classes: 'வகுப்பைத் தேர்ந்தெடு',
    subjects: 'பாடத்தைத் தேர்ந்தெடு',
    lessons: 'பகுதியைத் தேர்ந்தெடு',
    voiceMissing: 'தமிழ் குரல் இல்லை. Google உரை-க்கு-பேச்சுவில் தமிழை நிறுவுங்கள், அல்லது Englishக்கு மாறுங்கள்.',
    questionWord: 'கேள்வி',
    questionsCount: '{n} கேள்விகள்',
    quizStopped: 'வினாடி வினா நிறுத்தப்பட்டது',
    parentOpened: 'வாட்ஸ்அப்பில் சுருக்கம் திறக்கும். அங்கே அனுப்பு அழுத்துங்கள்.',
    parentBlocked: 'சாளரம் திறக்கவில்லை. சுருக்கத்தை நகலெடுங்கள்.',
    copied: 'சுருக்கம் நகலெடுக்கப்பட்டது.',
    copyLabel: 'சுருக்கத்தை நகலெடு',
    copyLog: 'பதிவை நகலெடு',
    playRec: 'கடைசி பதிவைக் கேள்',
    retryRec: 'மீண்டும் கேள்',
    loading: 'பாடம் தயாராகிறது…',
    loadFail: 'பாடங்கள் ஏறவில்லை. மீண்டும் திறந்து பாருங்கள்.',
    hintCap: 'குறிப்பு பார்த்தாய் · அதிகபட்சம் 2 நட்சத்திரம்',
    readSummary: 'சுருக்கத்தைப் படி',
    endGame: 'நிறுத்து',
    last: 'கடைசி',
    point: 'புள்ளி',
    andMore: 'மேலும் {n}',
    correctBang: 'சரி!',
    answerIs: 'பதில்',
    bestStreak: 'பெரிய தொடர்ச்சி',
    checking: 'சரிபார்க்கிறேன்…',
    play: 'சுருக்கத்தைக் கேள்',
    repeatQuestion: 'கேள்வியை மீண்டும் கேள்',
    earphones: 'இயர்போனுடன் சிறப்பு',
    startTyping: 'இப்போதே தட்டச்சு செய்து தொடங்கு',
    loadVoice: 'குரல் அமைப்பு ஏறுகிறது',
    prepLesson: 'பாடம் தயாராகிறது',
    readyLabel: 'தொடங்கத் தயார்',
    statusWait: 'காத்திருங்கள்…',
    statusListen: 'இப்போது பேசுங்கள்',
    statusHear: 'கேட்கிறேன்…',
    statusThink: 'சிந்திக்கிறேன்…',
    statusCheck: 'சரிபார்க்கிறேன்…',
    statusYes: 'சரி!',
    statusAgain: 'மீண்டும் முயற்சி',
    choicesLabel: 'அல்லது பதிலைத் தட்டுங்கள்',
    blaster: 'Answer Blaster',
    blasterMeta: '5 சுற்றுகள்',
    blasterPlay: 'இந்தப் பாடத்தில் Answer Blaster விளையாடு',
    blasterSay: 'பதிலைச் சொல்லுங்கள், அல்லது நட்சத்திரத்தைத் தட்டுங்கள்',
    blasterTapNudge: 'சந்தேகமா? சரி என்று நினைக்கும் நட்சத்திரத்தைத் தட்டுங்கள்.',
    blasterHeard: 'கேட்டது',
    blasterRound: 'சுற்று',
    blasterDone: 'Blaster முடிந்தது!',
    blasterReport: 'பெற்றோர் அறிக்கையைப் பார்',
    blasterRight: 'சரியான பதில்கள்',
    optNotQuite: 'சரியில்லை. வேறொரு விடையை முயலுங்கள்.',
    optCorrect: 'சரி!',
    optGreat: 'அருமை!',
    optTapNudge: 'தெரியவில்லையா? ஒன்றைத் தட்டுங்கள்.',
    ideasLabel: 'கருத்துகள்',
    moreN: '+{n} மேலும்',
    sectionWord: 'பகுதி',
    briefSay: 'சொற்களை வரிசையாகச் சுடுங்கள். சொல்லைத் தட்டுங்கள், அல்லது சொல்லுங்கள்.',
    shootIdea: 'கருத்து {n} / {t}',
    fcCard: 'அட்டை {n} / {t}',
    fcListen: 'கேளுங்கள்',
    fcFlip: 'திருப்பி விளையாடு',
    fcHints: 'குறிப்புகளுடன் பயிற்சி',
    fcStudyHint: 'விடையைப் படியுங்கள்; பிறகு அட்டையைத் திருப்பி, நினைவிலிருந்து சொற்களைச் சுடுங்கள்.',
    fcFlipSay: 'அட்டையைத் தட்டுங்கள், Space அழுத்துங்கள், அல்லது "flip" / "ready" என்று சொல்லுங்கள்.',
    fcResultTitle: 'நினைவிலிருந்து உங்கள் முறை',
    fcMissed: 'ஆரஞ்சு நிறச் சொற்கள் தவறியவை.',
    fcAllGot: 'எல்லா சொற்களையும் நினைவில் வைத்திருந்தீர்கள்!',
    fcBack: 'படிக்கத் திரும்பு',
    fcAgain: 'மீண்டும் முயற்சி',
    fcNext: 'அடுத்து',
    fcQuestion: 'வினா',
    fcAnswer: 'விடை',
    shootLook: 'தயாராகுங்கள். சொற்களை வரிசையாகச் சுடுங்கள்.',
    shootGo: 'சுடு',
    shootPlay: 'அடுத்த சொல்லைத் தட்டுங்கள், அல்லது சொல்லுங்கள்.',
    shootOut: 'இதயங்கள் தீர்ந்தன. இன்னொரு முறை பாருங்கள்.',
    shootShown: 'இதோ அந்தக் கருத்து. அடுத்ததற்குப் போகலாம்.',
    shootRight: 'கருத்து முடிந்தது!',
    shootHeard: 'கேட்டது:',
    shootLevel: 'நிலை {n}',
    shootCleared: 'கருத்து {n}/{t} முடிந்தது',
    shootCombo: '{n} தொடர்!',
    shootLevelUp: 'நிலை {n}',
    shootHeartsLabel: 'இதயங்கள்',
    briefTap: 'நட்சத்திரத்தைத் தட்டினால் அந்தக் கருத்து தெரியும்.',
    briefAll: 'எல்லாக் கருத்துகளும் சொல்லியாயிற்று!',
    builtWith: 'Built with Wispr Flow'
  }
};

var state = {
  section: 'all',
  lang: 'ta',
  view: 'home',
  content: null,
  loadError: '',
  ai: false,
  classId: 'c9',
  subjectId: 'ss',
  lessonId: 'c9-ss-l1',
  sheet: null,
  progress: null,
  tutor: null,
  quiz: null,
  blaster: null,
  recap: null,
  holding: false,
  rec: null,
  listenTimer: null,
  listenDone: true,
  listenError: '',
  listenTimedOut: false,
  finals: [],
  interimOnly: '',
  alternatives: [],
  interimHeard: [],
  restarts: 0,
  busy: false,
  audioCtx: null,
  debug: false,
  tamilVoiceMissing: false,
  voiceNoteDismissed: false,
  showPulse: false,
  speakGen: 0,
  micGranted: false,
  audioStarted: false,
  audioStallTries: 0,
  audioStallTimer: null,
  resultStallTimer: null,
  flipSttLang: false,
  flippedSttLang: false,
  stallWhisper: false,
  sttFellBack: false,
  restarting: false,
  lastMicToggle: 0
};

function ui(key) {
  var pack = COPY[state.lang] || COPY.ta;
  return pack[key] || COPY.en[key] || key;
}

function t(obj) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  if (state.lang === 'en') return obj.en || obj.ta || '';
  return obj.ta || obj.en || '';
}

function esc(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fmt(total) {
  total = Math.max(0, total | 0);
  var m = Math.floor(total / 60);
  var s = total % 60;
  return m + ':' + (s < 10 ? '0' : '') + s;
}

function todayKey() {
  var d = new Date();
  var z = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
}

function estimateSeconds(text) {
  var words = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  return Math.max(16, Math.min(26, Math.round(words / 2.05)));
}

function shuffle(list) {
  var arr = list.slice();
  var i, j, tmp;
  for (i = arr.length - 1; i > 0; i--) {
    j = Math.floor(Math.random() * (i + 1));
    tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/* Line icons come from Lucide (js/lucide.js, ISC licence, inlined, no CDN).
   Old names map onto Lucide names so every caller keeps working. */
var ICON_MAP = {
  book: 'book-open', globe: 'globe', flag: 'flag', mic: 'mic', speaker: 'volume-2', bulb: 'lightbulb',
  spark: 'sparkles', back: 'chevron-left', chevron: 'chevron-right', beaker: 'flask-conical', sun: 'sun',
  flame: 'flame', play: 'play', star: 'star', check: 'circle-check', skip: 'skip-forward', x: 'x',
  rocket: 'rocket', heart: 'heart', heartOff: 'heart-crack', headphones: 'headphones', trophy: 'trophy',
  again: 'rotate-ccw', tick: 'check', calc: 'calculator', lang: 'languages', atom: 'atom', leaf: 'leaf',
  landmark: 'landmark', map: 'map', waves: 'audio-lines'
};
function icon(name, cls) {
  if (name === 'wa') {
    return '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 3.2a8.2 8.2 0 0 0-7.1 12.3L4 20.2l4.8-.9A8.2 8.2 0 1 0 12 3.2zm4.7 11.5c-.2.6-1.1 1-1.5 1.1-.4 0-1-.2-3.3-1.2-2.8-1.2-4.6-4.2-4.7-4.4-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .6.5.2.6.8 2 .8 2.1.1.2 0 .4-.1.5l-.4.5c-.1.2-.3.3-.1.6.2.3.7 1.2 1.6 1.9 1.1.9 2 1.1 2.3 1.3.3.1.4.1.6-.1l.7-.8c.2-.2.3-.2.6-.1l1.8.8c.2.1.4.2.4.4.1.2.1.9-.1 1.7z"/></svg>';
  }
  var lucide = typeof window !== 'undefined' && window.TVTLucide;
  var key = ICON_MAP[name] || name;
  var cl = 'ic-' + name + (cls ? ' ' + cls : '');
  if (lucide && lucide.icons[key]) {
    /* Stars, the play triangle and hearts read better filled. */
    var filled = name === 'star' || name === 'play' || name === 'heart';
    var svg = lucide.svg(key, cl);
    return filled ? svg.replace('fill="none"', 'fill="currentColor"') : svg;
  }
  return '<svg class="lu ' + cl + '" viewBox="0 0 24 24" aria-hidden="true"></svg>';
}

function starsHtml(count, max) {
  var total = max || 3;
  var html = '';
  var i;
  for (i = 1; i <= total; i++) {
    html += '<span class="star' + (i <= count ? ' on' : '') + '">' + icon('star') + '</span>';
  }
  return '<span class="stars" role="img" aria-label="' + count + ' of ' + total + ' stars">' + html + '</span>';
}

function persist(mutator) {
  var data = state.progress || TVTStore.blank();
  mutator(data);
  state.progress = data;
  TVTStore.save(data);
}

function showAllClasses() {
  return !!(state.showAll || state.debug);
}

/* Classes 1-10 are on by default; a class whose content fails the check stays hidden. */
var playableCache = {};
/* build z: ONE place decides which lessons are shown. A lesson with no questions is never shown. A StudyBuddy lesson
   with fewer answerable questions than minAnswerable ("thin") is hidden by default; ?all=1 shows it. Hand-made lessons
   (no sbAnswerable count) always show. */
var LESSON_VISIBILITY = { minAnswerable: 8, parts: ['History', 'Geography', 'Civics', 'Economics'] }; /* build ab: only the 4 Social Science parts by default; ?all=1 shows every part */
/* optional per-subject "featured first": part -> [lesson ids] pinned to the top of that subject's list, in this order */
var FEATURED_FIRST = {};
function lessonVisible(lesson) {
  if (!lesson || !(lesson.questions || []).length) return false;
  if (showAllClasses()) return true;
  if (typeof lesson.sbAnswerable === 'number' && lesson.sbAnswerable < LESSON_VISIBILITY.minAnswerable) return false;
  if (LESSON_VISIBILITY.parts && lesson.part && LESSON_VISIBILITY.parts.indexOf(lesson.part) < 0) return false;
  return true;
}
function classVisible(cls) {
  if (!cls) return false;
  if (showAllClasses()) return true;
  if (cls.id !== 'c9') return false; /* build x: Class 9 only; the other classes stay in the data and return with ?all=1 */
  if (!(cls.id in playableCache)) {
    var problems = TVTCoach.classProblems(cls);
    playableCache[cls.id] = problems.length === 0;
    if (problems.length && window.console) console.warn('Hidden class ' + cls.id + ': ' + problems.join('; '));
  }
  return playableCache[cls.id];
}

function classesSorted() {
  var list = state.content.classes.slice().sort(function (a, b) { return a.level - b.level; });
  list = list.filter(classVisible);
  return list;
}

function locateLesson(id) {
  if (!state.content || !state.content.classes) return null;
  var c, s, l;
  for (c = 0; c < state.content.classes.length; c++) {
    var subjects = state.content.classes[c].subjects || [];
    for (s = 0; s < subjects.length; s++) {
      var lessons = subjects[s].lessons || [];
      for (l = 0; l < lessons.length; l++) {
        if (lessons[l].id === id) {
          return { cls: state.content.classes[c], sub: subjects[s], lesson: lessons[l] };
        }
      }
    }
  }
  return null;
}

function ensureSelection() {
  var classes = state.content.classes.filter(function (cls) { return cls.subjects && cls.subjects.length; });
  var cls = null;
  var i;
  for (i = 0; i < state.content.classes.length; i++) {
    if (state.content.classes[i].id === state.classId && state.content.classes[i].subjects.length) {
      cls = state.content.classes[i];
    }
  }
  if (!cls) cls = classes.filter(function (item) { return item.id === 'c1'; })[0] || classes[0];
  if (!classVisible(cls)) {
    cls = classes.filter(classVisible)[0] || cls;
  }
  state.classId = cls.id;
  var sub = null;
  for (i = 0; i < cls.subjects.length; i++) {
    if (cls.subjects[i].id === state.subjectId) sub = cls.subjects[i];
  }
  if (!sub) sub = cls.subjects[0];
  state.subjectId = sub.id;
  var lesson = null;
  for (i = 0; i < sub.lessons.length; i++) {
    if (sub.lessons[i].id === state.lessonId) lesson = sub.lessons[i];
  }
  if (!lesson) lesson = sub.lessons[0];
  state.lessonId = lesson.id;
}

function currentBundle() {
  return locateLesson(state.lessonId);
}

/* Views where the mic, the tutor's voice and the answer pipeline run. */
function voiceView() {
  return state.view === 'tutor' || state.view === 'quiz' || state.view === 'blaster';
}

function activeQuestion() {
  if (state.view === 'quiz' && state.quiz) return state.quiz.queue[state.quiz.cursor];
  if (state.view === 'blaster' && state.blaster && state.blaster.game.round) return state.blaster.game.round.question;
  if ((state.view === 'tutor' || state.view === 'recap') && state.tutor) {
    var loc = locateLesson(state.tutor.lessonId);
    if (!loc) return null;
    return tutorLesson(state.tutor, loc.lesson).questions[state.tutor.index] || null;
  }
  return null;
}

function liveSession() {
  if (state.view === 'quiz') return state.quiz;
  if (state.view === 'tutor') return state.tutor;
  if (state.view === 'blaster') return state.blaster;
  return null;
}

function dailyBest() {
  var book = state.progress && state.progress.quizDaily;
  if (!book) return 0;
  return book[todayKey()] || 0;
}

function footer() {
  var build = '<p class="fine" id="build-id">' + esc(TVTSpeech.BUILD) + '</p>';
  if (!state.debug) return build;
  var text = state.ai ? 'AI grading is on' : 'AI key not set – using offline grading';
  return '<p class="fine" id="ai-note">' + text + '</p>' + build;
}

function listeningNow() {
  if (state.userDone || state.finalizing || state.doneCommitted) return false;
  return !!(state.recRunning || state.capture || (state.holding && state.rec));
}

function uiAudio() {
  if (!state.audioUnlocked || state.muted) return null;
  if (listeningNow()) return null;
  var Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!state.uiAudio) {
    try { state.uiAudio = new Ctx(); } catch (err) { return null; }
  }
  if (state.uiAudio.state === 'suspended') {
    try { state.uiAudio.resume(); } catch (err) { /* still locked */ }
  }
  return state.uiAudio;
}

function hudTone(ctx, spec) {
  var now = ctx.currentTime;
  var osc = ctx.createOscillator();
  var filter = ctx.createBiquadFilter();
  var gain = ctx.createGain();
  osc.type = spec.type || 'square';
  var from = Math.max(40, spec.from || 440);
  var to = Math.max(40, spec.to || from);
  osc.frequency.setValueAtTime(from, now);
  if (to !== from) osc.frequency.exponentialRampToValueAtTime(to, now + spec.dur);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(spec.cutoff || 1600, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(spec.gain || 0.2, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + spec.dur);
  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + spec.dur + 0.02);
}

function playHud(kind) {
  try {
  var ctx = uiAudio();
  if (!ctx) return;
  if (kind === 'power') {
    hudTone(ctx, { type: 'sawtooth', from: 90, to: 720, dur: 0.42, cutoff: 1400, gain: 0.16 });
  } else if (kind === 'blip') {
    var pitch = 420 + Math.random() * 1600;
    hudTone(ctx, { type: 'square', from: pitch, to: pitch * (Math.random() < 0.5 ? 1.4 : 0.7), dur: 0.055, cutoff: 2800, gain: 0.14 });
  } else if (kind === 'lock') {
    hudTone(ctx, { type: 'square', from: 240, to: 110, dur: 0.045, cutoff: 900, gain: 0.2 });
  } else if (kind === 'online') {
    hudTone(ctx, { type: 'sine', from: 1046.5, dur: 0.12, cutoff: 5000, gain: 0.15 });
    setTimeout(function () {
      try {
        var next = uiAudio();
        if (next) hudTone(next, { type: 'sine', from: 1568, dur: 0.12, cutoff: 5000, gain: 0.15 });
      } catch (err) { /* sound only */ }
    }, 130);
  } else if (kind === 'chirp-a') {
    hudTone(ctx, { type: 'square', from: 880, dur: 0.06, cutoff: 2400, gain: 0.14 });
  } else if (kind === 'chirp-b') {
    hudTone(ctx, { type: 'square', from: 1320, dur: 0.07, cutoff: 2600, gain: 0.14 });
  } else if (kind === 'think') {
    var note = 280 + Math.floor(Math.random() * 5) * 90;
    hudTone(ctx, { type: 'square', from: note, to: note * 1.15, dur: 0.05, cutoff: 1500, gain: 0.12 });
  } else if (kind === 'correct') {
    hudTone(ctx, { type: 'square', from: 620, to: 980, dur: 0.07, cutoff: 2400, gain: 0.18 });
    setTimeout(function () {
      var again = uiAudio();
      if (again) hudTone(again, { type: 'square', from: 980, to: 1480, dur: 0.09, cutoff: 2600, gain: 0.16 });
    }, 80);
  } else if (kind === 'again') {
    hudTone(ctx, { type: 'square', from: 420, to: 210, dur: 0.11, cutoff: 1200, gain: 0.16 });
    setTimeout(function () {
      var low = uiAudio();
      if (low) hudTone(low, { type: 'triangle', from: 240, to: 120, dur: 0.16, cutoff: 800, gain: 0.14 });
    }, 120);
  }
  } catch (err) { /* a sound must not stop grading */ }
}

function syncThinkSound(mode) {
  var want = mode === 'check' && !listeningNow();
  if (want && !state.thinkTimer) {
    playHud('think');
    state.thinkTimer = setInterval(function () {
      if (listeningNow() || !state.checkingSilence) { syncThinkSound('idle'); return; }
      playHud('think');
    }, 340);
  } else if (!want && state.thinkTimer) {
    clearInterval(state.thinkTimer);
    state.thinkTimer = null;
  }
}

function noteStageSounds(bars, ready) {
  try { noteStageSoundsBody(bars, ready); } catch (err) { /* sound only */ }
}

function noteStageSoundsBody(bars, ready) {
  var prev = state.hudFills || { load: 0, prep: 0, open: 0 };
  var keys = ['load', 'prep', 'open'];
  var now = Date.now();
  var i;
  var filling = false;
  for (i = 0; i < keys.length; i++) {
    var key = keys[i];
    var value = bars[key] || 0;
    if (value > (prev[key] || 0) && value < 100) filling = true;
    if ((prev[key] || 0) < 100 && value >= 100) playHud('lock');
  }
  if (filling && now - (state.lastBlip || 0) > 320) {
    state.lastBlip = now;
    playHud('blip');
  }
  state.hudFills = { load: bars.load, prep: bars.prep, open: bars.open };
  if (ready && !state.hudOnline) {
    state.hudOnline = true;
    playHud('online');
  }
}

function unlockAudio() {
  if (state.audioUnlocked) return;
  state.audioUnlocked = true;
  uiAudio();
  /* No sound on the first tap or the Start press: the student asked for a quiet start. */
}

function beep(ok) {
  if (isAndroid()) return;
  try {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    closeChime();
    var ctx = new Ctx();
    state.audioCtx = ctx;
    var osc = ctx.createOscillator();
    var gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = ok ? 880 : 196;
    gain.gain.setValueAtTime(0.02, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.16);
    setTimeout(closeChime, 220);
  } catch (err) { /* a missing beep should not stop the lesson */ }
}

function onGithubPages() {
  return typeof location !== 'undefined' && /(^|\.)github\.io$/i.test(location.hostname);
}

/* Live mic-level meter. Reads the level only; never records or sends audio.
   Phone Chrome gives the recognizer the mic exclusively, so on a phone the
   meter only reads the stream the Whisper ear already holds. On a laptop with
   Web Speech it opens one extra read-only stream after the recognizer has the
   mic. ?meter=0 turns it off. */
function meterWanted() {
  return window.TVTMicLevel && !/(?:^|[?&])meter=0(?:&|$)/.test(location.search || '');
}

function paintLevel(level, rms) {
  state.micLevel = level;
  orbPulse(level, true);
  var bars = document.querySelectorAll('#mic-wrap .level i');
  if (bars.length) {
    var heights = TVTMicLevel.barHeights(level, bars.length);
    for (var i = 0; i < bars.length; i++) bars[i].style.height = Math.round(heights[i] * 100) + '%';
  }
  var wrap = document.getElementById('mic-wrap');
  if (wrap) wrap.classList.toggle('has-meter', true);
  var db = document.getElementById('mic-db');
  if (db && state.debug) db.textContent = rms > 0 ? Math.round(TVTMicLevel.dbOf(rms)) + ' dB' : '';
}

function meterExtraWanted() {
  return /(?:^|[?&])meter=1(?:&|$)/.test(location.search || '');
}

function startMeter() {
  if (state.meterStopTimer) { clearTimeout(state.meterStopTimer); state.meterStopTimer = null; }
  if (state.meter || state.meterPending || !meterWanted()) return;
  if (state.micStream) {
    state.meter = TVTMicLevel.attach(state.micStream, paintLevel);
    return;
  }
  /* Never open a second competing getUserMedia stream while Web Speech
     SpeechRecognition is active unless explicitly opted in with ?meter=1.
     On desktop Chrome, a parallel raw getUserMedia stream can reconfigure or
     starve the mic input used by SpeechRecognition. */
  if (!isDesktop() || !state.micGranted || !meterExtraWanted()) return;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
  state.meterPending = true;
  navigator.mediaDevices.getUserMedia({ audio: TVTMicLevel.constraints() }).then(function (stream) {
    state.meterPending = false;
    if (!state.holding || state.meter) {
      stream.getTracks().forEach(function (track) { track.stop(); });
      return;
    }
    state.meterStream = stream;
    state.meter = TVTMicLevel.attach(stream, paintLevel);
    if (!state.meter) stopMeterNow();
  }).catch(function () { state.meterPending = false; /* the meter is optional */ });
}

function stopMeterNow() {
  if (state.meterStopTimer) { clearTimeout(state.meterStopTimer); state.meterStopTimer = null; }
  if (state.meter) { try { state.meter.stop(); } catch (err) { /* already stopped */ } state.meter = null; }
  if (state.meterStream) {
    state.meterStream.getTracks().forEach(function (track) { try { track.stop(); } catch (err) { /* ended */ } });
    state.meterStream = null;
  }
  var wrap = document.getElementById('mic-wrap');
  if (wrap) wrap.classList.remove('has-meter');
  if (orbState.real && !orbState.meter) { orbState.real = false; orbState.target = orbState.floor; orbKick(); }
}

function stopMeterSoon() {
  if (!state.meter && !state.meterStream) return;
  if (state.meterStopTimer) return;
  state.meterStopTimer = setTimeout(stopMeterNow, 1500);
}

function applyMicMode() {
  var mic = document.getElementById('mic-btn');
  var label = document.getElementById('hold-label');
  var banner = document.getElementById('turn-banner');
  var mode = 'idle';
  if (state.hearFlash === 'yes' || state.hearFlash === 'again' || state.hearFlash === 'hint' || state.hearFlash === 'answer') mode = state.hearFlash;
  else if (state.whisperBusy) mode = 'check';
  else if (state.busy || state.finishing) mode = 'think';
  else if (state.checkingSilence && state.holding) mode = 'check';
  else if (state.tutorSpeaking || (state.holding && !state.micLive)) mode = 'wait';
  else if (state.holding && state.micLive && state.heardSpeech) mode = 'hear';
  else if (state.holding && state.micLive) mode = 'listen';
  else if (state.showPulse) mode = 'tap';
  var wrap = document.getElementById('mic-wrap');
  var tag = document.getElementById('hear-tag');
  if (mode === 'listen' || mode === 'hear' || mode === 'check') startMeter();
  else if (mode !== 'wait') stopMeterNow();
  else stopMeterSoon();
  if (wrap) {
    wrap.setAttribute('data-hear', mode);
    wrap.classList.toggle('is-live', !!(state.whisperLive && state.holding));
  }
  if (tag) {
    var tagText = {
      idle: ui('hold'),
      tap: ui('tapSpeak'),
      wait: ui('statusWait'),
      listen: ui('statusListen'),
      hear: ui('statusHear'),
      think: ui('statusThink'),
      check: ui('statusCheck'),
      yes: ui('statusYes'),
      again: ui('statusAgain'),
      hint: ui('statusHint'),
      answer: ui('statusAnswer')
    };
    var hearLabel = tag.querySelector('.hear-label');
    if (hearLabel) hearLabel.textContent = tagText[mode] || '';
    else tag.textContent = tagText[mode] || '';
    tag.hidden = !tagText[mode];
  }
  if (mic) {
    mic.classList.toggle('is-hot', mode === 'listen' || mode === 'hear');
    mic.classList.toggle('is-speaking', mode === 'speak');
    mic.classList.toggle('is-pulse', mode === 'tap');
    /* only grading blocks a tap; during Wait a tap stops the tutor and listens */
    mic.disabled = mode === 'think';
    mic.setAttribute('aria-pressed', mode === 'listen' ? 'true' : 'false');
    var aria = mode === 'finish'
      ? (state.lang === 'en' ? 'Finishing' : 'முடிக்கிறேன்')
      : mode === 'listen'
      ? (state.lang === 'en' ? 'Listening, tap when done' : 'கேட்கிறேன், முடிந்ததும் தட்டவும்')
      : mode === 'speak'
        ? (state.lang === 'en' ? 'Tutor is speaking' : 'ஆசிரியர் பேசுகிறார்')
        : mode === 'tap' ? ui('tapSpeak') : ui('hold');
    mic.setAttribute('aria-label', aria);
    var face = mode === 'finish' ? 'listen' : mode;
    if (mic.getAttribute('data-face') !== face) {
      mic.setAttribute('data-face', face);
      mic.innerHTML = mode === 'speak' ? icon('speaker') : icon('mic');
    }
  }
  if (label) {
    label.textContent = mode === 'finish' ? (state.lang === 'en' ? 'Finishing…' : 'முடிக்கிறேன்…')
      : mode === 'listen' ? (state.lang === 'en' ? 'Speak now' : 'இப்போது பேசுங்கள்')
      : mode === 'arming' ? (state.lang === 'en' ? 'Mic is starting' : 'ஒலிவாங்கி தொடங்குகிறது')
      : mode === 'speak' ? (state.lang === 'en' ? 'Tutor is speaking' : 'ஆசிரியர் பேசுகிறார்')
      : mode === 'tap' ? ui('tapSpeak') : ui('hold');
  }
  if (label) label.hidden = !!(typeof tagText !== 'undefined' && tagText && tagText[mode]);
  if (banner) banner.hidden = true;
  syncThinkSound(mode);
}

function waitMs(ms) {
  return new Promise(function (resolve) { setTimeout(resolve, ms); });
}

function tutorEchoSource() {
  var question = activeQuestion();
  var bits = [state.lastTutorLine || ''];
  if (question && question.prompt) bits.push(question.prompt.ta || '', question.prompt.en || '');
  return bits.join(' ');
}

function rejectEcho(text) {
  if (!text || !TVTListen.echoWindowOpen(Date.now(), state.ttsEndedAt || 0, !!state.tutorSpeaking)) return false;
  if (!TVTListen.isEcho(text, tutorEchoSource())) return false;
  noteStt('ignored echo');
  state.heard = false;
  state.heardSpeech = false;
  state.gotResult = false;
  state.draftAnswer = '';
  state.finals = [];
  state.bank = [];
  state.interimOnly = '';
  if (state.silenceTimer) clearTimeout(state.silenceTimer);
  if (state.resultStallTimer) {
    clearTimeout(state.resultStallTimer);
    state.resultStallTimer = null;
  }
  paintAnswerBox('');
  setListeningUI(true, '');
  return true;
}

function releaseForSpeech() {
  if (listeningNow()) {
    noteStt('mic release blocked, listening');
    return Promise.resolve();
  }
  /* Desktop: keep an already-open stream alive through the tutor line so a
     Whisper pre-roll can catch words the student starts just as the line ends. */
  if (isDesktop() && state.keepMicHot && state.micStream) {
    discardCapture();
    closeChime();
    noteStt('mic held for pre-roll');
    return Promise.resolve();
  }
  var states = [];
  if (state.micStream && state.micStream.getTracks) {
    state.micStream.getTracks().forEach(function (track) {
      states.push(String(track.readyState || 'live'));
      try { track.stop(); } catch (err) { /* already stopped */ }
      states.push(String(track.readyState || 'ended'));
    });
  }
  var cap = state.capture;
  state.capture = null;
  state.micStream = null;
  var stopped = cap && cap.stop ? Promise.resolve(cap.stop()).catch(function () { return null; }) : Promise.resolve();
  return stopped.then(function () {
    var lib = window.TVTWhisper;
    if (lib && lib.closeAudio) return lib.closeAudio();
    return null;
  }).then(function () {
    closeChime();
    noteStt('mic released tracks=' + (states.join(',') || 'none'));
  }, function () {
    noteStt('mic released tracks=' + (states.join(',') || 'none'));
  });
}

/* Desktop Chrome can leave a spoken line open forever (no onend, no onerror).
   Give a desktop line a generous time limit so tutorSpeaking always clears and
   the mic can open. Phones use the plain speak() as before. */
function speakWithLimit(request, parts) {
  if (!isDesktop()) {
    /* build ad: a phone line that never reports its end must not hold the "speaking" state: cap it by text length */
    var ptext = ((parts && parts.ta) || '') + ' ' + ((parts && parts.en) || '');
    return TVTListen.withTimeout(TVTSpeech.speak(request), 6000 + ptext.length * 150, function () {
      noteStt('tts timeout (phone)');
      try { TVTSpeech.abort(); } catch (err) { /* nothing to abort */ }
      return { spoken: false, reason: 'timeout' };
    });
  }
  var text = ((parts && parts.ta) || '') + ' ' + ((parts && parts.en) || '');
  var now = Date.now();
  /* Desktop speech that timed out twice in a row is not producing sound on
     this machine. Skip it (the text is on screen) so lines never pile up
     against a stuck engine; try again once every 45 seconds. */
  if ((state.ttsFails || 0) >= 2 && now - (state.ttsFailAt || 0) < 45000) {
    noteStt('tts off, skipped');
    return Promise.resolve({ spoken: false, reason: 'tts-off' });
  }
  var words = text.trim().split(/\s+/).filter(Boolean).length;
  /* the extra 4 s covers one retry with a second voice */
  var limit = TVTListen.speechTimeoutMs(words, true) + 4000;
  var flight = TVTListen.withTimeout(TVTSpeech.speak(request), limit, function () {
    noteStt('tts timeout');
    state.ttsFails = (state.ttsFails || 0) + 1;
    state.ttsFailAt = Date.now();
    try { TVTSpeech.abort(); } catch (err) { /* nothing to abort */ }
    return { spoken: false, reason: 'timeout' };
  }).then(function (info) {
    if (info && info.spoken) state.ttsFails = 0;
    return info;
  });
  return flight;
}

/* Desktop: after the recognizer is told to stop, wait (briefly) until it has
   really ended so the tutor never speaks over an open mic. */
function waitRecognizerStopped(maxMs) {
  return new Promise(function (resolve) {
    var waited = 0;
    function tick() {
      if (!state.recRunning || waited >= maxMs) { resolve(); return; }
      waited += 50;
      setTimeout(tick, 50);
    }
    tick();
  });
}

function say(parts, opts) {
  if (listeningNow()) {
    noteStt('tts blocked, listening');
    return Promise.resolve({ ignored: true });
  }
  state.lastTutorLine = ((parts && parts.ta) || '') + ' ' + ((parts && parts.en) || '');
  stopListening();
  /* every tutor line is a new arm cycle: a stale "armed"/"cued" flag from the
     last line must not skip opening the mic or the Speak-now cue */
  state.prearmed = false;
  state.speakCued = false;
  state.pendingSpeakCue = false;
  state.ttsEndedAt = 0;
  state.tutorSpeaking = true;
  applyMicMode();
  var token = state.speakGen;
  var request = {
    ta: parts && parts.ta,
    en: parts && parts.en,
    lang: (opts && opts.lang) || state.lang,
    rate: opts && opts.rate
  };
  if (isDesktop()) {
    request.onTail = function () {
      if (token !== state.speakGen) return;
      if (!voiceView()) return;
      prearmMic(token);
    };
  }
  return releaseForSpeech().then(function () {
    return isDesktop() ? waitRecognizerStopped(1200) : null;
  }).then(function () {
    return waitMs(300);
  }).then(function () {
    if (token !== state.speakGen) return { ignored: true };
    return speakWithLimit(request, parts);
  }).then(function (info) {
    if (token === state.speakGen) {
      state.tutorSpeaking = false;
      state.ttsEndedAt = Date.now();
      cueSpeakNowIfReady();
    }
    if (token !== state.speakGen) return { ignored: true };
    if (!state.holding) applyMicMode();
    if (info && info.fallback) state.tamilVoiceMissing = true;
    showVoiceBanner();
    return info || { ignored: true };
  });
}

function speechBudget(parts) {
  var text = ((parts && parts.ta) || '') + ' ' + ((parts && parts.en) || '');
  var words = text.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(7000, Math.min(28000, words * 520 + 4000));
}

function waitUntilQuiet() {
  return TVTListen.waitForQuiet({
    engine: window.speechSynthesis,
    desktop: isDesktop(),
    gapMs: TVTListen.postSpeechGapMs(isDesktop())
  });
}

/* Desktop only: open the recognizer in the last beat of the tutor line so it
   is already live when the student starts to answer. Echo of the tutor is
   ignored. The Speak-now beep waits until the line has actually finished
   and audiostart has fired. */
function prearmMic(token) {
  /* After a wrong answer the hint is spoken while gradedThisTurn is still
     true. The child may answer again during that hint, so pre-arm then too
     (only while the question is still being asked). */
  if (!isDesktop() || state.prearmed || (state.gradedThisTurn && !retryAskOpen())) return;
  if (token !== state.speakGen) return;
  if (currentEar() !== 'webspeech' && currentEar() !== 'whisper') return;
  state.prearmed = true;
  if (currentEar() === 'whisper') {
    if (state.micStream && window.TVTWhisper && TVTWhisper.startPreRoll) {
      try { TVTWhisper.startPreRoll(state.micStream); } catch (err) { /* optional */ }
    }
    return;
  }
  if (state.recRunning || state.holding) return;
  noteStt('prearm mic');
  openMicOrPulse({ keepPatience: true, forceFresh: true, prearm: true });
}

function cueSpeakNowIfReady() {
  if (state.tutorSpeaking) return;
  if (state.speakCued) {
    applyMicMode();
    return;
  }
  if (!state.audioStarted && !state.micLive) {
    state.pendingSpeakCue = true;
    return;
  }
  state.pendingSpeakCue = false;
  state.speakCued = true;
  if (state.ttsEndedAt) noteStt('mic gap ' + Math.max(0, Date.now() - state.ttsEndedAt) + 'ms');
  if (!state.beeped) {
    state.beeped = true;
    chime();
    try { if (navigator.vibrate) navigator.vibrate(20); } catch (err) { /* haptic only */ }
  }
  applyMicMode();
}

function beginFreshListen() {
  state.allowRecStop = true;
  var rec = state.rec;
  state.recStopWanted = rec || null;
  if (rec) {
    try { rec.onend = null; rec.onresult = null; rec.onerror = null; rec.onnomatch = null; } catch (err) { /* already gone */ }
    try { rec.stop(); } catch (err) {
      try { if (typeof rec.abort === 'function') rec.abort(); } catch (abortErr) { /* already stopped */ }
    }
  }
  state.rec = null;
  state.recRunning = false;
  state.holding = false;
  state.allowRecStop = false;
  var fresh = TVTListen.prepareRetry();
  releaseStuckFlags();
  state.saidText = fresh.saidText;
  state.saidMode = fresh.saidMode;
  state.saidAt = fresh.saidAt;
  state.lastInterim = fresh.lastInterim;
  state.interimHeard = [];
  state.lastResultAt = 0;
  state.draftAnswer = fresh.draftAnswer;
  state.accumulated = fresh.accumulated;
  state.heardSpeech = fresh.heardSpeech;
  state.sessionHasFinal = fresh.sessionHasFinal;
  state.gotResult = fresh.gotResult;
  state.heard = fresh.heard;
  state.restarts = fresh.restarts;
  state.alternatives = fresh.alternatives;
  state.strayAbort = false;
  state.gradedThisTurn = fresh.gradedThisTurn;
  state.userDone = fresh.userDone;
  state.suppressCommit = fresh.suppressCommit;
  clearHeard();
  paintHeard('', 'clear');
}

function sayThenListen(parts, opts) {
  var token = state.speakGen;
  var keepPatience = !!(opts && opts.keepPatience);
  return say(parts, opts).then(function (info) {
    if (info && info.ignored) return info;
    if (token !== state.speakGen) return info;
    return waitUntilQuiet().then(function (quiet) {
      if (token !== state.speakGen) return info;
      if (!voiceView()) return info;
      var engine = window.speechSynthesis;
      var plan = TVTListen.micAfterSpeech({
        speaking: !!(engine && engine.speaking),
        desktop: isDesktop(),
        stuck: !!(quiet && quiet.stuck)
      });
      if (!plan.open) return info;
      if (plan.clear) {
        /* desktop: speaking never went false. Another line of ours is not on,
           so the flag is stuck; clear it and open the mic. */
        if (state.tutorSpeaking) return info;
        noteStt('tts stuck, clearing');
        try { engine.cancel(); } catch (err) { /* already idle */ }
        try { engine.resume(); } catch (err) { /* chrome stays paused after cancel */ }
      }
      if (state.prearmed && (state.recRunning || state.holding || state.micLive)) {
        noteStt('mic already armed');
        /* The tutor line is over. A pre-armed mic kept the old "graded" flag
           from the wrong answer, and that flag made the next answer ignored. */
        if (retryAskOpen() && state.gradedThisTurn && !state.busy) {
          state.gradedThisTurn = false;
          noteStt('cleared graded flag for the retry');
        }
        if (!keepPatience) {
          state.reprompted = false;
          state.turnOpenedAt = Date.now();
        } else {
          state.repromptAt = Date.now();
        }
        if (!state.heard) {
          state.heardSpeech = false;
          if (state.resultStallTimer) {
            clearTimeout(state.resultStallTimer);
            state.resultStallTimer = null;
          }
          armPatience();
        }
        cueSpeakNowIfReady();
        if (currentEar() === 'whisper' && !state.capture) openMicOrPulse({ keepPatience: keepPatience, forceFresh: true });
        return info;
      }
      beginFreshListen();
      openMicOrPulse({ keepPatience: keepPatience, forceFresh: true });
      return info;
    });
  });
}

function voiceNoteText() {
  if (isDesktop()) return 'Tamil voice not installed on this device - reading in English';
  return ui('voiceMissing');
}

function showVoiceBanner() {
  var existing = document.getElementById('voice-banner');
  if (state.voiceNoteDismissed || !state.tamilVoiceMissing) {
    if (existing) existing.remove();
    return;
  }
  if (existing) return;
  var slot = document.getElementById('ux-chip-slot');
  var wrap = document.createElement('div');
  wrap.innerHTML = voiceChipHtml();
  if (!wrap.firstChild) return;
  if (slot) { slot.appendChild(wrap.firstChild); return; }
  var host = document.getElementById('app');
  if (host) { wrap.firstChild.classList.add('is-floating'); host.insertBefore(wrap.firstChild, host.firstChild); }
}

function speakQuestion(question, opts) {
  if (!question) return Promise.resolve();
  var used = state.view === 'tutor' && state.tutor ? state.tutor.matchUsed : [];
  return say(TVTExercise.spokenFor(question, { used: used || [] }), opts || { rate: 0.92 });
}

function clearListenTimers() {
  if (state.listenTimer) clearTimeout(state.listenTimer);
  if (state.silenceTimer) clearTimeout(state.silenceTimer);
  if (state.finalTimer) clearTimeout(state.finalTimer);
  state.finalTimer = null;
  if (state.patienceTimer) clearTimeout(state.patienceTimer);
  state.listenTimer = null;
  state.silenceTimer = null;
  state.patienceTimer = null;
  if (state.audioStallTimer) clearTimeout(state.audioStallTimer);
  state.audioStallTimer = null;
  if (state.resultStallTimer) clearTimeout(state.resultStallTimer);
  state.resultStallTimer = null;
  stopSilenceWatch();
}

function paintChunks(n) {
  var wrap = document.getElementById('mic-wrap');
  if (wrap) wrap.setAttribute('data-chunks', String(n || 0));
}

function beginSilenceWatch(ms) {
  state.checkingSilence = true;
  state.silenceMs = ms;
  applyMicMode();
  if (state.chunkTimer) clearInterval(state.chunkTimer);
  state.chunkN = 0;
  paintChunks(0);
  var step = Math.max(180, Math.round(ms / 9));
  state.chunkTimer = setInterval(function () {
    if (!state.checkingSilence) {
      clearInterval(state.chunkTimer);
      state.chunkTimer = null;
      return;
    }
    state.chunkN = Math.min(9, (state.chunkN || 0) + 1);
    paintChunks(state.chunkN);
    if (!listeningNow()) {
      try { playHud('blip'); } catch (err) { /* sound only */ }
    }
    if (state.chunkN >= 9 && state.chunkTimer) {
      clearInterval(state.chunkTimer);
      state.chunkTimer = null;
    }
  }, step);
}

function stopSilenceWatch() {
  state.checkingSilence = false;
  if (state.chunkTimer) clearInterval(state.chunkTimer);
  state.chunkTimer = null;
  paintChunks(0);
}

function discardCapture() {
  var cap = state.capture;
  state.capture = null;
  if (cap) cap.stop().catch(function () {});
}

function beginCapture() {
  if (!state.micStream || state.capture || !window.TVTWhisper || !TVTWhisper.startPcmCapture) return;
  var firstFrameAt = 0;
  var speechStartedAt = 0;
  var loudStreak = 0;
  var floorRms = 0;
  var maxTimer = null;
  var capQuestion = activeQuestion();
  var MAX_SPEECH_MS = capQuestion && TVTExercise.isBrief(capQuestion) ? 25000 : 6500;
  var CALIBRATE_MS = 400;
  function clearMax() {
    if (maxTimer) { clearTimeout(maxTimer); maxTimer = null; }
  }
  var cap = TVTWhisper.startPcmCapture(state.micStream, function (rms) {
    if (state.userDone || state.finalizing || state.tutorSpeaking) return;
    var now = Date.now();
    if (typeof rms === 'number' && rms > 0) {
      if (!firstFrameAt) firstFrameAt = now;
      if (now - firstFrameAt < CALIBRATE_MS) {
        if (rms > floorRms) floorRms = rms;
        return;
      }
      var speechThresh = Math.max(0.025, floorRms * 1.8);
      if (rms < speechThresh) {
        loudStreak = 0;
        if (!speechStartedAt && rms < floorRms) floorRms = floorRms * 0.95 + rms * 0.05;
        return;
      }
      loudStreak += 1;
      if (!speechStartedAt && loudStreak < 4) return;
    }
    if (!speechStartedAt) {
      speechStartedAt = now;
      noteStt('whisper speech rms=' + (typeof rms === 'number' ? rms.toFixed(4) : '?') + ' floor=' + floorRms.toFixed(4));
      state.heard = true;
      state.heardSpeech = true;
      orbPulse(0.55);
      applyMicMode();
      maxTimer = setTimeout(function () {
        maxTimer = null;
        if (!state.holding || state.tutorSpeaking || state.userDone) return;
        noteStt('whisper max-duration -> finish');
        finishWhisperTurn();
      }, MAX_SPEECH_MS);
    }
    state.heard = true;
    state.heardSpeech = true;
    state.lastSpeechAt = now;
    if (state.silenceTimer) clearTimeout(state.silenceTimer);
    state.silenceTimer = setTimeout(function () {
      clearMax();
      if (!state.holding || state.tutorSpeaking || state.userDone) return;
      noteStt('whisper silence -> finish');
      finishWhisperTurn();
    }, TVTListen.WHISPER_SILENCE_MS);
  }, { keepStream: isDesktop() && !!state.keepMicHot });
  state.capture = {
    stop: function () {
      clearMax();
      return cap.stop();
    }
  };
}

function isAndroid() {
  return typeof navigator !== 'undefined' && /Android/i.test(navigator.userAgent || '');
}

function isIOS() {
  if (typeof navigator === 'undefined') return false;
  var ua = navigator.userAgent || '';
  var platform = navigator.platform || '';
  return /iPad|iPhone|iPod/i.test(ua) || (platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

function isDesktop() {
  return !isAndroid() && !isIOS();
}

function forceWhisper() {
  if (state.forceWhisper || state.useWhisper) return true;
  return typeof location !== 'undefined' && /(?:^|[?&])whisper=1(?:&|$)/.test(location.search || '');
}

function whisperLib() {
  return window.TVTWhisper || null;
}

function earOptions() {
  var lib = whisperLib();
  return {
    webSpeech: TVTSpeech.recognitionSupported(),
    webSpeechFailed: !!state.webSpeechFailed,
    whisperReady: !!(lib && lib.isReady()),
    whisperFailed: !!(lib && lib.hasFailed()),
    android: isAndroid(),
    forceWhisper: forceWhisper(),
    preferWhisper: !!state.useWhisper || !!state.sessionWhisper,
    captureActive: !!(state.capture || state.micStream),
    micOpen: !!state.micStream
  };
}

function loadWhisperScript() {
  if (window.TVTWhisper) return Promise.resolve(window.TVTWhisper);
  if (state.whisperLoad) return state.whisperLoad;
  state.whisperLoad = new Promise(function (resolve, reject) {
    var tag = document.createElement('script');
    tag.src = 'js/whisper.js?v=vivamain-20261212ac3b';
    tag.async = true;
    tag.onload = function () {
      if (window.TVTWhisper) {
        attachWhisperLog(window.TVTWhisper);
        resolve(window.TVTWhisper);
      } else reject(new Error('whisper'));
    };
    tag.onerror = function () { reject(new Error('whisper')); };
    document.body.appendChild(tag);
  });
  return state.whisperLoad;
}

function whisperPrompt(question) {
  if (state.lang === 'en') return '';
  var lesson = null;
  if (state.tutor && state.tutor.lessonId) {
    var loc = locateLesson(state.tutor.lessonId);
    lesson = loc && loc.lesson;
  }
  return TVTEngine.biasPrompt(state.lang, TVTEngine.questionVocab(question, lesson));
}

function resetEarForQuestion() {
  state.flipSttLang = false;
  state.flippedSttLang = false;
  state.prearmed = false;
  state.pendingSpeakCue = false;
  state.speakCued = false;
  state.earlyRetried = false;
  state.ttsEndedAt = 0;
  state.firstResultOfTurn = true;
  state.keepMicHot = true;
  if (state.forceWhisper) return;
  state.webSpeechFailed = false;
  state.sessionWhisper = false;
  state.useWhisper = false;
  state.earDown = '';
  if (state.stallWhisper) {
    state.webSpeechFailed = true;
    state.sessionWhisper = true;
    state.earDown = 'audio-capture';
  }
}

function currentEar() {
  return TVTEngine.chooseEngine(earOptions());
}

function ensureMic() {
  if (state.tutorSpeaking) return Promise.resolve(null);
  if (currentEar() !== 'whisper') return Promise.resolve(null);
  if (state.micStream) return Promise.resolve(state.micStream);
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return Promise.resolve(null);
  var audio = window.TVTMicLevel ? TVTMicLevel.constraints() : {
    echoCancellation: false,
    noiseSuppression: false,
    autoGainControl: true,
    channelCount: 1
  };
  return navigator.mediaDevices.getUserMedia({ audio: audio }).catch(function () {
    return navigator.mediaDevices.getUserMedia({ audio: true });
  })
    .then(function (stream) {
      if (state.tutorSpeaking) {
        stream.getTracks().forEach(function (track) { track.stop(); });
        return null;
      }
      state.micStream = stream;
      return stream;
    })
    .catch(function () {
      state.micDenied = true;
      return null;
    });
}

function showMicMessage(kind) {
  if (!isDesktop()) return;
  state.micProblemKind = kind;
  var text = kind === 'no-device'
    ? 'No microphone found. Plug in a mic, or type your answer.'
    : 'Microphone is blocked. Allow the mic in Chrome, or type your answer.';
  var node = document.getElementById('mic-problem');
  if (!node) {
    node = document.createElement('p');
    node.id = 'mic-problem';
    node.className = 'mic-problem';
    node.setAttribute('role', 'alert');
    var host = document.getElementById('app');
    if (!host) return;
    host.insertBefore(node, host.firstChild);
  }
  node.hidden = false;
  node.textContent = text;
}

function requestMicPermission() {
  if (!isDesktop()) return Promise.resolve(true);
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
    state.micDenied = true;
    showMicMessage('no-device');
    return Promise.resolve(false);
  }
  var job = TVTListen.probeMic({
    desktop: true,
    mediaDevices: navigator.mediaDevices,
    permissions: navigator.permissions
  }).then(function (result) {
    if (result.granted) state.micGranted = true;
    if (result.reason === 'no-device') {
      state.micDenied = true;
      showMicMessage('no-device');
      return false;
    }
    if (result.reason === 'denied') {
      state.micDenied = true;
      showMicMessage('denied');
      return false;
    }
    if (!result.ok) return false;
    if (result.reason !== 'timeout') {
      state.micDenied = false;
      state.micProblemKind = '';
      var node = document.getElementById('mic-problem');
      if (node) node.hidden = true;
    }
    return true;
  }, function () {
    return false;
  }).then(function (ok) {
    if (state.micPermit === job) state.micPermit = null;
    return ok;
  });
  state.micPermit = job;
  return job;
}

/* Desktop only. The recognizer started but the browser never reported audio.
   Try one clean restart, then use the Whisper ear. Never runs while the mic
   permission is unknown, so a pending prompt is not disturbed. */
function armAudioStall(rec) {
  if (state.audioStallTimer) clearTimeout(state.audioStallTimer);
  state.audioStallTimer = null;
  if (!isDesktop()) return;
  state.audioStallTimer = setTimeout(function () {
    state.audioStallTimer = null;
    if (state.rec !== rec) return;
    var action = TVTListen.audioStallAction({
      desktop: isDesktop(),
      micGranted: !!state.micGranted,
      holding: !!state.holding,
      audioStarted: !!state.audioStarted,
      heardSpeech: !!state.heardSpeech,
      attempts: state.audioStallTries || 0
    });
    if (action === 'none') return;
    state.audioStallTries = (state.audioStallTries || 0) + 1;
    noteStt('no audiostart -> ' + action);
    if (action === 'restart') {
      beginFreshListen();
      setTimeout(function () {
        if (state.rec || state.tutorSpeaking || !voiceView()) return;
        openMicOrPulse({ keepPatience: true, forceFresh: true });
      }, 350);
      return;
    }
    state.stallWhisper = true;
    state.webSpeechFailed = true;
    state.sessionWhisper = true;
    state.earDown = 'audio-capture';
    state.switchedNotice = true;
    beginFreshListen();
    highlightType();
    paintEar();
    openMicOrPulse({ keepPatience: true, forceFresh: true });
  }, TVTListen.AUDIO_STALL_MS);
}

/* Desktop only. speechstart fired but Chrome sent no transcript — common
   when a Tamil answer is spoken to an en-IN recognizer. Try the other
   language once, without waiting for the student to shout or tap Done. */
function armSpeechResultStall(rec) {
  if (state.resultStallTimer) clearTimeout(state.resultStallTimer);
  state.resultStallTimer = null;
  if (!isDesktop()) return;
  state.resultStallTimer = setTimeout(function () {
    state.resultStallTimer = null;
    if (state.rec !== rec) return;
    var action = TVTListen.speechResultStallAction({
      desktop: isDesktop(),
      holding: !!state.holding,
      heardSpeech: !!state.heardSpeech,
      gotResult: !!state.gotResult,
      userDone: !!state.userDone,
      graded: !!state.gradedThisTurn,
      flipped: !!state.flippedSttLang,
      whisperReady: !!(whisperLib() && whisperLib().isReady())
    });
    if (action === 'whisper') {
      noteStt('speech without transcript again -> whisper');
      state.stallWhisper = true;
      state.webSpeechFailed = true;
      state.sessionWhisper = true;
      state.earDown = 'no-transcript';
      state.switchedNotice = true;
      beginFreshListen();
      paintEar();
      openMicOrPulse({ keepPatience: true, forceFresh: true });
      return;
    }
    if (action !== 'flip') return;
    var next = TVTListen.otherSttLang(rec.lang || (state.lang === 'en' ? 'en-IN' : 'ta-IN'));
    state.flipSttLang = true;
    state.flippedSttLang = true;
    noteStt('speech without transcript, try ' + next);
    beginFreshListen();
    setTimeout(function () {
      if (state.rec || state.tutorSpeaking || state.gradedThisTurn || state.userDone) return;
      if (!voiceView()) return;
      openMicOrPulse({ keepPatience: true, forceFresh: true });
    }, 350);
  }, TVTListen.SPEECH_RESULT_STALL_MS);
}

function hearingNow() {
  /* After a grade (including stuck-grade), desktop must be able to stop the
     recognizer. Otherwise say() hits "stop skipped, hearing" while Chrome is
     still winding down, and the tutor line never plays. */
  return isDesktop() && !state.gradedThisTurn && !!(state.heardSpeech && state.recRunning);
}

function prepareDesktopVoice() {
  unlockAudio();
  if (state.uiAudio && state.uiAudio.state === 'suspended') {
    try { state.uiAudio.resume(); } catch (err) { /* still locked */ }
  }
  if (window.TVTSpeech && TVTSpeech.prime) TVTSpeech.prime();
  if (window.speechSynthesis) {
    try { window.speechSynthesis.resume(); } catch (err) { /* ignore */ }
  }
}

function attachWhisperLog(api) {
  if (!api || api.__logged) return api;
  api.setLogger(function (line) {
    noteStt(line);
    if (/error|timed out|failed/i.test(line)) showWhisperStatus(line, true);
  });
  api.__logged = true;
  return api;
}

function showWhisperStatus(text, isError) {
  state.whisperStatus = text;
  var el = document.getElementById('whisper-load');
  if (el) {
    el.hidden = false;
    el.textContent = text;
    el.style.color = isError ? '#b91c1c' : '';
  }
  var note = document.getElementById('listen-note');
  if (isError) {
    if (!note) {
      var wrap = document.querySelector('.mic-wrap');
      if (wrap && wrap.parentNode) {
        note = document.createElement('p');
        note.id = 'listen-note';
        note.className = 'note';
        wrap.parentNode.insertBefore(note, wrap);
      }
    }
    if (note) {
      note.hidden = false;
      note.textContent = text;
    }
  }
}

function onWhisperProgress(pct, status, errText) {
  state.whisperPct = pct || 0;
  var bytes = whisperLib() && whisperLib().bytes ? whisperLib().bytes() : null;
  if (bytes && bytes.total && bytes.pct < 100) state.gateSawDownload = true;
  if (status === 'failed') {
    showWhisperStatus('Whisper error: ' + (errText || (whisperLib() && whisperLib().lastError()) || 'load failed'), true);
    noteStt('model error ' + (errText || ''));
  } else if (status === 'retrying') {
    state.gateRetry = true;
    state.allowTypingStart = true;
    showWhisperStatus('Slow network… retrying', true);
  } else if ((bytes && bytes.pct >= 99) && status !== 'ready') {
    if (!state.prepStarted) state.prepStarted = Date.now();
    state.prepPct = Math.min(90, Math.round((Date.now() - state.prepStarted) / 80));
  } else if (status === 'ready') {
    state.prepPct = 100;
    state.gateReady = true;
    persist(function (data) { data.whisperCached = true; });
    if (state.typingUntilVoice && voiceView() && !state.tutorSpeaking && !state.holding) {
      noteStt('voice ready');
      openMicOrPulse();
    }
  } else if (state.view !== 'gate' && currentEar() === 'whisper' && status !== 'ready') {
    showWhisperStatus('Loading Whisper… ' + (bytes ? bytes.pct : state.whisperPct || 0) + '%', false);
  }
  if (state.view === 'gate') paintGate();
  else paintEar();
}

function hudLine() {
  var chrome = TVTSpeech.recognitionSupported() && !state.webSpeechFailed && !state.forceWhisper;
  var ear = chrome ? 'CHROME' : 'WHISPER';
  var lang = state.lang === 'en' ? 'EN-IN' : 'TA-IN';
  var model = 'MODEL —';
  var lib = whisperLib();
  if (lib && lib.isReady && lib.isReady()) model = 'MODEL 100%';
  else if (lib && lib.bytes) model = 'MODEL ' + (lib.bytes().pct || 0) + '%';
  var step = '';
  if (state.view === 'tutor' && state.tutor) step = '   Q ' + (state.tutor.index + 1);
  else if (state.view === 'quiz' && state.quiz) step = '   QUIZ';
  else if (state.view === 'blaster' && state.blaster) step = '   BLASTER';
  return 'EAR: ' + ear + '   LANG: ' + lang + '   ' + model + step;
}

function paintEar() {
  var ear = currentEar();
  var badge = document.getElementById('whisper-badge');
  var used = document.getElementById('engine-used');
  var load = document.getElementById('whisper-load');
  if (badge) {
    badge.hidden = ear !== 'whisper';
    if (ear === 'whisper') {
      badge.textContent = state.switchedNotice
        ? 'Switched to Whisper (on-device)'
        : 'Powered by Whisper (on-device)';
    }
  }
  if (load) {
    var lib = whisperLib();
    var loading = lib && !lib.isReady() && !lib.hasFailed();
    if (loading && ear !== 'whisper') {
      load.hidden = false;
      var pct = lib.bytes ? lib.bytes().pct : 0;
      load.textContent = 'Whisper ' + pct + '%';
    } else if (!loading && !state.whisperStatus) load.hidden = true;
  }
  var hud = document.getElementById('hud-read');
  if (hud) hud.textContent = hudLine();
  if (!used) return;
  used.hidden = false;
  if (state.engineUsed === 'whisper') {
    used.textContent = state.lang === 'en' ? 'Heard by Whisper' : 'விஸ்பர் கேட்டது';
  } else if (state.engineUsed === 'webspeech') {
    used.textContent = state.lang === 'en' ? 'Heard by Chrome' : 'குரோம் கேட்டது';
  } else if (ear === 'whisper') {
    used.textContent = state.lang === 'en' ? 'Listening with Whisper' : 'விஸ்பர் கேட்கிறது';
  } else if (ear === 'webspeech') {
    used.textContent = state.lang === 'en' ? 'Listening with Chrome' : 'குரோம் கேட்கிறது';
  } else {
    used.textContent = state.lang === 'en' ? 'Type your answer' : 'தட்டச்சு செய்யுங்கள்';
  }
}

function closeChime() {
  var ctx = state.audioCtx;
  state.audioCtx = null;
  if (!ctx) return;
  try { ctx.close(); } catch (err) { /* already closed */ }
}

function silenceForSpeech() {
  releaseMic();
  closeChime();
  if (window.TVTWhisper && TVTWhisper.closeAudio) TVTWhisper.closeAudio();
}

function releaseMic() {
  stopMeterNow();
  discardCapture();
  if (state.micStream) {
    state.micStream.getTracks().forEach(function (track) { track.stop(); });
    state.micStream = null;
  }
}

function releaseRecognizer() {
  return new Promise(function (resolve) {
    state.speakGen = (state.speakGen || 0) + 1;
    try { TVTSpeech.cancel(); } catch (err) { /* nothing speaking */ }
    clearListenTimers();
    if (state.restartTimer) clearTimeout(state.restartTimer);
    state.restartTimer = null;
    state.queuedStart = null;
    var rec = state.rec;
    var running = !!(rec && state.recRunning);
    function done() {
      var reset = TVTListen.resetListenFlags({
        recRunning: running,
        holding: state.holding
      });
      state.rec = null;
      state.recRunning = reset.recRunning;
      state.holding = reset.holding;
      state.userDone = reset.userDone;
      state.suppressCommit = reset.suppressCommit;
      state.suppressRec = null;
      state.doneCommitted = false;
      state.finalizing = false;
      state.finishing = false;
      state.busy = false;
      state.tutorSpeaking = false;
      state.hearFlash = '';
      state.lastTutorLine = reset.lastTutorLine;
      state.micLive = reset.micLive;
      state.heardSpeech = reset.heardSpeech;
      state.lastInterim = '';
      state.interimHeard = [];
      state.sessionHasFinal = false;
      state.beeped = false;
      clearHeard();
      state.userDone = false;
      resolve(reset);
    }
    if (!running) {
      done();
      return;
    }
    var finished = false;
    function finish() {
      if (finished) return;
      finished = true;
      try { rec.onend = null; rec.onresult = null; rec.onerror = null; rec.onnomatch = null; } catch (err) { /* already gone */ }
      done();
    }
    rec.onend = finish;
    state.recStopWanted = rec;
    try { rec.stop(); } catch (err) {
      try { if (typeof rec.abort === 'function') rec.abort(); } catch (abortErr) { /* already stopped */ }
      finish();
    }
    setTimeout(finish, 450);
  });
}

function stopListening() {
  if (hearingNow() && !state.allowRecStop) {
    noteStt('stop skipped, hearing');
    return;
  }
  state.holding = false;
  state.userDone = true;
  state.suppressCommit = true;
  state.restarting = false;
  state.finalizing = false;
  clearListenTimers();
  state.listenDone = true;
  if (state.restartTimer) clearTimeout(state.restartTimer);
  state.restartTimer = null;
  if (state.doneTimer) clearTimeout(state.doneTimer);
  state.doneTimer = null;
  state.doneWait = false;
  var rec = state.rec;
  state.suppressRec = rec || null;
  if (rec && state.recRunning) {
    state.recStopWanted = rec;
    try { rec.stop(); } catch (err) {
      try { if (typeof rec.abort === 'function') rec.abort(); } catch (abortErr) { /* already stopped */ }
    }
    setTimeout(function () {
      if (state.suppressRec !== rec) return;
      state.suppressRec = null;
      state.suppressCommit = false;
      if (state.rec === rec) {
        state.recRunning = false;
        state.rec = null;
        rec.onend = null;
        noteStt('stop timeout');
      }
    }, 800);
  } else {
    state.recRunning = false;
    state.suppressRec = null;
    if (rec) {
      rec.onend = null;
      state.rec = null;
    }
  }
  discardCapture();
  releaseMic();
  setListeningUI(false, '');
}

function noteStt(message) {
  if (!state.debug) return;
  state.sttLog = state.sttLog || [];
  var stamp = new Date().toISOString().slice(11, 19);
  state.sttLog.push(stamp + ' ' + message);
  if (state.sttLog.length > 30) state.sttLog.shift();
  var el = document.getElementById('stt-log');
  var copy = document.getElementById('copy-log');
  if (copy) copy.hidden = false;
  var retry = document.getElementById('retry-rec');
  if (retry) retry.hidden = !state.lastAudio;
  if (!el) return;
  el.hidden = false;
  el.textContent = state.sttLog.join('\n');
}

function rememberRecording(audio) {
  var samples = audio && audio.samples;
  var rate = audio && audio.sampleRate ? audio.sampleRate : 16000;
  if (!samples || !samples.length) return;
  var wav = encodeWav(samples, rate);
  if (state.lastWavUrl) URL.revokeObjectURL(state.lastWavUrl);
  state.lastWavUrl = URL.createObjectURL(wav);
  var btn = document.getElementById('play-rec');
  if (btn) btn.hidden = !state.debug;
}

function encodeWav(samples, rate) {
  var length = samples.length;
  var buffer = new ArrayBuffer(44 + length * 2);
  var view = new DataView(buffer);
  function write(offset, text) {
    var i;
    for (i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  }
  write(0, 'RIFF');
  view.setUint32(4, 36 + length * 2, true);
  write(8, 'WAVE');
  write(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, 'data');
  view.setUint32(40, length * 2, true);
  var i;
  for (i = 0; i < length; i++) {
    var value = samples[i];
    if (value > 1) value = 1;
    if (value < -1) value = -1;
    view.setInt16(44 + i * 2, value < 0 ? value * 0x8000 : value * 0x7FFF, true);
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

function retryRecognition() {
  if (!state.lastAudio) return;
  noteStt('retry recognition');
  var lib = whisperLib();
  if (!lib) return;
  attachWhisperLog(lib);
  state.clipWaiting = true;
  if (lib.hasFailed && lib.hasFailed() && lib.retryLoad) lib.retryLoad();
  lib.transcribe(state.lastAudio, {
    language: state.lang === 'en' ? 'english' : 'tamil',
    prompt: whisperPrompt(activeQuestion())
  }).then(function (raw) {
    state.clipWaiting = false;
    noteStt('whisper "' + (raw || '') + '"');
    var text = raw || '';
    if (!text || (lib.isHallucination && lib.isHallucination(raw)) || TVTCoach.isBlankAnswer(text)) {
      hearNothing();
      return;
    }
    state.engineUsed = 'whisper';
    paintHeard(text, 'final');
    paintEar();
    submitAnswer(text, []);
  }).catch(function (err) {
    state.clipWaiting = false;
    showWhisperStatus(err && err.message ? err.message : 'Whisper failed', true);
  });
}

function playLastRecording() {
  if (!state.lastWavUrl) return;
  var audio = new Audio(state.lastWavUrl);
  audio.play();
}

function copyLog() {
  var el = document.getElementById('stt-log');
  var text = el && el.textContent ? el.textContent : (state.sttLog || []).join('\n');
  function done() {
    var copy = document.getElementById('copy-log');
    if (copy) copy.textContent = state.lang === 'en' ? 'Copied' : 'நகலானது';
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text, done); });
    return;
  }
  fallbackCopy(text, done);
}

function fallbackCopy(text, done) {
  var area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', 'readonly');
  area.style.position = 'fixed';
  area.style.left = '0';
  area.style.top = '0';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.focus();
  area.select();
  try { document.execCommand('copy'); } catch (err) { /* the text stays selected */ }
  document.body.removeChild(area);
  if (done) done();
}

function setListeningUI(on, text) {
  var bubble = document.getElementById('interim');
  if (bubble) {
    if (on || text) {
      bubble.hidden = false;
      var prefix = state.lang === 'en' ? 'heard: ' : 'கேட்டது: ';
      bubble.textContent = prefix + (text || '…');
    } else {
      bubble.hidden = true;
      bubble.textContent = '';
    }
  }
  applyMicMode();
}

function heardText() {
  return TVTListen.combineTranscript(state.bank, state.finals, state.interimOnly);
}

function absorbHeard() {
  var piece = ((state.finals || []).join(' ') + ' ' + (state.interimOnly || '')).replace(/\s+/g, ' ').trim();
  if (!piece) return;
  state.bank = state.bank || [];
  state.bank.push(piece);
  state.finals = [];
  state.interimOnly = '';
}

function pendingSpoken() {
  return TVTListen.pickDoneText([
    state.saidMode === 'hearing' ? '' : state.saidText,
    state.draftAnswer,
    state.accumulated,
    (state.finals || []).join(' '),
    state.lastInterim
  ]);
}

function retryAskOpen() {
  var session = state.tutor;
  return state.view === 'tutor' && !!session && session.phase === 'ask' && (session.attempt || 0) >= 1;
}

function micShouldBeLive() {
  if (!voiceView() || state.tutorSpeaking) return false;
  if (state.busy || state.finalizing || state.doneWait || state.finishing || state.userDone) return false;
  var session = liveSession();
  if (session && session.phase && session.phase !== 'ask') return false;
  if (currentEar() !== 'webspeech') return false;
  return !!state.holding;
}

/* Watchdog: the mic can look like it is listening while the recognizer is
   dead (an end without a restart, an abort we did not ask for). Every 1.5 s
   check that a recognizer is really running once the tutor has finished, and
   start a fresh one if not. It does not restart while the child is mid-answer. */
var MIC_WATCHDOG_MS = 1500;
function startMicWatchdog() {
  if (state.micWatchdog) return;
  state.micWatchdog = setInterval(micWatchdogTick, MIC_WATCHDOG_MS);
}
function micWatchdogTick() {
  if (!voiceView() || document.hidden) return;
  if (state.tutorSpeaking || state.busy || state.finalizing || state.doneWait || state.finishing) return;
  var session = liveSession();
  if (session && session.phase && session.phase !== 'ask') return;
  if (currentEar() !== 'webspeech') return;
  if (!state.holding) return;
  if (state.rec && state.recRunning) return;
  if (state.restartTimer || state.queuedStart || state.pendingListen) return;
  noteStt('watchdog: mic shows listening but recognizer is not running, restarting');
  state.micLive = false;
  openMicOrPulse({ keepPatience: true, forceFresh: true });
}

function releaseStuckFlags() {
  var flags = TVTListen.resetTurnFlags();
  state.finalizing = flags.finalizing;
  state.userDone = flags.userDone;
  state.doneCommitted = flags.doneCommitted;
  state.suppressCommit = flags.suppressCommit;
  state.doneWait = flags.doneWait;
  state.finishing = flags.finishing;
  state.finishStopped = flags.finishStopped;
  state.watchdogFired = flags.watchdogFired;
  state.gradedThisTurn = flags.gradedThisTurn;
  state.checkingSilence = flags.checkingSilence;
  if (state.watchTimer) clearTimeout(state.watchTimer);
  state.watchTimer = null;
  stopSilenceWatch();
}

function armWatchdog() {
  if (state.watchTimer) clearTimeout(state.watchTimer);
  var wait = (state.silenceMs || TVTListen.SILENCE_MS) + 2000;
  state.watchTimer = setTimeout(watchdogGrade, wait);
}

function watchdogGrade() {
  state.watchTimer = null;
  var now = Date.now();
  var receiving = !!(state.lastResultAt && now - state.lastResultAt < 800);
  var fire = TVTListen.shouldWatchdog({
    saidText: state.saidMode === 'hearing' ? '' : state.saidText,
    graded: !!state.gradedThisTurn,
    fired: !!state.watchdogFired,
    receiving: receiving,
    saidAt: state.saidAt,
    silenceMs: state.silenceMs || TVTListen.SILENCE_MS
  }, now);
  if (!fire) {
    if (receiving && state.saidText && !state.gradedThisTurn) armWatchdog();
    return;
  }
  var text = pendingSpoken();
  if (!text || TVTCoach.isBlankAnswer(text)) return;
  state.watchdogFired = true;
  noteStt('watchdog grade');
  releaseStuckFlags();
  state.watchdogFired = true;
  submitAnswer(text, state.alternatives || []);
}

function gradeStuck(reason) {
  var text = pendingSpoken();
  var silenceElapsed = !!(state.lastSpeechAt && Date.now() - state.lastSpeechAt >= TVTListen.SILENCE_MS);
  if (!TVTListen.endShouldGrade({
    pending: text,
    graded: !!state.gradedThisTurn,
    finishing: !!state.finishing,
    doneWait: !!state.doneWait,
    suppressCommit: !!state.suppressCommit,
    userDone: !!state.userDone,
    finalizing: !!state.finalizing,
    restart: true,
    silenceElapsed: silenceElapsed
  })) return false;
  if (TVTCoach.isBlankAnswer(text)) return false;
  noteStt('stuck grade ' + reason);
  releaseStuckFlags();
  submitAnswer(text, state.alternatives || []);
  return true;
}

function armSilence() {
  if (state.silenceTimer) clearTimeout(state.silenceTimer);
  beginSilenceWatch(TVTListen.SILENCE_MS);
  state.silenceTimer = setTimeout(function () {
    stopSilenceWatch();
    applyMicMode();
    if (state.gradedThisTurn) return;
    if (gradeStuck('silence')) return;
    if (!state.holding || state.userDone) return;
    if (TVTListen.decide(listenSnapshot(), Date.now()) === 'finalize') finalizeAnswer();
  }, TVTListen.SILENCE_MS);
}

function armPatience() {
  if (state.patienceTimer) clearTimeout(state.patienceTimer);
  state.patienceTimer = setTimeout(function () {
    if (state.userDone || state.heard || state.finalizing || state.heardSpeech || shooterLive() || fcLive()) return;
    if (state.capture && !state.rec) {
      noteStt('whisper patience -> finish');
      finishWhisperTurn();
      return;
    }
    if (state.recRunning || state.holding) {
      var live = state.rec;
      if (live) {
        try { live.stop(); } catch (err) { /* onend will re-prompt */ }
      }
      return;
    }
    var choice = TVTListen.decide(listenSnapshot(), Date.now());
    if (choice === 'reprompt') repromptGently();
    else if (choice === 'type') showTypeFallback();
  }, TVTListen.PATIENCE_MS);
}

function listenSnapshot() {
  /* in the shooting game a tap is as good as a word: never reprompt, never end the turn on silence */
  var playing = shooterLive() || fcLive();
  return {
    heard: playing || !!state.heard,
    lastSpeechAt: playing ? Date.now() : (state.lastSpeechAt || 0),
    openedAt: state.turnOpenedAt || 0,
    reprompted: !!state.reprompted,
    repromptAt: state.repromptAt || 0,
    userDone: !!state.userDone,
    finalizing: !!state.finalizing,
    restarts: state.restarts || 0,
    error: state.listenError || '',
    finishing: !!state.finishing,
    lastResultAt: state.lastSpeechAt || 0,
    speechStarted: !!state.heardSpeech
  };
}

function promptLine(key) {
  var prompt = TVTSpeech.prompts[key] || TVTSpeech.prompts['no-speech'];
  if (!prompt) return '';
  return state.lang === 'en' ? prompt.en : prompt.ta;
}

function showVoiceNote(key) {
  var session = liveSession();
  if (session) session.note = key;
  var node = document.getElementById('listen-note');
  if (node) {
    node.hidden = !key;
    node.textContent = key ? promptLine(key) : '';
    return;
  }
  render();
  say({ ta: (TVTSpeech.prompts[key] || {}).ta, en: (TVTSpeech.prompts[key] || {}).en });
}

function finishListen() {
  if (state.finalizing || state.userDone) return;
  absorbHeard();
  state.userDone = true;
  finalizeAnswer();
}

function finalizeAnswer() {
  if (state.finalizing || state.gradedThisTurn) return;
  state.finalizing = true;
  state.gradedThisTurn = true;
  if (state.watchTimer) { clearTimeout(state.watchTimer); state.watchTimer = null; }
  state.userDone = true;
  var text = currentAnswerText();
  var alts = (state.alternatives || []).slice();
  var err = state.listenError || '';
  clearListenTimers();
  var rec = state.rec;
  state.rec = null;
  state.holding = false;
  state.listenDone = true;
  state.showPulse = false;
  if (rec) {
    rec.onend = null;
    rec.onresult = null;
    rec.onerror = null;
    try { rec.stop(); } catch (stopErr) { /* ending */ }
  }
  setListeningUI(false, '');
  var capture = state.capture;
  state.capture = null;
  var blobPromise = capture ? capture.stop().then(function (blob) {
    releaseMic();
    return blob;
  }) : Promise.resolve(null);
  if (!capture) releaseMic();
  setTimeout(function () {
    state.finalizing = false;
    if (err === 'not-allowed' || err === 'service-not-allowed' || err === 'audio-capture' || err === 'network' || err === 'language-not-supported') {
      state.webSpeechFailed = true;
    }
    if (err && TVTCoach.isBlankAnswer(text) && currentEar() !== 'whisper') {
      showVoiceNote(err);
      highlightType();
      return;
    }
    blobPromise.then(function (blob) {
      gradeTurn(text, alts, blob);
    }).catch(function () {
      gradeTurn(text, alts, null);
    });
  }, 600);
}

function relisten() {
  state.userDone = false;
  state.finalizing = false;
  state.heard = false;
  state.bank = [];
  state.finals = [];
  state.interimOnly = '';
  state.listenError = '';
  if (!voiceView()) return;
  if (currentEar() === 'whisper') startWhisperTurn({ restart: true });
  else if (currentEar() === 'webspeech') startRecognizer({ restart: true });
  else showTypeFallback();
}

function deliverHeard(whisperText, webText, alts) {
  var picked = TVTEngine.pickHeard({
    engine: currentEar(),
    whisperText: whisperText,
    webText: webText
  });
  state.whisperTranscript = whisperText || '';
  state.webTranscript = webText || '';
  if (state.debug) paintDebug(picked.used, whisperText, webText);
  if (picked.relisten || TVTCoach.isBlankAnswer(picked.text)) {
    if (currentEar() === 'type') showTypeFallback();
    else relisten();
    return;
  }
  state.engineUsed = picked.used;
  paintEar();
  paintAnswerBox(picked.text);
  submitAnswer(picked.text, alts || []);
}

function gradeTurn(webText, alts, blob) {
  var question = activeQuestion();
  var engine = currentEar();
  if (engine === 'whisper' && blob && blob.size) {
    var interim = document.getElementById('interim');
    if (interim) {
      interim.hidden = false;
      interim.textContent = state.lang === 'en' ? 'Hearing that…' : 'கேட்டுக்கொண்டிருக்கிறேன்…';
    }
    var ready = TVTWhisper.isReady() ? Promise.resolve() : TVTWhisper.warmUp(onWhisperProgress);
    ready.then(function () {
      if (!TVTWhisper.isReady()) {
        deliverHeard('', webText, alts);
        return null;
      }
      return TVTWhisper.transcribe(blob, {
        language: state.lang === 'en' ? 'english' : 'tamil',
        prompt: whisperPrompt(question)
      }).then(function (raw) {
        var text = raw || '';
        noteStt('whisper "' + text + '"');
        if (text) paintHeard(text, 'final');
        silenceForSpeech();
        deliverHeard(text, webText, alts);
      });
    }).catch(function () {
      silenceForSpeech();
      deliverHeard('', webText, alts);
    });
    return;
  }
  deliverHeard('', webText, alts);
}

function paintDebug(used, whisperText, webText) {
  var el = document.getElementById('engine-debug');
  if (!el) return;
  el.hidden = false;
  el.textContent = 'debug · ' + used + ' · whisper: ' + (whisperText || '—') + ' · web: ' + (webText || '—');
}

/* Tap-to-answer. A student who is not heard, or whose speech was unclear, is
   never left to shout or repeat: after one gentle retry the lesson offers the
   right answer plus two others from the same lesson as big buttons. A tap goes
   through the same grading as a typed answer. */
function answerText(question) {
  var a = question && question.answer;
  if (!a) return '';
  return state.lang === 'en' ? (a.en || a.ta || '') : (a.ta || a.en || '');
}

function buildChoices(lesson, question) {
  var right = answerText(question);
  var seen = {};
  seen[right.toLowerCase()] = true;
  var pool = [];
  /* build aa: a very short lesson (only with ?all=1) borrows wrong choices from the other lessons of the same part */
  var bank = (lesson.questions || []);
  if (bank.length < 3 && lesson.part) subjectLessons(lesson.part).forEach(function (l) { if (l.id !== lesson.id) bank = bank.concat(l.questions || []); });
  bank.forEach(function (other) {
    if (other.id === question.id) return;
    if (bank.length === (lesson.questions || []).length && (other.type || '') !== (question.type || '')) return;
    var text = answerText(other);
    if (!text || seen[text.toLowerCase()]) return;
    var wrong = true;
    try { wrong = (TVTGrade.gradeAnswer(question, text, {}).stars || 0) < 2; } catch (err) { wrong = true; }
    if (!wrong) return;
    seen[text.toLowerCase()] = true;
    pool.push(text);
  });
  /* Look-alike choices: a number question gets numbers, a word question gets words. */
  var isNum = function (text) { return /\d|^(one|two|three|four|five|six|seven|eight|nine|ten)\b/i.test(text); };
  var same = pool.filter(function (text) { return isNum(text) === isNum(right); });
  var rest = pool.filter(function (text) { return isNum(text) !== isNum(right); });
  var picks = shuffle(same).concat(shuffle(rest)).slice(0, 2);
  var items = shuffle([{ text: right, right: true }].concat(picks.map(function (text) { return { text: text, right: false }; })));
  return { qid: question.id, lang: state.lang, items: items };
}

function ensureChoices(session, loc, question) {
  if (!session.choices || session.choices.qid !== question.id || session.choices.lang !== state.lang) {
    session.choices = buildChoices(loc.lesson, question);
  }
  return session.choices;
}

function choicesHtml(session, loc, question) {
  if (TVTExercise.isOptionType(question) || TVTExercise.isBrief(question)) return '';
  var wanted = (session.choices && session.choices.qid === question.id) || (session.attempt || 0) >= 1;
  if (!wanted || session.phase !== 'ask') return '';
  var set = ensureChoices(session, loc, question);
  if (set.items.length < 2) return '';
  return '<div class="choices" id="choices" role="group" aria-label="' + esc(ui('choicesLabel')) + '">' +
    '<p class="choices-title">' + esc(ui('choicesLabel')) + '</p>' +
    set.items.map(function (item, i) {
      return '<button type="button" class="choice-btn" data-action="choose-answer" data-i="' + i + '">' + esc(item.text) + '</button>';
    }).join('') + '</div>';
}

function offerChoices() {
  if (state.view !== 'tutor' || !state.tutor) return;
  var session = state.tutor;
  var loc = locateLesson(session.lessonId);
  var question = loc && tutorLesson(session, loc.lesson).questions[session.index];
  if (!question || session.phase !== 'ask') return;
  ensureChoices(session, loc, question);
  var html = choicesHtml(session, loc, question);
  var old = document.getElementById('choices');
  if (old) old.remove();
  if (!html) return;
  var host = document.getElementById('type-form');
  if (!host || !host.parentNode) return;
  var holder = document.createElement('div');
  holder.innerHTML = html;
  host.parentNode.insertBefore(holder.firstChild, host);
}

function pickChoice(index) {
  var session = state.tutor;
  if (!session || !session.choices || state.busy) return;
  var item = session.choices.items[index];
  if (!item) return;
  submitAnswer(item.text, [item.text]);
}

function showTypeFallback() {
  state.userDone = true;
  state.holding = false;
  clearListenTimers();
  var rec = state.rec;
  state.rec = null;
  if (rec) {
    rec.onend = null;
    rec.onresult = null;
    rec.onerror = null;
    try { rec.stop(); } catch (err) { /* ignore */ }
  }
  setListeningUI(false, '');
  highlightType();
  var node = document.getElementById('listen-note');
  if (node) {
    node.hidden = false;
    node.textContent = promptLine('no-speech');
  }
  try { offerChoices(); } catch (err) { /* typing still works */ }
}

function highlightType() {
  var box = document.querySelector('.type-box');
  if (box) box.classList.add('is-needed');
}

function repromptGently() {
  if (state.reprompted || state.userDone || state.heardSpeech || state.recRunning) return;
  state.reprompted = true;
  state.repromptAt = Date.now();
  state.speakGen += 1;
  stopListening();
  state.reprompted = true;
  sayThenListen(TVTSpeech.prompts.takeTime, { keepPatience: true });
}

function readResults(event) {
  var list = [];
  var i;
  var j;
  if (!event || !event.results) return list;
  for (i = 0; i < event.results.length; i++) {
    var result = event.results[i];
    var alternatives = [];
    var limit = Math.min(result.length || 0, 3);
    for (j = 0; j < limit; j++) alternatives.push((result[j] && result[j].transcript) || '');
    if (!alternatives.length && result[0]) alternatives.push(result[0].transcript || '');
    list.push({ isFinal: !!result.isFinal, alternatives: alternatives });
  }
  return list;
}

function clearHeard() {
  var fresh = TVTListen.blankTranscript();
  state.turnEpoch = (state.turnEpoch || 0) + 1;
  state.draftAnswer = fresh.draftAnswer;
  state.accumulated = fresh.accumulated;
  state.alternatives = fresh.alternatives.slice();
  state.finals = fresh.finals.slice();
  state.interimOnly = fresh.interimOnly;
  state.bank = fresh.bank.slice();
  state.heard = false;
  state.gotResult = false;
  var input = document.getElementById('type-input');
  state.typedAnswer = '';
  if (input) {
    input.value = '';
    delete input.dataset.userEdit;
  }
}

function paintAnswerBox(text) {
  state.draftAnswer = text || '';
}

function paintHeard(text, mode) {
  var kind = mode || 'live';
  if (kind !== 'clear') {
    state.saidMode = kind;
    if (kind !== 'hearing') state.saidText = text || '';
  }
  var el = document.getElementById('said-live');
  var label = state.lang === 'en' ? 'You said' : 'நீங்கள் சொன்னது';
  var shown = '';
  if (kind === 'hearing' || state.saidMode === 'hearing') shown = state.lang === 'en' ? 'Hearing…' : 'கேட்கிறேன்…';
  else if (state.saidText) shown = label + ': ' + state.saidText;
  if (el) {
    el.hidden = !shown;
    el.textContent = shown;
    el.classList.toggle('is-final', kind === 'final' || state.saidMode === 'final');
  }
  var interim = document.getElementById('interim');
  if (interim && shown) {
    interim.hidden = false;
    interim.textContent = shown;
  }
  if (kind !== 'hearing' && kind !== 'clear' && state.saidText && String(state.saidText).trim()) {
    state.saidAt = Date.now();
    state.lastResultAt = Date.now();
    armWatchdog();
  }
  if (kind !== 'hearing' && kind !== 'clear' && text) {
    var chat = document.querySelector('.chat');
    var bubble = document.getElementById('said-bubble');
    if (chat && !bubble && !chat.querySelector('.bubble.student')) {
      bubble = document.createElement('div');
      bubble.id = 'said-bubble';
      bubble.className = 'bubble student';
      bubble.innerHTML = '<p></p>';
      chat.appendChild(bubble);
    }
    if (bubble) {
      var line = bubble.querySelector('p');
      if (line) line.textContent = label + ': ' + text;
    }
  }
  var answer = document.getElementById('said-answer');
  if (answer) {
    answer.hidden = !state.saidAnswer;
    answer.textContent = state.saidAnswer || '';
  }
}

function currentAnswerText() {
  var input = document.getElementById('type-input');
  if (input && input.dataset.userEdit === '1' && input.value.trim()) return input.value.trim();
  var finals = (state.finals || []).join(' ');
  return TVTListen.pickDoneText([
    finals,
    state.lastInterim,
    state.draftAnswer,
    state.interimOnly,
    heardText(),
    input && input.value
  ]);
}

function scheduleRecognizerRestart() {
  if (state.restartTimer) clearTimeout(state.restartTimer);
  var delay = isIOS() ? TVTListen.IOS_RESTART_MS : TVTListen.RESTART_MS;
  state.restartTimer = setTimeout(function () {
    state.restartTimer = null;
    if (state.suppressCommit || state.userDone || state.doneWait || state.finalizing || state.finishing) return;
    if (!TVTListen.canStart({ recRunning: state.recRunning })) {
      noteStt('restart skipped, running');
      return;
    }
    startRecognizer({ restart: true });
  }, delay);
}

function scheduleListen(opts) {
  if (state.restartTimer) clearTimeout(state.restartTimer);
  state.restartTimer = setTimeout(function () {
    state.restartTimer = null;
    if (state.suppressCommit || state.userDone || state.doneWait || state.finalizing || state.finishing) return;
    if (!TVTListen.canStart({ recRunning: state.recRunning })) {
      noteStt('restart skipped, running');
      return;
    }
    startRecognizer(opts || { restart: true });
  }, TVTListen.LISTEN_GAP_MS);
}

function startRecognizer(opts) {
  opts = opts || {};
  if (opts.forceFresh && state.rec) {
    var stale = state.rec;
    state.recStopWanted = stale;
    try { stale.onresult = null; stale.onend = null; stale.onerror = null; stale.onnomatch = null; } catch (err) { /* already gone */ }
    try { stale.stop(); } catch (err) { /* already stopped */ }
    state.rec = null;
    state.recRunning = false;
    state.holding = false;
  } else if (hearingNow()) {
    noteStt('start skipped, hearing');
    return true;
  }
  if (isDesktop() && state.micPermit) {
    state.pendingListen = opts;
    if (!state.micPermitQueued) {
      state.micPermitQueued = true;
      state.micPermit.then(function () {
        state.micPermitQueued = false;
        var next = state.pendingListen;
        state.pendingListen = null;
        if (next) startRecognizer(next);
      });
    }
    return true;
  }
  if (state.recRunning && state.rec && !opts.forceFresh) {
    noteStt('start waits for previous');
    var old = state.rec;
    state.queuedStart = opts;
    var released = false;
    function release() {
      if (released) return;
      released = true;
      if (state.rec === old) {
        state.rec = null;
        state.recRunning = false;
      }
      var next = state.queuedStart || { restart: true };
      state.queuedStart = null;
      next.forceFresh = true;
      startRecognizer(next);
    }
    old.onend = function () {
      noteStt('previous ended');
      release();
    };
    state.recStopWanted = old;
    try { old.stop(); } catch (err) { release(); }
    setTimeout(release, 450);
    return true;
  }
  if (!TVTSpeech.recognitionSupported()) {
    showVoiceNote('chrome');
    highlightType();
    return false;
  }
  if (!TVTListen.canStart({ recRunning: state.recRunning })) {
    noteStt('start blocked');
    return true;
  }
  if (state.holding && state.rec && !opts.restart && !opts.forceFresh) return true;
  var epoch = state.turnEpoch || 0;
  var Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec = new Ctor();
  if (state.tutor && state.tutor.shot) { state.tutor.shot.consumed = 0; state.tutor.shot.rowCur = {}; }
  var mode = TVTListen.recognitionMode({ ios: isIOS(), android: isAndroid() });
  /* English answers use en-IN on every device (StudyBuddy does the same).
     Desktop used en-US from voicefix z8, but that split had no test or
     comment, and en-US misheard "Nilgiris" as "Neil guitar". Tamil stays ta-IN. */
  rec.lang = state.lang === 'en' ? 'en-IN' : 'ta-IN';
  if (state.sttFellBack && state.lang !== 'en') rec.lang = 'en-IN';
  if (isDesktop() && state.flipSttLang) {
    rec.lang = TVTListen.otherSttLang(rec.lang);
    state.flipSttLang = false;
    state.flippedSttLang = true;
  }
  rec.continuous = mode.continuous;
  rec.interimResults = true;
  rec.maxAlternatives = mode.maxAlternatives;
  state.rec = rec;
  state.holding = true;
  state.listenDone = false;
  state.userDone = false;
  state.finalizing = false;
  state.listenError = '';
  if (!opts.restart) {
    state.finals = [];
    state.interimOnly = '';
    state.bank = [];
    state.alternatives = [];
    state.interimHeard = [];
    state.restarts = 0;
    state.heard = false;
    state.accumulated = '';
    state.draftAnswer = '';
    state.gotResult = false;
    state.heardSpeech = false;
    var fresh = document.getElementById('type-input');
    if (fresh) delete fresh.dataset.userEdit;
  } else {
    state.accumulated = '';
    state.bank = [];
    state.finals = [];
    state.interimOnly = '';
    state.draftAnswer = '';
  }
  state.showPulse = false;
  state.doneCommitted = false;
  state.doneWait = false;
  state.finishing = false;
  state.finishStopped = false;
  state.hadNomatch = false;
  state.suppressCommit = false;
  state.micLive = false;
  state.audioStarted = false;
  if (!opts.restart) {
    state.beeped = false;
    state.speakCued = false;
  }
  state.micReadyAt = 0;
  state.sessionHasFinal = false;
  state.lastInterim = '';
  setListeningUI(true, heardText());
  applyMicMode();
  noteStt('ear=chrome');
  noteStt('start ' + rec.lang + ' continuous=' + rec.continuous);
  if (window.TVTWhisper && TVTWhisper.closeAudio) TVTWhisper.closeAudio();
  var audioWait = null;
  function markEarReady(reason) {
    if (audioWait) clearTimeout(audioWait);
    audioWait = null;
    if (state.rec !== rec || state.micLive || !state.holding) return;
    state.micLive = true;
    if (!state.micReadyAt) state.micReadyAt = Date.now();
    noteStt(reason || 'audiostart');
    /* The Speak-now beep is only for a real audiostart, and only after the
       tutor has finished. A pre-armed rec may get audiostart during the last
       word; the cue waits. The onstart fallback never beeps. */
    if (reason === 'audiostart') {
      if (state.tutorSpeaking) state.pendingSpeakCue = true;
      else cueSpeakNowIfReady();
    } else {
      applyMicMode();
    }
  }
  rec.onstart = function () {
    if (audioWait) clearTimeout(audioWait);
    audioWait = setTimeout(function () {
      audioWait = null;
      if (!state.micLive) markEarReady('onstart');
    }, 700);
  };
  rec.onaudiostart = function () {
    state.audioStarted = true;
    state.audioStallTries = 0;
    state.micGranted = true;
    if (state.audioStallTimer) clearTimeout(state.audioStallTimer);
    state.audioStallTimer = null;
    markEarReady('audiostart');
  };
  rec.onsoundstart = function () { noteStt('soundstart'); if (!state.tutorSpeaking) orbPulse(0.35); };
  rec.onsoundend = function () { if (!orbState.real) orbState.target = orbState.floor; };
  rec.onspeechend = function () { if (!orbState.real) orbState.target = orbState.floor; };
  rec.onspeechstart = function () {
    if (state.tutorSpeaking) {
      noteStt('speechstart ignored, tutor speaking');
      return;
    }
    orbPulse(0.6);
    state.heardSpeech = true;
    noteStt('speechstart');
    applyMicMode();
    armSpeechResultStall(rec);
  };
  rec.onnomatch = function () {
    state.hadNomatch = true;
    noteStt('nomatch');
  };
  var rowSeen = {};
  rec.onresult = function (event) {
    if (wakeTap(event)) return; /* build t: hands-free commands ride on this same recogniser */
    if ((state.turnEpoch || 0) !== epoch) {
      noteStt('result ignored, new turn');
      return;
    }
    /* Chrome sends every row of the session on each event. Build ONE clean
       transcript (rows merged, repeats collapsed, the tutor's own voice
       dropped) and show it at once. Never join the rows with a plain space:
       a second "Chennai" would show as "Chennai Chennai". */
    var rows = readResults(event);
    var now = Date.now();
    rows.forEach(function (row, idx) {
      if (!rowSeen[idx]) rowSeen[idx] = { seenAt: now, wasSpeaking: !!state.tutorSpeaking };
      row.seenAt = rowSeen[idx].seenAt;
      row.wasSpeaking = rowSeen[idx].wasSpeaking;
    });
    var heardNow = TVTListen.heardFromResults(rows, {
      spoken: tutorEchoSource(),
      ttsEndedAt: state.ttsEndedAt || 0
    });
    var live = heardNow.text;
    var interim = '';
    rows.forEach(function (row) {
      noteStt((row.isFinal ? 'final' : 'interim') + ' "' + (row.alternatives[0] || '') + '" alts="' + row.alternatives.join(' | ') + '"');
      if (row.isFinal) state.sessionHasFinal = true;
      else interim = row.alternatives[0] || interim;
    });
    if (heardNow.dropped) noteStt('ignored echo rows=' + heardNow.dropped);
    if (fcLive()) {
      /* the flashcard: only "flip" / "ready" (or "next" on the result card) mean anything here */
      var cardHeard = rows.filter(function (row) { return !row.wasSpeaking; }).map(function (row) { return row.alternatives.join(' '); }).join(' ');
      if (state.tutorSpeaking) cardHeard = '';
      if (cardHeard.trim()) orbWords(cardHeard);
      if (fcQuizFromFront(cardHeard)) {
        /* fall through: the quiz is live now and hears this answer */
      } else {
        fcHearVoice(cardHeard);
        if (fcReading()) fcReadRows(rows);
        return;
      }
    }
    /* the shooting game hears the answer's own words, which are often also in the question: the general
       echo filter must not swallow them. Rows heard while the tutor talks are still skipped in shooterHearRows. */
    if (shooterLive()) live = live || rows.map(function (row) { return (row.alternatives && row.alternatives[0]) || ''; }).join(' ').trim();
    if (live) orbWords(live);
    if (live && !shooterLive()) { var vmv = lessonVoiceMove(live); if (vmv && lessonVoiceMoveDo(vmv)) return; }
    if (!live) {
      /* only the tutor's own voice so far: stay quiet and keep listening */
      if (heardNow.dropped) {
        state.heard = false;
        state.gotResult = false;
        state.draftAnswer = '';
        state.finals = [];
        state.bank = [];
        state.interimOnly = '';
        if (state.silenceTimer) clearTimeout(state.silenceTimer);
        paintAnswerBox('');
        setListeningUI(true, '');
      }
      return;
    }
    rememberHeardVariants(heardNow.alternatives);
    if (interim && !TVTListen.isEcho(interim, tutorEchoSource())) state.lastInterim = interim;
    if (shooterLive()) {
      /* the shooting game: every new word is shot the moment it is heard (interim results too), no waiting for a pause */
      shooterHearRows(rows);
      state.gotResult = true;
      state.heard = true;
      state.lastSpeechAt = Date.now();
      if (state.resultStallTimer) { clearTimeout(state.resultStallTimer); state.resultStallTimer = null; }
      if (state.patienceTimer) { clearTimeout(state.patienceTimer); state.patienceTimer = null; }
      state.draftAnswer = '';
      setListeningUI(true, live);
      return;
    }
    state.draftAnswer = live;
    state.alternatives = heardNow.alternatives || [];
    state.finals = [live];
    state.interimOnly = '';
    state.bank = [];
    state.accumulated = '';
    paintHeard(live, 'live');
    /* build v: fast checking. A correct answer is taken from an interim result as soon as it matches (the
       same rules as the final result, plus the guards in the TVTInstant helper file). A wrong answer is NEVER judged on an interim
       result: it waits for the final result (judged FINAL_GRACE_MS later) or for the silence timeout. */
    var lastRow = rows.length ? rows[rows.length - 1] : null;
    var finalNow = !!(lastRow && lastRow.isFinal);
    if (!state.gradedThisTurn && !state.busy && !state.tutorSpeaking && optionSaidEarly(live, rows, finalNow)) {
      noteStt('option heard ' + (finalNow ? 'final' : 'early') + ' "' + live + '"');
      state.saidText = live;
      if (state.optionHeardRight) tickNow('option');
      submitAnswer(live, state.alternatives || []);
      return;
    }
    if (!state.gradedThisTurn && !state.busy && !state.tutorSpeaking) {
      var earlyQ = activeQuestion();
      var early = earlyQ && TVTGrade.gradeAnswer(earlyQ, live, gradeExtras(state.alternatives));
      if (early && early.stars >= 2) {
        var verdict = finalNow ? { ok: true, why: 'final' } : TVTInstant.early(earlyQ, [live].concat(state.alternatives || []));
        if (verdict.ok) {
          noteStt((finalNow ? 'final grade' : 'early grade') + ' (' + verdict.why + ')');
          state.saidText = live;
          if (state.view === 'tutor') tickNow(verdict.why);
          submitAnswer(live, state.alternatives || []);
          return;
        }
        noteStt('early held for the final result: ' + verdict.why);
      }
    }
    if (!TVTCoach.isBlankAnswer(live)) {
      state.gotResult = true;
      state.heard = true;
      state.lastSpeechAt = Date.now();
      if (state.resultStallTimer) {
        clearTimeout(state.resultStallTimer);
        state.resultStallTimer = null;
      }
      if (state.patienceTimer) {
        clearTimeout(state.patienceTimer);
        state.patienceTimer = null;
      }
      armSilence();
      if (finalNow) armFinalGrace();
      if (state.finishing && !state.finishStopped) finishStop();
    }
    paintAnswerBox(live);
    setListeningUI(true, live);
  };
  rec.onerror = function (event) {
    var code = event && event.error ? event.error : '';
    noteStt('error ' + (code || 'unknown'));
    if (code === 'aborted' && state.recStopWanted !== rec) {
      state.strayAbort = true;
      noteStt('error aborted stray');
      return;
    }
    if (!code || TVTListen.shouldIgnoreError(code)) return;
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      state.micGranted = false;
      showMicMessage('denied');
    }
    if (code === 'audio-capture') showMicMessage('no-device');
    if (TVTListen.shouldFallback(code, !!state.gotResult)) {
      state.listenError = code;
      switchToWhisper(code);
      return;
    }
    state.listenError = code;
  };
  rec.onend = function () {
    if ((state.turnEpoch || 0) !== epoch) {
      if (state.rec === rec) {
        state.rec = null;
        state.recRunning = false;
      }
      return;
    }
    if (!state.sessionHasFinal && state.lastInterim && !TVTCoach.isBlankAnswer(state.lastInterim)) {
      var promoted = TVTListen.joinSession(state.accumulated || '', state.lastInterim);
      noteStt('interim->final "' + state.lastInterim + '"');
      state.draftAnswer = promoted;
      state.finals = promoted ? [promoted] : [];
      state.heard = true;
      state.gotResult = true;
      state.sessionHasFinal = true;
      paintAnswerBox(promoted);
      paintHeard(promoted, 'final');
    }
    var mine = state.rec === rec;
    if (state.strayAbort && isDesktop()) {
      state.strayAbort = false;
      if (mine) {
        state.recRunning = false;
        state.rec = null;
      }
      noteStt('end heard="' + (state.accumulated || '') + '" stray-abort');
      /* Chrome (often on a Mac) can abort a recognizer we never stopped. If
         this was the live one and the child should still be listened to,
         start a fresh one instead of leaving the mic dead but looking on. */
      if (mine && micShouldBeLive()) {
        state.restarts = (state.restarts || 0) + 1;
        state.holding = true;
        scheduleRecognizerRestart();
      }
      return;
    }
    if (state.finishing || state.doneWait) {
      if (mine) {
        state.recRunning = false;
        state.rec = null;
      }
      absorbHeard();
      state.finals = [];
      state.interimOnly = '';
      noteStt('end heard="' + heardText() + '"');
      concludeDone();
      return;
    }
    if (state.suppressRec === rec || state.suppressCommit) {
      if (gradeStuck('suppress')) return;
      state.suppressRec = null;
      state.suppressCommit = false;
      if (mine) {
        state.recRunning = false;
        state.rec = null;
      }
      if (!state.userDone && !state.finalizing && !state.doneCommitted && voiceView()) {
        state.holding = true;
        state.restarts = (state.restarts || 0) + 1;
        noteStt('restart ' + state.restarts);
        scheduleRecognizerRestart();
        return;
      }
      noteStt('end');
      return;
    }
    if (!mine) {
      noteStt('end stale');
      return;
    }
    state.recRunning = false;
    state.rec = null;
    state.accumulated = state.draftAnswer || heardText();
    noteStt('end heard="' + (state.accumulated || '') + '"');
    if (state.doneWait || state.userDone || state.finalizing) {
      if (gradeStuck('end-flags')) return;
      commitHeard();
      return;
    }
    if (!state.heardSpeech && !state.heard) {
      var patienceChoice = TVTListen.decide(listenSnapshot(), Date.now());
      if (patienceChoice === 'reprompt') {
        repromptGently();
        return;
      }
      if (patienceChoice === 'type') {
        showTypeFallback();
        return;
      }
    }
    if (TVTListen.shouldRestart(listenSnapshot(), Date.now())) {
      if (gradeStuck('restart')) return;
      state.restarts = (state.restarts || 0) + 1;
      state.holding = true;
      state.userDone = false;
      noteStt('restart ' + state.restarts);
      scheduleRecognizerRestart();
      return;
    }
    if (state.listenError && TVTListen.shouldFallback(state.listenError, !!state.gotResult)) {
      if (state.heard && !TVTCoach.isBlankAnswer(currentAnswerText())) {
        finalizeAnswer();
        return;
      }
      switchToWhisper(state.listenError);
      return;
    }
    if (state.heard && !TVTCoach.isBlankAnswer(currentAnswerText()) && TVTListen.decide(listenSnapshot(), Date.now()) === 'finalize') {
      finalizeAnswer();
      return;
    }
    showTapPrompt();
  };
  releaseMic();
  closeChime();
  if (window.TVTWhisper && TVTWhisper.closeAudio) TVTWhisper.closeAudio();
  rec.interimResults = true;
  try {
    rec.start();
    state.recRunning = true;
    armAudioStall(rec);
  } catch (err) {
    state.recRunning = false;
    state.holding = false;
    state.rec = null;
    state.listenDone = true;
    state.showPulse = true;
    noteStt('start failed');
    setListeningUI(false, heardText());
    showMicMessage('denied');
    switchToWhisper('start-failed');
    return false;
  }
  if (!opts.restart && !state.heard) armPatience();
  return true;
}

function commitHeard() {
  if (state.doneCommitted) return;
  state.doneCommitted = true;
  state.doneWait = false;
  if (state.doneTimer) clearTimeout(state.doneTimer);
  state.doneTimer = null;
  if (state.restartTimer) clearTimeout(state.restartTimer);
  state.restartTimer = null;
  absorbHeard();
  var text = currentAnswerText();
  if (rejectEcho(text)) {
    state.doneCommitted = false;
    state.userDone = false;
    state.holding = true;
    scheduleRecognizerRestart();
    return;
  }
  var alts = (state.alternatives || []).slice();
  var rec = state.rec;
  state.rec = null;
  state.holding = false;
  state.userDone = true;
  state.finalizing = false;
  if (rec && state.recRunning) {
    state.recStopWanted = rec;
    try { rec.stop(); } catch (err) { /* already stopped */ }
  }
  releaseMic();
  setListeningUI(false, text);
  noteStt('commit "' + text + '"');
  if (TVTCoach.isBlankAnswer(text)) {
    state.doneCommitted = false;
    hearNothing();
    return;
  }
  state.engineUsed = 'webspeech';
  paintEar();
  submitAnswer(text, alts);
}

function showHeardLine(key) {
  highlightType();
  var session = liveSession();
  if (session) session.note = key;
  var line = promptLine(key);
  var node = document.getElementById('listen-note');
  if (!node) {
    var wrap = document.querySelector('.mic-wrap');
    if (wrap && wrap.parentNode) {
      node = document.createElement('p');
      node.id = 'listen-note';
      node.className = 'note';
      node.setAttribute('role', 'status');
      wrap.parentNode.insertBefore(node, wrap);
    }
  }
  if (node) {
    node.hidden = false;
    node.textContent = line;
  }
  var bubble = document.getElementById('interim');
  if (bubble) {
    bubble.hidden = false;
    bubble.textContent = line;
  }
  state.userDone = false;
  state.finalizing = false;
  state.heard = false;
  state.bank = [];
  state.finals = [];
  state.interimOnly = '';
  state.doneCommitted = false;
  state.finishing = false;
  state.finishStopped = false;
  state.doneWait = false;
  state.userDone = false;
  sayThenListen(TVTSpeech.prompts[key] || TVTSpeech.prompts.missed);
}

function hearNothing() {
  showHeardLine('missed');
}

function hearUnclear() {
  showHeardLine('unclear');
}

function concludeDone() {
  if (state.doneCommitted) return;
  if (state.doneTimer) clearTimeout(state.doneTimer);
  state.doneTimer = null;
  if (state.restartTimer) clearTimeout(state.restartTimer);
  state.restartTimer = null;
  absorbHeard();
  var text = heardText();
  state.finishing = false;
  state.doneWait = false;
  if (!TVTCoach.isBlankAnswer(text)) {
    commitHeard();
    return;
  }
  state.doneCommitted = true;
  state.holding = false;
  setListeningUI(false, '');
  if (isDesktop() && state.heardSpeech && !state.flippedSttLang) {
    state.flipSttLang = true;
    state.flippedSttLang = true;
    noteStt('done empty after speech, try ' + TVTListen.otherSttLang(state.lang === 'en' ? 'en-IN' : 'ta-IN'));
    showHeardLine('catch');
    return;
  }
  if (state.hadNomatch || state.heardSpeech) hearUnclear();
  else hearNothing();
}

function finishStop() {
  if (state.finishStopped) return;
  state.finishStopped = true;
  if (state.doneTimer) clearTimeout(state.doneTimer);
  state.doneTimer = null;
  absorbHeard();
  noteStt('stop after result');
  var rec = state.rec;
  state.doneWait = true;
  if (!rec || !state.recRunning) {
    concludeDone();
    return;
  }
  state.recStopWanted = rec;
  try { rec.stop(); } catch (err) {
    noteStt('stop failed');
    concludeDone();
    return;
  }
  state.doneTimer = setTimeout(function () {
    noteStt('end timeout');
    concludeDone();
  }, 1500);
}

function switchToWhisper(reason) {
  var why = reason || 'unknown';
  if (!TVTEngine.shouldSwitchToWhisper(why, !!state.gotResult)) {
    noteStt('ear switch skipped reason=' + why);
    return;
  }
  var already = !!state.sessionWhisper || !!state.useWhisper || state.earDown === why;
  state.webSpeechFailed = true;
  state.sessionWhisper = true;
  state.earDown = why;
  state.switchedNotice = true;
  noteStt('ear switch reason=' + why);
  highlightType();
  paintEar();
  loadWhisperScript().then(function (api) {
    return api.warmUp(onWhisperProgress);
  }).catch(function () {
    noteStt('whisper failed');
  });
  if (already) return;
  say({
    ta: 'விஸ்பருக்கு மாறினோம். ஏறும் வரை தட்டச்சு செய்யுங்கள்.',
    en: 'Switched to Whisper (on-device).'
  });
}

function finishWhisperTurn() {
  if (state.whisperBusy) return;
  state.whisperBusy = true;
  state.holding = false;
  state.userDone = true;
  state.finishing = false;
  clearListenTimers();
  var cap = state.capture;
  state.capture = null;
  var blobPromise = cap ? cap.stop() : Promise.resolve(null);
  releaseMic();
  if (window.TVTWhisper && TVTWhisper.closeAudio) TVTWhisper.closeAudio();
  setListeningUI(false, heardText());
  blobPromise.then(function (audio) {
    state.whisperBusy = false;
    var pcm = audio && audio.samples ? audio.samples.length : 0;
    var bytes = audio && audio.blob && audio.blob.size ? audio.blob.size : 0;
    noteStt('whisper audio pcm=' + pcm + ' blob=' + bytes);
    if (audio && (pcm || bytes)) state.lastAudio = audio;
    if (!audio || (!pcm && !bytes)) {
      showWhisperStatus('No audio captured', true);
      highlightType();
      return null;
    }
    var lib = whisperLib();
    if (!lib) {
      showWhisperStatus('Whisper failed to load', true);
      highlightType();
      return null;
    }
    attachWhisperLog(lib);
    if (!lib.isReady()) {
      var pct = lib.progress ? lib.progress() : 0;
      showWhisperStatus('Whisper loading ' + pct + '%… your answer will be checked when ready', false);
      highlightType();
    }
    var interim = document.getElementById('interim');
    if (interim && lib.isReady()) {
      interim.hidden = false;
      interim.textContent = state.lang === 'en' ? 'Hearing that…' : 'கேட்டுக்கொண்டிருக்கிறேன்…';
    }
    rememberRecording(audio);
    return lib.transcribe(audio, {
      language: state.lang === 'en' ? 'english' : 'tamil',
      prompt: whisperPrompt(activeQuestion())
    }).then(function (raw) {
      var meta = lib.lastMeta ? lib.lastMeta() : {};
      if (meta && meta.peak < 0.02) showWhisperStatus('Mic is very quiet', true);
      var text = raw && !(lib.isHallucination && lib.isHallucination(raw)) ? TVTListen.cleanHeard(raw) : '';
      noteStt('whisper "' + (raw || '') + '"');
      if (text) paintHeard(text, 'final');
      silenceForSpeech();
      if (meta && meta.quiet) showWhisperStatus('Mic is very quiet', true);
      if (TVTCoach.isBlankAnswer(text) || (lib.isHallucination && lib.isHallucination(raw))) {
        hearNothing();
        return null;
      }
      state.whisperStatus = '';
      state.engineUsed = 'whisper';
      paintEar();
      paintAnswerBox(text);
      submitAnswer(text, []);
      return text;
    });
  }).catch(function (err) {
    state.whisperBusy = false;
    var msg = err && err.message ? err.message : 'Whisper failed';
    noteStt('whisper error ' + msg);
    showWhisperStatus(msg, true);
    highlightType();
  });
}

function userStop() {
  if (state.capture || (currentEar() === 'whisper' && state.holding)) {
    noteStt('done tap whisper');
    finishWhisperTurn();
    return;
  }
  if (state.finishing || state.doneCommitted) return;
  noteStt('done tap');
  clearListenTimers();
  if (state.restartTimer) {
    clearTimeout(state.restartTimer);
    state.restartTimer = null;
  }
  var text = currentAnswerText();
  if (text) {
    state.finishing = true;
    state.userDone = true;
    state.holding = true;
    finishStop();
    return;
  }
  if (state.heardSpeech) {
    noteStt('done tap, flush after speech');
    state.finishing = true;
    state.userDone = true;
    state.holding = true;
    finishStop();
    return;
  }
  noteStt('done empty');
  state.userDone = true;
  state.holding = false;
  state.finishing = false;
  var rec = state.rec;
  state.rec = null;
  function again() {
    state.recRunning = false;
    state.userDone = false;
    state.doneCommitted = false;
    state.finalizing = false;
    showHeardLine('catch');
  }
  if (rec && state.recRunning) {
    var went = false;
    function go() {
      if (went) return;
      went = true;
      again();
    }
    rec.onend = function () {
      noteStt('previous ended');
      go();
    };
    try { rec.stop(); } catch (err) { go(); }
    setTimeout(go, 450);
    return;
  }
  state.recRunning = false;
  again();
}

function showTapPrompt() {
  state.showPulse = true;
  state.holding = false;
  setListeningUI(false, heardText());
  var mic = document.getElementById('mic-btn');
  var label = document.getElementById('hold-label');
  if (mic) mic.classList.add('is-pulse');
  if (label) label.textContent = ui('tapSpeak');
}

function restartListeningFromTap(why) {
  noteStt('mic tap restart ' + why);
  state.hearFlash = '';
  discardCapture();
  /* releaseRecognizer stops the tutor's voice (speakGen + cancel), the
     recognizer and every stale turn flag; then we listen again from scratch. */
  return releaseRecognizer().then(function () {
    if (!voiceView()) return;
    state.prearmed = false;
    state.speakCued = false;
    state.pendingSpeakCue = false;
    state.tutorSpeaking = false;
    state.micTapAt = Date.now();
    beginFreshListen();
    state.tutorSpeaking = false;
    state.showPulse = false;
    setListeningUI(true, '');
    openMicOrPulse({ forceFresh: true, tap: true });
  });
}

function toggleMic() {
  TVTSpeech.prime();
  var session = liveSession();
  var engine = window.speechSynthesis;
  var text = '';
  try { text = currentAnswerText(); } catch (err) { text = ''; }
  var plan = TVTListen.micTapPlan({
    busy: !!state.busy,
    checking: !!(session && session.checking),
    phaseAsk: !!session && voiceView() ? session.phase === 'ask' : false,
    talking: !!state.tutorSpeaking || !!(engine && engine.speaking),
    holding: !!state.holding,
    micLive: !!state.micLive,
    hasText: !!(text && !TVTCoach.isBlankAnswer(text)) || !!state.heard,
    heardSpeech: !!state.heardSpeech,
    finishing: !!state.finishing,
    doneCommitted: !!state.doneCommitted
  });
  noteStt('mic tap ' + plan.action + ' (' + plan.why + ')');
  if (plan.action === 'ignore') return;
  if (plan.action === 'finish') {
    userStop();
    return;
  }
  restartListeningFromTap(plan.why);
}

function chime() {
  if (isAndroid() || state.capture || currentEar() === 'whisper') {
    try { if (navigator.vibrate) navigator.vibrate(30); } catch (err) { /* visual cue only */ }
    return;
  }
  try {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    closeChime();
    var ctx = new Ctx();
    state.audioCtx = ctx;
    [523, 659].forEach(function (freq, index) {
      var osc = ctx.createOscillator();
      var gain = ctx.createGain();
      var start = ctx.currentTime + index * 0.09;
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.008, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.2);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.22);
    });
    setTimeout(closeChime, 360);
  } catch (err) { /* the cue is optional */ }
}

function startWhisperTurn(opts) {
  opts = opts || {};
  if (state.tutorSpeaking) return;
  var lib = whisperLib();
  if (!lib || !lib.isReady()) {
    highlightType();
    noteStt('whisper loading');
    loadWhisperScript().then(function (api) { return api.warmUp(onWhisperProgress); }).catch(function () {});
    setListeningUI(false, '');
    return;
  }
  if (!opts.restart) {
    state.finals = [];
    state.interimOnly = '';
    state.bank = [];
    state.heard = false;
  }
  state.holding = true;
  state.userDone = false;
  state.listenDone = false;
  state.finalizing = false;
  state.showPulse = false;
  setListeningUI(true, heardText());
  state.whisperLive = true;
  paintHeard('', 'hearing');
  noteStt('ear=whisper');
  if (state.earDown || state.forceWhisper || !TVTSpeech.recognitionSupported()) {
    noteStt('ear switch reason=' + (state.earDown || (state.forceWhisper ? 'query' : 'no-webspeech')));
  }
  TVTWhisper.warmUp(onWhisperProgress);
  ensureMic().then(function (stream) {
    if (state.tutorSpeaking || state.userDone) {
      releaseMic();
      return;
    }
    if (!stream) {
      state.holding = false;
      showVoiceNote('not-allowed');
      highlightType();
      showTapPrompt();
      return;
    }
    beginCapture();
    state.micLive = true;
    if (!state.micReadyAt) state.micReadyAt = Date.now();
    if (state.tutorSpeaking) state.pendingSpeakCue = true;
    else cueSpeakNowIfReady();
    if (!state.heard) armPatience();
  });
}

function openMicOrPulse(opts) {
  opts = opts || {};
  if (!voiceView()) return;
  if (!opts.restart) {
    if (!opts.keepPatience) {
      state.reprompted = false;
      state.turnOpenedAt = Date.now();
      state.heardSpeech = false;
      state.heard = false;
      state.bank = [];
      state.finals = [];
      state.interimOnly = '';
    } else {
      state.repromptAt = Date.now();
    }
    state.restarts = 0;
  }
  var ear = currentEar();
  paintEar();
  if (ear === 'whisper') {
    noteStt('ear switch reason=' + (state.earDown || (state.forceWhisper ? 'query' : (TVTSpeech.recognitionSupported() ? 'session' : 'no-webspeech'))));
    loadWhisperScript().then(function () {
      if (state.tutorSpeaking || !voiceView()) return;
      startWhisperTurn(opts);
    }).catch(function () {
      showVoiceNote('chrome');
      highlightType();
      showTapPrompt();
    });
    return;
  }
  if (ear !== 'webspeech') {
    showVoiceNote('chrome');
    highlightType();
    showTapPrompt();
    return;
  }
  if (!startRecognizer({ restart: !!opts.restart, forceFresh: !!opts.forceFresh })) showTapPrompt();
  else if (!state.heard) armPatience();
}

function clampStar(value) {
  var number = Number(value);
  if (!Number.isFinite(number)) return 0;
  return Math.max(0, Math.min(3, Math.round(number)));
}

function mergeAi(question, offline, ai) {
  var stars = Math.max(offline.stars, clampStar(ai.stars));
  var allowed = {};
  (question.keyPoints || []).forEach(function (point) { allowed[point.id] = true; });
  var matched = {};
  (offline.matchedIds || []).forEach(function (id) { matched[id] = true; });
  (ai.matchedIds || []).forEach(function (id) { if (allowed[id]) matched[id] = true; });
  var matchedIds = [];
  var missedIds = [];
  (question.keyPoints || []).forEach(function (point) {
    if (matched[point.id]) matchedIds.push(point.id);
    else missedIds.push(point.id);
  });
  var kind = offline.kind;
  if (stars >= 2) kind = 'great';
  else if (stars === 1) kind = 'partial';
  var next = {};
  var key;
  for (key in offline) if (Object.prototype.hasOwnProperty.call(offline, key)) next[key] = offline[key];
  next.stars = stars;
  next.matchedIds = matchedIds;
  next.missedIds = missedIds;
  next.kind = kind;
  next.usedAi = true;
  next.aiFallback = false;
  if (ai.feedbackTa) next.feedbackTa = ai.feedbackTa;
  return next;
}

async function gradeWithAi(question, transcript) {
  var ctrl = new AbortController();
  var timer = setTimeout(function () { ctrl.abort(); }, 8000);
  try {
    var res = await fetch('api/grade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      signal: ctrl.signal,
      body: JSON.stringify({
        transcript: String(transcript || '').slice(0, 500),
        prompt: question.prompt,
        answer: question.answer,
        keyPoints: (question.keyPoints || []).map(function (point) {
          return { id: point.id, label: point.label, accept: (point.accept || []).slice(0, 16) };
        })
      })
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (err) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}


function rememberHeardVariants(list) {
  state.interimHeard = state.interimHeard || [];
  (list || []).forEach(function (text) {
    var raw = String(text || '').trim();
    if (!raw) return;
    var key = raw.toLowerCase();
    var exists = state.interimHeard.some(function (item) { return String(item).toLowerCase() === key; });
    if (!exists) state.interimHeard.push(raw);
  });
}

function gradeExtras(alts) {
  var extras = (alts || []).concat(state.interimHeard || []);
  if (state.lastInterim) extras.push(state.lastInterim);
  return extras;
}

async function submitAnswer(text, alts) {
  if (state.busy || state.gradedThisTurn) return;
  state.gradedThisTurn = true;
  if (state.watchTimer) { clearTimeout(state.watchTimer); state.watchTimer = null; }
  var question = activeQuestion();
  var session = liveSession();
  if (!question || !session) return;
  state.busy = true;
  state.hearFlash = '';
  applyMicMode();
  var stopPlan = TVTListen.answerStopPlan({ desktop: isDesktop() });
  /* Desktop: an answer is in, so the recognizer must really stop and free the
     mic before the tutor speaks. Otherwise stopListening() is skipped while
     the child is "hearing", say() is refused, and continuous recognition
     hears the same word again. Phones keep the old behaviour. */
  if (stopPlan.force) state.allowRecStop = true;
  stopListening();
  if (stopPlan.force) state.allowRecStop = false;
  clearHeard();
  TVTSpeech.cancel();
  try {
    var best = TVTGrade.gradeAnswer(question, text, gradeExtras(alts));
    best.raw = String(text || '').trim();
    noteStt('grade heard="' + best.raw + '" q=' + (question.id || '') + ' stars=' + (best.stars || 0));
    logGrade(best);
    var optionPick = null;
    if (state.view === 'tutor' && TVTExercise.isOptionType(question)) {
      optionPick = pickedOption(question, text, alts);
      if (optionPick.index >= 0) {
        best = TVTExercise.gradeChoice(question, optionPick.index);
        best.raw = optionPick.tapped ? TVTExercise.optionLabel(question, optionPick.index, state.lang) : String(text || '').trim();
        /* a bare letter such as "b" is a real answer here, so show it with its option */
        if (TVTCoach.isBlankAnswer(best.raw)) best.raw = TVTExercise.letterOf(optionPick.index, state.lang) + ', ' + TVTExercise.optionLabel(question, optionPick.index, state.lang);
        best.optionIndex = optionPick.index;
        noteStt('option ' + optionPick.via + ' -> ' + optionPick.index);
      }
    }
    var blasterMatch = null;
    if (state.view === 'blaster') {
      blasterMatch = blasterMatchHeard(best.raw, alts);
      if (blasterMatch) best.stars = Math.max(best.stars || 0, 2);
    }
    var early = TVTListen.isEarlyFragment({
      text: best.raw,
      stars: optionPick && optionPick.index >= 0 ? Math.max(best.stars || 0, 2) : (best.stars || 0),
      firstOfTurn: state.firstResultOfTurn !== false,
      retried: !!state.earlyRetried,
      resultAt: Date.now(),
      readyAt: state.micReadyAt || state.ttsEndedAt || 0,
      heardSpeech: !!state.heardSpeech
    });
    state.firstResultOfTurn = false;
    if (early) {
      state.earlyRetried = true;
      state.gradedThisTurn = false;
      state.busy = false;
      noteStt('early fragment, retry');
      showHeardLine('catch');
      return;
    }
    if (!state.benchmarkedAfterAnswer && whisperLib() && whisperLib().runDeferredBenchmark) {
      state.benchmarkedAfterAnswer = true;
      whisperLib().runDeferredBenchmark();
    }
    if (state.view === 'tutor') {
      if (optionPick && optionPick.index < 0) {
        handleOptionUnclear(best.raw);
        return;
      }
      if (TVTExercise.isBrief(question)) {
        if (fcLive()) { fcHearVoice(best.raw); return; }
        handleBriefAnswer(best.raw, alts);
        return;
      }
      handleTutorAnswer(best);
      return;
    }
    if (state.view === 'blaster') {
      blasterHeard(best, blasterMatch);
      return;
    }
    if (best.kind === 'empty') {
      showVoiceNote('no-speech');
      return;
    }
    if (state.ai && best.kind !== 'empty') {
      session.checking = true;
      render();
      var ai = await gradeWithAi(question, best.raw);
      session.checking = false;
      if (ai && ai.usedAi) best = mergeAi(question, best, ai);
      else best.aiFallback = true;
    }
    if (state.view === 'quiz') applyQuizAnswer(best);
  } finally {
    state.busy = false;
    if (session) session.checking = false;
  }
}

function logGrade(result) {
  (result && result.detail || []).forEach(function (item) {
    var heard = item.token || '-';
    var key = item.alias || (item.label && (item.label.en || item.label.ta)) || item.id || '-';
    noteStt((item.hit ? 'grade reason=matched:' : 'grade reason=miss:') + key + '~' + heard + ' score=' + Number(item.score || 0).toFixed(2));
  });
}

function keywordHtml(detail) {
  if (!detail || !detail.length) return '';
  return '<p class="kw">' + detail.map(function (item) {
    var name = item.id;
    if (item.label) name = state.lang === 'en' ? (item.label.en || item.label.ta) : (item.label.ta || item.label.en);
    return '<span class="' + (item.hit ? 'kw-hit' : 'kw-miss') + '">' + esc(name || '') + '</span>';
  }).join(' ') + '</p>';
}

function bubbleText(speech) {
  if (!speech) return '';
  return state.lang === 'en' ? speech.en : speech.ta;
}

function handleTutorAnswer(best) {
  var session = state.tutor;
  var question = activeQuestion();
  if (!session || !question) return;
  clearHeard();
  var transcript = best && best.raw ? best.raw : '';
  if (TVTCoach.isBlankAnswer(transcript)) return;
  var isOption = TVTExercise.isOptionType(question);
  if (isOption) {
    session.optUnclear = 0;
    if (typeof best.optionIndex === 'number' && best.optionIndex !== question.correct) {
      session.optTried = (session.optTried || []).concat([best.optionIndex]);
      session.optLast = best.optionIndex;
    }
  }
  var plan = TVTCoach.planReply({
    question: question,
    transcript: transcript,
    graded: best,
    attempt: session.attempt || 0,
    hintUsed: !!session.hintUsed,
    previousMatched: session.matchedIds || [],
    explained: !!session.explained
  });
  if (plan.feedback === 'correct' && (best.stars || 0) < 2) {
    /* never praise a low grade: treat it as a miss (hint first, then the answer) */
    plan = TVTCoach.planReply({
      question: question,
      transcript: transcript,
      graded: { stars: 0, matchedIds: [], detail: best.detail || [] },
      attempt: session.attempt || 0,
      hintUsed: !!session.hintUsed,
      previousMatched: session.matchedIds || []
    });
  }
  var kind = plan.feedback || 'hint';
  noteStt('feedback=' + kind);
  state.saidAnswer = '';
  if (kind === 'hint') {
    state.saidText = '';
    state.saidMode = '';
    state.saidAt = 0;
    state.lastInterim = '';
    state.interimHeard = [];
    state.draftAnswer = '';
    state.accumulated = '';
    state.finals = [];
    state.interimOnly = '';
  } else {
    if (!state.saidText) state.saidText = transcript;
    state.saidMode = 'final';
  }
  if (kind === 'answer' && question.answer) {
    var expect = state.lang === 'en' ? (question.answer.en || question.answer.ta) : (question.answer.ta || question.answer.en);
    if (expect) state.saidAnswer = (state.lang === 'en' ? 'Answer' : 'பதில்') + ': ' + expect;
  }
  state.busy = false;
  if (isOption) session.optMsg = kind === 'correct' ? 'optGreat' : kind === 'hint' ? 'optNotQuite' : '';
  state.hearFlash = kind === 'correct' ? 'yes' : kind === 'answer' ? 'answer' : 'hint';
  if (kind === 'correct' && !state.instantTicked) playHud('correct');
  state.instantTicked = false;
  applyMicMode();
  var flashedAt = Date.now();
  function clearFlash() {
    /* desktop: keep the flash on screen until the tutor line is done */
    if (isDesktop() && state.tutorSpeaking && Date.now() - flashedAt < 12000) {
      setTimeout(clearFlash, 300);
      return;
    }
    if (state.hearFlash === 'yes' || state.hearFlash === 'hint' || state.hearFlash === 'answer') state.hearFlash = '';
    applyMicMode();
  }
  setTimeout(clearFlash, 1200);
  session.matchedIds = plan.matchedIds || [];
  session.note = '';
  session.chat = TVTCoach.appendHeard(session.chat, transcript, state.lang, bubbleText(plan.speech));
  var said = session.chat[session.chat.length - 2];
  if (said && said.role === 'student') said.keywords = best.detail || [];
  var tutorLine = session.chat[session.chat.length - 1];
  if (tutorLine && tutorLine.role === 'tutor') tutorLine.stars = plan.advance ? plan.stars : 0;
  var token = state.speakGen;
  if (plan.advance) {
    /* correct, or the kind answer after the hint try: speak it, then the next question */
    session.phase = 'feedback';
    session.last = { stars: plan.stars, raw: transcript, matchedIds: plan.matchedIds, missedIds: plan.missedIds };
    render();
    if (isOption) optionFeedbackFx(kind === 'correct');
    say(plan.speech).then(function (info) {
      if (!info || info.ignored || token !== state.speakGen || state.view !== 'tutor') return;
      lockAndContinue(plan.stars, transcript, plan);
    });
    return;
  }
  /* one gentle hint, then a second try */
  session.attempt = 1;
  session.hintUsed = true;
  session.phase = 'ask';
  session.last = null;
  render();
  maybeCoach(question, transcript, plan).then(function (speech) {
    if (token !== state.speakGen || state.view !== 'tutor') return;
    var line = speech || plan.speech;
    if (session.chat.length) session.chat[session.chat.length - 1].text = bubbleText(line);
    var lastBubble = document.querySelector('.chat .bubble.tutor:last-child p');
    if (lastBubble) lastBubble.textContent = bubbleText(line);
    sayThenListen(line);
  });
}

function maybeCoach(question, transcript, plan) {
  if (!state.ai || plan.action !== 'guide') return Promise.resolve(null);
  var ctrl = new AbortController();
  var timer = setTimeout(function () { ctrl.abort(); }, 4000);
  return fetch('api/coach', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    signal: ctrl.signal,
    body: JSON.stringify({
      lang: state.lang,
      transcript: String(transcript || '').slice(0, 400),
      prompt: question.prompt,
      hint: question.hint,
      matchedIds: plan.matchedIds,
      missedIds: plan.missedIds
    })
  }).then(function (res) {
    clearTimeout(timer);
    if (!res.ok) return null;
    return res.json();
  }).then(function (data) {
    if (!data || !data.usedAi) return null;
    if (!data.ta && !data.en) return null;
    return { ta: data.ta || plan.speech.ta, en: data.en || plan.speech.en };
  }).catch(function () {
    clearTimeout(timer);
    return null;
  });
}

function lockAndContinue(stars, transcript, plan) {
  var session = state.tutor;
  var lesson = tutorLesson(session, locateLesson(session.lessonId).lesson);
  var doneQuestion = lesson.questions[session.index];
  var item = {
    stars: stars,
    raw: transcript,
    matchedIds: plan.matchedIds || [],
    missedIds: plan.missedIds || [],
    hinted: !!session.hintUsed,
    revealed: !!plan.revealed
  };
  if (plan.points) item.points = plan.points;
  session.results.push(item);
  if (doneQuestion && doneQuestion.type === 'match') {
    session.matchUsed = (session.matchUsed || []).concat([doneQuestion.correct]);
  }
  if (session.results.length >= lesson.questions.length) {
    finishLesson();
    return;
  }
  session.index += 1;
  session.attempt = 0;
  session.hintUsed = false;
  session.hintOpen = false;
  session.explained = false;
  session.matchedIds = [];
  session.last = null;
  session.note = '';
  session.phase = 'ask';
  askCurrentQuestion();
}

function askCurrentQuestion() {
  var question = activeQuestion();
  var session = state.tutor;
  if (!question || !session) return;
  releaseStuckFlags();
  resetEarForQuestion();
  state.instantTicked = false;
  /* build v: the answer variants for the whole lesson are normalised once, so matching a spoken answer is a lookup */
  try { var loc0 = locateLesson(session.lessonId); if (loc0) TVTInstant.prime(tutorLesson(session, loc0.lesson).questions); } catch (err) { /* matching still works without it */ }
  state.whisperLive = false;
  state.saidText = '';
  state.saidMode = '';
  state.saidAnswer = '';
  clearHeard();
  session.optTried = [];
  session.optLast = -1;
  session.optMsg = '';
  session.optUnclear = 0;
  session.briefShown = [];
  session.briefOver = false;
  session.brief = TVTExercise.isBrief(question) ? TVTExercise.briefNew() : null;
  session.shot = TVTExercise.isBrief(question) ? shooterNew() : null;
  session.fc = null;
  session.fcAnim = false;
  if (question.type !== 'match') session.matchUsed = [];
  if (!session.matchUsed) session.matchUsed = [];
  state.tapOption = null;
  session.chat = [{ role: 'tutor', text: t(question.prompt) }];
  render();
  sayThenListen(TVTExercise.spokenFor(question, { used: session.matchUsed }), { rate: 0.92 });
}

function applyQuizAnswer(best) {
  var quiz = state.quiz;
  if (!quiz || quiz.over) return;
  if (best.kind === 'noise') {
    quiz.note = 'noise';
    render();
    sayThenListen(TVTSpeech.prompts.noise);
    return;
  }
  quiz.answered = (quiz.answered || 0) + 1;
  quiz.marks = quiz.marks || [];
  quiz.marks.push(best.stars >= 2);
  quiz.last = best;
  quiz.phase = 'reveal';
  quiz.note = '';
  var good = best.stars >= 2;
  if (good) {
    quiz.score += 1;
    quiz.streak += 1;
    quiz.bestStreak = Math.max(quiz.bestStreak || 0, quiz.streak);
  } else {
    quiz.streak = 0;
  }
  beep(good);
  render();
  quiz.advanceTimer = setTimeout(function () {
    advanceQuiz();
  }, good ? 700 : 1200);
}

function advanceQuiz() {
  if (!state.quiz || state.quiz.over || state.view !== 'quiz') return;
  if (state.quiz.timeLeft <= 0) {
    endQuiz();
    return;
  }
  state.quiz.cursor += 1;
  if (state.quiz.cursor >= state.quiz.queue.length) {
    state.quiz.queue = shuffle(state.quiz.queue);
    state.quiz.cursor = 0;
  }
  state.quiz.phase = 'ask';
  state.quiz.last = null;
  state.quiz.note = '';
  state.instantTicked = false;
  releaseStuckFlags();
  resetEarForQuestion();
  state.whisperLive = false;
  state.saidText = '';
  state.saidMode = '';
  state.saidAnswer = '';
  clearHeard();
  render();
  if (state.view === 'quiz' && state.quiz && !state.quiz.over) {
    sayThenListen({ ta: activeQuestion().prompt.ta, en: activeQuestion().prompt.en }, { rate: 1.02 });
  }
}

function cleanupQuizTimers() {
  if (!state.quiz) return;
  if (state.quiz.timer) clearInterval(state.quiz.timer);
  if (state.quiz.advanceTimer) clearTimeout(state.quiz.advanceTimer);
  state.quiz.timer = null;
  state.quiz.advanceTimer = null;
}

function endQuiz(stopped) {
  if (!state.quiz || state.quiz.over) return;
  state.quiz.over = true;
  state.quiz.stopped = !!stopped;
  cleanupQuizTimers();
  stopListening();
  state.speakGen += 1;
  TVTSpeech.cancel();
  var score = state.quiz.score || 0;
  var prev = dailyBest();
  state.quiz.previousHigh = prev;
  state.quiz.high = Math.max(prev, score);
  state.quiz.isNew = score > prev && score > 0;
  persist(function (data) {
    if (!data.quizDaily) data.quizDaily = {};
    data.quizDaily[todayKey()] = Math.max(data.quizDaily[todayKey()] || 0, score);
  });
  state.view = 'quizend';
  render();
  say(stopped
    ? { ta: 'வினாடி வினா நிறுத்தப்பட்டது. நீ ' + score + ' புள்ளிகள் எடுத்தாய்.', en: 'Quiz stopped. You scored ' + score + '.' }
    : { ta: 'நேரம் முடிந்தது. நீ ' + score + ' புள்ளிகள் எடுத்தாய்.', en: 'Time is up. You scored ' + score + '.' });
}

function quitQuiz() {
  if (state.quiz && (state.quiz.score > 0 || state.quiz.answered)) endQuiz(true);
  else goHome();
}

function finishLesson() {
  var session = state.tutor;
  var loc = locateLesson(session.lessonId);
  var lesson = tutorLesson(session, loc.lesson);
  var results = session.results.slice();
  var total = results.length;
  var correct = results.filter(function (item) { return item.stars >= 2; }).length;
  var starSum = results.reduce(function (sum, item) { return sum + item.stars; }, 0);
  var avg = total ? starSum / total : 0;
  var rating = 0;
  if (avg >= 2.4) rating = 3;
  else if (avg >= 1.5) rating = 2;
  else if (avg >= 0.5) rating = 1;
  var revise = [];
  results.forEach(function (item, index) {
    if (item.stars >= 2) return;
    var question = lesson.questions[index];
    revise.push({ index: index + 1, prompt: question.stem || question.prompt, answer: TVTCoach.practiseAnswer(question, item), points: item.points || null });
  });
  var section = session.section && session.section !== 'all' ? session.section : '';
  var sectionName = section ? { en: TVTExercise.kindLabel({ type: section }, 'en'), ta: TVTExercise.kindLabel({ type: section }, 'ta') } : null;
  var summary = TVTCoach.parentReport({ cls: loc.cls, sub: loc.sub, lesson: lesson, results: results, section: sectionName });
  state.recap = {
    section: section,
    sectionName: sectionName,
    cls: loc.cls,
    sub: loc.sub,
    lesson: lesson,
    results: results,
    correct: correct,
    total: total,
    starSum: starSum,
    rating: rating,
    revise: revise,
    summary: summary,
    seconds: estimateSeconds(summary.ta),
    playing: false,
    tick: null
  };
  var finishedAt = new Date().toISOString();
  var answeredN = results.filter(function (item) { return !item.skipped; }).length;
  persist(function (data) {
    if (!data.lessons) data.lessons = {};
    var prev = data.lessons[lesson.id] || {};
    data.lessons[lesson.id] = {
      lastCorrect: correct,
      lastTotal: total,
      lastStars: starSum,
      bestCorrect: Math.max(prev.bestCorrect || 0, correct),
      at: finishedAt
    };
    if (!Array.isArray(data.activity)) data.activity = [];
    data.activity.push({ at: finishedAt, lessonId: lesson.id, answered: answeredN, correct: correct, total: total, stars: starSum });
    if (data.activity.length > 300) data.activity = data.activity.slice(-300);
    data.lastSelection = { classId: loc.cls.id, subjectId: loc.sub.id, lessonId: lesson.id };
  });
  state.view = 'recap';
  render();
  /* speak the short Tamil report for the parent right away */
  setTimeout(function () {
    if (state.view === 'recap' && state.recap && state.recap.summary === summary) playSummary();
  }, 400);
}

function playSummary() {
  if (!state.recap || state.recap.playing) return;
  state.recap.playing = true;
  var button = document.getElementById('play-summary');
  var wave = document.getElementById('wave');
  if (button) button.classList.add('is-on');
  if (wave) wave.classList.add('is-on');
  say({ ta: state.recap.summary.ta, en: state.recap.summary.en, lang: 'ta' }, { lang: 'ta', rate: 0.9 }).then(function () {
    if (!state.recap) return;
    state.recap.playing = false;
    var curBtn = document.getElementById('play-summary');
    var curWave = document.getElementById('wave');
    if (curBtn) curBtn.classList.remove('is-on');
    if (curWave) curWave.classList.remove('is-on');
  });
}

function shareSummary() {
  /* the link opens WhatsApp with the text; the parent presses send. The app sends nothing. */
  if (!state.recap) return;
  toast(ui('parentOpened'));
}

function copySummary() {
  if (!state.recap) return;
  var text = state.recap.summary.wa;
  function done() { toast(ui('copied')); }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(done).catch(function () {
      fallbackCopy(text);
      done();
    });
    return;
  }
  fallbackCopy(text);
  done();
}

function fallbackCopy(text) {
  var area = document.createElement('textarea');
  area.value = text;
  document.body.appendChild(area);
  area.select();
  try { document.execCommand('copy'); } catch (err) { /* ignore */ }
  area.remove();
}

function toast(message) {
  var el = document.getElementById('toast');
  if (!el) {
    el = document.createElement('div');
    el.id = 'toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.hidden = false;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(function () { el.hidden = true; }, 2800);
}

function rememberSelection() {
  persist(function (data) {
    data.lang = state.lang;
    data.lastSelection = {
      classId: state.classId,
      subjectId: state.subjectId,
      lessonId: state.lessonId,
      part: state.part || ''
    };
  });
}

function classHasLessons(cls) {
  return !!(cls && cls.subjects && cls.subjects.length && cls.subjects[0].lessons && cls.subjects[0].lessons.length);
}

function chooseClass(id) {
  var cls = null;
  var i;
  var list = state.content.classes;
  for (i = 0; i < list.length; i++) {
    if (list[i].id === id) cls = list[i];
  }
  if (!cls || !classVisible(cls)) return;
  if (!classHasLessons(cls)) {
    state.emptyClass = id;
    render();
    return;
  }
  state.emptyClass = '';
  state.classId = cls.id;
  state.subjectId = cls.subjects[0].id;
  if (state.lessonId !== cls.subjects[0].lessons[0].id) state.section = 'all';
  state.lessonId = cls.subjects[0].lessons[0].id;
  rememberSelection();
  render();
}

function chooseSection(section) {
  state.section = section || 'all';
  render();
}

function chooseLesson(id) {
  state.headHit = null;
  var found = locateLesson(id);
  if (!found) return;
  if (!classVisible(found.cls)) return;
  state.classId = found.cls.id;
  state.subjectId = found.sub.id;
  state.emptyClass = '';
  if (state.lessonId !== found.lesson.id) state.section = 'all';
  state.lessonId = found.lesson.id;
  if (state.part && found.lesson.part) state.part = found.lesson.part;
  rememberSelection();
  if (state.view === 'home' && lessonHasSections(found.lesson)) { openLessonPage(); return; }
  render();
}

function pickClass(id) {
  var cls = null;
  var i;
  for (i = 0; i < state.content.classes.length; i++) {
    if (state.content.classes[i].id === id) cls = state.content.classes[i];
  }
  if (!classHasLessons(cls)) {
    state.emptyClass = id || state.classId;
    state.sheet = null;
    render();
    return;
  }
  state.emptyClass = '';
  state.classId = cls.id;
  state.subjectId = cls.subjects[0].id;
  if (state.lessonId !== cls.subjects[0].lessons[0].id) state.section = 'all';
  state.lessonId = cls.subjects[0].lessons[0].id;
  state.sheet = null;
  rememberSelection();
  startLesson();
}

function pickSubject(id) {
  var loc = currentBundle();
  if (!loc) return;
  var sub = null;
  var i;
  for (i = 0; i < loc.cls.subjects.length; i++) {
    if (loc.cls.subjects[i].id === id) sub = loc.cls.subjects[i];
  }
  if (!sub || !sub.lessons || !sub.lessons.length) {
    state.emptyClass = state.classId;
    state.sheet = null;
    render();
    return;
  }
  state.emptyClass = '';
  state.subjectId = sub.id;
  state.lessonId = sub.lessons[0].id;
  state.sheet = null;
  rememberSelection();
  startLesson();
}

function pickLesson(id) {
  var found = locateLesson(id);
  if (!found) return;
  state.classId = found.cls.id;
  state.subjectId = found.sub.id;
  state.emptyClass = '';
  state.lessonId = found.lesson.id;
  state.sheet = null;
  rememberSelection();
  startLesson();
}

function freshAskSession(showType) {
  return {
    phase: 'ask',
    hintUsed: false,
    hintOpen: false,
    showType: true,
    note: showType ? 'chrome' : '',
    last: null,
    checking: false,
    attempt: 0,
    explained: false,
    matchedIds: [],
    chat: []
  };
}

/* Section practice: a lesson can be practised as a whole ("all") or one
   textbook section (choose, fill-ups, match, true/false, answer in brief). */
var SECTION_ORDER = ['mcq', 'fill', 'match', 'tf', 'brief'];
var SECTION_SHORT = {
  all: { en: 'All', ta: 'அனைத்தும்' },
  mcq: { en: 'Choose', ta: 'தேர்வு செய்க' },
  fill: { en: 'Fill-ups', ta: 'கோடிட்ட இடம்' },
  match: { en: 'Match', ta: 'பொருத்துக' },
  tf: { en: 'True/False', ta: 'சரியா, தவறா?' },
  brief: { en: 'Answer in brief', ta: 'சுருக்கமான விடை' }
};
function sectionTypeOf(q) { return (q && q.type) || 'speak'; }
function lessonSections(lesson) {
  var counts = {};
  ((lesson && lesson.questions) || []).forEach(function (q) {
    var t = sectionTypeOf(q);
    counts[t] = (counts[t] || 0) + 1;
  });
  return SECTION_ORDER.filter(function (t) { return counts[t] > 0; }).map(function (t) { return { type: t, count: counts[t] }; });
}
function sectionQuestions(lesson, section) {
  var all = (lesson && lesson.questions) || [];
  if (!section || section === 'all') return all;
  return all.filter(function (q) { return sectionTypeOf(q) === section; });
}
/* The lesson as the running tutor session sees it: only the chosen section. */
function tutorLesson(session, lesson) {
  if (!session || !session.questions || !lesson || session.questions === lesson.questions) return lesson;
  return Object.assign({}, lesson, { questions: session.questions });
}
function sectionLabel(section, lang) {
  var l = SECTION_SHORT[section];
  if (!l) return '';
  return lang === 'en' ? l.en : l.ta;
}
/* The Lesson page: a lesson with more than one question type opens its own page of
   big section rows (StudyBuddy Contents style, Read-mode book look). A lesson with one
   type keeps the direct Start flow. */
function lessonHasSections(lesson) {
  return lessonSections(lesson).length > 1;
}

var SECTION_ICON = {
  all: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5z"/><path d="M4 5.5v16"/><path d="M8 8h8M8 12h8"/>',
  mcq: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 4.8-5.4"/>',
  fill: '<path d="M4 17h16"/><path d="m14.5 4.5 5 5L10 19H5v-5z"/>',
  match: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  tf: '<path d="m4 12 3 3 5-6"/><path d="m14 9 6 6M20 9l-6 6"/>',
  brief: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>'
};
/* Study icons: Phosphor duotone (MIT). Lucide stays for the controls (back, mic, eye, flip). */
var SECTION_PI = { all: 'cards', mcq: 'quiz', fill: 'exam', match: 'columns', tf: 'question', brief: 'crosshair' };
function pico(name, cls) {
  return (window.TVTPhosphor && window.TVTPhosphor.svg(name, cls)) || icon('book');
}
function sectionIcon(type) {
  if (window.TVTPhosphor && SECTION_PI[type]) return pico(SECTION_PI[type]);
  return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (SECTION_ICON[type] || SECTION_ICON.all) + '</svg>';
}

var SECTION_ALL = { en: 'All questions', ta: 'அனைத்து வினாக்கள்' };

/* ==========================================================================
   Spelling practice (build j): from the section page. The tutor says a key word of the lesson; blank
   tiles show its letters. Say the letters (bee, see, double S, capital X...) or the whole word, or type.
   A wrong letter gently shakes its tile; after 2 misses the letter is shown. Progress stays on the device.
   ========================================================================== */
var SPELL_KEY = 'tvt-spell-v1';
var SPELL_TXT = {
  en: { title: 'Spelling', word: 'Word {n} of {t}', listen: 'Listen', slow: 'Slow', say: 'Say the letters, or the whole word. You can type too.', heard: 'Heard: {x}', good: 'Well spelt!', shown: 'Here it is: {w}', miss: 'Not that one. Try again.', reveal: 'Show a letter', skip: 'Skip word', type: 'Type a letter', mic: 'Listen for letters', done: 'Spelling done', score: '{a} of {b} spelt without help', revisit: 'Words to revisit', allGood: 'No words to revisit. Great work!', again: 'Practise again', back: 'Back to sections', best: 'Best: {a} of {b}', row: 'Spelling practice', rowSub: '{n} key words' },
  ta: { title: 'எழுத்துக்கூட்டல்', word: 'சொல் {n} / {t}', listen: 'கேளுங்கள்', slow: 'மெதுவாக', say: 'எழுத்துகளை ஒவ்வொன்றாகச் சொல்லுங்கள், அல்லது முழுச் சொல்லைச் சொல்லுங்கள். தட்டச்சும் செய்யலாம்.', heard: 'கேட்டது: {x}', good: 'சரியாக எழுதினீர்கள்!', shown: 'இதோ: {w}', miss: 'அது இல்லை. மீண்டும் முயலுங்கள்.', reveal: 'ஒரு எழுத்தைக் காட்டு', skip: 'சொல்லைத் தவிர்', type: 'ஒரு எழுத்தைத் தட்டச்சு செய்க', mic: 'எழுத்துகளைக் கேள்', done: 'எழுத்துக்கூட்டல் முடிந்தது', score: '{b}-இல் {a} உதவியின்றி', revisit: 'மீண்டும் பார்க்க வேண்டிய சொற்கள்', allGood: 'மீண்டும் பார்க்க வேண்டியவை இல்லை. அருமை!', again: 'மீண்டும் பயிற்சி', back: 'பகுதிகளுக்குத் திரும்பு', best: 'சிறந்தது: {b}-இல் {a}', row: 'எழுத்துக்கூட்டல் பயிற்சி', rowSub: '{n} முக்கியச் சொற்கள்' }
};
function spTxt(key) { return SPELL_TXT[state.lang === 'en' ? 'en' : 'ta'][key]; }

function spellLoad() {
  try { return JSON.parse(localStorage.getItem(SPELL_KEY) || '{}') || {}; } catch (err) { return {}; }
}
function spellSave(lessonId, rec) {
  try { var all = spellLoad(); all[lessonId] = rec; localStorage.setItem(SPELL_KEY, JSON.stringify(all)); } catch (err) { /* private mode */ }
}
function spellWords(lesson) { return TVTSpell.wordsFor(lesson, { max: 12 }); }

function spellRowHtml(lesson, lang) {
  var words = spellWords(lesson);
  if (words.length < 3) return '';
  var rec = spellLoad()[lesson.id];
  var sub = SPELL_TXT[lang].rowSub.replace('{n}', String(words.length)) + (rec ? ' \u00B7 ' + SPELL_TXT[lang].best.replace('{a}', String(rec.best || 0)).replace('{b}', String(rec.total || words.length)) : '');
  return '<li><button type="button" class="ux-sec ux-spell" data-action="start-spell">' +
    '<span class="ux-ico" aria-hidden="true">' + pico('spell') + '</span>' +
    '<span class="ux-name">' + esc(SPELL_TXT[lang].row) + '<small class="ux-sub">' + esc(sub) + '</small></span>' +
    '<span class="ux-go" aria-hidden="true">' + icon('chevron') + '</span></button></li>';
}

function startSpell() {
  var loc = locateLesson(state.lessonId);
  if (!loc) return;
  var words = spellWords(loc.lesson);
  if (!words.length) return;
  TVTSpeech.prime();
  state.spell = { lessonId: loc.lesson.id, words: words, i: 0, pos: 0, miss: 0, filled: [], revealed: [], helped: {}, used: {}, heard: '', note: '', over: false, shake: -1 };
  state.view = 'spell';
  state.sheet = null;
  render();
  spellSayWord(1);
}

function spellStop() {
  state.spellGen = (state.spellGen || 0) + 1;
  if (state.spellRec) { try { state.spellRec.abort(); } catch (err) { /* ended */ } }
  state.spellRec = null;
}

function spellWord() { var sp = state.spell; return sp ? sp.words[sp.i] : ''; }

function spellHtml() {
  var sp = state.spell;
  var lang = state.lang === 'en' ? 'en' : 'ta';
  var bar = '<header class="bar"><span class="bar-l"><button type="button" class="icon-btn" data-action="spell-back" aria-label="' + esc(ui('back')) + '">' + icon('back') + '</button>' + barSubjectsHtml() + '</span>' +
    '<h1 class="bar-title">' + esc(spTxt('title')) + '</h1>' + langSwitchHtml() + '</header>';
  if (sp.over) {
    var helped = sp.words.filter(function (w) { return sp.helped[w]; });
    var good = sp.words.length - helped.length;
    return '<section class="spell is-over" id="spell">' + bar +
      '<div class="sp-card sp-end"><h2>' + esc(spTxt('done')) + '</h2>' +
      '<p class="sp-score" id="sp-score">' + esc(spTxt('score').replace('{a}', String(good)).replace('{b}', String(sp.words.length))) + '</p>' +
      (helped.length ? '<h3>' + esc(spTxt('revisit')) + '</h3><ul class="sp-revisit" id="sp-revisit">' + helped.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>'
        : '<p class="sp-allgood">' + esc(spTxt('allGood')) + '</p>') +
      '<div class="sp-end-actions"><button type="button" class="fc-btn fc-secondary" data-action="spell-back">' + esc(spTxt('back')) + '</button>' +
      '<button type="button" class="fc-btn fc-primary" data-action="spell-again">' + icon('repeat') + '<span>' + esc(spTxt('again')) + '</span></button></div></div></section>';
  }
  var word = spellWord();
  var letters = word.split('');
  var tiles = letters.map(function (ch, i) {
    var cls = 'sp-tile';
    if (sp.filled[i]) cls += ' is-filled';
    if (sp.revealed[i]) cls += ' is-revealed';
    if (i === sp.pos) cls += ' is-now';
    if (i === sp.shake) cls += ' is-shake';
    return '<span class="' + cls + '" data-i="' + i + '">' + esc(sp.filled[i] ? ch.toUpperCase() : '') + '</span>';
  }).join('');
  var pct = Math.round(100 * sp.i / sp.words.length);
  return '<section class="spell" id="spell">' + bar +
    '<div class="sp-progress"><span class="sp-count" id="sp-count">' + esc(spTxt('word').replace('{n}', String(sp.i + 1)).replace('{t}', String(sp.words.length))) + '</span>' +
    '<span class="fc-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span></div>' +
    '<div class="sp-card">' +
    '<div class="sp-listen"><button type="button" class="sp-btn" data-action="spell-listen">' + icon('speaker') + '<span>' + esc(spTxt('listen')) + '</span></button>' +
    '<button type="button" class="sp-btn" data-action="spell-slow">' + icon('snail') + '<span>' + esc(spTxt('slow')) + '</span></button></div>' +
    '<div class="sp-tiles" id="sp-tiles" role="img" aria-label="' + esc(letters.length + (lang === 'en' ? ' letters' : ' எழுத்துகள்')) + '">' + tiles + '</div>' +
    '<p class="sp-note" id="sp-note" role="status">' + esc(sp.note || spTxt('say')) + '</p>' +
    '<p class="sp-heard" id="sp-heard" aria-live="off">' + esc(sp.heard ? spTxt('heard').replace('{x}', sp.heard) : '') + '</p>' +
    '<div class="sp-type"><label for="sp-input">' + esc(spTxt('type')) + '</label>' +
    '<input id="sp-input" class="sp-input" type="text" inputmode="text" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20"></div>' +
    '</div>' +
    '<div class="sp-actions"><button type="button" class="hint-btn" data-action="spell-reveal">' + icon('bulb') + '<span>' + esc(spTxt('reveal')) + '</span></button>' +
    '<button type="button" class="sp-mic' + (state.spellRec ? ' is-live' : '') + '" id="sp-mic" data-action="spell-mic" aria-label="' + esc(spTxt('mic')) + '">' + icon('mic') + '</button>' +
    '<button type="button" class="linkish" data-action="spell-skip"><span>' + esc(spTxt('skip')) + '</span>' + icon('skip') + '</button></div>' +
    '</section>';
}

/* repaint only the tiles and notes, so the mic keeps listening */
function spellPaint() {
  var sp = state.spell;
  if (!sp || state.view !== 'spell' || sp.over) return;
  var tiles = document.querySelectorAll('#sp-tiles .sp-tile');
  var word = spellWord();
  for (var i = 0; i < tiles.length; i++) {
    tiles[i].textContent = sp.filled[i] ? word[i].toUpperCase() : '';
    tiles[i].classList.toggle('is-filled', !!sp.filled[i]);
    tiles[i].classList.toggle('is-revealed', !!sp.revealed[i]);
    tiles[i].classList.toggle('is-now', i === sp.pos);
    if (i === sp.shake) { tiles[i].classList.remove('is-shake'); void tiles[i].offsetWidth; tiles[i].classList.add('is-shake'); }
  }
  sp.shake = -1;
  var note = document.getElementById('sp-note');
  if (note) note.textContent = sp.note || spTxt('say');
  var heard = document.getElementById('sp-heard');
  if (heard) heard.textContent = sp.heard ? spTxt('heard').replace('{x}', sp.heard) : '';
  var mic = document.getElementById('sp-mic');
  if (mic) mic.classList.toggle('is-live', !!state.spellRec);
}

function spellSayWord(rate) {
  var sp = state.spell;
  if (!sp || sp.over) return;
  spellStop();
  var gen = state.spellGen;
  var w = spellWord();
  say({ ta: w, en: w }, { lang: 'en', rate: rate || 0.85 }).then(function () {
    if (gen !== state.spellGen || state.view !== 'spell') return;
    setTimeout(function () { if (gen === state.spellGen) spellListen(); }, 200);
  }, function () { if (gen === state.spellGen) spellListen(); });
}

function spellListen() {
  var sp = state.spell;
  if (!sp || sp.over || state.view !== 'spell') return;
  var Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) return;
  if (state.spellRec) { try { state.spellRec.abort(); } catch (err) { /* old */ } }
  var gen = state.spellGen;
  var rec;
  try { rec = new Ctor(); } catch (err) { return; }
  /* letter names are English words in both languages */
  rec.lang = 'en-IN';
  rec.interimResults = true;
  rec.continuous = true;
  rec.maxAlternatives = 3;
  var word = spellWord();
  sp.used = {};
  rec.onresult = function (event) {
    if (wakeTap(event)) return; /* build t: hands-free commands ride on this same recogniser */
    if (gen !== state.spellGen || state.spell !== sp || spellWord() !== word) return;
    var heard = [];
    for (var i = event.resultIndex || 0; i < event.results.length; i++) {
      var alt = event.results[i][0] ? event.results[i][0].transcript : '';
      heard.push(alt);
      if (TVTSpell.saysWord(alt, word)) { spellWhole(); return; }
      var letters = TVTSpell.lettersFrom(alt).filter(Boolean);
      var from = sp.used[i] || 0;
      for (var k = from; k < letters.length; k++) {
        if (state.spell !== sp || spellWord() !== word) return;
        spellFeed(letters[k]);
      }
      sp.used[i] = Math.max(from, letters.length);
      if (event.results[i].isFinal) sp.used[i] = letters.length;
    }
    sp.heard = heard.join(' ').trim();
    spellPaint();
  };
  rec.onerror = function () { /* onend restarts */ };
  rec.onend = function () {
    if (state.spellRec === rec) state.spellRec = null;
    if (gen === state.spellGen && state.view === 'spell' && state.spell === sp && !sp.over && !state.tutorSpeaking) {
      setTimeout(function () { if (gen === state.spellGen && !state.spellRec) spellListen(); }, 120);
    }
    spellPaint();
  };
  state.spellRec = rec;
  try { rec.start(); } catch (err) { state.spellRec = null; }
  spellPaint();
}

function spellFeed(letter) {
  var sp = state.spell;
  if (!sp || sp.over || !letter) return;
  var word = spellWord();
  if (sp.pos >= word.length) return;
  var want = word[sp.pos].toUpperCase();
  if (String(letter).toUpperCase() === want) {
    sp.filled[sp.pos] = true;
    sp.pos += 1;
    sp.miss = 0;
    sp.note = '';
  } else {
    sp.miss += 1;
    sp.shake = sp.pos;
    sp.note = spTxt('miss');
    if (sp.miss >= 2) spellRevealOne();
  }
  if (sp.pos >= word.length) { spellWordDone(); return; }
  spellPaint();
}

function spellRevealOne() {
  var sp = state.spell;
  if (!sp || sp.over) return;
  var word = spellWord();
  if (sp.pos >= word.length) return;
  sp.filled[sp.pos] = true;
  sp.revealed[sp.pos] = true;
  sp.helped[word] = true;
  sp.pos += 1;
  sp.miss = 0;
  sp.note = '';
  if (sp.pos >= word.length) { spellWordDone(); return; }
  spellPaint();
}

function spellWhole() {
  var sp = state.spell;
  var word = spellWord();
  for (var i = 0; i < word.length; i++) sp.filled[i] = true;
  sp.pos = word.length;
  spellWordDone();
}

function spellWordDone() {
  var sp = state.spell;
  var word = spellWord();
  sp.note = sp.helped[word] ? spTxt('shown').replace('{w}', word) : spTxt('good');
  spellPaint();
  var at = sp.i;
  setTimeout(function () {
    if (state.spell !== sp || sp.i !== at) return;
    spellNext();
  }, 1100);
}

function spellNext() {
  var sp = state.spell;
  if (!sp) return;
  if (sp.pos < spellWord().length) sp.helped[spellWord()] = true;
  sp.i += 1;
  sp.pos = 0; sp.miss = 0; sp.filled = []; sp.revealed = []; sp.heard = ''; sp.note = ''; sp.used = {};
  if (sp.i >= sp.words.length) {
    sp.over = true;
    spellStop();
    var helped = sp.words.filter(function (w) { return sp.helped[w]; });
    var prev = spellLoad()[sp.lessonId] || {};
    var good = sp.words.length - helped.length;
    spellSave(sp.lessonId, { best: Math.max(prev.best || 0, good), last: good, total: sp.words.length, revisit: helped, at: new Date().toISOString() });
    render();
    return;
  }
  render();
  spellSayWord(1);
}

/* typed letters (keyboard or the on-screen box) count the same as spoken ones */
function spellTyped(text) {
  String(text || '').replace(/[^A-Za-z]/g, '').split('').forEach(function (ch) { if (state.spell && !state.spell.over) spellFeed(ch); });
}

function lessonPageHtml() {
  var loc = locateLesson(state.lessonId) || currentBundle();
  if (!loc || !loc.lesson) return homeHtml();
  var lang = state.lang === 'en' ? 'en' : 'ta';
  var lesson = loc.lesson;
  var total = (lesson.questions || []).length;
  var last = state.section || 'all';
  /* build ac3: no "All questions" row; students pick a specific section */
  var rows = lessonSections(lesson).map(function (x) {
    var name = x.type === 'all' ? (lang === 'en' ? SECTION_ALL.en : SECTION_ALL.ta) : sectionLabel(x.type, lang);
    var qn = (lang === 'en' ? (x.count === 1 ? 'question' : 'questions') : '\u0BB5\u0BBF\u0BA9\u0BBE\u0B95\u0BCD\u0B95\u0BB3\u0BCD');
    return '<li><button type="button" class="ux-sec ux-sec-' + esc(x.type) + (x.type === last ? ' is-last' : '') + '" data-action="start-section" data-section="' + esc(x.type) + '">' +
      '<span class="ux-ico" aria-hidden="true">' + sectionIcon(x.type) + '</span>' +
      '<span class="ux-name">' + esc(name) + '</span>' +
      '<span class="ux-n"><b>' + x.count + '</b><small>' + esc(qn) + '</small></span>' +
      '<span class="ux-go" aria-hidden="true">' + icon('chevron') + '</span>' +
      '</button></li>';
  }).join('');
  var back = state.part ? subjName(homePartInfo()) : (lang === 'en' ? 'Lessons' : '\u0BAA\u0BBE\u0B9F\u0B99\u0BCD\u0B95\u0BB3\u0BCD');
  var parts = String(t(lesson.title)).split(' \u00B7 ');
  var subjectLine = t(loc.cls.label) + ' \u00B7 ' + t(loc.sub.label);
  var unit = parts.length > 1 ? parts[0] : '';
  var title = parts.length > 1 ? parts.slice(1).join(' \u00B7 ') : parts[0];
  var best = dailyBest();
  var quizMeta = ui('quizMin') + (best > 0 ? ' \u00B7 \u2605 ' + best : '');
  var games = '<p class="ux-kicker ux-list-k">' + esc(uxTxt('games')) + '</p><ul class="ux-games">' +
    '<li><button type="button" class="ux-sec ux-game" data-action="quiz"><span class="ux-ico" aria-hidden="true">' + pico('lightning') + '</span><span class="ux-name">' + esc(ui('quiz')) + '<small class="ux-sub">' + esc(quizMeta) + '</small></span><span class="ux-go" aria-hidden="true">' + icon('chevron') + '</span></button></li>' +
    '<li><button type="button" class="ux-sec ux-game" data-action="blaster" data-lesson="' + esc(state.lessonId) + '"><span class="ux-ico" aria-hidden="true">' + pico('crosshair') + '</span><span class="ux-name">' + esc(ui('blaster')) + '<small class="ux-sub">' + esc(blasterMeta()) + '</small></span><span class="ux-go" aria-hidden="true">' + icon('chevron') + '</span></button></li></ul>';
  var lpart = lesson.part || state.part || '';
  return '<section class="ux ux-lesson" id="ux-lesson"' + (lpart ? ' data-accent="' + esc(String(lpart).toLowerCase()) + '"' : '') + '>' +
    uxTopbar({ action: 'lesson-back', label: back, cls: '' }) +
    subjSwitchHtml() +
    '<div class="ux-body"><header class="ux-hero ux-lhead">' +
    '<p class="ux-kicker ux-crumb">' + esc(subjectLine) + (unit ? ' \u00B7 ' + esc(unit) : '') + '</p>' +
    '<h1 class="ux-h1" id="lp-title" tabindex="-1">' + esc(title) + '</h1>' +
    '<p class="ux-sub">' + esc(uxTxt('sections')) + '</p>' +
    '</header><div class="ux-main">' +
    '<ol class="ux-secs">' + rows + spellRowHtml(lesson, lang) + '</ol>' + (showAllClasses() ? games : '') + /* build aa: practice already plays like a game; the Games block shows only with ?all=1. "Play shooter" and "start the quiz" still work by voice. */
    '</div></div></section>';
}

/* open the Lesson page and add one history entry, so browser back returns to the lessons */
function openLessonPage() {
  TVTSpeech.prime();
  state.view = 'lesson';
  state.sheet = null;
  render();
  focusLessonTitle();
}
var lpEntry = false;

function focusLessonTitle() {
  setTimeout(function () {
    var h = document.getElementById('lp-title');
    if (h && state.view === 'lesson') { try { h.focus({ preventScroll: true }); } catch (err) { h.focus(); } }
  }, 0);
}

/* Back button / Escape: undo our history entry so the stack stays clean */
function lessonBack() {
  if (state.view !== 'lesson') return;
  navBack();
}

function showLessons() {
  state.view = 'home';
  state.sheet = null;
  lpEntry = false;
  render();
  setTimeout(function () {
    var c = document.querySelector('.ux-unit[data-id="' + state.lessonId + '"]');
    if (c && state.view === 'home') { try { c.focus({ preventScroll: true }); } catch (err) { /* old */ } }
  }, 0);
}

function startSection(section) {
  var loc = locateLesson(state.lessonId);
  if (!loc) return;
  state.section = section || 'all';
  /* the section page keeps its history entry, so Back from the question returns to it */
  startLesson();
}

/* ---- Back steps up the hierarchy: question -> section page -> lesson list -> home ----
   Each screen deeper than home gets its own history entry. The on-screen Back button and the
   browser / Android back gesture both go through history, so they always do the same thing. */
var navSyncing = false;
var navSyncTimer = 0;
var navAfterPop = null;
/* Levels, top to bottom: Subjects -> lessons -> section page (or a quiz / blaster run) -> the card deck ->
   the game a card flipped into (quiz, shooter, read-along). Each level below Subjects has one history entry. */
var NAV_RANK = { subjects: 0, progress: 1, home: 1, section: 2, play: 2, question: 3, game: 4 };
var navStack = ['subjects'];
function navLevel() {
  if (state.view === 'gate' || state.view === 'subjects') return 'subjects';
  if (state.view === 'progress') return 'progress';
  if (state.view === 'tutor') return fcInGame() ? 'game' : 'question';
  if (state.view === 'recap' || state.view === 'spell') return 'question';
  if (state.view === 'lesson') return 'section';
  if (state.view === 'quiz' || state.view === 'quizend' || state.view === 'blaster' || state.view === 'blasterend') return 'play';
  return 'home';
}
function navParent(level) {
  if (level === 'game') return 'question';
  if (level === 'question') return navLessonHasPage() ? 'section' : 'home';
  if (level === 'section' || level === 'play') return 'home';
  return 'subjects';
}
function navLessonHasPage() {
  var loc = state.lessonId ? locateLesson(state.lessonId) : null;
  return !!(loc && lessonHasSections(loc.lesson));
}
var navDepth = 0;
function navPush(level) {
  if (!window.history || !history.pushState) return;
  var d = navCurDepth() + 1;
  try { history.pushState({ tvtNav: level, tvtDepth: d }, ''); navDepth = d; navStack.length = d; navStack[d] = level; } catch (err) { /* file:// */ }
}
function navCurDepth() {
  return (window.history && history.state && history.state.tvtDepth) || 0;
}
function navHold() {
  navSyncing = true;
  if (navSyncTimer) clearTimeout(navSyncTimer);
  /* a history.go that does not fire popstate must not leave the sync switched off */
  navSyncTimer = setTimeout(function () { navSyncing = false; navAfterPop = null; navSyncTimer = 0; }, 900);
}
/* keep the browser history in step with the screen on show */
function navSync() {
  if (navSyncing || !window.history || !history.pushState) return;
  var level = navLevel();
  var cur = (history.state && history.state.tvtNav) || 'subjects';
  if (cur === level) return;
  var d = navCurDepth();
  if (NAV_RANK[level] > NAV_RANK[cur]) { navPush(level); return; }
  /* shallower: drop our entries down to the deepest one at or above this level (never past the app's first page) */
  var to = d;
  while (to > 0 && (!navStack[to] || NAV_RANK[navStack[to]] > NAV_RANK[level] || (NAV_RANK[navStack[to]] === NAV_RANK[level] && navStack[to] !== level))) to--;
  var landing = to === 0 ? 'subjects' : navStack[to];
  if (to === d) { if (landing !== level) navPush(level); return; }
  navHold();
  navAfterPop = landing !== level ? level : null;
  history.go(to - d);
}
function navStopAll() {
  state.speakGen += 1;
  releaseMic();
  stopListening();
  TVTSpeech.cancel();
  if (typeof shooterStop === 'function') shooterStop();
  if (typeof fcReadTtsStop === 'function') fcReadTtsStop();
  if (fcWatchTimer) { clearTimeout(fcWatchTimer); fcWatchTimer = 0; }
  if (typeof spellStop === 'function') spellStop();
  subjStopVoice();
}
/* build y: leave whatever is running on the screen at level `from` (tutor, flashcards, shooter, spell, quiz, blaster,
   recap, read-aloud, mic) so nothing is left half-alive. Answers are saved as they are given. */
function navTearDown(from) {
  navStopAll();
  if (NAV_RANK[from] >= 3) {
    if (state.tutor && state.tutor.lessonId) state.lessonId = state.tutor.lessonId;
    if (state.recap && state.recap.tick) clearInterval(state.recap.tick);
    state.tutor = null;
    state.spell = null;
    state.busy = false;
  }
  if (from === 'play') {
    cleanupQuizTimers();
    cleanupBlaster();
    state.blaster = null;
    state.quiz = null;
  }
  if (state.view === 'tutor' || state.view === 'recap' || state.view === 'spell') { state.tutor = null; state.spell = null; state.busy = false; }
  state.sheet = null;
}
/* build y: the voice route out of any screen: close chat, tear down, then go */
function wakeJump(go) {
  if (talk.open) { try { talkClose(); } catch (err) { /* none */ } }
  navTearDown(navLevel());
  wakeHeadChoice.ids = null;
  go();
  return true;
}
var wakeHeadChoice = { ids: null, at: 0 };
/* show the screen at `to`, a level above the one on show */
function navShow(to) {
  var from = navLevel();
  speakAway('back'); /* build ac3b: going back never leaves the teacher speaking */
  if (from === 'game' && to === 'question') { fcBackToDeck(); return; }
  navTearDown(from);
  if (to === 'section' || to === 'question' || to === 'game') {
    if (navLessonHasPage()) { state.view = 'lesson'; render(); focusLessonTitle(); return; }
    showLessons();
    return;
  }
  if (to === 'home') { showLessons(); return; }
  showSubjects();
}
/* the on-screen Back, Escape and the browser / Android back gesture all step up one level */
function navBack() {
  var lvl = navLevel();
  var cur = window.history && history.state && history.state.tvtNav;
  if (cur === lvl && navCurDepth() > 0 && !navSyncing) { history.back(); return; }
  navShow(navParent(lvl));
}
/* kept for older callers */
function navUp(from) { navShow(navParent(from)); }
window.addEventListener('popstate', function (event) {
  navDepth = navCurDepth();
  if (navSyncing) {
    navSyncing = false;
    if (navSyncTimer) { clearTimeout(navSyncTimer); navSyncTimer = 0; }
    if (navAfterPop) { var l = navAfterPop; navAfterPop = null; navPush(l); }
    return;
  }
  var to = (event.state && event.state.tvtNav) || 'subjects';
  var from = navLevel();
  if (NAV_RANK[to] >= NAV_RANK[from]) {
    /* forward into a screen that is gone is not restored: step back to where we are */
    if (to !== from) { navHold(); history.back(); }
    return;
  }
  navShow(to);
});

function startLesson() {
  TVTSpeech.prime();
  if (!state.content) {
    state.pendingStart = true;
    state.view = 'home';
    state.sheet = null;
    render();
    return;
  }
  state.pendingStart = false;
  var bundle = currentBundle();
  var lesson = bundle && bundle.lesson;
  if (!lesson || !lesson.questions || !lesson.questions.length) {
    state.emptyClass = state.classId;
    state.view = 'home';
    state.sheet = null;
    render();
    return;
  }
  state.emptyClass = '';
  releaseRecognizer().then(function () {
    if (currentEar() === 'whisper') {
      loadWhisperScript().then(function (api) { api.warmUp(onWhisperProgress); }).catch(function () {});
    }
    cleanupQuizTimers();
    cleanupBlaster();
    state.quiz = null;
    state.tutor = freshAskSession(!TVTSpeech.recognitionSupported());
    state.tutor.lessonId = lesson.id;
    var chosen = state.section || 'all';
    var picked = sectionQuestions(lesson, chosen);
    if (!picked.length) { chosen = 'all'; picked = lesson.questions; }
    state.tutor.section = chosen;
    state.tutor.questions = picked;
    state.tutor.index = 0;
    state.tutor.results = [];
    state.tutor.chat = [];
    state.view = 'tutor';
    state.sheet = null;
    rememberSelection();
    askCurrentQuestion();
  });
}

function startQuiz() {
  state.speakGen += 1;
  TVTSpeech.prime();
  silenceForSpeech();
  if (currentEar() === 'whisper') {
    loadWhisperScript().then(function (api) { api.warmUp(onWhisperProgress); }).catch(function () {});
  }
  stopListening();
  TVTSpeech.cancel();
  cleanupQuizTimers();
  cleanupBlaster();
  var lesson = currentBundle().lesson;
  state.quiz = freshAskSession(!TVTSpeech.recognitionSupported());
  state.quiz.lessonId = lesson.id;
  state.quiz.queue = shuffle(lesson.questions.filter(TVTExercise.gameOk));
  if (!state.quiz.queue.length) { state.quiz = null; goHome(); return; }
  TVTInstant.prime(state.quiz.queue);
  state.quiz.cursor = 0;
  state.quiz.score = 0;
  state.quiz.streak = 0;
  state.quiz.bestStreak = 0;
  state.quiz.timeLeft = 120;
  state.quiz.answered = 0;
  state.quiz.over = false;
  state.view = 'quiz';
  state.sheet = null;
  clearHeard();
  render();
  state.quiz.timer = setInterval(function () {
    if (!state.quiz || state.quiz.over) return;
    state.quiz.timeLeft -= 1;
    paintTimer();
    if (state.quiz.timeLeft <= 0) endQuiz();
  }, 1000);
  sayThenListen({ ta: activeQuestion().prompt.ta, en: activeQuestion().prompt.en }, { rate: 1.02 });
}

function paintTimer() {
  var el = document.getElementById('quiz-time');
  if (!el || !state.quiz) return;
  el.textContent = fmt(state.quiz.timeLeft);
  el.classList.toggle('urgent', state.quiz.timeLeft <= 15);
}

function goHome() {
  state.speakGen += 1;
  releaseMic();
  stopListening();
  TVTSpeech.cancel();
  cleanupQuizTimers();
  cleanupBlaster();
  state.blaster = null;
  if (state.recap && state.recap.tick) clearInterval(state.recap.tick);
  state.quiz = null;
  state.view = 'home';
  state.sheet = null;
  render();
}

function onHint() {
  if (!state.tutor || state.tutor.hintOpen) return;
  var question = activeQuestion();
  if (!question || !question.hint) return;
  state.tutor.hintUsed = true;
  state.tutor.hintOpen = true;
  state.tutor.chat = state.tutor.chat || [];
  state.tutor.chat.push({ role: 'tutor', text: t(question.hint) });
  render();
  sayThenListen({ ta: question.hint.ta, en: question.hint.en });
}

function onRetry() {
  if (!state.tutor) return;
  TVTSpeech.cancel();
  stopListening();
  state.tutor.phase = 'ask';
  state.tutor.last = null;
  state.tutor.note = '';
  state.tutor.hintOpen = false;
  render();
}

function onNext() {
  var session = state.tutor;
  if (!session) return;
  state.speakGen += 1;
  TVTSpeech.cancel();
  stopListening();
  var lesson = tutorLesson(session, locateLesson(session.lessonId).lesson);
  if (session.results.length === session.index) {
    var skipped = { stars: 0, raw: '', skipped: true, matchedIds: [], missedIds: [] };
    var skipQ = lesson.questions[session.index];
    if (skipQ && TVTExercise.isBrief(skipQ) && session.brief && session.brief.hit.length) {
      skipped.stars = TVTExercise.briefStars(session.brief, skipQ);
      skipped.matchedIds = session.brief.hit.slice();
      skipped.missedIds = TVTExercise.briefLeft(session.brief, skipQ);
      skipped.points = { got: session.brief.hit.length, total: TVTExercise.briefTotal(skipQ) };
    } else if (skipQ && TVTExercise.isBrief(skipQ)) {
      skipped.missedIds = (skipQ.keyPoints || []).map(function (point) { return point.id; });
      skipped.points = { got: 0, total: TVTExercise.briefTotal(skipQ) };
    }
    session.results.push(skipped);
  }
  if (session.results.length >= lesson.questions.length) {
    finishLesson();
    return;
  }
  session.index = session.results.length;
  session.attempt = 0;
  session.explained = false;
  session.matchedIds = [];
  session.hintUsed = false;
  session.hintOpen = false;
  session.phase = 'ask';
  session.last = null;
  session.note = '';
  askCurrentQuestion();
}

function toggleWhisperPref() {
  state.useWhisper = !state.useWhisper;
  state.switchedNotice = state.useWhisper;
  state.earDown = state.useWhisper ? 'toggle' : '';
  if (!state.useWhisper) state.webSpeechFailed = false;
  state.sessionWhisper = !!state.useWhisper;
  noteStt(state.useWhisper ? 'ear switch reason=toggle' : 'engine webspeech (toggle)');
  if (state.useWhisper) {
    loadWhisperScript().then(function (api) { api.warmUp(onWhisperProgress); }).catch(function () {});
  } else {
    releaseMic();
  }
  render();
}

function langSwitchHtml() {
  return '<div class="lang lang-mini" role="group" aria-label="Language">' +
    '<button type="button" data-action="lang" data-lang="en" aria-pressed="' + (state.lang === 'en') + '">EN</button>' +
    '<button type="button" data-action="lang" data-lang="ta" aria-pressed="' + (state.lang === 'ta') + '" aria-label="தமிழ்">தமிழ்</button></div>';
}

function setLang(lang) {
  if (lang !== 'ta' && lang !== 'en' || lang === state.lang) return;
  state.lang = lang;
  document.documentElement.lang = lang === 'en' ? 'en' : 'ta';
  persist(function (data) { data.lang = lang; });
  state.speakGen = (state.speakGen || 0) + 1;
  TVTSpeech.cancel();
  stopListening();
  render();
  var asking = (state.view === 'tutor' && state.tutor && state.tutor.phase === 'ask') ||
    (state.view === 'quiz' && state.quiz && !state.quiz.over && state.quiz.phase === 'ask') ||
    (state.view === 'blaster' && state.blaster && state.blaster.phase === 'ask');
  if (asking && activeQuestion()) sayThenListen({ ta: activeQuestion().prompt.ta, en: activeQuestion().prompt.en });
}

function noteHtml(session) {
  if (!session || !session.note || !TVTSpeech.prompts[session.note]) return '';
  return '<p class="note" id="listen-note" role="status">' + esc(promptLine(session.note)) + '</p>';
}

function saidHtml() {
  return '<p id="said-live" class="said-live" hidden></p><p id="said-answer" class="said-answer" hidden></p>';
}

function typeHtml() {
  var inputLang = state.lang === 'en' ? 'en' : 'ta';
  return '<form id="type-form" class="type-box">' +
    '<label for="type-input">' + esc(ui('typeLabel')) + '</label>' +
    '<div class="type-row">' +
    '<input id="type-input" name="answer" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="send" lang="' + inputLang + '" placeholder="' + esc(ui('typePlaceholder')) + '">' +
    '<button type="submit">' + esc(ui('check')) + '</button>' +
    '</div></form>';
}

function voiceBannerHtml() {
  return voiceChipHtml();
}

function chatHtml(session) {
  var items = (session && session.chat) || [];
  if (!items.length) return '';
  return '<div class="chat">' + items.map(function (item) {
    var stars = item.stars ? starsHtml(item.stars) : '';
    return '<div class="bubble ' + item.role + '"><p>' + esc(item.text) + '</p>' + keywordHtml(item.keywords) + stars + '</div>';
  }).join('') + '</div>';
}

function chromeNoteHtml() {
  if (currentEar() !== 'type') return '';
  return '<p class="note">' + esc(promptLine('chrome')) + '</p>';
}

function loadingHtml() {
  if (window.TVTSuitUp) return '<div class="loading">' + TVTSuitUp.loadingMarkup(esc(ui('loading'))) + '</div>' + footer();
  return '<p class="loading">' + esc(ui('loading')) + '</p>' + footer();
}

function errorHtml() {
  return '<h1 class="gate-title">' + esc(ui('appTitle')) + '</h1><p class="note">' + esc(ui('loadFail')) + '</p>' +
    '<button class="go" type="button" data-action="reload">' + esc(ui('retry')) + '</button>' + footer();
}

function pickerHtml() {
  if (!state.content) return '';
  var classOpts = classesSorted().map(function (cls) {
    var open = classHasLessons(cls);
    return '<option value="' + esc(cls.id) + '"' + (cls.id === state.classId ? ' selected' : '') + '>' +
      esc(t(cls.label)) + (open ? '' : ' · ' + esc(ui('soon'))) + '</option>';
  }).join('');
  var loc = currentBundle();
  var subjectOpts = '';
  var lessonOpts = '';
  if (loc && loc.cls && loc.cls.subjects) {
    subjectOpts = loc.cls.subjects.map(function (sub) {
      return '<option value="' + esc(sub.id) + '"' + (sub.id === state.subjectId ? ' selected' : '') + '>' + esc(t(sub.label)) + '</option>';
    }).join('');
    lessonOpts = (loc.sub.lessons || []).map(function (lesson) {
      var name = (state.lang === 'en' ? 'Lesson ' : 'பாடம் ') + lesson.number;
      return '<option value="' + esc(lesson.id) + '"' + (lesson.id === state.lessonId ? ' selected' : '') + '>' + esc(name) + '</option>';
    }).join('');
  }
  return '<div class="picks">' +
    '<label>' + esc(ui('classes')) + '<select id="class-select">' + classOpts + '</select></label>' +
    (subjectOpts ? '<label>' + esc(ui('subjects')) + '<select id="subject-select">' + subjectOpts + '</select></label>' : '') +
    (lessonOpts ? '<label>' + esc(ui('lessons')) + '<select id="lesson-select">' + lessonOpts + '</select></label>' : '') +
    (state.emptyClass ? '<p class="note" id="empty-class">' + esc(ui('emptyClass')) + '</p>' : '') +
    '</div>';
}

/* ==========================================================================
   Home, voice-first (build g): the tutor greets, one big mic picks a lesson
   by voice ("Class 9 History"), tapping a class or lesson still works, and a
   Continue card shows only progress saved on this device.
   ========================================================================== */
var HOME_TXT = {
  en: {
    hello: 'Vanakkam! What shall we study today?',
    say: 'Say "{x}"',
    sayAria: 'Pick a lesson by voice',
    listening: 'Listening… say a class and a subject',
    heard: 'Heard: "{x}"',
    noClass: 'I did not catch a class. Say it again, or tap a class below.',
    noVoice: 'Voice pick needs Chrome. Tap a class below.',
    noMic: 'The mic did not start. Tap a class below.',
    cont: 'Continue',
    best: 'Best {a} of {b}',
    streak: '{n} day streak',
    streak1: '1 day streak',
    ring: '{n}% best score'
  },
  ta: {
    hello: 'வணக்கம்! இன்று என்ன படிக்கலாம்?',
    say: 'சொல்லுங்கள்: "{x}"',
    sayAria: 'குரலால் பாடத்தைத் தேர்ந்தெடு',
    listening: 'கேட்கிறேன்… வகுப்பும் பாடமும் சொல்லுங்கள்',
    heard: 'கேட்டது: "{x}"',
    noClass: 'வகுப்பு புரியவில்லை. மீண்டும் சொல்லுங்கள், அல்லது கீழே தட்டுங்கள்.',
    noVoice: 'குரல் தேர்வுக்கு Chrome தேவை. கீழே ஒரு வகுப்பைத் தட்டுங்கள்.',
    noMic: 'மைக் தொடங்கவில்லை. கீழே ஒரு வகுப்பைத் தட்டுங்கள்.',
    cont: 'தொடரவும்',
    best: 'சிறந்தது {a} / {b}',
    streak: '{n} நாள் தொடர்',
    streak1: '1 நாள் தொடர்',
    ring: 'சிறந்த மதிப்பெண் {n}%'
  }
};
function homeTxt(key, x) {
  var book = HOME_TXT[state.lang === 'en' ? 'en' : 'ta'];
  return String(book[key] || '').replace('{x}', x == null ? '' : x);
}

/* ==========================================================================
   Build o: one screen system. Every screen has a slim top bar (Back, app mark, language, a small
   Tamil-voice chip), ONE hero (headline + mic orb + live transcript, or the unit title), and clean rows.
   ========================================================================== */
var UX_TXT = {
  en: { kicker: 'Vanakkam', pickUnit: 'Pick a unit', sayUnit: 'Say a unit, like \u201c{x}\u201d', sayUnitAny: 'Say a unit number or name', notStarted: 'Not started', quick: 'Quick practice', games: 'Games', chip: 'No Tamil voice', chipFull: 'Tamil voice is not installed on this device. Lessons are read in English.', dismiss: 'Dismiss', back: 'Back', startOne: 'Starts: {x}', sections: 'Choose a section to practise', moreWays: 'More ways to practise', heardUnit: 'Opening {x}\u2026', noUnit: 'I did not catch a unit. Say a number or a name, or tap a row.', brand: 'Tamil Voice Tutor', cont: 'Continue' },
  ta: { kicker: '\u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD', pickUnit: '\u0B92\u0BB0\u0BC1 \u0BAA\u0BBE\u0B9F\u0BA4\u0BCD\u0BA4\u0BC8\u0BA4\u0BCD \u0BA4\u0BC7\u0BB0\u0BCD\u0BA8\u0BCD\u0BA4\u0BC6\u0B9F\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD', sayUnit: '\u0B92\u0BB0\u0BC1 \u0BAA\u0BBE\u0B9F\u0BA4\u0BCD\u0BA4\u0BC8\u0B9A\u0BCD \u0B9A\u0BCA\u0BB2\u0BCD\u0BB2\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD, \u0B8E.\u0B95\u0BBE. \u201c{x}\u201d', sayUnitAny: '\u0B85\u0BB2\u0B95\u0BC1 \u0B8E\u0BA3\u0BCD \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 \u0BAA\u0BC6\u0BAF\u0BB0\u0BC8\u0B9A\u0BCD \u0B9A\u0BCA\u0BB2\u0BCD\u0BB2\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD', notStarted: '\u0B87\u0BA9\u0BCD\u0BA9\u0BC1\u0BAE\u0BCD \u0BA4\u0BCA\u0B9F\u0B99\u0BCD\u0B95\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8', quick: '\u0BB5\u0BBF\u0BB0\u0BC8\u0BB5\u0BC1\u0BAA\u0BCD \u0BAA\u0BAF\u0BBF\u0BB1\u0BCD\u0B9A\u0BBF', games: '\u0BB5\u0BBF\u0BB3\u0BC8\u0BAF\u0BBE\u0B9F\u0BCD\u0B9F\u0BC1\u0B95\u0BB3\u0BCD', chip: '\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD \u0B95\u0BC1\u0BB0\u0BB2\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8', chipFull: '\u0B87\u0BA8\u0BCD\u0BA4 \u0B9A\u0BBE\u0BA4\u0BA9\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD \u0BA4\u0BAE\u0BBF\u0BB4\u0BCD \u0B95\u0BC1\u0BB0\u0BB2\u0BCD \u0B87\u0BB2\u0BCD\u0BB2\u0BC8. \u0BAA\u0BBE\u0B9F\u0B99\u0BCD\u0B95\u0BB3\u0BCD \u0B86\u0B99\u0BCD\u0B95\u0BBF\u0BB2\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD \u0BAA\u0B9F\u0BBF\u0B95\u0BCD\u0B95\u0BAA\u0BCD\u0BAA\u0B9F\u0BC1\u0BAE\u0BCD.', dismiss: '\u0BAE\u0BC2\u0B9F\u0BC1', back: '\u0BAA\u0BBF\u0BA9\u0BCD', startOne: '\u0BA4\u0BCA\u0B9F\u0B99\u0BCD\u0B95\u0BC1\u0BAE\u0BCD: {x}', sections: '\u0BAA\u0BAF\u0BBF\u0BB1\u0BCD\u0B9A\u0BBF \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF \u0B92\u0BB0\u0BC1 \u0BAA\u0B95\u0BC1\u0BA4\u0BBF\u0BAF\u0BC8\u0BA4\u0BCD \u0BA4\u0BC7\u0BB0\u0BCD\u0BA8\u0BCD\u0BA4\u0BC6\u0B9F\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD', moreWays: '\u0BAE\u0BC7\u0BB2\u0BC1\u0BAE\u0BCD \u0BAA\u0BAF\u0BBF\u0BB1\u0BCD\u0B9A\u0BBF', heardUnit: '{x} \u0BA4\u0BBF\u0BB1\u0B95\u0BCD\u0B95\u0BBF\u0BB1\u0BA4\u0BC1\u2026', noUnit: '\u0B85\u0BB2\u0B95\u0BC1 \u0BAA\u0BC1\u0BB0\u0BBF\u0BAF\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8. \u0B8E\u0BA3\u0BCD \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 \u0BAA\u0BC6\u0BAF\u0BB0\u0BC8\u0B9A\u0BCD \u0B9A\u0BCA\u0BB2\u0BCD\u0BB2\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD, \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 \u0BB5\u0BB0\u0BBF\u0BAF\u0BC8\u0BA4\u0BCD \u0BA4\u0B9F\u0BCD\u0B9F\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD.', brand: '\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD \u0B95\u0BC1\u0BB0\u0BB2\u0BCD \u0B86\u0B9A\u0BBF\u0BB0\u0BBF\u0BAF\u0BB0\u0BCD', cont: '\u0BA4\u0BCA\u0B9F\u0BB0\u0BB5\u0BC1\u0BAE\u0BCD' }
};
function uxTxt(key, x) { return String(UX_TXT[state.lang === 'en' ? 'en' : 'ta'][key] || '').replace('{x}', x == null ? '' : x); }

/* the voice mark: five bars, like a waveform */
function waveMarkSvg() {
  return '<svg class="ux-mark" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><rect x="3" y="12" width="3.6" height="8" rx="1.8"/><rect x="9" y="7" width="3.6" height="18" rx="1.8"/><rect x="14.2" y="3" width="3.6" height="26" rx="1.8"/><rect x="19.4" y="9" width="3.6" height="14" rx="1.8"/><rect x="25.4" y="13" width="3.6" height="6" rx="1.8"/></svg>';
}

/* "Civics · Unit 3: Human Rights" -> { n: 3, title: "Human Rights" }; lessons with no unit get n 0 */
function unitInfo(lesson) {
  var title = String((lesson && lesson.title && t(lesson.title)) || '');
  var m = title.match(/^(?:[^\u00B7:]{1,40}\u00B7\s*)?(?:Unit|\u0B85\u0BB2\u0B95\u0BC1)\s*(\d+)\s*[:.\u2013-]\s*(.+)$/i);
  if (m) return { n: parseInt(m[1], 10), title: m[2].trim() };
  var m2 = title.match(/^[^\u00B7:]{1,40}\u00B7\s*(.+)$/);
  return { n: 0, title: (m2 ? m2[1] : title).trim() };
}
function unitsSorted(lessons) {
  var units = [];
  var rest = [];
  lessons.forEach(function (l) { (unitInfo(l).n ? units : rest).push(l); });
  units.sort(function (a, b) { return unitInfo(a).n - unitInfo(b).n; });
  var ordered = units.concat(rest);
  var feat = lessons.length && lessons[0] && FEATURED_FIRST[lessons[0].part];
  if (feat && feat.length) {
    var pinned = [];
    feat.forEach(function (fid) { ordered.forEach(function (l) { if (l.id === fid) pinned.push(l); }); });
    ordered = pinned.concat(ordered.filter(function (l) { return pinned.indexOf(l) < 0; }));
  }
  return ordered;
}

/* the voice-chip: a small dismissible pill, never a full-width banner */
function voiceChipHtml() {
  if (state.voiceNoteDismissed || !state.tamilVoiceMissing) return '';
  var full = isDesktop() ? uxTxt('chipFull') : voiceNoteText();
  return '<span class="ux-chip" id="voice-banner" role="status"><button type="button" class="ux-chip-t" data-action="voice-chip" aria-expanded="false" title="' + esc(full) + '">' + icon('speaker') + '<span>' + esc(uxTxt('chip')) + '</span></button>' +
    '<button type="button" class="ux-chip-x" data-action="dismiss-voice" aria-label="' + esc(uxTxt('dismiss')) + '">\u00D7</button>' +
    '<span class="ux-chip-full" hidden>' + esc(full) + '</span></span>';
}

/* slim top bar: Back (optional), the voice mark, then the chip and the language switch on the right */
/* build y: the ways out to another subject, always on screen. barSubjectsHtml is the compact button in every
   deep bar; subjSwitchHtml is the chip row under the top bar of the lesson list and the lesson page. */
function barSubjectsHtml() {
  return '<button type="button" class="bar-subj" data-action="to-subjects-hard" aria-label="' + esc(subjTxt('all')) + '">' + pico('globe') + '<span>' + esc(subjTxt('all')) + '</span></button>';
}
function subjSwitchHtml() {
  var cur = homePart();
  var chips = SUBJECTS.filter(function (s) { return subjectLessons(s.id).length > 0; }).map(function (s) {
    return '<button type="button" class="ux-chip' + (s.id === cur ? ' is-on' : '') + '" data-action="switch-subject" data-part="' + esc(s.id) + '"' + (s.id === cur ? ' aria-current="true"' : '') + '>' + pico(s.pi) + '<span>' + esc(subjName(s)) + '</span></button>';
  }).join('');
  /* build ab: no Subjects chip here, Back is the one route to Subjects; a fade + arrow hints the row scrolls sideways */
  return '<div class="ux-switch-wrap"><nav class="ux-switch" aria-label="' + esc(subjTxt('switch')) + '">' + chips + '</nav><span class="ux-switch-more" aria-hidden="true">' + icon('back') + '</span></div>';
}
function switchHintPaint() {
  var navs = document.querySelectorAll('.ux-switch');
  for (var i = 0; i < navs.length; i++) {
    var n = navs[i];
    var more = n.scrollWidth - n.clientWidth - n.scrollLeft > 4;
    if (n.parentElement) n.parentElement.classList.toggle('is-more', more);
  }
}
document.addEventListener('scroll', function (e) { if (e.target && e.target.classList && e.target.classList.contains('ux-switch')) switchHintPaint(); }, true);
window.addEventListener('resize', function () { switchHintPaint(); });
function toSubjectsHard() {
  if (talk.open) { try { talkClose(); } catch (err) { /* none */ } }
  stopVoicePick();
  navTearDown(navLevel());
  showSubjects();
}

function uxTopbar(back) {
  var left = '';
  if (back) {
    left += '<button type="button" class="ux-back ' + (back.cls || '') + '" data-action="' + esc(back.action) + '">' + icon('back') + '<span>' + esc(back.label) + '</span></button>';
  }
  return '<header class="ux-top"><div class="ux-top-l">' + left + '<span class="ux-brand">' + waveMarkSvg() + '<b>' + esc(uxTxt('brand')) + '</b></span></div>' +
    '<div class="ux-top-r"><span id="ux-chip-slot">' + voiceChipHtml() + '</span>' + (WAKE_VIEWS[state.view] ? wakeToggleHtml() : '') + langSwitchHtml() + '</div></header>';
}

/* the hero mic: an orb with a level ring and a small live waveform; the transcript line sits under it */
/* build ab: one clear status line under the mic (name + state). Tamil reuses the app's own words: the Avvai name,
   "listening" and the Hey Teacher hint. */
function avvaiStatus(kind) {
  if (state.lang === 'ta') return kind === 'live' ? '\u0B94\u0BB5\u0BCD\u0BB5\u0BC8 \u0B95\u0BC7\u0B9F\u0BCD\u0B95\u0BBF\u0BB1\u0BA4\u0BC1\u2026' : wakeTxt('hint');
  return kind === 'live' ? 'Avvai is listening\u2026' : 'Tap or say \u201CHey Teacher\u201D';
}
/* build ac: ONE mic state for every mic, the hands-free pill and the top-bar toggle, read from the REAL recogniser
   flags (set in onstart / cleared in onend and onerror), never from intent: a dead recogniser is never green.
   idle = grey outline, no pulse | wake = soft green outline (waiting for "Hey Teacher") | listen = solid green,
   rings pulse, bars move | speaking = amber, the teacher is talking. Colour is never alone: the label changes too. */
/* build ad: the speaking state ALWAYS clears. state.tutorSpeaking is the intent; the engine (speaking / pending) is the
   fact. If the engine is idle for a moment, or a line has run past an estimate from its text length, or the engine says
   "speaking" for far too long (Chrome Android sometimes never fires onend), cancel, clear and go back to the real
   recogniser state (listening / wake / idle). speakWatch is polled by micStatePaint every 200 ms. */
var speakWatchState = { idleSince: 0, synthSince: 0, line: '', lineSince: 0 };
function speechEngineBusy() { var e = window.speechSynthesis; return !!(e && (e.speaking || e.pending)); }
function speakWatch() {
  var now = Date.now(), w = speakWatchState, busy = speechEngineBusy();
  if (state.tutorSpeaking) {
    if (!w.lineSince) { w.lineSince = now; w.line = state.lastTutorLine || ''; }
    if (busy) w.idleSince = 0; else if (!w.idleSince) w.idleSince = now;
    var est = 6000 + (w.line || '').length * 150;
    var idleFor = w.idleSince ? now - w.idleSince : 0;
    /* speaking is on, but the engine has been idle past the lead-in (release mic + 300 ms wait) */
    if ((idleFor > 3500 && now - w.lineSince > 4000) || now - w.lineSince > est + 8000) speakForceClear('watchdog');
  } else { w.lineSince = 0; w.idleSince = 0; }
  if (!state.tutorSpeaking && busy) {
    if (!w.synthSince) w.synthSince = now;
    if (now - w.synthSince > 30000) { speakForceClear('stuck engine'); w.synthSince = 0; }
  } else if (!busy) w.synthSince = 0;
}
function speakForceClear(why) {
  try { noteStt('speaking cleared: ' + why); } catch (err) { /* log only */ }
  try { TVTSpeech.abort(); } catch (err) { /* idle */ }
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (err) { /* idle */ }
  var was = state.tutorSpeaking;
  state.tutorSpeaking = false;
  speakWatchState.lineSince = 0; speakWatchState.idleSince = 0; speakWatchState.synthSince = 0;
  if (was) {
    state.ttsEndedAt = Date.now();
    try { cueSpeakNowIfReady(); } catch (err) { /* none */ }
    try { if (!state.holding) applyMicMode(); } catch (err) { /* none */ }
  }
  try { wakeSchedule(400); } catch (err) { /* none */ }
  micStatePaint();
}
function micState() {
  var speaking = !!(state.tutorSpeaking || (window.speechSynthesis && window.speechSynthesis.speaking));
  if (speaking) return 'speaking';
  var screenRec = !!(state.recRunning || state.pickRec || state.subjRec || state.spellRec || state.holding);
  var wakeUp = !!(wake.rec && wake.recUp && wake.on && !wake.denied && !wake.needTap);
  if (screenRec || (wakeUp && wake.armed)) return 'listen';
  if (wakeUp) return 'wake';
  return 'idle';
}
function micStateLabel(st) {
  var ta = state.lang === 'ta';
  if (st === 'idle' && wake.needTap) return ta ? '\u0B92\u0BB0\u0BC1 \u0BA4\u0B9F\u0BCD\u0B9F\u0BC1 \u0BA4\u0B9F\u0BCD\u0B9F\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD.' : 'Tap once to let Teacher listen';
  if (st === 'speaking') return ta ? '\u0B86\u0B9A\u0BBF\u0BB0\u0BBF\u0BAF\u0BB0\u0BCD \u0BAA\u0BC7\u0B9A\u0BC1\u0B95\u0BBF\u0BB1\u0BBE\u0BB0\u0BCD\u2026' : 'Teacher is speaking\u2026';
  if (st === 'listen') return ta ? '\u0B95\u0BC7\u0B9F\u0BCD\u0B95\u0BBF\u0BB1\u0BA4\u0BC1\u2026' : 'Listening\u2026';
  if (st === 'wake') return ta ? wakeTxt('hint') : 'Listening for \u201CHey Teacher\u201D';
  return ta ? wakeTxt('hint') : 'Tap or say \u201CHey Teacher\u201D';
}
var micStateLast = '';
/* build ac: screens without the big mic stage get a compact mic + status line right under the top bar */
function micStripEnsure() {
  var app = document.getElementById('app');
  if (!app || !state.content || state.view === 'gate' || !wakeSupported()) return;
  var stage = app.querySelector('.ux-voice');
  var strip = document.getElementById('mic-strip');
  if (stage) { if (strip) strip.remove(); return; }
  var head = app.querySelector('.ux-top, .bar');
  if (!head) return;
  if (strip && strip.previousElementSibling === head) return;
  if (strip) strip.remove();
  strip = document.createElement('div');
  strip.id = 'mic-strip';
  strip.className = 'mic-strip';
  strip.innerHTML = '<button type="button" class="mic-strip-btn" data-action="mic-strip" aria-label="' + esc(state.lang === 'en' ? 'Microphone' : '\u0B92\u0BB2\u0BBF\u0BB5\u0BBE\u0B99\u0BCD\u0B95\u0BBF') + '">' + icon('mic') + '</button><span class="mic-strip-t" role="status" aria-live="polite">' + esc(micStateLabel(micState())) + '</span>';
  head.insertAdjacentElement('afterend', strip);
}
document.addEventListener('click', function (e) {
  var b = e.target && e.target.closest && e.target.closest('[data-action="mic-strip"]');
  if (!b) return;
  if (!wake.on) { wake.on = true; try { localStorage.setItem('tvt-wake', '1'); } catch (err) { /* private mode */ } }
  if (wake.needTap) { wakeGesture(); return; }
  if (wake.rec && wake.recUp && !wake.armed) wakeArm(); else if (wake.armed) wakeDisarm(); else wakeSchedule(50);
  setTimeout(micStatePaint, 50);
});
function micStatePaint() {
  try { speakWatch(); } catch (err) { /* never break the paint */ }
  var st = micState();
  var key = st + '|' + state.lang;
  if (document.body.dataset.mic !== st) document.body.dataset.mic = st;
  micStripEnsure();
  var names = document.querySelectorAll('.avvai-name, .mic-strip-t');
  var label = micStateLabel(st);
  for (var i = 0; i < names.length; i++) if (names[i].textContent !== label) names[i].textContent = label;
  var pill = document.getElementById('wake-live');
  if (pill) { pill.dataset.mic = st; var sp = pill.querySelector('span'); if (sp && (st === 'speaking' || st === 'listen') && sp.textContent !== label) sp.textContent = label; }
  micStateLast = key;
}
function uxOrbHtml(micId, action, ariaLabel, sayId, sayText) {
  var bars = '';
  for (var i = 0; i < 11; i++) bars += '<i></i>';
  return '<div class="ux-voice"><div class="ux-orb" data-orb><span class="ux-ring r1" aria-hidden="true"></span><span class="ux-ring r2" aria-hidden="true"></span>' +
    '<button type="button" id="' + micId + '" class="ux-mic" data-action="' + action + '" aria-label="' + esc(ariaLabel) + '">' + icon('mic') + '</button></div>' +
    '<div class="ux-wave" aria-hidden="true">' + bars + '</div>' +
    '<div class="ux-text"><p class="avvai-name" role="status" aria-live="polite" data-idle="' + esc(avvaiStatus('idle')) + '" data-live="' + esc(avvaiStatus('live')) + '">' + esc(micStateLabel(micState())) + '</p>' +
    '<p class="ux-say" id="' + sayId + '" role="status" aria-live="polite">' + esc(sayText) + '</p></div></div>';
}

/* ---- the orb is alive: it follows the real mic level when the app already holds a mic stream (or on
   desktop with ?meter=1); otherwise it follows the recogniser itself (sound start, interim words), so it
   never opens a second competing mic stream on a phone. Idle = gentle breathing; reduced motion = static. ---- */
var WAVE_REST = [18, 26, 38, 50, 62, 72, 62, 50, 38, 26, 18];
var orbState = { level: 0, target: 0, floor: 0, on: false, raf: 0, real: false, meter: null, stream: null, pending: false, last: 0 };
function uxReduced() { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (err) { return false; } }
function orbApply(ts) {
  var o = orbState;
  var lvl = Math.max(0, Math.min(1, o.level));
  var orbs = document.querySelectorAll('.ux-orb');
  var waves = document.querySelectorAll('.ux-wave');
  var i;
  for (i = 0; i < orbs.length; i++) orbs[i].style.setProperty('--lvl', lvl.toFixed(3));
  for (i = 0; i < waves.length; i++) {
    var bars = waves[i].children;
    for (var k = 0; k < bars.length; k++) {
      var rest = WAVE_REST[k % WAVE_REST.length];
      var wob = uxReduced() ? 1 : 0.65 + 0.35 * Math.sin((ts || 0) / 90 + k * 1.7);
      bars[k].style.height = Math.round(Math.max(rest, Math.min(100, rest + lvl * (100 - rest) * wob))) + '%';
    }
  }
  var host = document.getElementById('app');
  if (host) host.setAttribute('data-orb-level', lvl.toFixed(2));
  /* build r: the same signal moves every voice indicator on screen (hero orbs, the tutor mic panel, the flashcard voice mark).
     `is-speaking` is on while the level is clearly above the listening floor, and off a moment after the speech stops. */
  var speaking = lvl > o.floor + 0.12;
  for (i = 0; i < orbs.length; i++) orbs[i].classList.toggle('is-speaking', speaking);
  var panels = document.querySelectorAll('#mic-wrap, #fc-voice');
  for (i = 0; i < panels.length; i++) {
    var pn = panels[i];
    pn.style.setProperty('--lvl', lvl.toFixed(3));
    pn.classList.toggle('is-speaking', speaking);
    if (pn.classList.contains('has-meter')) continue; /* the real level meter paints these bars itself */
    var pb = pn.querySelectorAll('.level i, .fv-bars i');
    for (var q = 0; q < pb.length; q++) {
      var rest2 = WAVE_REST[Math.floor(q * WAVE_REST.length / pb.length)];
      var wob2 = uxReduced() ? 1 : 0.65 + 0.35 * Math.sin((ts || 0) / 90 + q * 1.7);
      pb[q].style.height = Math.round(Math.max(Math.round(rest2 * 0.55), Math.min(100, rest2 * 0.55 + lvl * (100 - rest2 * 0.55) * wob2))) + '%';
    }
  }
}
function orbTick(ts) {
  var o = orbState;
  o.raf = 0;
  if (!o.real) {
    /* words or sound since the last frame hold the level up for about 700 ms, then it eases back to the listening floor */
    var since = performance.now() - (o.lastPulse || 0);
    if (since > 700) o.target = Math.max(o.floor, o.target * 0.9);
  }
  o.level += (o.target - o.level) * 0.35;
  if (Math.abs(o.level - o.target) < 0.004) o.level = o.target;
  orbApply(ts);
  if (o.on || o.level > 0.01 || o.target > 0.01) o.raf = requestAnimationFrame(orbTick);
}
function orbKick() {
  var o = orbState;
  if (uxReduced()) { o.level = Math.min(0.6, o.target); orbApply(0); return; }
  if (!o.raf && typeof requestAnimationFrame === 'function') o.raf = requestAnimationFrame(orbTick);
}
function orbPulse(v, direct) {
  var o = orbState;
  o.lastPulse = performance.now();
  if (direct) { o.real = true; o.target = Math.max(o.floor, v); } else o.target = Math.max(o.floor, o.target, v);
  orbKick();
}
function orbMeterStop() {
  var o = orbState;
  if (o.meter) { try { o.meter.stop(); } catch (err) { /* stopped */ } o.meter = null; }
  if (o.stream) { o.stream.getTracks().forEach(function (tr) { try { tr.stop(); } catch (err) { /* ended */ } }); o.stream = null; }
  o.real = false;
}
function orbMeterStart() {
  var o = orbState;
  if (o.meter || o.pending || !window.TVTMicLevel || !meterWanted()) return;
  var onLevel = function (level) { orbPulse(level, true); };
  if (state.micStream) { o.meter = TVTMicLevel.attach(state.micStream, onLevel); return; }
  if (!isDesktop() || !meterExtraWanted() || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
  o.pending = true;
  navigator.mediaDevices.getUserMedia({ audio: TVTMicLevel.constraints() }).then(function (stream) {
    o.pending = false;
    if (!o.on) { stream.getTracks().forEach(function (tr) { tr.stop(); }); return; }
    o.stream = stream;
    o.meter = TVTMicLevel.attach(stream, onLevel);
    if (!o.meter) orbMeterStop();
  }).catch(function () { o.pending = false; });
}
function orbMode(on) {
  var o = orbState;
  o.on = !!on;
  o.floor = on ? 0.16 : 0;
  var orbs = document.querySelectorAll('.ux-orb');
  for (var i = 0; i < orbs.length; i++) orbs[i].classList.toggle('is-live', !!on);
  if (on) { orbMeterStart(); o.target = Math.max(o.target, o.floor); } else { orbMeterStop(); o.target = 0; }
  orbKick();
}
/* a recogniser reports sound before it reports words: use it to move the ring */
function orbWatch(rec) {
  if (!rec || typeof rec.addEventListener !== 'function') return;
  ['audiostart', 'soundstart', 'speechstart'].forEach(function (n, i) {
    rec.addEventListener(n, function () { orbPulse(0.3 + i * 0.25); });
  });
  rec.addEventListener('soundend', function () { orbState.target = orbState.floor; });
}
/* words arriving = speech: size the pulse by how much new text came in */
function orbWords(text) {
  var n = String(text || '').trim().split(/\s+/).filter(Boolean).length;
  var o = orbState;
  var grew = n !== o.lastWords;
  o.lastWords = n;
  orbPulse(grew ? Math.min(0.95, 0.5 + n * 0.08) : 0.35);
  orbState.lastPulse = performance.now();
}

/* The short name of a lesson's topic: "History" from "History · Unit 1: …", else the subject. */
function lessonTopic(lesson, sub, lang) {
  var title = (lesson.title && lesson.title[lang]) || '';
  if (title.indexOf(' · ') > 0) return title.split(' · ')[0];
  return (sub.label && sub.label[lang]) || '';
}

function voicePickExample() {
  var lang = state.lang === 'en' ? 'en' : 'ta';
  var loc = currentBundle();
  if (!loc || !loc.cls) return '';
  var topic = '';
  (loc.cls.subjects || []).forEach(function (sub) {
    (sub.lessons || []).forEach(function (lesson) {
      var tp = lessonTopic(lesson, sub, lang);
      if (!topic || (lesson.title[lang] || '').indexOf(' · ') > 0) topic = tp;
    });
  });
  return t(loc.cls.label) + ' ' + topic;
}

var NUM_WORDS = {
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10,
  'ஒன்று': 1, 'ஒன்றாம்': 1, 'இரண்டு': 2, 'இரண்டாம்': 2, 'மூன்று': 3, 'மூன்றாம்': 3, 'நான்கு': 4, 'நான்காம்': 4,
  'ஐந்து': 5, 'ஐந்தாம்': 5, 'ஆறு': 6, 'ஆறாம்': 6, 'ஏழு': 7, 'ஏழாம்': 7, 'எட்டு': 8, 'எட்டாம்': 8,
  'ஒன்பது': 9, 'ஒன்பதாம்': 9, 'பத்து': 10, 'பத்தாம்': 10
};
var SUBJECT_WORDS = {
  ss: ['social', 'social science', 'samuga', 'சமூக', 'சமூக அறிவியல்'],
  sci: ['science', 'ariviyal', 'அறிவியல்'],
  evs: ['evs', 'environment', 'environmental', 'சுற்றுச்சூழல்']
};

/* "Class 9 History" -> { classId: 'c9', lessonId: 'c9-ss-l4' }. Pure, so it is tested in Node too. */
function parseVoicePick(text, content) {
  var raw = String(text || '').toLowerCase().replace(/[.,!?"'“”]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!raw || !content) return null;
  var num = 0;
  var m = raw.match(/(?:class|std|standard|grade|வகுப்பு)\s*(\d{1,2})/) || raw.match(/(\d{1,2})\s*(?:th|st|nd|rd)?\s*(?:class|std|standard|grade|வகுப்பு|ஆம்)/) || raw.match(/\b(\d{1,2})\b/);
  if (m) num = parseInt(m[1], 10);
  if (!num) {
    raw.split(' ').some(function (w) { if (NUM_WORDS[w]) { num = NUM_WORDS[w]; return true; } return false; });
  }
  var classes = content.classes || [];
  var cls = null;
  classes.forEach(function (c) { if (num && c.level === num) cls = c; });
  var pool = cls ? [cls] : (num ? [] : classes);
  var best = null;
  var bestScore = 0;
  pool.forEach(function (c) {
    (c.subjects || []).forEach(function (sub) {
      var subHit = (SUBJECT_WORDS[sub.id] || []).concat([sub.label.en.toLowerCase(), sub.label.ta]).some(function (w) { return w && raw.indexOf(w) >= 0; });
      (sub.lessons || []).forEach(function (lesson) {
        var score = subHit ? 1 : 0;
        ['en', 'ta'].forEach(function (lang) {
          var topic = lessonTopic(lesson, sub, lang).toLowerCase();
          if (topic && topic !== sub.label[lang].toLowerCase() && raw.indexOf(topic) >= 0) score += 4;
          (lesson.title[lang] || '').toLowerCase().split(/[\s·:,–-]+/).forEach(function (w) {
            if (w.length >= 5 && raw.indexOf(w) >= 0) score += 1;
          });
        });
        if (score > bestScore) { bestScore = score; best = { cls: c, lesson: lesson }; }
      });
    });
  });
  if (best && bestScore >= 1) return { classId: best.cls.id, lessonId: best.lesson.id };
  if (cls) return { classId: cls.id, lessonId: '' };
  return null;
}

function setPickSay(text, mode) {
  var el = document.getElementById('pick-say');
  if (el) { el.textContent = text; el.setAttribute('data-mode', mode || ''); }
  var btn = document.getElementById('pick-mic');
  if (btn) btn.classList.toggle('is-live', mode === 'listen');
  orbMode(mode === 'listen');
}

function stopVoicePick() {
  if (state.pickRec) { try { state.pickRec.abort(); } catch (err) { /* already stopped */ } }
  state.pickRec = null;
}

/* build ad1: lesson headings on the visible list, matched by the ONE shared matcher (js/match.js) */
function lessonOptions(lessons) {
  return (lessons || []).map(function (l) {
    var labels = [];
    ['en', 'ta'].forEach(function (lg) { var raw = l.title && l.title[lg]; if (raw) labels.push(unitInfo({ title: { en: raw, ta: raw } }).title); });
    return { id: l.id, n: unitInfo(l).n, labels: labels };
  });
}
function parseUnitVoiceEx(texts, lessons) {
  if (!lessons || !lessons.length || !window.TVTMatch) return { kind: 'none', ids: [] };
  return TVTMatch.pick([].concat(texts || []), lessonOptions(lessons));
}
function parseUnitVoice(text, lessons) {
  var r = parseUnitVoiceEx([text], lessons);
  return r.kind === 'match' ? r.id : '';
}
/* a gentle reprompt that names two or three of the visible headings */
function unitReprompt(lessons) {
  var names = unitsSorted(lessons || []).slice(0, 3).map(function (l) { return unitInfo(l).title.replace(/\s*[\u2013-]\s*.*$/, '').trim() || unitInfo(l).title; });
  if (state.lang === 'en') return 'I did not catch that. You can say ' + (names.length > 1 ? names.slice(0, -1).join(', ') + ' or ' + names[names.length - 1] : names[0] || 'a unit number') + '.';
  return uxTxt('noUnit');
}
/* what to do with a heading result on the lesson list; returns true when something was done */
function unitVoiceAct(res, lessons, say) {
  if (res.kind === 'match') { chooseLesson(res.id); return true; }
  if (res.kind === 'ambiguous') { wakeAskHeading(res.ids.slice(0, 2)); return true; }
  var msg = unitReprompt(lessons);
  if (say) { wakeSpeakLine(msg, uxTxt('noUnit')); } else setPickSay(msg, 'soft');
  return true;
}

function voicePick() {
  wakeStopRec(); /* build t: only one recogniser holds the mic at a time */
  if (state.view !== 'home') return;
  if (state.pickRec) { stopVoicePick(); setPickSay(uxSayLine(), ''); return; }
  var Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) { setPickSay(homeTxt('noVoice'), 'soft'); return; }
  var rec;
  try { rec = new Ctor(); } catch (err) { setPickSay(homeTxt('noMic'), 'soft'); return; }
  rec.lang = state.lang === 'en' ? 'en-IN' : 'ta-IN';
  rec.interimResults = true;
  rec.maxAlternatives = 3;
  rec.continuous = false;
  var done = false;
  var part = homePart();
  rec.onresult = function (event) {
    if (wakeTap(event)) return; /* build w: hands-free rides on the subjects / lesson-list recogniser too */
    if (done || state.view !== 'home') return;
    var texts = [];
    var final = false;
    var i;
    var j;
    for (i = 0; i < event.results.length; i++) {
      if (event.results[i].isFinal) final = true;
      for (j = 0; j < event.results[i].length; j++) texts.push(event.results[i][j].transcript);
    }
    var heard = texts[0] || '';
    if (heard) orbWords(heard);
    if (!final) { if (heard) setPickSay('\u201C' + heard + '\u201D', 'listen'); return; }
    done = true;
    state.pickRec = null;
    if (part) {
      var lessons = subjectLessons(part);
      var ures = parseUnitVoiceEx(texts, lessons);
      if (ures.kind === 'match') { var info = unitInfo(locateLesson(ures.id).lesson); setPickSay(uxTxt('heardUnit', (info.n ? 'Unit ' + info.n + ': ' : '') + info.title), 'ok'); }
      unitVoiceAct(ures, lessons, false);
      return;
    }
    var pick = null;
    for (i = 0; i < texts.length && !pick; i++) pick = parseVoicePick(texts[i], state.content);
    if (!pick) pick = parseVoicePick(texts.join(' '), state.content);
    if (!pick) { setPickSay(homeTxt('heard', heard) + ' ' + homeTxt('noClass'), 'soft'); return; }
    if (pick.lessonId) chooseLesson(pick.lessonId);
    else chooseClass(pick.classId);
    if (state.view === 'home') setPickSay(homeTxt('heard', heard), 'ok');
  };
  rec.onerror = function () {
    if (done) return;
    done = true;
    state.pickRec = null;
    if (state.view === 'home') setPickSay(part ? uxTxt('noUnit') : homeTxt('noClass'), 'soft');
  };
  rec.onend = function () {
    if (state.pickRec === rec) state.pickRec = null;
    if (!done && state.view === 'home') setPickSay(part ? uxTxt('noUnit') : homeTxt('noClass'), 'soft');
    done = true;
  };
  state.pickRec = rec;
  orbWatch(rec);
  try { rec.start(); } catch (err) { state.pickRec = null; setPickSay(homeTxt('noMic'), 'soft'); return; }
  setPickSay(part ? uxTxt('sayUnitAny') : homeTxt('listening'), 'listen');
}

/* the prompt under the orb is always about THIS screen: a unit inside a subject, a class + subject otherwise */
function uxSayLine() {
  var part = homePart();
  if (!part) return homeTxt('say', voicePickExample());
  var list = unitsSorted(subjectLessons(part));
  var best = '';
  list.forEach(function (l) { var ti = unitInfo(l).title; if (unitInfo(l).n && (!best || ti.length < best.length)) best = ti; });
  return best ? uxTxt('sayUnit', best) : uxTxt('sayUnitAny');
}

/* Day keys (YYYY-MM-DD, local) on which this device saved a lesson or a quiz score. */
function practiceDays() {
  var data = state.progress || {};
  var days = {};
  var z = function (n) { return (n < 10 ? '0' : '') + n; };
  Object.keys(data.lessons || {}).forEach(function (id) {
    var at = data.lessons[id] && data.lessons[id].at;
    var d = at ? new Date(at) : null;
    if (d && !isNaN(d.getTime())) days[d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate())] = true;
  });
  Object.keys(data.quizDaily || {}).forEach(function (k) { if (data.quizDaily[k] > 0) days[k] = true; });
  return days;
}

function practiceStreak() {
  var days = practiceDays();
  var z = function (n) { return (n < 10 ? '0' : '') + n; };
  var d = new Date();
  var key = function () { return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate()); };
  if (!days[key()]) d.setDate(d.getDate() - 1);
  var n = 0;
  while (days[key()] && n < 400) { n++; d.setDate(d.getDate() - 1); }
  return n;
}

/* Only real saved progress: the most recent lesson finished on this device. Empty when there is none. */
function continueHtml() {
  var data = state.progress || {};
  var lessons = data.lessons || {};
  var lastId = '';
  var lastAt = '';
  Object.keys(lessons).forEach(function (id) {
    var rec = lessons[id];
    if (rec && rec.at && rec.at > lastAt && locateLesson(id)) { lastAt = rec.at; lastId = id; }
  });
  if (!lastId) return '';
  var loc = locateLesson(lastId);
  if (!loc || !classVisible(loc.cls)) return '';
  var rec = lessons[lastId];
  var total = rec.lastTotal || (loc.lesson.questions || []).length || 0;
  var pct = total ? Math.max(0, Math.min(100, Math.round(100 * (rec.bestCorrect || 0) / total))) : 0;
  var streak = practiceStreak();
  var r = 20;
  var c = 2 * Math.PI * r;
  var ring = '<svg class="cont-ring" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="' + r + '" class="ring-track"/>' +
    '<circle cx="24" cy="24" r="' + r + '" class="ring-fill" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - pct / 100)).toFixed(1) + '"/></svg>';
  return '<button type="button" class="continue-card" data-action="continue" data-id="' + esc(lastId) + '">' +
    '<span class="cont-ring-wrap" role="img" aria-label="' + esc(homeTxt('ring').replace('{n}', String(pct))) + '">' + ring + '<b>' + pct + '%</b></span>' +
    '<span class="cont-info"><small>' + esc(homeTxt('cont')) + ' · ' + esc(t(loc.cls.label)) + '</small>' +
    '<strong>' + esc(t(loc.lesson.title)) + '</strong>' +
    '<span class="cont-meta">' + esc(homeTxt('best').replace('{a}', String(rec.bestCorrect || 0)).replace('{b}', String(total))) +
    (streak > 0 ? '<span class="cont-streak">' + icon('flame') + esc(streak === 1 ? homeTxt('streak1') : homeTxt('streak').replace('{n}', String(streak))) + '</span>' : '') +
    '</span></span>' + icon('chevron', 'cont-go') + '</button>';
}

function continueLesson(id) {
  var loc = locateLesson(id);
  if (!loc) return;
  stopVoicePick();
  chooseLesson(id);
}

/* ==========================================================================
   Subjects: the first screen after loading. Four Social Science parts; the lessons in each are the
   real StudyBuddy lessons tagged with that part. A part with no lessons shows "Coming soon" and is
   not offered by voice. The heading is spoken once, gently; then the mic listens for a subject name.
   Tapping a card always works too.
   ========================================================================== */
var SUBJECTS = [
  { id: 'History', icon: 'landmark', pi: 'scroll', en: 'History', ta: 'வரலாறு', words: ['history', 'histry', 'histories', 'historical', 'வரலாறு', 'வரலாற்று', 'வரலாற', 'varalaru', 'varalaaru'] },
  { id: 'Geography', icon: 'globe', pi: 'globe', en: 'Geography', ta: 'புவியியல்', words: ['geography', 'geo', 'jography', 'geografy', 'புவியியல்', 'புவியியல', 'புவி', 'puviyiyal', 'puvi'] },
  { id: 'Civics', icon: 'scale', pi: 'scales', en: 'Civics', ta: 'குடிமையியல்', words: ['civics', 'civic', 'civil', 'civics.', 'sivics', 'civix', 'குடிமையியல்', 'குடிமையியல', 'குடிமை', 'குடிமக்கள்', 'kudimaiyiyal'] },
  { id: 'Economics', icon: 'coins', pi: 'coins', en: 'Economics', ta: 'பொருளியல்', words: ['economics', 'economic', 'eco', 'economy', 'econ', 'iconomics', 'பொருளியல்', 'பொருளியல', 'பொருளாதாரம்', 'பொருளாதார', 'poruliyal', 'porulathaaram'] },
  { id: 'Physics', icon: 'bolt', pi: 'atom', en: 'Physics', ta: '\u0B87\u0BAF\u0BB1\u0BCD\u0BAA\u0BBF\u0BAF\u0BB2\u0BCD', words: ['physics', 'physic', 'phisics', 'fizics', 'physical science', '\u0B87\u0BAF\u0BB1\u0BCD\u0BAA\u0BBF\u0BAF\u0BB2\u0BCD', '\u0B87\u0BAF\u0BB1\u0BCD\u0BAA\u0BBF\u0BAF\u0BB2', 'iyarpiyal'] },
  { id: 'Chemistry', icon: 'flask', pi: 'flask', en: 'Chemistry', ta: '\u0BB5\u0BC7\u0BA4\u0BBF\u0BAF\u0BBF\u0BAF\u0BB2\u0BCD', words: ['chemistry', 'chemestry', 'chem', 'kemistry', 'chemical', '\u0BB5\u0BC7\u0BA4\u0BBF\u0BAF\u0BBF\u0BAF\u0BB2\u0BCD', '\u0BB5\u0BC7\u0BA4\u0BBF\u0BAF\u0BBF\u0BAF\u0BB2', 'vethiyiyal', 'vedhiyiyal'] },
  { id: 'Biology', icon: 'leaf', pi: 'leaf', en: 'Biology', ta: '\u0B89\u0BAF\u0BBF\u0BB0\u0BBF\u0BAF\u0BB2\u0BCD', words: ['biology', 'bio', 'biologi', 'life science', '\u0B89\u0BAF\u0BBF\u0BB0\u0BBF\u0BAF\u0BB2\u0BCD', '\u0B89\u0BAF\u0BBF\u0BB0\u0BBF\u0BAF\u0BB2', 'uyiriyal'] },
  { id: 'Prose', icon: 'book', pi: 'prose', en: 'Prose', ta: '\u0B89\u0BB0\u0BC8\u0BA8\u0B9F\u0BC8', words: ['prose', 'prowse', '\u0B89\u0BB0\u0BC8\u0BA8\u0B9F\u0BC8', 'uraineadai', 'uraiNadai'] },
  { id: 'Poem', icon: 'book', pi: 'feather', en: 'Poem', ta: '\u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BC1\u0BB3\u0BCD', words: ['poem', 'poems', 'poetry', 'poam', '\u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BC1\u0BB3\u0BCD', '\u0B95\u0BB5\u0BBF\u0BA4\u0BC8', 'seyyul', 'kavithai'] },
  { id: 'Grammar', icon: 'book', pi: 'spell', en: 'Grammar', ta: '\u0B87\u0BB2\u0B95\u0BCD\u0B95\u0BA3\u0BAE\u0BCD', words: ['grammar', 'gramar', 'grammer', '\u0B87\u0BB2\u0B95\u0BCD\u0B95\u0BA3\u0BAE\u0BCD', '\u0B87\u0BB2\u0B95\u0BCD\u0B95\u0BA3', 'ilakkanam'] }
];
var SUBJ_GROUPS = { Physics: 'Science', Chemistry: 'Science', Biology: 'Science', Prose: 'English', Poem: 'English', Grammar: 'English', History: 'Social Science', Geography: 'Social Science', Civics: 'Social Science', Economics: 'Social Science' };
var SUBJ_TXT = {
  en: { all: 'Subjects', switch: 'Switch subject', ask: 'Which subject do you want to study?', sub: 'Say a subject, or tap a card.', listening: 'Listening… say a subject, like History or Physics.', again: 'Sorry, I did not catch that. Say a subject, like Geography or Biology, or tap a card.', hidden: 'I do not have that subject yet. You can say History, Geography, Civics or Economics.', hiddenClass: 'I only have Class 9 for now. Say a subject, like History or Physics.', which: 'Did you mean {a} or {b}? Say one, or tap it.', idle: 'Tap the mic to say a subject, or tap a card.', calm: 'Tap a subject, or the mic to talk.', typing: 'Typing mode: tap a subject. The mic is off here.', type: 'Type instead', heard: 'Opening {x}…', soon: 'Coming soon', lessons: '{n} lessons', lesson1: '1 lesson', done: '{a} of {b} practised', none: 'Not started yet', mic: 'Say a subject', other: 'Other classes', noVoice: 'Voice is not available here. Tap a card.' },
  ta: { all: 'பாடங்கள்', switch: 'பாடத்தை மாற்று', ask: 'எந்தப் பாடத்தைப் படிக்க விரும்புகிறீர்கள்?', sub: 'ஒரு பாடத்தின் பெயரைச் சொல்லுங்கள், அல்லது அட்டையைத் தட்டுங்கள்.', listening: 'கேட்கிறேன்… வரலாறு அல்லது இயற்பியல் போன்ற ஒரு பாடத்தைச் சொல்லுங்கள்.', again: 'மன்னிக்கவும், சரியாகக் கேட்கவில்லை. புவியியல் அல்லது உயிரியல் போன்ற ஒரு பாடத்தைச் சொல்லுங்கள், அல்லது அட்டையைத் தட்டுங்கள்.', hidden: 'அந்தப் பாடம் இன்னும் என்னிடம் இல்லை. வரலாறு, புவியியல், குடிமையியல் அல்லது பொருளியல் என்று சொல்லுங்கள்.', hiddenClass: 'இப்போது என்னிடம் வகுப்பு 9 மட்டுமே உள்ளது. வரலாறு அல்லது இயற்பியல் போன்ற ஒரு பாடத்தைச் சொல்லுங்கள்.', which: '{a} அல்லது {b}? ஒன்றைச் சொல்லுங்கள், அல்லது தட்டுங்கள்.', idle: 'பாடத்தைச் சொல்ல மைக்கைத் தட்டுங்கள், அல்லது அட்டையைத் தட்டுங்கள்.', calm: 'ஒரு பாடத்தைத் தட்டுங்கள், அல்லது பேச மைக்கைத் தட்டுங்கள்.', typing: 'தட்டச்சு முறை: ஒரு பாடத்தைத் தட்டுங்கள். இங்கே மைக் இல்லை.', type: 'தட்டச்சு செய்ய', heard: '{x} திறக்கிறது…', soon: 'விரைவில் வரும்', lessons: '{n} பாடங்கள்', lesson1: '1 பாடம்', done: '{b}-இல் {a} பயிற்சி செய்தவை', none: 'இன்னும் தொடங்கவில்லை', mic: 'பாடத்தைச் சொல்லுங்கள்', other: 'பிற வகுப்புகள்', noVoice: 'இங்கே குரல் வசதி இல்லை. அட்டையைத் தட்டுங்கள்.' }
};
function subjTxt(key) { return SUBJ_TXT[state.lang === 'en' ? 'en' : 'ta'][key]; }
function subjName(s) { return state.lang === 'en' ? s.en : s.ta; }

/* the Class 9 Social Science lessons of one part, in unit order */
function subjectLessons(part) {
  var cls = (state.content && state.content.classes || []).filter(function (c) { return c.id === 'c9'; })[0];
  if (!cls || !classVisible(cls)) return [];
  var out = [];
  (cls.subjects || []).forEach(function (sub) {
    (sub.lessons || []).forEach(function (lesson) {
      if (lesson.part === part && lessonVisible(lesson)) out.push(lesson);
    });
  });
  return out;
}
function subjectProgress(part) {
  var done = (state.progress && state.progress.lessons) || {};
  var list = subjectLessons(part);
  var n = list.filter(function (l) { return !!done[l.id]; }).length;
  return { done: n, total: list.length };
}
function subjOpenIds() {
  return SUBJECTS.filter(function (s) { return subjectLessons(s.id).length > 0; }).map(function (s) { return s.id; });
}

/* fuzzy: whole words, short stems ("eco", "geo"), Tamil names, one-letter slips in longer words */
function subjEdit1(a, b) {
  if (Math.abs(a.length - b.length) > 1) return false;
  var i = 0, j = 0, miss = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) { i++; j++; continue; }
    if (++miss > 1) return false;
    if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
  }
  return miss + (a.length - i) + (b.length - j) <= 1;
}
function matchSubjects(text, allowed) {
  var raw = String(text || '').toLowerCase().normalize('NFC');
  var toks = raw.replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  var hits = [];
  SUBJECTS.forEach(function (s) {
    if (allowed && allowed.indexOf(s.id) < 0) return;
    var hit = s.words.some(function (w) {
      w = w.replace(/[^\p{L}\p{M}\p{N}]/gu, '');
      if (!w) return false;
      if (/[^\x00-\x7f]/.test(w)) return raw.indexOf(w) >= 0;
      return toks.some(function (tk) {
        if (tk === w) return true;
        if (w.length <= 4) return tk.length > w.length && tk.length <= w.length + 4 && tk.indexOf(w) === 0 && w.length >= 3; /* build aa: a stem like "bio" never swallows a lesson word like "biosphere" */
        return tk.length >= 5 && subjEdit1(tk, w);
      });
    });
    if (hit) hits.push(s.id);
  });
  /* the bare words "science", "social science" and "english" name a group of parts: offer its parts so the caller can ask which */
  var groupOf = function (g) { if (hits.some(function (h) { return SUBJ_GROUPS[h] === g; })) return; SUBJECTS.forEach(function (s) { if (SUBJ_GROUPS[s.id] === g && hits.indexOf(s.id) < 0 && (!allowed || allowed.indexOf(s.id) >= 0)) hits.push(s.id); }); };
  if (/\bsocial\b|\u0B9A\u0BAE\u0BC2\u0B95/.test(raw)) groupOf('Social Science');
  else if (/\bscience\b|\u0B85\u0BB1\u0BBF\u0BB5\u0BBF\u0BAF\u0BB2\u0BCD/.test(raw)) groupOf('Science');
  if (/\benglish\b|\u0B86\u0B99\u0BCD\u0B95\u0BBF\u0BB2\u0BAE\u0BCD/.test(raw)) groupOf('English');
  return hits;
}
/* subjects and classes this app does not carry: a calm spoken reply instead of a silent miss */
var SUBJ_HIDDEN_RE = /\b(maths?|mathematics|arithmetic|algebra|geometry|hindi|computer|computers|evs|environmental studies|tamil subject|class\s*(1|2|3|4|5|6|7|8|10|one|two|three|four|five|six|seven|eight|ten)|grade\s*(1|2|3|4|5|6|7|8|10)|standard\s*(1|2|3|4|5|6|7|8|10))\b|\u0B95\u0BA3\u0BBF\u0BA4\u0BAE\u0BCD|\u0B87\u0BA8\u0BCD\u0BA4\u0BBF/;
function subjHiddenAsk(text) {
  var raw = String(text || '').toLowerCase();
  if (!SUBJ_HIDDEN_RE.test(raw)) {
    /* build ab: a part we carry but do not show by default (Science, English parts) gets the same gentle reply */
    /* bare "English" stays the language switch; "open English" / "English subject" is the subject */
    if (/\b(english|inglish)\b|\u0B86\u0B99\u0BCD\u0B95\u0BBF\u0BB2\u0BAE\u0BCD/.test(raw) && !/\b(open|subject|study|lesson|prose|poem|grammar)\b|\u0BAA\u0BBE\u0B9F\u0BAE\u0BCD/.test(raw)) return '';
    var hid = matchSubjects(raw).filter(function (id) { return subjectLessons(id).length === 0; });
    var open = matchSubjects(raw).filter(function (id) { return subjectLessons(id).length > 0; });
    if (hid.length && !open.length) return subjTxt('hidden');
    return '';
  }
  return /\b(class|grade|standard)\b/.test(raw) ? subjTxt('hiddenClass') : subjTxt('hidden');
}

function subjectsHtml() {
  var cards = SUBJECTS.filter(function (s) { return subjectLessons(s.id).length > 0; }).map(function (s) {
    var list = subjectLessons(s.id);
    var open = true; /* build x: a part with no real lessons is not shown at all */
    var p = subjectProgress(s.id);
    var pct = p.total ? Math.round(100 * p.done / p.total) : 0;
    var count = list.length === 1 ? subjTxt('lesson1') : subjTxt('lessons').replace('{n}', String(list.length));
    var meta = open ? (p.done ? subjTxt('done').replace('{a}', String(p.done)).replace('{b}', String(p.total)) : subjTxt('none')) : subjTxt('soon');
    return '<button type="button" class="subj-card' + (open ? '' : ' is-soon') + (state.part === s.id ? ' is-last' : '') + '" data-accent="' + esc(s.id.toLowerCase()) + '" data-action="choose-subject" data-part="' + esc(s.id) + '"' + (open ? '' : ' disabled aria-disabled="true"') + '>' +
      '<span class="subj-ico" aria-hidden="true">' + pico(s.pi) + '</span>' +
      '<span class="subj-text"><span class="subj-name">' + esc(subjName(s)) + '</span>' +
      '<span class="subj-count">' + esc(open ? count : subjTxt('soon')) + '</span></span>' +
      (open ? '<span class="subj-prog" aria-hidden="true"><span class="subj-bar"><i style="width:' + pct + '%"></i></span><b class="subj-pct">' + pct + '%</b></span>' : '') +
      '<span class="subj-meta">' + esc(open ? meta : '') + '</span></button>';
  }).join('');
  return '<section class="ux ux-subjects" id="subjects">' + uxTopbar(null) +
    '<div class="ux-body">' +
    '<div class="ux-hero">' +
    '<p class="ux-kicker">' + esc(uxTxt('kicker')) + '</p>' +
    '<h1 class="ux-h1 subj-title" id="subj-title" tabindex="-1">' + esc(subjTxt('ask')) + '</h1>' +
    uxOrbHtml('subj-mic', 'subj-mic', subjTxt('mic'), 'subj-say', state.subjSay || subjTxt('idle')) +
    progressEntryHtml('hero') +
    '</div>' +
    '<div class="ux-main">' +
    '<div class="subj-grid">' + cards + '</div>' +
    progressEntryHtml('main') + continueHtml() +
    '<div class="subj-links">' + (showAllClasses() ? '<button type="button" class="subj-other" data-action="subj-other">' + icon('book') + '<span>' + esc(subjTxt('other')) + '</span></button>' : '') +
    '<button type="button" class="subj-other subj-type" data-action="subj-type">' + icon('keyboard') + '<span>' + esc(subjTxt('type')) + '</span></button>' + talkButtonHtml() + '</div>' +
    creditsHtml() +
    '</div></div></section>';
}

/* build ab: every credit lives in one small footer note, never on the main screen */
function creditsHtml() {
  var ta = state.lang === 'ta';
  return '<details class="subj-credits"><summary>' + esc(ta ? '\u0BAA\u0B9F\u0B99\u0BCD\u0B95\u0BB3\u0BCD: ' : 'About & credits') + '</summary><p>' +
    esc(ta ? '\u0BAA\u0B9F\u0B99\u0BCD\u0B95\u0BB3\u0BCD: ' : 'Icons: ') + '<a href="LICENSES/phosphor-MIT.txt" target="_blank" rel="noopener">Phosphor Icons (MIT)</a> \u00B7 <a href="LICENSES/lucide-ISC.txt" target="_blank" rel="noopener">Lucide (ISC)</a></p><p>' +
    'Look inspired by the <a href="https://www.figma.com/community/file/827876058453173134/marvie-ios-ui-kit-dark-theme" target="_blank" rel="noopener">Marvie iOS UI Kit</a> by Toma Li for blacklead (CC BY 4.0) and the <a href="https://www.figma.com/community/file/1553387914458677624/e-learning-free-language-learning-mobile-app-ui-kit" target="_blank" rel="noopener">Learn-Up V2 e-learning UI kit</a> (inspired by; all drawing is our own).</p></details>';
}

function setSubjSay(text, mode) {
  state.subjSay = text;
  var el = document.getElementById('subj-say');
  if (el) { el.textContent = text; el.setAttribute('data-mode', mode || ''); }
  var btn = document.getElementById('subj-mic');
  if (btn) btn.classList.toggle('is-live', mode === 'listen');
  orbMode(mode === 'listen');
}

function subjStopVoice() {
  state.subjGen = (state.subjGen || 0) + 1;
  state.subjVoicePending = false;
  if (state.subjRec) { try { state.subjRec.abort(); } catch (err) { /* already stopped */ } }
  state.subjRec = null;
}

/* ==========================================================================
   My progress (build r). Everything here is read from this device's saved progress; nothing is invented.
   Per-subject bars, questions answered, stars earned, units completed, recent activity, and answers per
   day for the last 7 days. With nothing saved yet it shows an inviting empty state. Style inspired by the
   Learn-Up V2 kit's progress screens; all drawing is our own.
   ========================================================================== */
var PG_TXT = {
  en: {
    title: 'My progress', kicker: 'How you are doing', back: 'Subjects', open: 'My progress', openSub: 'See what you have learned',
    answered: 'Questions answered', stars: 'Stars earned', units: 'Units completed', bySubject: 'Progress by subject',
    recent: 'Recent activity', week: 'Answers per day', last7: 'Last 7 days', today: 'Today', yesterday: 'Yesterday',
    unitsOf: '{a} of {b} units', correctOf: '{a} of {b} right', quiz: 'Voice Quiz Game', quizBest: 'Best score {n}',
    emptyTitle: 'Start a lesson to see your progress here', emptySub: 'Your answers, stars and units will show up as you practise. Everything stays on this device.',
    emptyCta: 'Choose a subject', noRecent: 'Nothing yet', heard: 'Opening My progress', aria: 'Answers per day for the last 7 days: {x}', answersN: '{n} answers'
  },
  ta: {
    title: 'எனது முன்னேற்றம்', kicker: 'நீங்கள் எப்படி செய்கிறீர்கள்', back: 'பாடங்கள்', open: 'எனது முன்னேற்றம்', openSub: 'நீங்கள் கற்றதைப் பாருங்கள்',
    answered: 'பதிலளித்த கேள்விகள்', stars: 'பெற்ற நட்சத்திரங்கள்', units: 'முடித்த அலகுகள்', bySubject: 'பாடவாரி முன்னேற்றம்',
    recent: 'சமீபத்திய செயல்பாடு', week: 'நாளுக்கு பதில்கள்', last7: 'கடந்த 7 நாட்கள்', today: 'இன்று', yesterday: 'நேற்று',
    unitsOf: '{b} இல் {a} அலகுகள்', correctOf: '{b} இல் {a} சரி', quiz: 'குரல் வினாடி வினா', quizBest: 'சிறந்த மதிப்பெண் {n}',
    emptyTitle: 'உங்கள் முன்னேற்றத்தை இங்கே காண ஒரு பாடத்தைத் தொடங்குங்கள்', emptySub: 'நீங்கள் பயிற்சி செய்யும்போது உங்கள் பதில்கள், நட்சத்திரங்கள், அலகுகள் இங்கே தோன்றும். எல்லாம் இந்தச் சாதனத்திலேயே இருக்கும்.',
    emptyCta: 'ஒரு பாடத்தைத் தேர்ந்தெடுங்கள்', noRecent: 'இன்னும் எதுவும் இல்லை', heard: 'எனது முன்னேற்றத்தைத் திறக்கிறேன்', aria: 'கடந்த 7 நாட்களில் நாளுக்கு பதில்கள்: {x}', answersN: '{n} பதில்கள்'
  }
};
function pgTxt(key, a, b) {
  var s = String(PG_TXT[state.lang === 'en' ? 'en' : 'ta'][key] || '');
  return s.replace('{a}', a == null ? '' : a).replace('{b}', b == null ? '' : b).replace('{n}', a == null ? '' : a).replace('{x}', a == null ? '' : a);
}
function pgDayKey(d) {
  var z = function (n) { return (n < 10 ? '0' : '') + n; };
  return d.getFullYear() + '-' + z(d.getMonth() + 1) + '-' + z(d.getDate());
}
/* a voice request for My progress: "my progress", "progress", Tamil முன்னேற்றம் */
function matchProgress(text) {
  var raw = String(text || '').toLowerCase().normalize('NFC');
  if (!raw) return false;
  if (/progress|progres\b|my score|my stars|how am i doing/.test(raw)) return true;
  return /முன்னேற்ற|முன்னேறு|முன்னேற|munnetram|munnetra/.test(raw);
}
/* finished lessons: the saved log plus the latest record of each lesson (the same timestamp is counted once) */
function pgEvents() {
  var data = state.progress || {};
  var out = [];
  var seen = {};
  (data.activity || []).forEach(function (e) {
    if (!e || !e.at || isNaN(new Date(e.at).getTime())) return;
    seen[e.lessonId + '|' + e.at] = true;
    out.push({ at: e.at, lessonId: e.lessonId, answered: e.answered || 0, correct: e.correct || 0, total: e.total || e.answered || 0, stars: e.stars || 0 });
  });
  var lessons = data.lessons || {};
  Object.keys(lessons).forEach(function (id) {
    var rec = lessons[id];
    if (!rec || !rec.at || isNaN(new Date(rec.at).getTime()) || seen[id + '|' + rec.at]) return;
    out.push({ at: rec.at, lessonId: id, answered: rec.lastTotal || 0, correct: rec.lastCorrect || 0, total: rec.lastTotal || 0, stars: rec.lastStars || 0 });
  });
  out.sort(function (a, b) { return a.at < b.at ? 1 : a.at > b.at ? -1 : 0; });
  return out;
}
function progressStats() {
  var events = pgEvents();
  var data = state.progress || {};
  var answered = 0, stars = 0;
  events.forEach(function (e) { answered += e.answered; stars += e.stars; });
  var unitsDone = 0;
  var subjects = SUBJECTS.map(function (s) {
    var p = subjectProgress(s.id);
    unitsDone += p.done;
    return { s: s, done: p.done, total: p.total, pct: p.total ? Math.round(100 * p.done / p.total) : 0 };
  }).filter(function (x) { return x.total > 0; });
  var today = new Date();
  var days = [];
  for (var i = 6; i >= 0; i--) {
    var d = new Date(today.getFullYear(), today.getMonth(), today.getDate() - i);
    days.push({ key: pgDayKey(d), date: d, n: 0 });
  }
  events.forEach(function (e) {
    var k = pgDayKey(new Date(e.at));
    days.forEach(function (day) { if (day.key === k) day.n += e.answered; });
  });
  var recent = events.slice(0, 5).map(function (e) { return { at: new Date(e.at), kind: 'lesson', ev: e }; });
  Object.keys(data.quizDaily || {}).forEach(function (k) {
    var score = data.quizDaily[k];
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(k);
    if (!m || !(score > 0)) return;
    recent.push({ at: new Date(+m[1], +m[2] - 1, +m[3], 12, 0, 0), kind: 'quiz', score: score });
  });
  recent.sort(function (a, b) { return b.at - a.at; });
  recent = recent.slice(0, 6);
  var maxN = days.reduce(function (m, d) { return Math.max(m, d.n); }, 0);
  return { answered: answered, stars: stars, unitsDone: unitsDone, subjects: subjects, days: days, maxN: maxN, recent: recent, has: events.length > 0 || recent.length > 0 };
}
function pgWhen(date) {
  var t = new Date();
  var k = pgDayKey(date);
  if (k === pgDayKey(t)) return pgTxt('today');
  if (k === pgDayKey(new Date(t.getFullYear(), t.getMonth(), t.getDate() - 1))) return pgTxt('yesterday');
  try { return date.toLocaleDateString(state.lang === 'en' ? 'en-IN' : 'ta-IN', { day: 'numeric', month: 'short' }); } catch (err) { return pgDayKey(date); }
}
function pgIcon(name) {
  var paths = {
    bars: '<rect x="30" y="120" width="36" height="90" rx="10" opacity=".35"/><rect x="110" y="70" width="36" height="140" rx="10"/><rect x="190" y="40" width="36" height="170" rx="10" opacity=".7"/>',
    check: '<circle cx="128" cy="128" r="92" opacity=".25"/><path d="M84 132l32 32 58-66" fill="none" stroke="currentColor" stroke-width="22" stroke-linecap="round" stroke-linejoin="round"/>',
    star: '<path d="M128 24l31 66 72 9-53 50 14 72-64-36-64 36 14-72-53-50 72-9z" stroke="currentColor" stroke-width="10" stroke-linejoin="round"/>',
    question: '<circle cx="128" cy="128" r="92" opacity=".25"/><path d="M100 104c0-17 12-28 28-28s28 11 28 26c0 22-28 24-28 46" fill="none" stroke="currentColor" stroke-width="20" stroke-linecap="round"/><circle cx="128" cy="184" r="12"/>'
  };
  return '<svg class="pg-svg" viewBox="0 0 256 256" aria-hidden="true" focusable="false" fill="currentColor">' + (paths[name] || '') + '</svg>';
}
function progressEntryHtml(where) {
  var st = progressStats();
  var spark = '';
  st.days.forEach(function (d) { spark += '<i style="height:' + (st.maxN ? Math.max(12, Math.round(100 * d.n / st.maxN)) : 12) + '%"></i>'; });
  var sub = st.has ? (state.lang === 'en' ? st.answered + ' answered \u00B7 \u2605 ' + st.stars : st.answered + ' பதில்கள் \u00B7 \u2605 ' + st.stars) : pgTxt('openSub');
  return '<button type="button" class="pg-entry pg-entry-' + where + '"' + (where === 'main' ? ' id="progress-entry"' : '') + ' data-action="open-progress" aria-label="' + esc(pgTxt('open')) + '">' +
    '<span class="pg-entry-ico" aria-hidden="true">' + pgIcon('bars') + '</span>' +
    '<span class="pg-entry-t"><b>' + esc(pgTxt('open')) + '</b><small>' + esc(sub) + '</small></span>' +
    '<span class="pg-spark" aria-hidden="true">' + spark + '</span>' +
    '<span class="ux-go" aria-hidden="true">' + icon('chevron') + '</span></button>';
}
function progressHtml() {
  var st = progressStats();
  var top = uxTopbar({ action: 'to-subjects', label: pgTxt('back'), cls: '' });
  var headTop = '<p class="ux-kicker">' + esc(pgTxt('kicker')) + '</p>' +
    '<h1 class="ux-h1" id="pg-title" tabindex="-1">' + esc(pgTxt('title')) + '</h1>';
  var head = '<header class="ux-hero pg-head">' + headTop + '</header>';
  if (!st.has) {
    return '<section class="ux ux-progress is-empty" id="ux-progress" data-accent="civics">' + top +
      '<div class="ux-body pg-body">' + head +
      '<div class="ux-main"><div class="pg-empty" id="pg-empty">' +
      '<svg class="pg-empty-art" viewBox="0 0 220 120" aria-hidden="true" focusable="false"><g fill="currentColor">' +
      '<rect x="14" y="78" width="22" height="30" rx="7" opacity=".25"/><rect x="48" y="58" width="22" height="50" rx="7" opacity=".35"/>' +
      '<rect x="82" y="68" width="22" height="40" rx="7" opacity=".3"/><rect x="116" y="40" width="22" height="68" rx="7" opacity=".45"/>' +
      '<rect x="150" y="52" width="22" height="56" rx="7" opacity=".35"/><rect x="184" y="22" width="22" height="86" rx="7" opacity=".6"/></g>' +
      '<path d="M18 62l34-20 34 10 34-28 34 16 34-24" fill="none" stroke="#ffc93c" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 10"/></svg>' +
      '<h2 class="pg-empty-t">' + esc(pgTxt('emptyTitle')) + '</h2><p class="pg-empty-s">' + esc(pgTxt('emptySub')) + '</p>' +
      '<button type="button" class="ux-btn pg-empty-cta" data-action="to-subjects">' + esc(pgTxt('emptyCta')) + '</button></div></div></div>' + builtWithHtml() + '</section>';
  }
  var tiles = '<div class="pg-stats">' +
    '<div class="pg-stat" data-stat="answered" data-tile="mint"><span class="pg-stat-ico">' + pgIcon('question') + '</span><b id="pg-answered">' + st.answered + '</b><small>' + esc(pgTxt('answered')) + '</small></div>' +
    '<div class="pg-stat" data-stat="stars" data-tile="yellow"><span class="pg-stat-ico">' + pgIcon('star') + '</span><b id="pg-stars">' + st.stars + '</b><small>' + esc(pgTxt('stars')) + '</small></div>' +
    '<div class="pg-stat" data-stat="units" data-tile="coral"><span class="pg-stat-ico">' + pgIcon('check') + '</span><b id="pg-units">' + st.unitsDone + '</b><small>' + esc(pgTxt('units')) + '</small></div></div>';
  var subj = '<section class="pg-card" aria-labelledby="pg-h-subj"><h2 class="pg-h" id="pg-h-subj">' + esc(pgTxt('bySubject')) + '</h2><ul class="pg-subjects">' +
    st.subjects.map(function (x) {
      return '<li class="pg-subj" data-accent="' + esc(x.s.id.toLowerCase()) + '" data-subject="' + esc(x.s.id) + '">' +
        '<span class="pg-ico" aria-hidden="true">' + pico(x.s.pi) + '</span>' +
        '<span class="pg-subj-t"><b>' + esc(subjName(x.s)) + '</b><small>' + esc(pgTxt('unitsOf', x.done, x.total)) + '</small></span>' +
        '<span class="pg-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + x.pct + '" aria-label="' + esc(subjName(x.s)) + '"><i style="width:' + x.pct + '%"></i></span>' +
        '<b class="pg-pct">' + x.pct + '%</b></li>';
    }).join('') + '</ul></section>';
  var locale = state.lang === 'en' ? 'en-IN' : 'ta-IN';
  var summary = st.days.map(function (d) { return d.key + ' ' + d.n; }).join(', ');
  var chart = '<section class="pg-card" aria-labelledby="pg-h-week"><div class="pg-h-row"><h2 class="pg-h" id="pg-h-week">' + esc(pgTxt('week')) + '</h2><span class="pg-chip">' + esc(pgTxt('last7')) + '</span></div>' +
    '<div class="pg-chart" id="pg-chart" role="img" aria-label="' + esc(pgTxt('aria', summary)) + '">' +
    st.days.map(function (d, i) {
      var h = st.maxN ? Math.round(100 * d.n / st.maxN) : 0;
      var label = '';
      try { label = d.date.toLocaleDateString(locale, { weekday: 'short' }); } catch (err) { label = d.key.slice(8); }
      return '<div class="pg-col' + (i === 6 ? ' is-today' : '') + (d.n ? '' : ' is-zero') + '" data-day="' + d.key + '" data-n="' + d.n + '" title="' + esc(pgTxt('answersN', d.n)) + '">' +
        '<span class="pg-val">' + d.n + '</span><span class="pg-track"><i style="height:' + (d.n ? Math.max(8, h) : 0) + '%"></i></span><span class="pg-day">' + esc(label) + '</span></div>';
    }).join('') + '</div></section>';
  var recent = '<section class="pg-card" aria-labelledby="pg-h-recent"><h2 class="pg-h" id="pg-h-recent">' + esc(pgTxt('recent')) + '</h2><ul class="pg-recent">' +
    (st.recent.length ? st.recent.map(function (r) {
      if (r.kind === 'quiz') {
        return '<li class="pg-item" data-kind="quiz"><span class="pg-dot" data-tile="orange"></span><span class="pg-item-t"><b>' + esc(pgTxt('quiz')) + '</b><small>' + esc(pgTxt('quizBest', r.score)) + '</small></span><time>' + esc(pgWhen(r.at)) + '</time></li>';
      }
      var loc = locateLesson(r.ev.lessonId);
      var name = loc ? unitInfo(loc.lesson) : null;
      var title = name ? ((name.n ? (state.lang === 'en' ? 'Unit ' : 'அலகு ') + name.n + ': ' : '') + name.title) : r.ev.lessonId;
      var part = loc && loc.lesson.part ? String(loc.lesson.part).toLowerCase() : 'civics';
      return '<li class="pg-item" data-kind="lesson" data-accent="' + esc(part) + '"><span class="pg-dot"></span><span class="pg-item-t"><b>' + esc(title) + '</b><small>' +
        esc(pgTxt('correctOf', r.ev.correct, r.ev.total) + (r.ev.stars ? ' \u00B7 \u2605 ' + r.ev.stars : '')) + '</small></span><time>' + esc(pgWhen(r.at)) + '</time></li>';
    }).join('') : '<li class="pg-item is-none">' + esc(pgTxt('noRecent')) + '</li>') + '</ul></section>';
  return '<section class="ux ux-progress" id="ux-progress" data-accent="civics">' + top +
    '<div class="ux-body pg-body"><header class="ux-hero pg-head">' + headTop + tiles + chart + '</header><div class="ux-main">' + subj + recent + '</div></div>' + builtWithHtml() + '</section>';
}
function showProgress() {
  subjStopVoice();
  state.view = 'progress';
  state.sheet = null;
  render();
  setTimeout(function () {
    var h = document.getElementById('pg-title');
    if (h && state.view === 'progress') { try { h.focus({ preventScroll: true }); } catch (err) { /* old */ } }
  }, 0);
}

function showSubjects() {
  state.headHit = null;
  state.view = 'subjects';
  state.sheet = null;
  state.subjSay = '';
  render();
  if (!state.gesture) state.subjSay = subjTxt('calm');
  setSubjSay(state.subjSay || subjTxt('idle'), state.gesture ? '' : 'soft');
  setTimeout(function () {
    var h = document.getElementById('subj-title');
    if (h && state.view === 'subjects') { try { h.focus({ preventScroll: true }); } catch (err) { /* old */ } }
  }, 0);
  if (!state.gesture) { setSubjSay(subjTxt('calm'), 'soft'); return; }
  var gen = (state.subjGen = (state.subjGen || 0) + 1);
  var waited = 0;
  (function wait() {
    if (gen !== state.subjGen || state.view !== 'subjects') return;
    var intro = Array.prototype.some.call(document.querySelectorAll('.su-root'), function (e) { return e.getBoundingClientRect().width > 0; });
    if (intro && waited < 8000) { waited += 200; setTimeout(wait, 200); return; }
    subjVoiceStart(!state.subjAsked);
  })();
}

/* speak the question once (first visit), then listen; a miss gets one gentle re-prompt, then waits for a tap */
function subjVoiceStart(speak) {
  wakeStopRec(); /* build t: only one recogniser holds the mic at a time */
  subjStopVoice();
  state.subjVoicePending = true; /* build w: wake listening stays away until this tap-to-talk session ends */
  var gen = state.subjGen;
  var Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  var go = function () {
    if (gen !== state.subjGen || state.view !== 'subjects') { state.subjVoicePending = false; return; }
    if (!Ctor) { state.subjVoicePending = false; setSubjSay(subjTxt('noVoice'), 'soft'); return; }
    subjListen(0);
  };
  if (speak) {
    state.subjAsked = true;
    var parts = { ta: SUBJ_TXT.ta.ask, en: SUBJ_TXT.en.ask };
    say(parts, { rate: 0.9 }).then(function () { setTimeout(go, 250); }, go);
  } else {
    go();
  }
}

function subjListen(tries) {
  if (state.view !== 'subjects') return;
  var Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Ctor) { setSubjSay(subjTxt('noVoice'), 'soft'); return; }
  if (state.subjRec) { try { state.subjRec.abort(); } catch (err) { /* old */ } }
  var gen = state.subjGen;
  var rec;
  try { rec = new Ctor(); } catch (err) { setSubjSay(subjTxt('idle'), 'soft'); return; }
  rec.lang = state.lang === 'en' ? 'en-IN' : 'ta-IN';
  rec.interimResults = true;
  rec.maxAlternatives = 3;
  rec.continuous = false;
  var done = false;
  var heardAny = '';
  var allowed = subjOpenIds();
  var retry = function (msg) {
    if (gen !== state.subjGen || state.view !== 'subjects') return;
    if (tries >= 1) { state.subjVoicePending = false; setSubjSay(msg || subjTxt('idle'), 'soft'); return; }
    setSubjSay(msg || subjTxt('again'), 'soft');
    setTimeout(function () { if (gen === state.subjGen && state.view === 'subjects') subjListen(tries + 1); }, 1400);
  };
  rec.onresult = function (event) {
    if (wakeTap(event)) return; /* build w: hands-free rides on the subjects / lesson-list recogniser too */
    if (done || gen !== state.subjGen || state.view !== 'subjects') return;
    var texts = [];
    var final = false;
    for (var i = 0; i < event.results.length; i++) {
      if (event.results[i].isFinal) final = true;
      for (var j = 0; j < event.results[i].length; j++) texts.push(event.results[i][j].transcript);
    }
    heardAny = texts[0] || heardAny;
    if (texts[0] && !done) { orbWords(texts[0]); if (!final) setSubjSay('\u201C' + texts[0] + '\u201D', 'listen'); }
    if (texts.some(matchProgress)) {
      done = true;
      setSubjSay(pgTxt('heard'), 'ok');
      try { rec.abort(); } catch (err) { /* ended */ }
      state.subjRec = null;
      showProgress();
      return;
    }
    var hits = matchSubjects(texts[0] || '', allowed);
    if (hits.length !== 1) {
      for (var k = 1; k < texts.length && hits.length !== 1; k++) { var h2 = matchSubjects(texts[k], allowed); if (h2.length === 1) hits = h2; }
    }
    if (hits.length === 1) {
      done = true;
      var s = SUBJECTS.filter(function (x) { return x.id === hits[0]; })[0];
      setSubjSay(subjTxt('heard').replace('{x}', subjName(s)), 'ok');
      try { rec.abort(); } catch (err) { /* ended */ }
      state.subjRec = null;
      chooseSubject(hits[0]);
      return;
    }
    if (!final) return;
    done = true;
    state.subjRec = null;
    var hid = hits.length ? '' : subjHiddenAsk(texts[0] || '');
    if (hid) { retry(hid); return; }
    if (hits.length > 1) {
      var a = SUBJECTS.filter(function (x) { return x.id === hits[0]; })[0];
      var b = SUBJECTS.filter(function (x) { return x.id === hits[1]; })[0];
      retry(subjTxt('which').replace('{a}', subjName(a)).replace('{b}', subjName(b)));
      return;
    }
    retry();
  };
  rec.onerror = function () { if (done) return; done = true; state.subjRec = null; retry(); };
  rec.onend = function () {
    if (state.subjRec === rec) state.subjRec = null;
    if (!done) { done = true; retry(); }
  };
  state.subjRec = rec;
  orbWatch(rec);
  try { rec.start(); } catch (err) { state.subjRec = null; setSubjSay(subjTxt('idle'), 'soft'); return; }
  setSubjSay(subjTxt('listening'), 'listen');
}

function chooseSubject(part) {
  state.headHit = null;
  var list = subjectLessons(part);
  if (!list.length) return;
  subjStopVoice();
  TVTSpeech.cancel();
  TVTSpeech.prime();
  state.part = part;
  state.classId = 'c9';
  var owner = locateLesson(list[0].id);
  state.subjectId = owner && owner.sub ? owner.sub.id : 'ss';
  if (!list.some(function (l) { return l.id === state.lessonId; })) state.lessonId = unitsSorted(list)[0].id;
  state.emptyClass = '';
  rememberSelection();
  showLessons();
}

function homePart() {
  return state.part && state.classId === 'c9' && SUBJECTS.some(function (s) { return s.id === state.part; }) ? state.part : '';
}
function homePartInfo() {
  return SUBJECTS.filter(function (s) { return s.id === homePart(); })[0] || SUBJECTS[0];
}

function unitRowHtml(lesson, sub, on) {
  var u = unitInfo(lesson);
  var count = (lesson.questions || []).length;
  var rec = ((state.progress && state.progress.lessons) || {})[lesson.id];
  var total = rec ? (rec.lastTotal || count) : 0;
  var pct = rec && total ? Math.max(0, Math.min(100, Math.round(100 * (rec.bestCorrect || 0) / total))) : -1;
  var meta = ui('questionsCount').replace('{n}', String(count)) + ' \u00B7 ' + (pct >= 0 ? (state.lang === 'en' ? 'Best ' : '\u0B9A\u0BBF\u0BB1\u0BA8\u0BCD\u0BA4\u0BA4\u0BC1 ') + pct + '%' : uxTxt('notStarted'));
  var num = u.n ? '<span class="ux-num" aria-hidden="true">' + u.n + '</span>' : (sub && sub.id !== 'ss' ? '<span class="ux-num" aria-hidden="true">' + esc(lesson.number) + '</span>' : '<span class="ux-num is-quick" aria-hidden="true">' + pico('book') + '</span>');
  var pill = progPillHtml(pct);
  var ring = '';
  if (pct >= 0) {
    var r = 11;
    var c = 2 * Math.PI * r;
    ring = '<svg class="ux-prog" viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="' + r + '" class="ux-prog-t"/><circle cx="14" cy="14" r="' + r + '" class="ux-prog-f" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + (c * (1 - pct / 100)).toFixed(1) + '"/></svg>';
  }
  return '<li><button type="button" class="ux-unit' + (on ? ' is-on' : '') + ((state.headHit || []).indexOf(lesson.id) >= 0 ? ' is-hit' : '') + '" data-subject="' + esc(sub ? sub.id : '') + '" data-action="choose-lesson" data-id="' + esc(lesson.id) + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
    num + '<span class="ux-unit-t"><strong>' + esc(u.title) + '</strong><small>' + esc(meta) + '</small></span>' + ring +
    pill + '<span class="ux-go" aria-hidden="true">' + icon('chevron') + '</span></button></li>';
}
function progPillHtml(pct) {
  var v = pct >= 0 ? pct : 0;
  return '<span class="ux-pill' + (v > 0 ? '' : ' is-zero') + '" aria-hidden="true"><span class="ux-pill-t"><i style="width:' + v + '%"></i></span><b>' + v + '%</b></span>';
}

function homeHtml() {
  var rounds = classesSorted().map(function (cls) {
    var on = cls.id === state.classId ? ' is-on' : '';
    return '<button type="button" class="hud-round' + on + '" data-action="choose-class" data-id="' + esc(cls.id) + '" aria-pressed="' + (cls.id === state.classId ? 'true' : 'false') + '">' + esc(t(cls.label)) + '</button>';
  }).join('');
  var all = [];
  var loc = currentBundle();
  if (loc && loc.cls) {
    (loc.cls.subjects || []).forEach(function (sub) {
      (sub.lessons || []).forEach(function (lesson) {
        if (homePart() && lesson.part !== homePart()) return;
        if (homePart() && !lessonVisible(lesson)) return;
        all.push({ lesson: lesson, sub: sub });
      });
    });
  }
  if (homePart()) {
    var order = unitsSorted(all.map(function (x) { return x.lesson; }));
    all.sort(function (a, b) { return order.indexOf(a.lesson) - order.indexOf(b.lesson); });
  }
  var inList = all.some(function (x) { return x.lesson.id === state.lessonId; });
  var firstQuick = true;
  var lessons = '';
  all.forEach(function (x) {
    if (homePart() && !unitInfo(x.lesson).n && firstQuick) { firstQuick = false; lessons += '<li class="ux-divider" aria-hidden="true"><span>' + esc(uxTxt('quick')) + '</span></li>'; }
    lessons += unitRowHtml(x.lesson, x.sub, inList ? x.lesson.id === state.lessonId : x.lesson === all[0].lesson);
  });
  var picked = (inList ? all.filter(function (x) { return x.lesson.id === state.lessonId; })[0] : all[0]) || null;
  var pu = picked ? unitInfo(picked.lesson) : null;
  var pickedName = pu ? (pu.n ? (state.lang === 'en' ? 'Unit ' : '\u0B85\u0BB2\u0B95\u0BC1 ') + pu.n + ': ' : '') + pu.title : '';
  var noSections = picked && !lessonHasSections(picked.lesson);
  var whisper = state.debug
    ? '<button type="button" class="whisper-toggle" data-action="whisper-toggle" aria-pressed="' + (state.useWhisper ? 'true' : 'false') + '">' +
      esc(state.useWhisper ? 'Using Whisper' : 'Use Whisper') + '</button>'
    : '';
  var part = homePart();
  var hero = part
    ? '<p class="ux-kicker">' + esc(state.lang === 'en' ? 'Class 9 \u00B7 Social Science' : '\u0BB5\u0B95\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1 9 \u00B7 \u0B9A\u0BAE\u0BC2\u0B95 \u0B85\u0BB1\u0BBF\u0BB5\u0BBF\u0BAF\u0BB2\u0BCD') + '</p>' +
      '<h1 class="ux-h1 ux-h1-subj" id="part-title" tabindex="-1"><span class="ux-h1-ico" aria-hidden="true">' + pico(homePartInfo().pi) + '</span><span>' + esc(subjName(homePartInfo())) + '</span></h1>'
    : '<p class="ux-kicker">' + esc(uxTxt('kicker')) + '</p>' +
      '<h1 class="ux-h1" id="hero-hello" tabindex="-1">' + esc(homeTxt('hello')) + '</h1>';
  return '<section class="ux ux-home" id="ux-home"' + (part ? ' data-accent="' + esc(part.toLowerCase()) + '"' : '') + '>' +
    uxTopbar({ action: 'to-subjects', label: part ? (state.lang === 'en' ? 'Subjects' : '\u0BAA\u0BBE\u0B9F\u0B99\u0BCD\u0B95\u0BB3\u0BCD') : uxTxt('back'), cls: '' }) +
    (part ? subjSwitchHtml() : '') +
    '<div class="ux-body"><div class="ux-hero">' + hero +
    uxOrbHtml('pick-mic', 'voice-pick', homeTxt('sayAria'), 'pick-say', uxSayLine()) +
    '</div><div class="ux-main">' +
    (part ? '<p class="ux-kicker ux-list-k">' + esc(uxTxt('pickUnit')) + '</p>' : '<div class="pick-nums">' + rounds + '</div>') +
    '<ol class="ux-units">' + lessons + '</ol>' +
    (state.emptyClass ? '<p class="note">' + esc(ui('emptyClass')) + '</p>' : '') +
    (noSections ? '<div class="ux-more"><span>' + esc(uxTxt('moreWays')) + '</span>' +
      '<button type="button" class="ux-link" data-action="quiz">' + icon('flame') + esc(ui('quiz')) + '</button>' +
      '<button type="button" class="ux-link" data-action="blaster" data-lesson="' + esc(state.lessonId) + '">' + icon('rocket') + esc(ui('blaster')) + '</button></div>' : '') +
    whisper +
    '</div></div>' +
    '<div class="ux-cta">' +
    (pickedName ? '<p class="ux-cta-note">' + esc(uxTxt('startOne', pickedName)) + '</p>' : '') +
    '<button type="button" class="ux-btn ux-start" data-action="start">' + icon('play') + '<span>' + esc(ui('start')) + '</span></button></div>' +
    builtWithHtml() + '</section>';
}

function sheetHtml() {
  if (!state.sheet || !state.content) return '';
  var title = ui(state.sheet === 'class' ? 'classes' : state.sheet === 'subject' ? 'subjects' : 'lessons');
  var body = '';
  if (state.sheet === 'class') {
    classesSorted().forEach(function (cls) {
      var open = cls.subjects && cls.subjects.length;
      var selected = cls.id === state.classId ? ' selected' : '';
      body += '<button type="button" class="opt' + selected + '" data-action="pick-class" data-id="' + esc(cls.id) + '"' + (open ? '' : ' disabled') + '>' +
        '<span>' + esc(t(cls.label)) + '</span><span>' + (open ? '' : esc(ui('soon'))) + '</span></button>';
    });
  } else if (state.sheet === 'subject') {
    var cls = currentBundle().cls;
    cls.subjects.forEach(function (sub) {
      var selected = sub.id === state.subjectId ? ' selected' : '';
      body += '<button type="button" class="opt' + selected + '" data-action="pick-subject" data-id="' + esc(sub.id) + '"><span>' + esc(t(sub.label)) + '</span></button>';
    });
  } else {
    var sub = currentBundle().sub;
    sub.lessons.forEach(function (lesson) {
      var selected = lesson.id === state.lessonId ? ' selected' : '';
      var name = (state.lang === 'en' ? 'Lesson ' : 'பாடம் ') + lesson.number + ' · ' + t(lesson.title);
      body += '<button type="button" class="opt' + selected + '" data-action="pick-lesson" data-id="' + esc(lesson.id) + '"><span>' + esc(name) + '</span></button>';
    });
  }
  return '<div class="sheet-back"><button type="button" class="sheet-dismiss" data-action="close-sheet" aria-label="' + esc(ui('back')) + '"></button>' +
    '<div class="sheet" role="dialog" aria-modal="true" aria-label="' + esc(title) + '">' +
    '<div class="handle"></div><h2>' + esc(title) + '</h2>' + body + '</div></div>';
}

function qOfText(n, total) {
  return state.lang === 'en' ? 'Question ' + n + ' of ' + total : 'கேள்வி ' + n + ' / ' + total;
}

function tutorHtml() {
  var session = state.tutor;
  var loc = locateLesson(session.lessonId);
  var question = tutorLesson(session, loc.lesson).questions[session.index];
  var total = tutorLesson(session, loc.lesson).questions.length;
  var dots = '';
  var i;
  for (i = 0; i < total; i++) {
    var saved = session.results[i];
    var cls = '';
    if (saved) cls = saved.stars >= 2 ? 'done' : saved.stars === 1 ? 'helped' : 'bad';
    else if (i === session.index) cls = 'on';
    dots += '<i class="' + cls + '"></i>';
  }
  var hint = '';
  if (session.hintOpen && question.hint) {
    hint = '<div class="hint-pop" id="hint-pop">' + icon('bulb') + '<span>' + esc(t(question.hint)) + '</span></div>';
  }
  var nextLabel = session.index + 1 >= total ? ui('recap') : ui('next');
  var fcStudy = (TVTExercise.isBrief(question) && !session.briefOver && fcStage(session) !== 'play') || fcDeckOn(session, question);
  var debug = state.debug
    ? '<details class="debug-log"><summary>Debug</summary><pre id="stt-log" class="stt-log"></pre></details>'
    : '';
  var tloc = locateLesson(session.lessonId);
  var tpart = tloc && tloc.lesson && tloc.lesson.part ? String(tloc.lesson.part).toLowerCase() : (state.part || '');
  return '<section class="lesson' + (fcStudy ? ' is-study' : '') + '"' + (tpart ? ' data-accent="' + esc(tpart) + '"' : '') + '><header class="bar"><span class="bar-l"><button type="button" class="icon-btn" data-action="home" aria-label="' + esc(ui('back')) + '">' + icon('back') + '</button>' + barSubjectsHtml() + '</span>' +
    '<h1 class="bar-title teal">' + esc(ui('tutor')) + '</h1>' + langSwitchHtml() + '</header>' +
    '<div class="progress-row"><p class="step">' + esc(qOfText(session.index + 1, total)) + '</p>' +
    '<div class="q-bar" role="progressbar" aria-valuemin="0" aria-valuemax="' + total + '" aria-valuenow="' + (session.index + 1) + '"><i style="width:' + Math.round(100 * (session.index + 1) / Math.max(1, total)) + '%"></i></div>' +
    '<div class="dots' + (total > 12 ? ' dots-many' : '') + '" aria-hidden="true">' + dots + '</div></div>' +
    '<div class="q-row' + (fcStudy ? ' is-cue' : '') + '"><div class="q-tutor" aria-hidden="true">' + faceMarkup() + '</div>' +
    '<div class="q-card' + (TVTExercise.isTyped(question) ? ' is-typed' : '') + '"><div class="q-main">' +
    (TVTExercise.isTyped(question) ? '<p class="mq-q-tag">' + esc(TVTExercise.kindLabel(question, state.lang)) + '</p>' : '') +
    '<p class="q-text">' + esc(fcStudy ? (state.lang === 'en' ? 'Read the card, then flip to play.' : '\u0B85\u0B9F\u0BCD\u0B9F\u0BC8\u0BAF\u0BC8\u0BAA\u0BCD \u0BAA\u0B9F\u0BBF\u0BAF\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD; \u0BAA\u0BBF\u0BB1\u0B95\u0BC1 \u0BA4\u0BBF\u0BB0\u0BC1\u0BAA\u0BCD\u0BAA\u0BBF \u0BB5\u0BBF\u0BB3\u0BC8\u0BAF\u0BBE\u0B9F\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD.') : t(question.prompt)) + '</p></div>' +
    '<button type="button" class="speak" data-action="replay" aria-label="' + esc(ui('repeatQuestion')) + '">' + icon('speaker') + '</button></div></div>' +
    exerciseHtml(session, question) +
    hint +
    '<div class="mic-wrap" id="mic-wrap" data-hear="wait">' +
    '<div class="mic-head"><div class="bot-slot">' + faceMarkup() + '</div>' +
    '<p class="hear-tag" id="hear-tag"><span class="hear-label">' + esc(ui('statusWait')) + '</span><span class="pulse-dots" aria-hidden="true"><i></i><i></i><i></i></span></p></div>' +
    '<div class="level" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
    '<p class="mic-db" id="mic-db" aria-hidden="true"></p>' +
    '<div class="mic-slot"><span class="chunk-ring" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><button type="button" id="mic-btn" class="mic' + (state.showPulse ? ' is-pulse' : '') + '" aria-pressed="false" aria-label="' + esc(ui('hold')) + '">' + icon('mic') + '</button></div></div>' +
    saidHtml() +
    choicesHtml(session, loc, question) +
    (TVTExercise.isOptionType(question) ? '' : typeHtml()) +
    '<div class="actions"><button type="button" class="hint-btn" data-action="hint">' + icon('bulb') + '<span>' + esc(ui('hint')) + '</span></button>' +
    '<button type="button" class="linkish' + ((session.attempt || 0) >= 2 || (session.optTried || []).length >= 2 ? ' is-offer' : '') + '" data-action="next"><span>' + esc(nextLabel) + '</span>' + icon(session.index + 1 >= total ? 'chevron' : 'skip') + '</button></div>' +
    debug + '</section>';
}

/* The recap shows the first few items; the full report is in the shared summary. */
var REPORT_SHOW = 4;

function reportHtml(recap) {
  var rep = recap.summary || {};
  var lang = state.lang === 'en' ? 'en' : 'ta';
  var strongAll = rep.strong || [];
  var strong = strongAll.slice(0, REPORT_SHOW).map(function (x) { return '<li>' + esc(lang === 'en' ? x.en : x.ta) + '</li>'; }).join('') +
    (strongAll.length > REPORT_SHOW ? '<li class="more">' + esc(ui('moreN').replace('{n}', String(strongAll.length - REPORT_SHOW))) + '</li>' : '');
  var practiseAll = rep.practise || [];
  var practise = practiseAll.slice(0, REPORT_SHOW).map(function (x) {
    if (x.points && x.points.total) {
      return '<li>' + esc(t(x.prompt)) + ' <em>(' + esc(ui('ideasLabel') + ' ' + x.points.got + '/' + x.points.total) + ')</em> <b>' + esc(t(x.answer)) + '</b></li>';
    }
    return '<li>' + esc(t(x.prompt)) + ' <b>' + esc(ui('answerIs')) + ': ' + esc(t(x.answer)) + '</b></li>';
  }).join('') + (practiseAll.length > REPORT_SHOW ? '<li class="more">' + esc(ui('moreN').replace('{n}', String(practiseAll.length - REPORT_SHOW))) + '</li>' : '');
  return '<div class="report" id="parent-report">' +
    '<div class="report-card covered"><h2>' + esc(ui('covered')) + '</h2><p>' + esc(rep.covered ? rep.covered[lang] : '') + '</p></div>' +
    '<div class="report-card good"><h2>' + esc(ui('explainedWell')) + '</h2>' + (strong ? '<ul>' + strong + '</ul>' : '<p>' + esc(ui('noneYet')) + '</p>') + '</div>' +
    '<div class="report-card practise"><h2>' + esc(ui('toPractise')) + '</h2>' + (practise ? '<ul>' + practise + '</ul>' : '<p>' + esc(ui('allClear')) + '</p>') + '</div>' +
    '</div>';
}

function recapHtml() {
  var recap = state.recap;
  var tags = (recap.results || []).map(function (item, index) {
    var ok = item.stars >= 2;
    return '<span class="result-tag' + (ok ? ' is-on' : '') + '">' + (index + 1) + ' ' + icon(ok ? 'tick' : 'x') + '</span>';
  }).join('');
  var revise = '';
  if (recap.revise.length) {
    revise = recap.revise.map(function (item) {
      return '<span class="revise-chip">' + esc(ui('questionWord')) + ' ' + item.index + '</span>';
    }).join('');
  }
  return '<section class="hud-screen is-happy">' +
    '<header class="bar"><span class="bar-l"><button type="button" class="icon-btn" data-action="home" aria-label="' + esc(ui('home')) + '">' + icon('back') + '</button>' + barSubjectsHtml() + '</span>' +
    '<h1 class="bar-title">' + esc(ui('recap')) + '</h1>' + langSwitchHtml() + '</header>' +
    '<div class="hero-badge" aria-hidden="true">' + faceMarkup() + '</div>' +
    '<div class="score-card">' +
    '<p class="score-big">' + recap.correct + '<span class="of">/' + recap.total + '</span></p>' +
    '<p class="score-label">' + esc(ui('score')) + '</p>' +
    (recap.sectionName ? '<p class="recap-section" id="recap-section">' + esc(ui('sectionWord')) + ': ' + esc(state.lang === 'en' ? recap.sectionName.en : recap.sectionName.ta) + '</p>' : '') +
    '<div class="star-row">' + starsHtml(recap.rating) + '</div>' +
    '<div class="tag-row">' + tags + '</div></div>' +
    '<div class="cta-stack recap-actions">' +
    '<a class="btn-wa" id="send-parent" data-wa="1" href="' + esc(recap.summary.waUrl) + '" target="_blank" rel="noopener noreferrer">' + icon('wa') + '<span>' + esc(ui('send')) + '</span></a>' +
    '<button type="button" class="btn-secondary" id="play-summary" data-action="play-summary">' + icon('speaker') + '<span>' + esc(ui('play')) + '</span></button>' +
    '<button type="button" class="btn-secondary btn-blaster" id="recap-blaster" data-action="blaster" data-lesson="' + esc(recap.lesson.id) + '">' + icon('star') + '<span>' + esc(ui('blasterPlay')) + '</span></button>' +
    '</div>' +
    reportHtml(recap) +
    '<div class="cta-stack recap-more">' +
    '<details class="summary-text"><summary>' + esc(ui('readSummary')) + '</summary><p>' + esc(recap.summary.ta) + '</p><p>' + esc(recap.summary.en) + '</p></details>' +
    '<button type="button" class="btn-ghost" data-action="home">' + esc(ui('home')) + '</button>' +
    '</div></section>';
}

function quizHtml() {
  var quiz = state.quiz;
  var question = quiz.queue[quiz.cursor];
  var banner = '';
  if (quiz.phase === 'reveal' && quiz.last) {
    var good = quiz.last.stars >= 2;
    var answer = good ? ui('correctBang') : ui('answerIs') + ': ' + t(question.answer);
    banner = (quiz.last.raw
      ? '<div class="chat"><div class="bubble student"><p>' + esc(TVTCoach.youSaid(quiz.last.raw, state.lang)) + '</p>' + keywordHtml(quiz.last.detail) + '</div></div>'
      : '') +
      '<div class="banner ' + (good ? 'good' : 'bad') + '" role="status">' + esc(answer) + '</div>';
  }
  var marks = (quiz.marks || []).map(function (ok) {
    return '<span class="result-tag' + (ok ? ' is-on' : '') + '">' + icon(ok ? 'tick' : 'x') + '</span>';
  }).join('');
  return '<section class="hud-screen is-happy">' +
    '<header class="bar"><span class="bar-l"><button type="button" class="icon-btn" data-action="quit" aria-label="' + esc(ui('endGame')) + '">' + icon('back') + '</button>' + barSubjectsHtml() + '</span>' +
    '<h1 class="bar-title">' + esc(ui('quiz')) + '</h1>' + langSwitchHtml() + '</header>' +
    '<div class="gauge-row"><div class="hud-gauge"><b id="quiz-time"' + (quiz.timeLeft <= 15 ? ' class="urgent"' : '') + '>' + esc(fmt(quiz.timeLeft)) + '</b><span>' + esc(ui('time')) + '</span></div>' +
    '<div class="hud-gauge"><b>' + icon('flame') + quiz.streak + '</b><span>' + esc(ui('streak')) + '</span></div>' +
    '<div class="hud-gauge"><b>' + quiz.score + '</b><span>' + esc(ui('score')) + '</span></div></div>' +
    '<div class="q-card"><p class="q-text">' + esc(t(question.prompt)) + '</p>' +
    '<button type="button" class="speak" data-action="replay" aria-label="' + esc(ui('repeatQuestion')) + '">' + icon('speaker') + '</button></div>' +
    '<div class="tag-row">' + marks + '</div>' +
    '<div class="mic-wrap" id="mic-wrap" data-hear="wait">' +
    '<div class="mic-head"><div class="bot-slot">' + faceMarkup() + '</div>' +
    '<p class="hear-tag" id="hear-tag"><span class="hear-label">' + esc(ui('statusWait')) + '</span><span class="pulse-dots" aria-hidden="true"><i></i><i></i><i></i></span></p></div>' +
    '<div class="level" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
    '<div class="mic-slot"><span class="chunk-ring" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><button type="button" id="mic-btn" class="mic" aria-pressed="false" aria-label="' + esc(ui('hold')) + '">' + icon('mic') + '</button></div></div>' +
    saidHtml() +
    (quiz.phase === 'ask' ? typeHtml() : banner) +
    '</section>';
}

function quizEndHtml() {
  var quiz = state.quiz;
  var high = quiz.isNew ? '<p class="high">' + icon('trophy') + ' ' + esc(ui('newHigh')) + '</p>' : '';
  return '<section class="hud-screen is-happy">' +
    '<header class="bar"><span class="bar-l"><button type="button" class="icon-btn" data-action="home" aria-label="' + esc(ui('home')) + '">' + icon('back') + '</button>' + barSubjectsHtml() + '</span>' +
    '<h1 class="bar-title">' + esc(quiz.stopped ? ui('quizStopped') : ui('timesUp')) + '</h1>' + langSwitchHtml() + '</header>' +
    '<div class="hero-badge" aria-hidden="true">' + faceMarkup() + '</div>' +
    '<div class="score-card"><p class="end-score">' + quiz.score + '</p>' +
    '<p class="score-label">' + esc(ui('score')) + '</p>' + high +
    '<div class="stat-pills">' +
    '<span class="stat-pill">' + esc(ui('bestStreak')) + ': ' + (quiz.bestStreak || 0) + '</span>' +
    '<span class="stat-pill">' + esc(ui('today')) + ': ' + quiz.high + '</span>' +
    '</div></div>' +
    '<div class="cta-stack">' +
    '<button type="button" class="go" data-action="play-again">' + icon('play') + '<span>' + esc(ui('playAgain')) + '</span></button>' +
    '<button type="button" class="btn-ghost" data-action="home">' + esc(ui('home')) + '</button>' +
    '</div>' + footer() + '</section>';
}

/* ==========================================================================
   Textbook exercise types (js/exercise.js has the rules).
   Choose / True or False / Match: plain answer options, tap or say them.
   Answer in brief: the Answer Blaster look, one star per key point.
   ========================================================================== */

/* Lets a one-letter answer such as "b" through on a choice question (see coach.isBlankAnswer). */
TVTCoach.setLetterHook(function () {
  var q = state.view === 'tutor' ? activeQuestion() : null;
  return !!(q && TVTExercise.isOptionType(q));
});

/* build v: the visible tick and the short chime fire first, in the same tick of the event loop that accepted the
   answer, before the grader's bookkeeping and long before the tutor's spoken praise starts. */
function tickNow(why) {
  if (state.instantTicked) return;
  state.instantTicked = true;
  state.instantAt = (window.performance && performance.now) ? performance.now() : Date.now();
  state.hearFlash = 'yes';
  playHud('correct');
  applyMicMode();
  noteStt('instant tick (' + why + ')');
}

/* build v: a final result that was not accepted. A single-answer question is judged a moment later, not after the
   whole 4 s silence timeout; more speech in that moment cancels it (the normal pause rules apply again). */
function armFinalGrace() {
  var q = (state.view === 'tutor' || state.view === 'quiz') ? activeQuestion() : null;
  if (!q || TVTExercise.isBrief(q) || fcLive() || shooterLive()) return;
  if (state.finalTimer) clearTimeout(state.finalTimer);
  var epoch = state.turnEpoch || 0;
  var at = state.lastSpeechAt;
  state.finalTimer = setTimeout(function () {
    state.finalTimer = null;
    if ((state.turnEpoch || 0) !== epoch || state.lastSpeechAt !== at) return;
    if (state.gradedThisTurn || state.busy || state.tutorSpeaking || state.userDone || !state.holding) return;
    var heardNow = pendingSpoken();
    if (TVTCoach.isBlankAnswer(heardNow)) return;
    noteStt('final result: judging now');
    stopSilenceWatch();
    releaseStuckFlags();
    submitAnswer(heardNow, state.alternatives || []);
  }, TVTInstant.FINAL_GRACE_MS);
}

/* A choice question: a short, clear pick (a letter such as "b" or "see", a number, an ordinal, or the option's
   own words) is taken the moment it is heard, interim results included, instead of waiting for the 4 s pause. */
function optionSaidEarly(live, rows, finalNow) {
  var session = state.tutor;
  var question = state.view === 'tutor' ? activeQuestion() : null;
  if (!session || !question || !TVTExercise.isOptionType(question) || session.phase !== 'ask') return false;
  if (TVTListen.echoWindowOpen && TVTListen.echoWindowOpen(Date.now(), state.ttsEndedAt || 0, !!state.tutorSpeaking) &&
      TVTListen.isEcho(live, tutorEchoSource())) return false;
  var heard = [live].concat(state.alternatives || []);
  (rows || []).forEach(function (row) { if (!row.wasSpeaking) heard = heard.concat(row.alternatives || []); });
  var found = TVTExercise.matchOption(question, heard, (session.matchUsed || []).concat(session.optTried || []));
  if (!found || found.index < 0) return false;
  state.optionHeardRight = found.index === question.correct;
  /* build v: before the final result only the CORRECT option, as a whole word, and never a true/false or negated answer */
  if (!finalNow) {
    var verdict = TVTInstant.earlyOption(question, found, live);
    if (!verdict.ok) { noteStt('option held for the final result: ' + verdict.why); return false; }
  }
  var words = TVTExercise.plain ? TVTExercise.plain(live).split(' ').filter(Boolean).length : String(live || '').split(/\s+/).length;
  if (found.via === 'letter') return words <= 4;
  return words <= 8;
}

function pickedOption(question, text, alts) {
  var session = state.tutor;
  if (state.tapOption != null) {
    var tapped = state.tapOption;
    state.tapOption = null;
    return { index: tapped, via: 'tap', tapped: true };
  }
  var heard = [text].concat(alts || []).concat(state.interimHeard || []);
  if (state.lastInterim) heard.push(state.lastInterim);
  var found = TVTExercise.matchOption(question, heard, (session && session.matchUsed) || []);
  return found;
}

function pickOption(index) {
  var session = state.tutor;
  var question = activeQuestion();
  if (state.view !== 'tutor' || !session || !question || !TVTExercise.isOptionType(question)) return;
  if (session.phase !== 'ask' || state.busy) return;
  if ((session.optTried || []).indexOf(index) >= 0 || (session.matchUsed || []).indexOf(index) >= 0) return;
  state.tapOption = index;
  state.gradedThisTurn = false;
  submitAnswer(TVTExercise.optionLabel(question, index, state.lang), []);
}

/* The child spoke, but no option matched. Not a miss, until it happens three times. */
function handleOptionUnclear(raw) {
  var session = state.tutor;
  var question = activeQuestion();
  state.gradedThisTurn = false;
  state.busy = false;
  if (!session || !question) return;
  if (TVTCoach.isBlankAnswer(raw)) { showHeardLine('catch'); return; }
  session.optUnclear = (session.optUnclear || 0) + 1;
  if (TVTCoach.isDontKnow(raw) || session.optUnclear >= TVTExercise.MAX_UNCLEAR) {
    session.optUnclear = 0;
    state.gradedThisTurn = true;
    state.busy = true;
    var miss = TVTExercise.gradeChoice(question, -1);
    miss.raw = raw;
    handleTutorAnswer(miss);
    return;
  }
  var line = TVTExercise.noOptionSpeech(question);
  session.chat = TVTCoach.appendHeard(session.chat, raw, state.lang, bubbleText(line));
  session.optMsg = session.optUnclear >= TVTExercise.NUDGE_AFTER ? 'optTapNudge' : '';
  state.saidText = '';
  state.saidMode = '';
  render();
  sayThenListen(line);
}

function optionsHtml(session, question) {
  var type = TVTExercise.typeOf(question);
  var tried = session.optTried || [];
  var used = session.matchUsed || [];
  var locked = session.phase === 'feedback';
  var cards = (question.options || []).map(function (option, i) {
    var cls = '';
    if (type === 'tf') cls += i === 0 ? ' tf-true' : ' tf-false';
    if (used.indexOf(i) >= 0) cls += ' is-used';
    if (tried.indexOf(i) >= 0) cls += ' wrong' + (session.optLast === i ? ' is-new' : '');
    if (locked && i === question.correct) cls += ' correct';
    var off = locked || used.indexOf(i) >= 0 || tried.indexOf(i) >= 0;
    var badge = type === 'tf'
      ? (state.lang === 'en' ? (i === 0 ? 'T' : 'F') : (i === 0 ? 'ச' : 'த'))
      : TVTExercise.letterOf(i, state.lang === 'en' ? 'en' : 'ta');
    return '<button type="button" class="opt-card' + cls + '" id="opt-' + i + '" data-action="pick-option" data-i="' + i + '"' +
      (off ? ' disabled aria-disabled="true"' : '') + '>' +
      '<span class="opt-badge" aria-hidden="true">' + esc(badge) + '</span>' +
      '<span class="opt-text">' + esc(TVTExercise.optionLabel(question, i, state.lang)) + '</span>' +
      (locked && i === question.correct ? '<span class="opt-ok" aria-hidden="true">' + icon('tick') + '</span>' : '') +
      (tried.indexOf(i) >= 0 ? '<span class="opt-no" aria-hidden="true">' + icon('x') + '</span><span class="opt-sr">' + esc(state.lang === 'en' ? 'Not this one' : '\u0B87\u0BA4\u0BC1 \u0B85\u0BB2\u0BCD\u0BB2') + '</span>' : '') + '</button>';
  }).join('');
  return '<div class="opt-grid' + (type === 'tf' ? ' is-tf' : '') + '" id="opt-grid" role="group" aria-label="' + esc(TVTExercise.kindLabel(question, state.lang)) + '">' + cards + '</div>' +
    '<p class="opt-msg' + (session.optMsg === 'optGreat' ? ' is-good' : '') + '" id="opt-msg" role="status">' + esc(session.optMsg ? ui(session.optMsg) : '') + '</p>';
}

/* Right: green glow, a pop, sparkles and "Correct!". Reveal: the right card just glows. */
function optionFeedbackFx(good) {
  var session = state.tutor;
  var question = activeQuestion();
  if (!session || !question) return;
  var node = document.getElementById('opt-' + question.correct);
  if (!node) return;
  if (!good) return;
  var r = node.getBoundingClientRect();
  burstAt(r.left + r.width / 2, r.top + r.height / 2);
  var banner = document.createElement('div');
  banner.className = 'fx-banner';
  var pts = session.last && session.last.stars > 0 ? session.last.stars : 0;
  banner.innerHTML = '<span>' + esc(ui('optCorrect')) + '</span>' + (pts ? '<b class="fx-points">+' + pts + ' ' + icon('star') + '</b>' : '');
  banner.style.left = (r.left + r.width / 2) + 'px';
  banner.style.top = (r.top - 6) + 'px';
  document.body.appendChild(banner);
  setTimeout(function () { banner.remove(); }, 1000);
  blasterSfx('pop');
}

function burstAt(x, y) {
  var cols = ['#fbbf24', '#f26522', '#2dd4bf', '#faf4ec'];
  var n;
  for (n = 0; n < 14; n++) {
    var sp = document.createElement('div');
    sp.className = 'bl-spark fx-fixed' + (n % 3 === 0 ? ' is-star' : '');
    sp.textContent = '';
    sp.style.left = x + 'px';
    sp.style.top = y + 'px';
    sp.style.color = cols[n % 4];
    if (n % 3) sp.style.background = cols[n % 4];
    document.body.appendChild(sp);
    var a = n / 14 * Math.PI * 2;
    var d = 34 + Math.random() * 40;
    if (sp.animate) {
      var anim = sp.animate([
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + (Math.cos(a) * d).toFixed(1) + 'px),calc(-50% + ' + (Math.sin(a) * d).toFixed(1) + 'px)) scale(.4)', opacity: 0 }
      ], { duration: 650, easing: 'ease-out' });
      anim.onfinish = (function (el) { return function () { el.remove(); }; })(sp);
    } else {
      setTimeout((function (el) { return function () { el.remove(); }; })(sp), 650);
    }
  }
}

function briefPlan(question, b, st) {
  var left = TVTExercise.briefLeft(b, question);
  return {
    stars: TVTExercise.briefStars(b, question),
    matchedIds: b.hit.slice(),
    missedIds: (question.keyPoints || []).map(function (point) { return point.id; }).filter(function (id) { return b.hit.indexOf(id) < 0; }),
    revealed: st === 'reveal',
    points: { got: b.hit.length, total: TVTExercise.briefTotal(question) },
    left: left
  };
}

function briefFinish(question, transcript, speech, st) {
  var session = state.tutor;
  var b = session.brief;
  var plan = briefPlan(question, b, st);
  session.hintUsed = b.tries > 1;
  session.briefOver = true;
  session.phase = 'feedback';
  session.last = { stars: plan.stars, raw: transcript, matchedIds: plan.matchedIds, missedIds: plan.missedIds };
  var token = state.speakGen;
  var line = session.chat.length ? session.chat[session.chat.length - 1] : null;
  if (line && line.role === 'tutor') line.stars = plan.stars;
  return function () {
    say(speech).then(function (info) {
      if (!info || info.ignored || token !== state.speakGen || state.view !== 'tutor') return;
      lockAndContinue(plan.stars, transcript, plan);
    });
  };
}

/* ==========================================================================
   Answer in brief: the shooting game. This is StudyBuddy's shooter (joshistudies.in,
   "blitz"): the words of one idea fall three at a time, the right next word and two
   wrong ones; tap the right word to shoot it into its blank. A wrong shot or a right
   word reaching the ship costs a heart. Logic helpers live in js/shooter.js.
   Voice is an extra way to shoot: say the next word and the ship fires at it.
   The screen is never re-rendered while the mic is open, so everything here paints
   the DOM directly.
   ========================================================================== */
var SH = null;
var shGen = 0;
/* the field height the falling speed (px/s) was tuned for; taller or shorter fields scale the speed so a word takes the same time to fall */
var SH_REF_H = 260;

function shooterNew() {
  return { phase: 'look', pos: 0, lives: 0, maxLives: 0, anyMiss: false, wordMiss: false, outs: {}, slow: false, score: 0, combo: 0, bestCombo: 0, consumed: 0, heard: [] };
}

function shooterBite(session, question) {
  var b = session.brief;
  var points = question.keyPoints || [];
  for (var i = 0; i < points.length; i++) {
    if (b.hit.indexOf(points[i].id) < 0 && b.tapped.indexOf(points[i].id) < 0) {
      return { point: points[i], index: i, tokens: TVTShooter.tokens(t(points[i].full)) };
    }
  }
  return null;
}

function shooterWords(question) {
  return (question.keyPoints || []).map(function (p) { return t(p.full); }).join(' ');
}

function shooterBoardInner(bite, shot, show) {
  /* like StudyBuddy's Revise shooter: the words show faintly in their slots, the next one glows, shot ones turn green */
  return bite.tokens.map(function (tk, i) {
    if (show) return esc(tk.pre) + '<span class="sh-w">' + esc(tk.w) + '</span>' + esc(tk.post);
    var filled = i < shot.pos;
    var memory = fcMemory(state.tutor);
    if (memory) {
      /* from memory: an empty blank, no faint word. The word appears only once it is shot. */
      var mcls = 'sh-slot sh-mem' + (filled ? ' filled' : i === shot.pos ? ' active' : '');
      return esc(tk.pre) + '<span class="' + mcls + '" id="sh-s' + i + '" aria-label="' + (filled ? '' : 'blank') + '">' +
        (filled ? esc(tk.w) : '<span aria-hidden="true">' + '&nbsp;'.repeat(Math.max(2, Math.min(8, tk.w.length))) + '</span>') + '</span>' + esc(tk.post);
    }
    var cls = 'sh-slot sh-study' + (filled ? ' filled' : i === shot.pos ? ' active' : '');
    return esc(tk.pre) + '<span class="' + cls + '" id="sh-s' + i + '">' + esc(tk.w) + '</span>' + esc(tk.post);
  }).join(' ');
}

function shooterHeartsText(shot) {
  var html = '';
  var i;
  for (i = 0; i < shot.maxLives; i++) html += '<span class="sh-heart' + (i < shot.lives ? ' on' : '') + '">' + icon(i < shot.lives ? 'heart' : 'heartOff') + '</span>';
  return html;
}

/* After the answer in brief is over: every idea, with the sentence that was shot. */
function shooterSummaryHtml(session, question) {
  var b = session.brief;
  var rows = (question.keyPoints || []).map(function (p) {
    var got = b.hit.indexOf(p.id) >= 0;
    return '<li class="sh-sum' + (got ? ' got' : ' shown') + '"><span class="sh-sum-mark" aria-hidden="true">' + icon(got ? 'tick' : 'star') + '</span>' +
      '<span class="sh-sum-text"><b>' + esc(t(p.label)) + '</b> ' + esc(t(p.full)) + '</span></li>';
  }).join('');
  return '<div class="sh sh-over" id="sh"><ul class="sh-list">' + rows + '</ul>' +
    '<p class="sh-note is-on" id="sh-note" role="status">' + esc(ui('ideasLabel') + ': ' + b.hit.length + ' / ' + TVTExercise.briefTotal(question)) + '</p></div>';
}

/* ==========================================================================
   Flashcard study step (Answer in brief only). A Quizlet-style card shows the
   question and StudyBuddy's full answer. "Flip to play" turns it into the shooter
   in from-memory mode: blank slots, no look phase. After the run the card comes
   back with the missed words highlighted. "Practice with hints" is the Revise-style
   shooter as before.
   ========================================================================== */
/* Every question type is a deck card. The flip opens its game: fill-ups and choose -> quiz,
   answer in brief -> the shooter, everything else (true/false, match) -> read-along. */
function fcKind(question) {
  if (!question) return 'read';
  if (TVTExercise.isBrief(question)) return 'play';
  if (question.type === 'mcq' || question.type === 'fill') return 'quiz';
  return 'read';
}
function fcDeckOn(session, question) {
  if (!session || !question || TVTExercise.isBrief(question)) return false;
  var st = fcStage(session);
  return session.phase === 'ask' && (st === 'study' || st === 'read');
}
/* the answer as read-along segments: brief = its key ideas, others = the answer (plus why, for true/false) */
function fcAnswerText(question, lang) {
  var ans = (question.answer && (question.answer[lang] || question.answer.en || question.answer.ta)) || '';
  var opt = (question.options && question.options[question.correct]) || null;
  if (!ans && opt) ans = opt[lang] || opt.en || opt.ta || '';
  var prompt = (question.prompt && (question.prompt[lang] || question.prompt.en || question.prompt.ta)) || '';
  var type = question.type;
  if (type === 'mcq' && opt) return TVTExercise.letterOf(question.correct, lang) + ') ' + ans;
  if (type === 'fill') {
    var blanks = (prompt.match(/_{2,}/g) || []).length;
    if (!blanks) return prompt + ' ' + ans;
    var parts = blanks > 1 ? ans.split(/\s*\/\s*|\s*;\s*/) : [ans];
    var k = 0;
    return prompt.replace(/_{2,}/g, function () { var w = parts[k] != null ? parts[k] : parts[parts.length - 1]; k += 1; return w; });
  }
  if (type === 'match') return prompt.replace(/^[^:]*:\s*/, '') + ' \u2192 ' + ans;
  if (type === 'tf') return ans;
  return ans;
}
function fcSegments(question) {
  if (TVTExercise.isBrief(question)) return question.keyPoints || [];
  var acc = ((question.keyPoints || [])[0] || {}).accept || [];
  var full = { en: fcAnswerText(question, 'en'), ta: fcAnswerText(question, 'ta') };
  var segs = [{ id: 'ans', label: question.answer, full: full, accept: acc }];
  if (question.explain) segs.push({ id: 'why', label: question.explain, full: question.explain, accept: [] });
  return segs;
}
/* choose: the options with the right one marked (letter, text, tick) under the read-along words */
function fcOptionsBackHtml(question) {
  if (question.type !== 'mcq' && question.type !== 'tf') return '';
  var lang = state.lang === 'en' ? 'en' : 'ta';
  return '<ol class="fc-opts fc-opts-back' + (question.type === 'tf' ? ' is-tf' : '') + '">' + (question.options || []).map(function (o, i) {
    var badge = question.type === 'tf' ? (lang === 'en' ? (i === 0 ? 'T' : 'F') : (i === 0 ? '\u0B9A' : '\u0BA4')) : TVTExercise.letterOf(i, lang);
    var ok = i === question.correct;
    return '<li class="' + (ok ? 'is-right' : '') + '"><b aria-hidden="true">' + esc(badge) + '</b><span>' + esc(TVTExercise.optionLabel(question, i, state.lang)) + '</span>' +
      (ok ? '<i class="fc-tick" aria-hidden="true">' + icon('tick') + '</i><span class="sr-only"> ' + esc(lang === 'en' ? '(correct)' : '(\u0B9A\u0BB0\u0BBF\u0BAF\u0BBE\u0BA9\u0BA4\u0BC1)') + '</span>' : '') + '</li>';
  }).join('') + '</ol>';
}

function fcStage(session) {
  return (session && session.fc && session.fc.stage) || 'study';
}

function fcBriefs(session) {
  var loc = locateLesson(session.lessonId);
  var qs = loc ? tutorLesson(session, loc.lesson).questions : [];
  return qs.filter(function (q) { return TVTExercise.isBrief(q); });
}

function fcCardNumber(session, question) {
  var loc = locateLesson(session.lessonId);
  var qs = loc ? tutorLesson(session, loc.lesson).questions : [];
  var i = qs.indexOf(question);
  return { n: (i < 0 ? 0 : i) + 1, t: qs.length || 1 };
}

/* words of the whole answer, idea by idea, each marked got / missed / unseen */
function fcAnswerHtml(session, question, markMissed) {
  var b = session.brief || {};
  var mem = session.fc && session.fc.mem;
  return (question.keyPoints || []).map(function (p) {
    var toks = TVTShooter.tokens(t(p.full));
    var done = (b.hit || []).indexOf(p.id) >= 0;
    var shown = (b.tapped || []).indexOf(p.id) >= 0;
    var best = mem && mem[p.id] ? mem[p.id] : 0;
    return toks.map(function (tk, i) {
      var cls = 'fc-w';
      if (markMissed) {
        var got = done || i < best;
        cls += got ? ' got' : ' missed';
      }
      return esc(tk.pre) + '<span class="' + cls + '">' + esc(tk.w) + '</span>' + esc(tk.post);
    }).join(' ');
  }).join(' ');
}

function fcMissedCount(session, question) {
  var b = session.brief || {};
  var mem = (session.fc && session.fc.mem) || {};
  var n = 0;
  (question.keyPoints || []).forEach(function (p) {
    if ((b.hit || []).indexOf(p.id) >= 0) return;
    var len = TVTShooter.tokens(t(p.full)).length;
    n += Math.max(0, len - (mem[p.id] || 0));
  });
  return n;
}

/* One clean scroll for a long answer: fade cues at the top and bottom while there is more to read. */
function fcFadeSync(el) {
  var wrap = el.parentNode;
  if (!wrap) return;
  wrap.classList.toggle('is-more', el.scrollHeight - el.clientHeight - el.scrollTop > 4);
  wrap.classList.toggle('is-scrolled', el.scrollTop > 4);
}
function fcFadeSetup() {
  var el = document.getElementById('fc-a');
  if (!el) return;
  if (!el._fcFade) { el._fcFade = true; el.addEventListener('scroll', function () { fcFadeSync(el); }, { passive: true }); }
  fcFadeSync(el);
}

var FC_TXT = {
  en: { quiz: 'Flip to the quiz', readGo: 'Flip to read along', readDone: 'Done · next card', readAll: 'Well read!', tap: 'Tap to flip', read: 'Read the answer aloud', reveal: 'Show the answer', play: 'Play from memory', prev: 'Previous card', next: 'Next card', listen: 'Listen', seen: 'Answer seen' },
  ta: { quiz: 'வினாடி வினாவுக்குத் திருப்பு', readGo: 'சேர்ந்து படிக்கத் திருப்பு', readDone: 'முடிந்தது · அடுத்த அட்டை', readAll: 'நன்றாகப் படித்தீர்கள்!', tap: 'திருப்ப தட்டவும்', read: 'விடையைச் சத்தமாகப் படியுங்கள்', reveal: 'விடையைக் காட்டு', play: 'நினைவிலிருந்து விளையாடு', prev: 'முந்தைய அட்டை', next: 'அடுத்த அட்டை', listen: 'கேளுங்கள்', seen: 'விடை பார்த்தாச்சு' }
};
function fcTxt(key) { return FC_TXT[state.lang === 'en' ? 'en' : 'ta'][key]; }

/* The answer as words, each in its own span so the read-along can colour them one by one. */
function fcReadWordsHtml(session, question, markMissed) {
  var b = session.brief || {};
  var mem = session.fc && session.fc.mem;
  var n = 0;
  return fcSegments(question).map(function (p) {
    var toks = TVTShooter.tokens(t(p.full));
    var done = (b.hit || []).indexOf(p.id) >= 0;
    var best = mem && mem[p.id] ? mem[p.id] : 0;
    return toks.map(function (tk, i) {
      var cls = 'fc-w';
      if (markMissed) cls += (done || i < best) ? ' got' : ' missed';
      var out = esc(tk.pre) + '<span class="' + cls + '" data-rw="' + (n++) + '">' + esc(tk.w) + '</span>' + esc(tk.post);
      return out;
    }).join(' ');
  }).join(' ');
}

/* the front: only the question. Choose shows A-D, true/false shows True and False, a fill-up shows its blank as a line */
function fcFrontHtml(question) {
  var lang = state.lang === 'en' ? 'en' : 'ta';
  var text = t(question.prompt);
  var q;
  if (question.type === 'fill' || /_{2,}/.test(text)) {
    q = text.split(/_{2,}/).map(esc).join('<span class="fc-blank" aria-label="' + esc(lang === 'en' ? 'blank' : 'கோடிட்ட இடம்') + '"></span>');
  } else {
    q = esc(text);
  }
  var opts = '';
  if (question.type === 'mcq' || question.type === 'tf') {
    opts = '<ol class="fc-opts' + (question.type === 'tf' ? ' is-tf' : '') + '">' + (question.options || []).map(function (o, i) {
      var badge = question.type === 'tf' ? (lang === 'en' ? (i === 0 ? 'T' : 'F') : (i === 0 ? 'ச' : 'த')) : TVTExercise.letterOf(i, lang);
      return '<li><b aria-hidden="true">' + esc(badge) + '</b><span>' + esc(TVTExercise.optionLabel(question, i, state.lang)) + '</span></li>';
    }).join('') + '</ol>';
  }
  return '<div class="fc-front-in"><p class="fc-q">' + q + '</p>' + opts + '</div>';
}

function flashcardHtml(session, question) {
  var fc = session.fc;
  var result = fc.stage === 'result';
  var back = result || !!fc.back;
  var seen = result || !!fc.seen;
  var num = fcCardNumber(session, question);
  var pct = Math.round(num.n / num.t * 100);
  var missed = result ? fcMissedCount(session, question) : 0;
  var flipAttr = result || fc.stage === 'read' ? '' : ' data-action="fc-turn"';
  var listen = '<button type="button" class="fc-listen" data-action="fc-listen" aria-label="' + esc(ui('fcListen')) + '" title="' + esc(ui('fcListen')) + '">' + icon('speaker') + '</button>';
  var front = '<div class="fc-face fc-front" aria-hidden="' + (back ? 'true' : 'false') + '">' +
    '<div class="fc-head"><p class="fc-kicker">' + esc(ui('fcQuestion')) + '</p>' + listen + '</div>' +
    '<div class="fc-front-body">' + fcFrontHtml(question) + '</div>' +
    '<p class="fc-tap">' + icon('hand') + '<span>' + esc(fcTxt('tap')) + '</span></p></div>';
  var backFace = '<div class="fc-face fc-back" aria-hidden="' + (back ? 'false' : 'true') + '">' +
    '<div class="fc-head"><p class="fc-kicker">' + esc(result ? ui('fcResultTitle') : ui('fcAnswer')) + '</p>' + listen + '</div>' +
    '<p class="fc-q fc-q-small">' + esc(t(question.prompt)) + '</p>' +
    '<div class="fc-a-wrap" id="fc-a-wrap"><p class="fc-a" id="fc-a">' + fcReadWordsHtml(session, question, result) + '</p>' + (TVTExercise.isBrief(question) ? '' : fcOptionsBackHtml(question)) + '</div>' +
    (result ? '<p class="fc-status ' + (missed ? 'has-miss' : 'all-got') + '">' + esc(missed ? ui('fcMissed') : ui('fcAllGot')) + '</p>'
      : '<p class="fc-read" id="fc-read" role="status">' + esc(fcTxt('read')) + ' <b id="fc-read-n"></b></p>') +
    '</div>';
  var actions;
  var brief = TVTExercise.isBrief(question);
  var kind = fcKind(question);
  var reading = fc.stage === 'read';
  if (!brief) {
    var go = '<button type="button" class="fc-btn fc-primary fc-flip" data-action="fc-launch">' + icon(kind === 'quiz' ? 'play' : 'book') + '<span>' + esc(fcTxt(kind === 'quiz' ? 'quiz' : 'readGo')) + '</span></button>';
    var eye = '<button type="button" class="fc-eye" data-action="fc-reveal" aria-label="' + esc(fcTxt('reveal')) + '" title="' + esc(fcTxt('reveal')) + '">' + icon('eye') + '</button>';
    if (reading) actions = '<button type="button" class="fc-btn fc-primary" data-action="fc-readdone">' + esc(fcTxt('readDone')) + '</button>';
    else actions = (back ? '' : eye) + go;
  } else if (result) {
    actions = '<button type="button" class="fc-btn fc-secondary" data-action="fc-study">' + esc(ui('fcBack')) + '</button>' +
      '<button type="button" class="fc-btn fc-secondary" data-action="fc-again">' + esc(ui('fcAgain')) + '</button>' +
      '<button type="button" class="fc-btn fc-primary" data-action="fc-next">' + esc(ui('fcNext')) + '</button>';
  } else if (seen) {
    actions = '<button type="button" class="fc-btn fc-primary fc-flip" data-action="fc-flip">' + icon('play') + '<span>' + esc(fcTxt('play')) + '</span></button>';
  } else {
    actions = '<button type="button" class="fc-eye" data-action="fc-reveal" aria-label="' + esc(fcTxt('reveal')) + '" title="' + esc(fcTxt('reveal')) + '">' + icon('eye') + '</button>';
  }
  var nav = num.t > 1 && !result
    ? '<button type="button" class="fc-nav" data-action="fc-prev" aria-label="' + esc(fcTxt('prev')) + '"' + (num.n <= 1 ? ' disabled' : '') + '>' + icon('back') + '</button>'
    : '';
  var navNext = num.t > 1 && !result
    ? '<button type="button" class="fc-nav" data-action="fc-nextcard" aria-label="' + esc(fcTxt('next')) + '"' + (num.n >= num.t ? ' disabled' : '') + '>' + icon('chevron') + '</button>'
    : '';
  return '<div class="fc fc-t-' + esc(question.type) + (fc.stage === 'read' ? ' is-reading' : '') + (result ? ' is-result' : '') + (back ? ' is-back' : ' is-front') + (fc.flipIn ? ' flip-in' : '') + '" id="fc">' +
    '<div class="fc-top"><span class="fc-count" id="fc-count">' + esc(ui('fcCard').replace('{n}', String(num.n)).replace('{t}', String(num.t))) + '</span>' +
    '<span class="fc-bar" aria-hidden="true"><i style="width:' + pct + '%"></i></span>' +
    '<span class="fc-frac" aria-hidden="true">' + num.n + '/' + num.t + '</span>' +
    '<span class="fc-voice" id="fc-voice" aria-hidden="true">' + icon('mic') + '<span class="fv-bars"><i></i><i></i><i></i><i></i><i></i></span></span></div>' +
    '<div class="fc-scene"><i class="fc-deck fc-deck-2" aria-hidden="true"></i><i class="fc-deck fc-deck-1" aria-hidden="true"></i>' +
    '<div class="fc-card' + (back ? ' is-back' : '') + (fc.turnAnim ? ' is-turning' : '') + '" id="fc-card"' + flipAttr + ' tabindex="0" role="button" aria-label="' + esc(back ? ui('fcQuestion') : ui('fcAnswer')) + '">' +
    front + backFace + '</div></div>' +
    '<div class="fc-actions">' + nav + '<div class="fc-main-action">' + actions + '</div>' + navNext + '</div>' +
    (result || !brief ? '' : '<button type="button" class="fc-link" data-action="fc-hints">' + esc(ui('fcHints')) + '</button>') +
    '</div>';
}

/* Turn the card over (front: the question, back: the answer). Saying "flip" on the front does the same. */
function fcTurn(showBack) {
  var session = state.tutor;
  if (!session || !fcLive() || fcStage(session) !== 'study') return;
  var tq = activeQuestion();
  if (tq && !TVTExercise.isBrief(tq) && showBack == null) { fcLaunch(); return; }
  var fc = fcEnsure(session);
  var want = showBack == null ? !fc.back : !!showBack;
  if (!!fc.back === want) return;
  fc.back = want;
  if (want) { fc.seen = true; fc.read = fc.read || { lit: {}, cur: {} }; }
  fc.turnAnim = true;
  render();
  setTimeout(function () { if (state.tutor && state.tutor.fc) state.tutor.fc.turnAnim = false; }, 600);
  /* the answer side listens for the read-along: open the mic now, not at the next 2 s watch tick */
  if (want) fcMicSoon();
}

/* Previous / next card among the Answer in brief questions of this run. */
function fcGoCard(delta) {
  var session = state.tutor;
  var question = activeQuestion();
  if (!session || !question || !fcLive() || fcStage(session) === 'result') return;
  if (!TVTExercise.isBrief(question)) { fcStep(delta); return; }
  var list = fcBriefs(session);
  var here = list.indexOf(question);
  var target = list[here + delta];
  if (!target) return;
  var qs = tutorLesson(session, locateLesson(session.lessonId).lesson).questions;
  var idx = qs.indexOf(target);
  if (idx < 0) return;
  if (state.tutorSpeaking) { state.speakGen += 1; TVTSpeech.cancel(); state.tutorSpeaking = false; }
  session.index = idx;
  session.fc = { stage: 'study', mode: 'memory', mem: {}, flipIn: false };
  session.brief = TVTExercise.briefNew();
  session.shot = shooterNew();
  session.briefOver = false;
  session.phase = 'ask';
  state.busy = false;
  render();
  fcMicSoon();
}

/* ---- Read-along on the answer side: spoken words light up, like StudyBuddy's Read aloud ---- */
function fcReadTokens(question) {
  var out = [];
  fcSegments(question).forEach(function (p) {
    TVTShooter.tokens(t(p.full)).forEach(function (tk) { out.push({ w: tk.w, point: p }); });
  });
  return out;
}

function fcReading() {
  var session = state.tutor;
  if (!fcLive() || !session) return false;
  var st = fcStage(session);
  return (st === 'study' && !!session.fc.back) || st === 'read';
}

function fcReadPaint() {
  var session = state.tutor;
  var question = activeQuestion();
  if (!session || !question || !session.fc || !session.fc.read) return;
  var r = session.fc.read;
  var spans = document.querySelectorAll('#fc-a [data-rw]');
  var last = -1;
  var i;
  for (i = 0; i < spans.length; i++) {
    var on = !!r.lit[i];
    spans[i].classList.toggle('is-read', on);
    if (on) last = i;
  }
  var cur = r.pos || 0;
  for (i = 0; i < spans.length; i++) spans[i].classList.toggle('is-now', i === cur && cur < spans.length);
  var n = document.getElementById('fc-read-n');
  if (n) n.textContent = Object.keys(r.lit).length + '/' + spans.length;
  var focus = spans[Math.min(cur, spans.length - 1)] || (last >= 0 ? spans[last] : null);
  var box = document.getElementById('fc-a');
  if (focus && box && box.scrollHeight > box.clientHeight + 2) {
    var top = focus.offsetTop - box.offsetTop;
    if (top < box.scrollTop || top + focus.offsetHeight > box.scrollTop + box.clientHeight - 8) {
      box.scrollTop = Math.max(0, top - box.clientHeight / 3);
      fcFadeSync(box);
    }
  }
}

/* One recognition row (interim or final). Each row keeps its own cursor in heard words, like the shooter. */
function fcReadFeed(text, key, isFinal, alts) {
  var session = state.tutor;
  var question = activeQuestion();
  if (!session || !question || !fcReading()) return;
  var fc = session.fc;
  var r = fc.read || (fc.read = { lit: {}, cur: {} });
  var toks = fcReadTokens(question);
  var words = toks.map(function (x) { return { w: x.w }; });
  var pos = r.pos || 0;
  var from = r.cur[key] || 0;
  var best = null;
  /* build ac1: the last heard word counts once it is final, followed by a later word, or unchanged across 2 interim updates */
  var tail = TVTShooter.tailWord(text);
  r.tail = r.tail || {};
  var prevTail = r.tail[key];
  var stable = !!(prevTail && prevTail.w === tail && tail);
  r.tail[key] = { w: tail };
  if (isFinal) delete r.tail[key];
  var tries = [text].concat(alts || []);
  tries.forEach(function (tx) {
    /* small lookahead: a skipped or misheard word is caught up when the next words are read */
    for (var look = 0; look <= 2 && pos + look < words.length; look++) {
      var res = TVTShooter.listen(tx, from, words, pos + look, toks[pos + look].point, isFinal, true, stable);
      if (res.hits > 0) {
        var gained = res.pos - pos;
        if (!best || gained > best.gained) best = { res: res, gained: gained, from: pos + look };
        break;
      }
      if (look === 0 && !best) best = { res: res, gained: 0, from: pos };
    }
  });
  if (!best) return;
  r.cur[key] = best.res.used;
  if (best.gained > 0) {
    for (var k = pos; k < best.res.pos; k++) r.lit[k] = true;
    r.pos = best.res.pos;
  }
  if (isFinal) delete r.cur[key];
  fcReadPaint();
  if (fcStage(session) === 'read' && words.length && Object.keys(r.lit).length >= words.length && !r.doneAt) {
    r.doneAt = Date.now();
    var note = document.getElementById('fc-read');
    if (note) note.textContent = fcTxt('readAll');
    setTimeout(function () { if (state.tutor === session && activeQuestion() === question) fcReadDone(); }, 900);
  }
}

function fcReadRows(rows) {
  (rows || []).forEach(function (row, idx) {
    if (row.wasSpeaking || state.tutorSpeaking) return;
    var alts = row.alternatives || [];
    if (!String(alts[0] || '').trim()) return;
    fcReadFeed(alts[0], 'r' + idx, !!row.isFinal, alts.slice(1));
  });
}

/* Listen (text to speech) highlights along too: words are timed by their length while the tutor reads. */
function fcReadTtsStart(text) {
  fcReadTtsStop();
  var session = state.tutor;
  var question = activeQuestion();
  if (!session || !question || !fcReading()) return;
  var toks = fcReadTokens(question);
  var total = toks.reduce(function (n, x) { return n + String(x.w).length + 1; }, 0) || 1;
  var ms = Math.max(2500, total * 75);
  var start = Date.now();
  var r = session.fc.read || (session.fc.read = { lit: {}, cur: {} });
  state.fcTts = setInterval(function () {
    if (!fcReading()) { fcReadTtsStop(); return; }
    var frac = Math.min(1, (Date.now() - start) / ms);
    var upto = Math.round(frac * toks.length);
    for (var k = 0; k < upto; k++) r.lit[k] = true;
    r.pos = Math.max(r.pos || 0, upto);
    fcReadPaint();
    if (frac >= 1) fcReadTtsStop();
  }, 180);
}
function fcReadTtsStop() {
  if (state.fcTts) { clearInterval(state.fcTts); state.fcTts = 0; }
}

function fcEnsure(session) {
  if (!session.fc) session.fc = { stage: 'study', mode: 'memory', mem: {}, flipIn: false };
  return session.fc;
}

function fcListenAloud(session, question) {
  var parts = { ta: '', en: '' };
  var lang = state.lang === 'en' ? 'en' : 'ta';
  parts[lang] = t(question.prompt) + '. ' + t(question.answer);
  state.speakGen += 1;
  releaseRecognizer().then(function () {
    if (!fcLive()) return;
    fcReadTtsStart(parts[lang]);
    return say(parts, {}).then(function () { fcReadTtsStop(); fcMicSoon(); });
  });
}

/* the mic listens on the card for "flip" / "ready" */
var fcMicSoonTries = 0;
function fcMicSoon() {
  setTimeout(function () {
    if (!fcLive()) return;
    /* render() has just asked the old recognizer to stop; it reports "running" until it ends (up to ~0.8 s).
       Wait for that instead of giving up, or the read-along stays deaf until the 2 s watch tick. */
    if (state.recRunning && !state.holding && !state.tutorSpeaking) {
      fcMicSoonTries = (fcMicSoonTries || 0) + 1;
      if (fcMicSoonTries < 12) setTimeout(fcMicSoon, 100);
      return;
    }
    fcMicSoonTries = 0;
    if (state.tutorSpeaking || state.holding || state.recRunning || state.busy || state.capture || state.starting) return;
    state.userDone = false;
    openMicOrPulse({});
  }, 300);
}

function fcLive() {
  var session = state.tutor;
  if (state.view !== 'tutor' || !session || session.phase !== 'ask' || session.briefOver) return false;
  var q = activeQuestion();
  if (!q || !document.getElementById('fc')) return false;
  if (!TVTExercise.isBrief(q)) return fcDeckOn(session, q);
  return fcStage(session) !== 'play';
}

var fcWatchTimer = 0;
function fcWatch() {
  if (fcWatchTimer) clearTimeout(fcWatchTimer);
  fcWatchTimer = 0;
  if (!fcLive()) return;
  fcWatchTimer = setTimeout(function () {
    fcWatchTimer = 0;
    if (!fcLive()) return;
    if (!state.tutorSpeaking && !state.holding && !state.recRunning && !state.busy && !state.capture && !state.starting && !state.micDenied) {
      state.userDone = false;
      openMicOrPulse({});
    }
    fcWatch();
  }, 2000);
}

/* a spoken "flip" / "ready" on the card flips it; on the result card "next" goes on */
function fcHearVoice(text) {
  if (!fcLive()) return false;
  var stage = fcStage(state.tutor);
  var q = activeQuestion();
  if (q && !TVTExercise.isBrief(q) && stage === 'study' && fcHeardFlip(text)) { fcLaunch(); return true; }
  if (stage === 'study' && !state.tutor.fc.back && fcHeardFlip(text)) { fcTurn(true); return true; }
  /* build w: "next" / "previous" move between cards while the card's mic is listening (never graded) */
  if (stage === 'study') {
    var mv = fcHeardMove(text);
    if (mv) { fcGoCard(mv); return true; }
  }
  if (stage === 'study' && state.tutor.fc.back) { fcReadFeed(text, 'whole' + Date.now(), true, null); return true; }
  if (stage === 'result' && /\bnext\b|அடுத்து/i.test(String(text || ''))) { fcNext(); return true; }
  return true;
}

/* next card = skip this one (it counts as not answered); previous card = do the last one again */
function fcStep(delta) {
  var session = state.tutor;
  if (!session) return;
  if (delta > 0) { onNext(); return; }
  if (session.index <= 0) return;
  if (state.tutorSpeaking) { state.speakGen += 1; TVTSpeech.cancel(); state.tutorSpeaking = false; }
  stopListening();
  session.results.length = Math.min(session.results.length, session.index - 1);
  session.index = session.results.length;
  session.attempt = 0;
  session.explained = false;
  session.matchedIds = [];
  session.hintUsed = false;
  session.hintOpen = false;
  session.phase = 'ask';
  session.last = null;
  session.note = '';
  askCurrentQuestion();
}

/* flip a deck card into its game */
function fcLaunch() {
  var session = state.tutor;
  var question = activeQuestion();
  if (!session || !question || session.phase !== 'ask') return;
  if (TVTExercise.isBrief(question)) { fcFlipToPlay('memory'); return; }
  var fc = fcEnsure(session);
  if (state.tutorSpeaking) { state.speakGen += 1; TVTSpeech.cancel(); state.tutorSpeaking = false; state.prearmed = false; }
  if (fcKind(question) === 'quiz') {
    fc.stage = 'quiz';
    fc.back = false;
    render();
    fcQuizMicSoon(0);
    return;
  }
  fc.stage = 'read';
  fc.back = true;
  fc.seen = true;
  fc.read = { lit: {}, cur: {} };
  fc.turnAnim = !SH_REDUCED;
  render();
  setTimeout(function () { if (state.tutor && state.tutor.fc) state.tutor.fc.turnAnim = false; }, 600);
  fcMicSoon();
}

/* the question was read on the card: open the mic for the quiz straight away */
function fcQuizMicSoon(tries) {
  setTimeout(function () {
    var session = state.tutor;
    if (state.view !== 'tutor' || !session || fcStage(session) !== 'quiz' || session.phase !== 'ask') return;
    if (state.recRunning && !state.holding && !state.tutorSpeaking && tries < 12) { fcQuizMicSoon(tries + 1); return; }
    if (state.tutorSpeaking || state.holding || state.recRunning || state.busy || state.capture || state.starting) return;
    state.userDone = false;
    openMicOrPulse({});
  }, tries ? 100 : 300);
}

/* an answer said on the front of a quiz card (not "flip"): turn the card into the quiz in place, without a
   re-render (that would drop the recognizer mid-word), so this same result is graded at once */
function fcQuizFromFront(text) {
  var session = state.tutor;
  var question = activeQuestion();
  if (!session || !question || TVTExercise.isBrief(question) || fcStage(session) !== 'study') return false;
  if (!String(text || '').trim() || fcHeardFlip(text)) return false;
  /* true/false and match cards flip to read-along, but a spoken option is still taken as the answer */
  if (fcKind(question) !== 'quiz') {
    var m = null;
    try { m = TVTExercise.matchOption(question, text); } catch (err) { m = null; }
    if (!m || m.index < 0) return false;
  }
  var fc = fcEnsure(session);
  fc.stage = 'quiz';
  fc.back = false;
  fc.quiet = true;
  var sec = document.querySelector('.lesson.is-study');
  if (sec) sec.classList.remove('is-study');
  var cue = document.querySelector('.q-row.is-cue');
  if (cue) cue.classList.remove('is-cue');
  var qt = document.querySelector('.q-row .q-text');
  if (qt) qt.textContent = t(question.prompt);
  var card = document.getElementById('fc');
  if (card) {
    var holder = document.createElement('div');
    holder.innerHTML = exerciseHtml(session, question);
    while (holder.firstChild) card.parentNode.insertBefore(holder.firstChild, card);
    card.parentNode.removeChild(card);
  }
  return true;
}

/* read-along finished (or Done): this card counts as studied with the answer shown, then the next card */
function fcReadDone() {
  var session = state.tutor;
  var question = activeQuestion();
  if (!session || !question || fcStage(session) !== 'read') return;
  if (session.results.length === session.index) {
    session.results.push({ stars: 1, raw: '', read: true, matchedIds: [], missedIds: ['ans'] });
  }
  session.fc.stage = 'study';
  onNext();
}

/* the deck card flipped into its game (shooter now; quiz / read-along for the other types) */
function fcInGame() {
  var s = state.tutor;
  if (!s || !s.fc || s.briefOver) return false;
  var st = s.fc.stage;
  return st === 'play' || st === 'quiz' || st === 'read';
}

/* Back from the game: the same card, front up, in the deck */
function fcBackToDeck() {
  var session = state.tutor;
  if (!session || !session.fc) return;
  if (state.tutorSpeaking) { state.speakGen += 1; TVTSpeech.cancel(); state.tutorSpeaking = false; }
  stopListening();
  if (typeof shooterStop === 'function') shooterStop();
  var q = activeQuestion();
  if (q && TVTExercise.isBrief(q)) fcResetRun(session);
  session.fc.stage = 'study';
  session.fc.back = false;
  session.fc.flipIn = false;
  session.fc.flipping = false;
  render();
  fcMicSoon();
}

function fcResetRun(session) {
  session.brief = TVTExercise.briefNew();
  session.shot = shooterNew();
  session.briefOver = false;
  session.fc.mem = {};
  session.fc.pending = null;
}

function fcFlipToPlay(mode, instant) {
  var session = state.tutor;
  var question = activeQuestion();
  if (!session || !question || !TVTExercise.isBrief(question) || session.phase !== 'ask') return;
  var fc = fcEnsure(session);
  if (fc.stage === 'play' || fc.flipping) return;
  var card = document.getElementById('fc-card');
  if (!instant && !SH_REDUCED && card) {
    /* 3D: the card turns edge-on, then the shooter turns in from the other side */
    fc.flipping = true;
    card.classList.add('is-flipping');
    setTimeout(function () { fc.flipping = false; fcFlipToPlay(mode, true); }, 320);
    return;
  }
  fc.mode = mode === 'hints' ? 'hints' : 'memory';
  fc.stage = 'play';
  fc.flipIn = false;
  if (state.tutorSpeaking) { state.speakGen += 1; TVTSpeech.cancel(); state.tutorSpeaking = false; state.prearmed = false; }
  fcResetRun(session);
  if (fc.mode === 'memory') session.shot.phase = 'play';
  session.fcAnim = !SH_REDUCED;
  render();
  fcShooterMicSoon();
}

/* the render drops the mic: open it again at once so the first words said after the flip are heard */
function fcShooterMicSoon() {
  setTimeout(function () {
    if (!shooterLive() || state.tutorSpeaking || state.busy || state.finalizing) return;
    if (state.recRunning || state.holding || state.capture || state.starting) return;
    state.userDone = false;
    openMicOrPulse({});
  }, 120);
}

function fcShowCard(stage) {
  var session = state.tutor;
  if (!session) return;
  var fc = fcEnsure(session);
  fc.stage = stage;
  fc.flipIn = !SH_REDUCED;
  fc.flipping = false;
  render();
  fcMicSoon();
}

function fcNext() {
  var session = state.tutor;
  var question = activeQuestion();
  if (!session || !question || !session.fc || !session.fc.pending || session.phase !== 'ask') return;
  var pend = session.fc.pending;
  session.fc.pending = null;
  if (state.tutorSpeaking) { state.speakGen += 1; TVTSpeech.cancel(); state.tutorSpeaking = false; }
  releaseRecognizer().then(function () {
    if (state.view !== 'tutor' || state.tutor !== session || activeQuestion() !== question) return;
    session.briefShown = session.brief.hit.slice();
    var go = briefFinish(question, pend.transcript, pend.speech, pend.kind);
    render();
    go();
  });
}

/* from-memory run is over: remember how far each idea got, show the result card */
function fcRecordMemory(session, question) {
  var fc = fcEnsure(session);
  fc.mem = fc.mem || {};
  var shot = session.shot || {};
  var b = session.brief || {};
  (question.keyPoints || []).forEach(function (p) {
    var best = (shot.bestPos && shot.bestPos[p.id]) || 0;
    if ((b.hit || []).indexOf(p.id) >= 0) best = TVTShooter.tokens(t(p.full)).length;
    fc.mem[p.id] = Math.max(fc.mem[p.id] || 0, best);
  });
}

var FC_FLIP_WORDS = /\b(flip|ready|flips|flipped|turn|turn over|turnover|show answer|show the answer|show answer|show the answer)\b|^\s*(the )?answer\s*$|திருப்பு|திருப்புங்கள்|பதில்|ரெடி|தயார்|ஃபிளிப்/i;
/* build w: card moves said to the card's own mic. "back" only counts on its own, so an answer is never taken for it. */
/* build ac3: "next", "previous" and "repeat" said on their own (a whole short utterance, never inside an answer) move the
   lesson instead of being graded. "next" inside a longer sentence is just part of the answer. */
function lessonVoiceMove(text) {
  var t = String(text || '').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (!t || t.split(' ').length > 3) return '';
  if (/^(please )?(next|next question|next one|next card|skip|skip it|skip this|go next|go to next|next please|next question please|\u0B85\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BA4\u0BC1|\u0B85\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4\u0BC1|\u0B85\u0B9F\u0BC1\u0BA4\u0BCD\u0BA4 \u0B95\u0BC7\u0BB3\u0BCD\u0BB5\u0BBF|adutha|aduthathu|aduthu|adutha kelvi|adutha question)$/.test(t)) return 'next';
  if (/^(previous|previous question|previous one|previous card|go back|back|go previous|\u0BAE\u0BC1\u0BA8\u0BCD\u0BA4\u0BC8\u0BAF|\u0BAE\u0BC1\u0BA8\u0BCD\u0BA4\u0BC8\u0BAF \u0B95\u0BC7\u0BB3\u0BCD\u0BB5\u0BBF|\u0BAA\u0BBF\u0BA9\u0BCD\u0BA9\u0BBE\u0BB2\u0BCD|mundhaiya|munthaiya|pinnadi)$/.test(t)) return 'prev';
  if (/^(repeat|repeat it|repeat question|repeat the question|again|say again|say it again|read again|read it again|\u0BAE\u0BC0\u0BA3\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD|\u0BAE\u0BB1\u0BC1\u0BAA\u0B9F\u0BBF|meendum|marubadi|marupadi)$/.test(t)) return 'repeat';
  return '';
}
function lessonVoiceMoveDo(mv) {
  var session = state.tutor;
  if (!session) return false;
  if (Date.now() - (state.voiceMoveAt || 0) < 1500) return true; /* one move per utterance */
  state.voiceMoveAt = Date.now();
  state.draftAnswer = ''; state.finals = []; state.alternatives = []; state.interimOnly = ''; state.accumulated = '';
  var lesson = tutorLesson(session, locateLesson(session.lessonId).lesson);
  if (mv === 'next') {
    var last = session.index >= lesson.questions.length - 1;
    if (last) { try { state.tutorSpeaking = false; TVTSpeech.speak({ en: 'That was the last question. Here are your results.', ta: ui('recap'), lang: state.lang }); } catch (err) { /* text only */ } }
    onNext();
  } else if (mv === 'prev') { fcStep(-1); }
  else if (mv === 'repeat') { var q = activeQuestion(); if (q) speakQuestion(q); }
  return true;
}
function fcHeardMove(text) {
  var t = String(text || '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
  if (!t || t.split(' ').length > 4) return 0;
  if (lessonVoiceMove(t) === 'next' || /\b(next|next card)\b|அடுத்து|அடுத்தது|அடுத்த/.test(t)) return 1;
  if (/\b(previous|prev|previous card)\b|முந்தைய|முந்தையது|முன்னைய|முந்தின/.test(t)) return -1;
  if (/^(go )?back$|^பின்னால்$/.test(t)) return -1;
  return 0;
}
function fcHeardFlip(text) {
  return FC_FLIP_WORDS.test(String(text || ''));
}

function briefFieldHtml(session, question) {
  var b = session.brief || (session.brief = TVTExercise.briefNew());
  var shot = session.shot || (session.shot = shooterNew());
  var fc = fcEnsure(session);
  if (session.briefOver) return shooterSummaryHtml(session, question);
  if (fc.stage !== 'play') return flashcardHtml(session, question);
  var bite = shooterBite(session, question);
  if (!bite) return shooterSummaryHtml(session, question);
  var total = TVTExercise.briefTotal(question);
  var look = shot.phase === 'look' && fc.mode !== 'memory';
  var animCls = session.fcAnim ? ' fc-in' : '';
  session.fcAnim = false;
  return '<div class="sh' + animCls + '" id="sh">' +
    '<div class="sh-head"><span class="sh-idea" id="sh-idea">' + esc(ui('shootIdea').replace('{n}', String(bite.index + 1)).replace('{t}', String(total))) + '<span class="sh-idea-label"> · ' + esc(t(bite.point.label)) + '</span></span>' +
    '<span class="sh-level" id="sh-level">' + esc(ui('shootLevel').replace('{n}', String(bite.index + 1))) + '</span>' +
    '<span class="sh-count" id="sh-count">' + shot.pos + '/' + bite.tokens.length + '</span>' +
    '<span class="sh-score" id="sh-score">' + shot.score + ' ×' + TVTShooter.mult(shot.combo) + '</span>' +
    '<span class="sh-hearts" id="sh-hearts" role="img" aria-label="' + esc(ui('shootHeartsLabel')) + '">' + shooterHeartsText(shot) + '</span></div>' +
    '<div class="sh-board' + (look ? ' is-look' : '') + '" id="sh-board">' + shooterBoardInner(bite, shot, look) + '</div>' +
    '<div class="sh-field" id="sh-field"><div class="sh-ship" id="sh-ship" aria-hidden="true">' + icon('rocket') + '</div></div>' +
    '<p class="sh-heard" id="sh-heard" aria-live="off">' + esc(ui('shootHeard')) + '</p>' +
    '<div class="sh-foot"><p class="sh-note" id="sh-note" role="status">' + esc(look ? ui('shootLook') : ui('shootPlay')) + '</p>' +
    '<button type="button" class="sh-go" id="sh-go" data-action="shoot-go"' + (look ? '' : ' hidden') + '>' + esc(ui('shootGo')) + '</button></div></div>';
}

function exerciseHtml(session, question) {
  if (fcDeckOn(session, question)) { fcEnsure(session); return flashcardHtml(session, question); }
  if (TVTExercise.isOptionType(question)) return optionsHtml(session, question);
  if (TVTExercise.isBrief(question)) return briefFieldHtml(session, question);
  return '';
}

function shooterStop() {
  if (!SH) return;
  shGen += 1;
  if (SH.raf) { try { cancelAnimationFrame(SH.raf); } catch (err) { /* gone */ } }
  (SH.timers || []).forEach(function (id) { clearTimeout(id); });
  SH = null;
}

function shLater(fn, ms) {
  var run = SH;
  if (!run) return;
  var gen = shGen;
  run.timers.push(setTimeout(function () {
    if (!SH || SH !== run || gen !== shGen) return;
    fn();
  }, ms));
}

function shooterLive() {
  var session = state.tutor;
  if (state.view !== 'tutor' || !session || !SH || SH.session !== session || session.briefOver) return false;
  var q = activeQuestion();
  return !!(q && q === SH.question && TVTExercise.isBrief(q) && session.phase === 'ask');
}

function shooterBoot() {
  shooterStop();
  var session = state.tutor;
  if (state.view !== 'tutor' || !session) return;
  var question = activeQuestion();
  if (!question || !TVTExercise.isBrief(question) || session.briefOver || session.phase === 'feedback') return;
  var field = document.getElementById('sh-field');
  if (!field) return;
  SH = { session: session, question: question, field: field, rocks: [], raf: 0, last: 0, timers: [], voiceHits: 0, spare: [], lanes: [], t0: 0 };
  shGen += 1;
  var shot = session.shot || (session.shot = shooterNew());
  var bite = shooterBite(session, question);
  if (!bite) return;
  SH.bite = bite;
  if (!shot.lives) { shot.maxLives = TVTShooter.lives(bite.tokens.length); shot.lives = shot.maxLives; }
  shooterPaintHearts();
  /* the words are measured to fit their lane: measure again once the web fonts have arrived (a quick flip from the card can beat them) */
  if (document.fonts && document.fonts.status !== 'loaded' && document.fonts.ready) document.fonts.ready.then(function () { shooterRelayout(); });
  if (shot.phase === 'look') shooterLookTimer();
  else { shLater(shooterWave, 150); shooterMicWatch(); }
}

function shooterLookTimer() {
  /* the look lasts ~1.8 s after the tutor has stopped talking (the Shoot button, or the first words said, start play at once) */
  var waited = 0;
  var wait = function () {
    if (state.tutorSpeaking && waited < 15000) { waited += 250; shLater(wait, 250); return; }
    shLater(shooterGo, 1800);
  };
  wait();
}

/* the look is over: the blanks show and the words start to fall. The tutor stops talking, the mic is on. */
function shooterGo() {
  if (!SH) return;
  var shot = SH.session.shot;
  if (shot.phase !== 'look') return;
  shot.phase = 'play';
  shooterPaintBoard();
  var go = document.getElementById('sh-go');
  if (go) go.hidden = true;
  var note = document.getElementById('sh-note');
  if (note) note.textContent = ui('shootPlay');
  shooterSfx('launch');
  if (state.tutorSpeaking) {
    state.speakGen += 1;
    TVTSpeech.cancel();
    state.tutorSpeaking = false;
    state.prearmed = false;
  }
  shLater(shooterWave, 250);
  shooterMicWatch();
}

/* The mic stays on during play with no button press: open it now, and again whenever it has dropped. */
function shooterEnsureMic() {
  if (!shooterLive() || SH.session.shot.phase !== 'play') return;
  if (state.tutorSpeaking || state.busy || state.finalizing) return;
  if (state.recRunning || state.holding || state.capture || state.starting) return;
  noteStt('shooter: mic was off during play, opening');
  state.userDone = false;
  openMicOrPulse({});
}

function shooterMicWatch() {
  if (!SH || SH.watching) return;
  SH.watching = true;
  var tick = function () {
    if (!SH) return;
    if (SH.session.shot.phase === 'play') shooterEnsureMic();
    shLater(tick, 1500);
  };
  shLater(tick, 600);
}

function shooterPaintBoard(force) {
  var board = document.getElementById('sh-board');
  if (!board || !SH) return;
  var shot = SH.session.shot;
  var look = shot.phase === 'look' && !fcMemory(SH.session);
  if (force) look = true;
  board.classList.toggle('is-look', look);
  board.innerHTML = shooterBoardInner(SH.bite, shot, look);
  var active = document.getElementById('sh-s' + shot.pos);
  if (active && active.scrollIntoView && !look) { try { active.scrollIntoView({ block: 'nearest' }); } catch (err) { /* old browser */ } }
  var count = document.getElementById('sh-count');
  if (count) count.textContent = shot.pos + '/' + SH.bite.tokens.length;
}

function shooterPaintHearts() {
  var el = document.getElementById('sh-hearts');
  if (el && SH) el.innerHTML = shooterHeartsText(SH.session.shot);
}

function shooterShuffle(list) {
  var a = list.slice();
  for (var i = a.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var x = a[i]; a[i] = a[j]; a[j] = x;
  }
  return a;
}

function shooterAddPill(word, ok, lane, y) {
  var W = SH.field.clientWidth || 320;
  var laneW = W / TVTShooter.LANES;
  var el = document.createElement('button');
  el.type = 'button';
  el.className = 'sh-pill';
  el.textContent = word;
  var rock = { el: el, ok: ok, w: word, y: y, speed: TVTShooter.speed(SH.session.shot.slow, SH.bite.index + 1), dead: false, lane: lane };
  el.style.transform = 'translate(-50%, ' + y + 'px)';
  el.addEventListener('pointerdown', function (ev) { ev.preventDefault(); shooterTap(rock); });
  el.addEventListener('click', function (ev) { if (ev.detail === 0) shooterTap(rock); });
  SH.field.appendChild(el);
  SH.rocks.push(rock);
  shooterPlacePill(rock);
  return rock;
}

/* Put a pill in the middle of its lane. A word wider than its lane is shrunk (never below 11px) and then wraps,
   so three lanes always fit, even long Tamil words. Called again when the screen size or orientation changes. */
function shooterPlacePill(rock) {
  var W = SH.field.clientWidth || 320;
  var laneW = W / TVTShooter.LANES;
  var el = rock.el;
  el.style.fontSize = '';
  el.style.maxWidth = Math.max(40, laneW - 6) + 'px';
  /* the pill's own width against the text it holds (scrollWidth misses the right padding on some pills) */
  /* fits when the pill is inside its lane AND the word itself is inside the pill (not clipped by the padding) */
  var fits = function () {
    var rg = document.createRange();
    rg.selectNodeContents(el);
    var textW = rg.getBoundingClientRect().width;
    var cs = getComputedStyle(el);
    var inner = el.clientWidth - (parseFloat(cs.paddingLeft) || 0) - (parseFloat(cs.paddingRight) || 0);
    /* 4px of slack: a Tamil weight that loads later draws the same word a little wider */
    return el.getBoundingClientRect().width <= laneW - 6 + 0.5 && textW <= inner - 4;
  };
  var base = parseFloat(getComputedStyle(el).fontSize) || 14;
  for (var i = 0; i < 14 && !fits() && base > 10; i++) {
    base = Math.max(10, base * 0.9);
    el.style.fontSize = base.toFixed(2) + 'px';
  }
  /* only a word that still does not fit at the smallest size wraps onto two lines */
  el.style.whiteSpace = fits() ? '' : 'normal';
  var half = el.offsetWidth / 2 + 3;
  var x = rock.lane * laneW + laneW / 2;
  el.style.left = Math.max(half, Math.min(W - half, x)) + 'px';
}

/* Screen size or orientation changed mid-game: lanes are recomputed from the new field width, the falling words
   keep their place as a share of the field height, so nothing is lost and nothing jumps to the rocket. */
/* A font that arrives mid-game (Tamil weights load on first use) changes word widths: place the pills again. */
if (typeof document !== 'undefined' && document.fonts && document.fonts.addEventListener) {
  document.fonts.addEventListener('loadingdone', function () { if (typeof SH !== 'undefined' && SH && SH.field) shooterRelayout(); });
}

function shooterRelayout() {
  if (!SH || !SH.field || !SH.field.isConnected) return;
  var H = SH.field.clientHeight || 1;
  SH.rocks.forEach(function (r) {
    if (SH.fieldH && SH.fieldH !== H) r.y = r.y * H / SH.fieldH;
    r.el.style.transform = 'translate(-50%, ' + r.y.toFixed(1) + 'px)';
    shooterPlacePill(r);
  });
  SH.fieldH = H;
}

var shResizeTimer = 0;
function shooterOnResize() {
  var vv = window.visualViewport;
  var h = vv && vv.height ? vv.height : window.innerHeight;
  document.documentElement.style.setProperty('--vvh', Math.round(h) + 'px');
  clearTimeout(shResizeTimer);
  shResizeTimer = setTimeout(shooterRelayout, 60);
}
if (typeof window !== 'undefined' && window.addEventListener) {
  window.addEventListener('resize', shooterOnResize);
  window.addEventListener('resize', fcFadeSetup);
  window.addEventListener('orientationchange', shooterOnResize);
  if (window.visualViewport) window.visualViewport.addEventListener('resize', shooterOnResize);
}

/* after a wrong shot a fresh wrong word falls in, so the right one is never alone */
function shooterTopUp() {
  var live = SH.rocks.filter(function (r) { return !r.dead; });
  var used = {};
  var lanes = {};
  live.forEach(function (r) { used[r.w] = true; lanes[r.lane] = true; });
  while (live.length < 3 && SH.spare.length) {
    var d = SH.spare.shift();
    if (used[d]) continue;
    var lane = [0, 1, 2].filter(function (l) { return !lanes[l]; })[0];
    var r = shooterAddPill(d, false, lane == null ? Math.floor(Math.random() * 3) : lane, -30);
    live.push(r); used[d] = true; lanes[r.lane] = true;
  }
}

function shooterWave() {
  if (!SH) return;
  var shot = SH.session.shot;
  if (shot.phase !== 'play') return;
  SH.rocks.forEach(function (r) { r.el.remove(); });
  SH.rocks = [];
  var bite = SH.bite.tokens;
  if (shot.pos >= bite.length) return;
  var target = bite[shot.pos];
  var decs = TVTShooter.decoys(bite, shot.pos, shooterWords(SH.question), 8);
  var n = Math.min(shot.slow ? 1 : TVTShooter.DECOYS, decs.length);
  SH.spare = decs.slice(n);
  var order = shooterShuffle([0, 1, 2]);
  var L = SH.lanes;
  if (L.length >= 2 && L[L.length - 1] === L[L.length - 2] && order[0] === L[L.length - 1]) order = [order[1], order[0], order[2]];
  L.push(order[0]);
  if (L.length > 4) L.shift();
  var ys = shooterShuffle([18, -34, -86]);
  shooterAddPill(target.w, true, order[0], ys[0] - 10);
  decs.slice(0, n).forEach(function (w, i) { shooterAddPill(w, false, order[i + 1], ys[i + 1] - 10); });
  SH.t0 = Date.now();
  if (!SH.raf) SH.raf = requestAnimationFrame(shooterTick);
}

function shooterTick(ts) {
  var run = SH;
  if (!run || !run.field.isConnected || state.tutor !== run.session) { if (run) run.raf = 0; return; }
  var dt = run.last ? Math.min(0.05, (ts - run.last) / 1000) : 0;
  run.last = ts;
  var H = run.field.clientHeight;
  if (run.fieldW !== run.field.clientWidth || run.fieldH !== H) {
    run.fieldW = run.field.clientWidth;
    shooterRelayout();
  }
  var k = H / SH_REF_H;
  var escaped = false;
  run.rocks.forEach(function (r) {
    if (r.dead) return;
    r.y += r.speed * k * dt;
    if (!r.ok && r.y > H) r.y = -40;
    if (r.ok && r.y > H - 56) escaped = true;
    r.el.style.transform = 'translate(-50%, ' + r.y.toFixed(1) + 'px)';
  });
  if (escaped) shooterMiss(null);
  if (SH === run) run.raf = requestAnimationFrame(shooterTick);
}

function shooterFloat(text, x, y, color) {
  var el = document.createElement('div');
  el.className = 'sh-float';
  el.textContent = text;
  el.style.color = color || '#fff';
  el.style.left = Math.max(4, x) + 'px';
  el.style.top = Math.max(4, y) + 'px';
  SH.field.appendChild(el);
  shooterTimed(el, 900);
}

/* StudyBuddy's sounds (pbSfx), the same tones; the zap rises with the combo. */
function shooterSfx(kind) {
  try {
    var ctx = uiAudio();
    if (!ctx) return;
    var now = ctx.currentTime;
    var combo = Math.min(state.tutor && state.tutor.shot ? state.tutor.shot.combo : 0, 12);
    var tone = function (freq, start, dur, type, endFreq, vol) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, now + start);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, now + start + dur);
      g.gain.setValueAtTime(vol || 0.12, now + start);
      g.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      o.connect(g); g.connect(ctx.destination);
      o.start(now + start); o.stop(now + start + dur + 0.02);
    };
    var arp = function (notes, gap, dur, type, vol) { notes.forEach(function (f, n) { tone(f, n * gap, dur, type, null, vol); }); };
    if (kind === 'zap') { tone(1200, 0, 0.12, 'square', 300, 0.05); tone(660 + combo * 45, 0.02, 0.12, 'sine', 990 + combo * 45, 0.12); }
    else if (kind === 'wrong') tone(220, 0, 0.3, 'sawtooth', 70, 0.12);
    else if (kind === 'slip') { tone(660, 0, 0.12, 'triangle', null, 0.1); tone(520, 0.12, 0.16, 'triangle', null, 0.1); }
    else if (kind === 'word') arp([523, 659, 784, 1047], 0.08, 0.18, 'triangle', 0.14);
    else if (kind === 'perfect') arp([523, 659, 784, 1047, 1319], 0.07, 0.22, 'triangle', 0.15);
    else if (kind === 'level') arp([440, 554, 659, 880], 0.06, 0.14, 'square', 0.05);
    else if (kind === 'launch') tone(150, 0, 0.4, 'sawtooth', 900, 0.05);
    else if (kind === 'bad') { tone(190, 0, 0.2, 'sawtooth', 55, 0.17); tone(130, 0.12, 0.34, 'square', 38, 0.11); tone(95, 0.3, 0.3, 'sawtooth', 40, 0.09); }
    else if (kind === 'great') arp([659, 784, 988, 1319, 1568], 0.05, 0.16, 'triangle', 0.15);
  } catch (err) { /* sound only */ }
}

var SH_REDUCED = (function () { try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (err) { return false; } })();
var SH_RIGHT_LINES = { 3: 'NICE!', 5: 'GREAT!', 8: 'ON FIRE!', 12: 'UNSTOPPABLE!', 16: 'LEGEND!' };
var SH_WRONG_LINES = ['Oops!', 'Not quite', 'Missed', 'Try again'];

function shooterTimed(el, ms) { setTimeout(function () { el.remove(); }, ms); }

function shooterBanner(text, color) {
  if (!SH) return;
  var el = document.createElement('div');
  el.className = 'sh-banner';
  el.textContent = text;
  el.style.color = color || '#FFD86B';
  SH.field.appendChild(el);
  shooterTimed(el, 1400);
}

function shooterBang(text, color, size) {
  if (!SH) return;
  var el = document.createElement('div');
  el.className = 'sh-bang';
  el.textContent = text;
  el.style.color = color;
  if (size) el.style.fontSize = size;
  SH.field.appendChild(el);
  shooterTimed(el, 1000);
}

function shooterRing(x, y, color) {
  if (!SH || SH_REDUCED) return;
  var el = document.createElement('div');
  el.className = 'sh-ring';
  el.style.left = x + 'px';
  el.style.top = y + 'px';
  el.style.borderColor = color;
  SH.field.appendChild(el);
  shooterTimed(el, 560);
}

function shooterBurst(x, y) {
  if (!SH) return;
  var cols = ['#f0c674', '#ffd86b', '#ff8fa3', '#b28dff'];
  var N = SH_REDUCED ? 4 : 10;
  for (var n = 0; n < N; n++) {
    var sp = document.createElement('div');
    sp.className = 'sh-spark';
    sp.style.left = x + 'px';
    sp.style.top = y + 'px';
    sp.style.background = cols[n % 4];
    SH.field.appendChild(sp);
    var a = n / N * Math.PI * 2;
    var d = 26 + Math.random() * 30;
    if (sp.animate) {
      var anim = sp.animate([
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + (Math.cos(a) * d).toFixed(1) + 'px),calc(-50% + ' + (Math.sin(a) * d).toFixed(1) + 'px)) scale(.3)', opacity: 0 }
      ], { duration: 500, easing: 'ease-out' });
      anim.onfinish = (function (el) { return function () { el.remove(); }; })(sp);
    } else shooterTimed(sp, 500);
  }
}

/* right word: ring + sparks, a cheer at 3, 5, 8, 12, 16 in a row (StudyBuddy pbFxRight) */
function shooterFxRight(x, y) {
  var shot = SH.session.shot;
  shot.streak = (shot.streak || 0) + 1;
  shooterRing(x, y, '#7CFFB2');
  shooterBurst(x, y);
  var line = SH_RIGHT_LINES[shot.streak];
  if (line) { shooterBang(line, '#7CFFB2', '34px'); shooterSfx('great'); }
  else if (shot.streak > 16 && shot.streak % 4 === 0) { shooterBang(shot.streak + ' IN A ROW!', '#FFD86B', '32px'); shooterSfx('great'); }
}

/* wrong shot: red flash, ring, shards, the field shakes (StudyBuddy pbFxWrong) */
function shooterFxWrong(x, y) {
  var host = SH.field;
  var shot = SH.session.shot;
  shot.streak = 0;
  shooterSfx('bad');
  var f = document.createElement('div');
  f.className = 'sh-redflash';
  host.appendChild(f);
  shooterTimed(f, 560);
  shooterBang(SH_WRONG_LINES[Math.floor(Math.random() * SH_WRONG_LINES.length)], '#FF5A5A');
  if (x == null) { x = host.clientWidth / 2; y = host.clientHeight * 0.6; }
  shooterRing(x, y, '#FF5A5A');
  if (SH_REDUCED) return;
  for (var n = 0; n < 12; n++) {
    var sh = document.createElement('div');
    sh.className = 'sh-shard';
    sh.style.left = x + 'px';
    sh.style.top = y + 'px';
    host.appendChild(sh);
    var a = Math.random() * Math.PI * 2;
    var d = 30 + Math.random() * 50;
    if (sh.animate) {
      var anim = sh.animate([
        { transform: 'translate(-50%,-50%) rotate(0)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + (Math.cos(a) * d).toFixed(1) + 'px),calc(-50% + ' + (Math.sin(a) * d + 20).toFixed(1) + 'px)) rotate(' + Math.round(Math.random() * 540) + 'deg)', opacity: 0 }
      ], { duration: 650, easing: 'ease-out' });
      anim.onfinish = (function (el) { return function () { el.remove(); }; })(sh);
    } else shooterTimed(sh, 650);
  }
  if (host.animate) {
    try { host.animate([{ transform: 'translate(0,0)' }, { transform: 'translate(-12px,4px)' }, { transform: 'translate(12px,-4px)' }, { transform: 'translate(-9px,2px)' }, { transform: 'translate(7px,0)' }, { transform: 'translate(0,0)' }], { duration: 420 }); } catch (err) { /* no animation */ }
  }
  var hearts = document.getElementById('sh-hearts');
  if (hearts && hearts.animate) {
    try { hearts.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.7)', filter: 'drop-shadow(0 0 6px #f33)' }, { transform: 'scale(.85)' }, { transform: 'scale(1)' }], { duration: 500 }); } catch (err) { /* no animation */ }
  }
}

function shooterPaintScore() {
  var el = document.getElementById('sh-score');
  if (!el || !SH) return;
  var shot = SH.session.shot;
  el.textContent = shot.score + ' ×' + TVTShooter.mult(shot.combo);
}


function shooterFireAt(rock) {
  var fr = SH.field.getBoundingClientRect();
  var pr = rock.el.getBoundingClientRect();
  var cx = pr.left - fr.left + pr.width / 2;
  var cy = pr.top - fr.top + pr.height / 2;
  var ship = document.getElementById('sh-ship');
  if (ship) ship.style.left = cx + 'px';
  var beam = document.createElement('div');
  beam.className = 'sh-beam';
  beam.style.left = cx + 'px';
  beam.style.top = (cy + 14) + 'px';
  beam.style.height = Math.max(0, SH.field.clientHeight - 44 - cy - 14) + 'px';
  SH.field.appendChild(beam);
  setTimeout(function () { beam.remove(); }, 260);
  return { x: cx, y: cy };
}

function shooterTap(rock) {
  if (!SH || rock.dead || state.busy) return;
  var shot = SH.session.shot;
  if (shot.phase !== 'play') return;
  var firstHalf = rock.y < SH.field.clientHeight / 2;
  var at = shooterFireAt(rock);
  rock.dead = true;
  if (rock.ok) {
    shot.combo += 1;
    shot.bestCombo = Math.max(shot.bestCombo, shot.combo);
    shooterSfx('zap');
    var pts = TVTShooter.points(shot.combo - 1, shot.wordMiss, firstHalf);
    shot.score += pts;
    shooterPaintScore();
    shooterFloat('+' + pts, at.x - 14, at.y - 10, '#7CFFB2');
    shooterFxRight(at.x, at.y);
    if (shot.combo > 0 && shot.combo % 8 === 0) shooterBanner(ui('shootCombo').replace('{n}', String(shot.combo)), '#FFB86B');
    rock.el.classList.add('is-pop');
    SH.rocks.forEach(function (r) { if (!r.dead) { r.dead = true; r.el.classList.add('is-fade'); } });
    shot.pos += 1;
    shot.wordMiss = false;
    shooterPaintBoard();
    if (shot.pos >= SH.bite.tokens.length) {
      shLater(shooterBiteDone, 300);
    } else {
      shLater(shooterWave, SH.voiceHits > 0 ? 15 : 200);
    }
  } else {
    rock.el.classList.add('is-bad');
    shooterFloat('✗', at.x - 6, at.y - 10, '#FF7B7B');
    shooterMiss(rock, at);
  }
}

/* A miss costs a heart and reveals nothing. A wrong word just pops; the right word reaching the ship starts that word again. */
function shooterMiss(wrong, at) {
  if (!SH) return;
  var shot = SH.session.shot;
  if (shot.phase !== 'play') return;
  shot.combo = 0;
  shot.lives -= 1;
  shot.anyMiss = true;
  shot.wordMiss = true;
  shooterPaintHearts();
  if (!wrong) {
    var ok = SH.rocks.filter(function (r) { return r.ok && !r.dead; })[0];
    var fr = SH.field.getBoundingClientRect();
    if (ok) { var pr = ok.el.getBoundingClientRect(); at = { x: pr.left - fr.left + pr.width / 2, y: pr.top - fr.top + pr.height / 2 }; }
  }
  shooterFxWrong(at ? at.x : null, at ? at.y : null);
  if (shot.lives <= 0) { shooterOut(); return; }
  if (wrong) { shooterTopUp(); return; }
  SH.rocks.forEach(function (r) { if (!r.dead) { r.dead = true; r.el.classList.add('is-fade'); } });
  shLater(shooterWave, 700);
}

/* out of hearts: look at the idea again; after the second time it is shown and we go on */
function shooterOut() {
  var session = SH.session;
  var question = SH.question;
  var shot = session.shot;
  var point = SH.bite.point;
  SH.rocks.forEach(function (r) { r.dead = true; r.el.classList.add('is-fade'); });
  shooterNoteBest(shot, point.id);
  shot.phase = 'out';
  shot.outs[point.id] = (shot.outs[point.id] || 0) + 1;
  shot.slow = true;
  shooterBanner(ui('shootOut'), '#FF8FA3');
  shooterSfx('slip');
  var note = document.getElementById('sh-note');
  var shown = shot.outs[point.id] >= TVTShooter.OUT_REVEAL;
  if (note) note.textContent = shown ? ui('shootShown') : ui('shootOut');
  shot.phase = 'look';
  shot.pos = 0;
  shot.consumed = 0;
  shot.heard = [];
  shooterPaintBoard(shown);
  if (shown) {
    TVTExercise.briefTap(session.brief, question, point.id);
    shooterSfx('slip');
    shLater(shooterNextBite, 2800);
    return;
  }
  shot.lives = shot.maxLives;
  shooterPaintHearts();
  var go = document.getElementById('sh-go');
  if (go) go.hidden = fcMemory(session);
  shLater(function () {
    var n = document.getElementById('sh-note');
    if (fcMemory(session)) {
      /* from memory there is no look phase: play again straight away */
      shot.phase = 'play';
      if (n) n.textContent = ui('shootPlay');
      shooterPaintBoard();
      shLater(shooterWave, 150);
      shooterMicWatch();
      return;
    }
    if (n) n.textContent = ui('shootLook');
    shooterLookTimer();
  }, 1200);
}

function fcMemory(session) {
  return !!(session && session.fc && session.fc.stage === 'play' && session.fc.mode === 'memory');
}

function shooterNoteBest(shot, id) {
  if (!shot.bestPos) shot.bestPos = {};
  shot.bestPos[id] = Math.max(shot.bestPos[id] || 0, shot.pos || 0);
}

function shooterBiteDone() {
  if (!SH) return;
  var session = SH.session;
  var b = session.brief;
  var id = SH.bite.point.id;
  if (b.hit.indexOf(id) < 0) b.hit.push(id);
  session.briefShown = b.hit.slice();
  shooterSfx('word');
  shooterBanner(ui('shootCleared').replace('{n}', String(SH.bite.index + 1)).replace('{t}', String(TVTExercise.briefTotal(SH.question))), '#9BE7FF');
  var note = document.getElementById('sh-note');
  if (note) { note.textContent = ui('shootRight'); note.classList.add('is-on'); }
  shLater(shooterNextBite, 1500);
}

function shooterNextBite() {
  if (!SH) return;
  var session = SH.session;
  var question = SH.question;
  var next = shooterBite(session, question);
  if (!next) { shooterFinish(); return; }
  var shot = session.shot;
  var memory = fcMemory(session);
  shot.phase = memory ? 'play' : 'look';
  shot.pos = 0;
  shot.consumed = 0;
  shot.heard = [];
  shot.wordMiss = false;
  shot.maxLives = TVTShooter.lives(next.tokens.length);
  shot.lives = shot.maxLives;
  SH.bite = next;
  SH.rocks.forEach(function (r) { r.el.remove(); });
  SH.rocks = [];
  var total = TVTExercise.briefTotal(question);
  var lvl = document.getElementById('sh-level');
  if (lvl) lvl.textContent = ui('shootLevel').replace('{n}', String(next.index + 1));
  if (next.index > 0 && !shot.outs[next.point.id]) { shooterBanner(ui('shootLevelUp').replace('{n}', String(next.index + 1)), '#FFD86B'); shooterSfx('level'); }
  var idea = document.getElementById('sh-idea');
  if (idea) idea.innerHTML = esc(ui('shootIdea').replace('{n}', String(next.index + 1)).replace('{t}', String(total))) + '<span class="sh-idea-label"> · ' + esc(t(next.point.label)) + '</span>';
  shooterPaintBoard();
  shooterPaintHearts();
  var go = document.getElementById('sh-go');
  if (go) go.hidden = memory;
  var note = document.getElementById('sh-note');
  if (note) note.textContent = memory ? ui('shootPlay') : ui('shootLook');
  if (memory) { shLater(shooterWave, 400); shooterMicWatch(); return; }
  shooterLookTimer();
}

/* every idea is done or shown: say the result and read out the model answer */
function shooterFinish() {
  var session = SH.session;
  var question = SH.question;
  var b = session.brief;
  var shot = session.shot;
  b.tries = shot.anyMiss ? 2 : 1;
  var kind = b.hit.length === TVTExercise.briefTotal(question) ? 'full' : 'reveal';
  var speech = TVTExercise.briefSpeech(kind, b, question, []);
  if (kind === 'full') {
    speech = {
      ta: speech.ta + ' முழுப் பதில்: ' + TVTBlaster.pick(question.answer, 'ta'),
      en: speech.en + ' The full answer: ' + TVTBlaster.pick(question.answer, 'en')
    };
  }
  var memory = fcMemory(session);
  if (memory) fcRecordMemory(session, question);
  shooterStop();
  releaseRecognizer().then(function () {
    if (state.view !== 'tutor' || state.tutor !== session || activeQuestion() !== question) return;
    session.briefShown = b.hit.slice();
    if (memory) {
      /* from memory: first the card comes back with the missed words marked; "Next" then grades and goes on */
      session.fc.pending = { transcript: shot.heard.join(' '), speech: speech, kind: kind };
      session.fc.stage = 'result';
      session.fc.flipIn = !SH_REDUCED;
      render();
      shooterSfx('perfect');
      fcMicSoon();
      return;
    }
    var go = briefFinish(question, shot.heard.join(' '), speech, kind);
    render();
    shooterSfx('perfect');
    go();
  });
}

function shooterGoTap() {
  if (!SH || SH.session.shot.phase !== 'look') return;
  shooterGo();
}

/* Voice. Each Chrome result row is one utterance that grows ("in", "in the", "in the course"). Every row has its own
   cursor in WORDS (not characters), so a word is matched once, a final that repeats the interim text fires nothing,
   and a rewritten interim ("cause" -> "course") just carries on. Speech never costs a heart. */
function shooterShowHeard(text) {
  var el = document.getElementById('sh-heard');
  if (!el) return;
  var words = String(text || '').split(/\s+/).filter(Boolean).slice(-7);
  el.textContent = ui('shootHeard') + (words.length ? ' ' + words.join(' ') : '');
}

function shooterFeed(text, cursorKey, isFinal, alts) {
  var shot = SH.session.shot;
  shot.rowCur = shot.rowCur || {};
  var from = shot.rowCur[cursorKey] || 0;
  var bite = SH.bite;
  var want = shot.pos + SH.voiceHits;
  var res = TVTShooter.listen(text, from, bite.tokens, want, bite.point, isFinal);
  if (!res.hits && alts) {
    for (var a = 0; a < alts.length && !res.hits; a++) {
      var other = TVTShooter.listen(alts[a], from, bite.tokens, want, bite.point, isFinal);
      if (other.hits) res = other;
    }
  }
  shot.rowCur[cursorKey] = res.used;
  if (!res.hits) return 0;
  if (shot.phase === 'look') shooterGo();
  SH.voiceHits += res.hits;
  shooterVoicePump();
  return res.hits;
}

function shooterHearRows(rows) {
  if (!shooterLive()) return;
  var shot = SH.session.shot;
  var shown = '';
  (rows || []).forEach(function (row, idx) {
    var top = (row.alternatives && row.alternatives[0]) || '';
    if (!String(top).trim()) return;
    /* the tutor's own voice is never shot */
    if (row.wasSpeaking || state.tutorSpeaking) return;
    shown = top;
    if (shot.phase !== 'play' && shot.phase !== 'look') return;
    shooterFeed(top, 'r' + idx, !!row.isFinal, (row.alternatives || []).slice(1));
  });
  if (shown) shooterShowHeard(shown);
}

/* Typed or whisper text comes in as one whole phrase (whisper answers in chunks, after the child stops: slower). */
function shooterHear(text) {
  if (!shooterLive()) return;
  shooterShowHeard(text);
  SH.session.shot.rowCur = {};
  shooterFeed(text, 'whole', true, null);
}

/* Queued shots fire ~120 ms apart, even when the pill has not fallen into view yet: it is pulled into view first. */
function shooterVoicePump() {
  if (!SH || SH.pumping) return;
  SH.pumping = true;
  var step = function () {
    if (!SH) return;
    var shot = SH.session.shot;
    if (shot.phase !== 'play' || SH.voiceHits <= 0) { SH.pumping = false; return; }
    var rock = SH.rocks.filter(function (r) { return r.ok && !r.dead; })[0];
    if (rock) {
      if (rock.y < 10) { rock.y = 10; rock.el.style.transform = 'translate(-50%, 10px)'; }
      SH.voiceHits -= 1;
      shooterTap(rock);
    }
    if (SH && SH.voiceHits > 0) shLater(step, rock ? 120 : 40); else if (SH) SH.pumping = false;
  };
  shLater(step, 0);
}

/* Typed or whisper text comes in as a whole phrase: shoot what it says, then listen again. */
function handleBriefAnswer(raw) {
  var session = state.tutor;
  var question = activeQuestion();
  state.busy = false;
  state.gradedThisTurn = false;
  if (!session || !question) return;
  clearHeard();
  if (!TVTCoach.isBlankAnswer(raw)) shooterHear(raw);
  state.saidText = '';
  state.saidMode = '';
  state.saidAt = 0;
  state.draftAnswer = '';
  state.accumulated = '';
  state.finals = [];
  state.interimOnly = '';
  setTimeout(function () {
    if (shooterLive() && !state.recRunning && !state.holding && !state.tutorSpeaking) openMicOrPulse({ restart: true });
  }, 250);
}

/* ==========================================================================
   Answer Blaster. A short voice game on the current lesson (look and feel
   from Word Blaster on joshistudies.in: night sky, rocket, gold beam,
   sparkles). Logic and rules live in js/blaster.js; this part draws it and
   plugs it into the same mic, recognizer and grader as the lesson.
   Rules: the screen is never re-rendered while the mic is open (render()
   stops listening), so hits, misses and the clock paint the DOM directly.
   ========================================================================== */

function blasterMeta() {
  var best = state.progress && state.progress.blasterBest && state.progress.blasterBest[state.lessonId];
  return ui('blasterMeta') + (best ? ' · ★ ' + best : '');
}

function builtWithHtml() {
  return '<p class="built-with">' + esc(ui('builtWith')) + '</p>';
}

function blasterSfx(kind) {
  try {
    var ctx = uiAudio();
    if (!ctx) return;
    var now = ctx.currentTime;
    var tone = function (freq, start, dur, type, endFreq, vol) {
      var o = ctx.createOscillator();
      var g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, now + start);
      if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, now + start + dur);
      g.gain.setValueAtTime(0.0001, now + start);
      g.gain.exponentialRampToValueAtTime(vol || 0.1, now + start + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, now + start + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(now + start);
      o.stop(now + start + dur + 0.03);
    };
    var arp = function (notes, gap, dur, type, vol) {
      notes.forEach(function (f, n) { tone(f, n * gap, dur, type, null, vol); });
    };
    if (kind === 'zap') { tone(1400, 0, 0.14, 'triangle', 420, 0.06); tone(880, 0.02, 0.12, 'sine', 1320, 0.08); }
    else if (kind === 'pop') arp([523, 659, 784, 1047], 0.08, 0.2, 'triangle', 0.12);
    else if (kind === 'soft') { tone(392, 0, 0.18, 'sine', 349, 0.07); tone(330, 0.16, 0.22, 'sine', 311, 0.06); }
    else if (kind === 'reveal') arp([440, 554, 659], 0.12, 0.26, 'sine', 0.09);
    else if (kind === 'done') arp([523, 659, 784, 1047, 1319], 0.09, 0.26, 'triangle', 0.12);
    else if (kind === 'launch') tone(160, 0, 0.4, 'triangle', 820, 0.05);
  } catch (err) { /* sound only */ }
}

function blasterPool(lessonId) {
  var loc = locateLesson(lessonId);
  if (!loc || !loc.cls) return [];
  var pool = [];
  (loc.cls.subjects || []).forEach(function (sub) {
    (sub.lessons || []).forEach(function (lesson) {
      if (lesson.id !== lessonId) pool = pool.concat((lesson.questions || []).filter(TVTExercise.gameOk));
    });
  });
  return pool;
}

function cleanupBlaster() {
  var b = state.blaster;
  if (!b) return;
  b.gen = (b.gen || 0) + 1;
  if (b.raf) { try { cancelAnimationFrame(b.raf); } catch (err) { /* gone */ } }
  b.raf = 0;
  (b.timers || []).forEach(function (id) { clearTimeout(id); });
  b.timers = [];
}

/* setTimeout that does nothing if the game was left or restarted. */
function blasterLater(fn, ms) {
  var b = state.blaster;
  if (!b) return;
  var gen = b.gen;
  var id = setTimeout(function () {
    if (!state.blaster || state.blaster !== b || b.gen !== gen) return;
    fn();
  }, ms);
  b.timers.push(id);
}

function startBlaster(lessonId) {
  state.speakGen += 1;
  TVTSpeech.prime();
  silenceForSpeech();
  if (currentEar() === 'whisper') {
    loadWhisperScript().then(function (api) { api.warmUp(onWhisperProgress); }).catch(function () {});
  }
  stopListening();
  TVTSpeech.cancel();
  cleanupQuizTimers();
  cleanupBlaster();
  if (lessonId) {
    var found = locateLesson(lessonId);
    if (found) {
      state.classId = found.cls.id;
      state.subjectId = found.sub.id;
      state.lessonId = found.lesson.id;
    }
  }
  var lesson = currentBundle() && currentBundle().lesson;
  if (lesson && lesson.questions) {
    /* only questions that work as a spoken answer (options, true/false, match and brief have their own screens) */
    lesson = Object.assign({}, lesson, { questions: lesson.questions.filter(TVTExercise.gameOk) });
  }
  if (!lesson || !lesson.questions || !lesson.questions.length) { goHome(); return; }
  if (state.recap && state.recap.tick) clearInterval(state.recap.tick);
  var session = freshAskSession(!TVTSpeech.recognitionSupported());
  session.lessonId = lesson.id;
  session.game = TVTBlaster.createGame(lesson, { rounds: TVTBlaster.ROUNDS, pool: blasterPool(lesson.id) });
  session.motion = TVTBlaster.layout(session.game.round.targets);
  session.timers = [];
  session.gen = 1;
  session.lastFrame = 0;
  session.heardLine = '';
  state.blaster = session;
  state.quiz = null;
  state.view = 'blaster';
  state.sheet = null;
  rememberSelection();
  blasterSfx('launch');
  blasterLoop();
  blasterAsk();
}

function blasterAsk() {
  var b = state.blaster;
  if (!b || !b.game.round) return;
  b.phase = 'ask';
  b.note = '';
  b.heardLine = '';
  releaseStuckFlags();
  resetEarForQuestion();
  state.whisperLive = false;
  state.saidText = '';
  state.saidMode = '';
  state.saidAnswer = '';
  clearHeard();
  render();
  var q = b.game.round.question;
  sayThenListen({ ta: q.prompt.ta, en: q.prompt.en }, { rate: 1 });
}

/* Animation and the round clock, one frame loop for the whole game. */
function blasterLoop() {
  var b = state.blaster;
  if (!b) return;
  var gen = b.gen;
  var frame = function (now) {
    if (!state.blaster || state.blaster !== b || b.gen !== gen) return;
    var dt = b.lastFrame ? now - b.lastFrame : 16;
    b.lastFrame = now;
    if (state.view === 'blaster' && b.game.round) {
      TVTBlaster.step(b.motion, dt);
      paintBlasterMotion();
      var paused = b.phase !== 'ask' || !!state.tutorSpeaking || !!state.busy || !!state.finalizing ||
        (!!state.heardSpeech && !!state.holding);
      var timeout = TVTBlaster.tick(b.game, dt, paused);
      paintBlasterClock();
      if (timeout) blasterReveal(timeout);
    }
    b.raf = requestAnimationFrame(frame);
  };
  b.raf = requestAnimationFrame(frame);
}

function paintBlasterMotion() {
  var b = state.blaster;
  var field = document.getElementById('bl-field');
  if (!b || !field) return;
  b.motion.forEach(function (m) {
    var node = document.getElementById('bl-' + m.id);
    if (!node) return;
    var bob = Math.sin(m.phase) * 4;
    node.style.left = 'calc((100% - var(--tw)) * ' + m.x.toFixed(4) + ')';
    node.style.top = 'calc(8px + (100% - var(--bl-ship) - var(--th) - 8px) * ' + m.lane.toFixed(4) + ')';
    node.style.transform = 'translateY(' + bob.toFixed(1) + 'px)';
  });
}

function paintBlasterClock() {
  var b = state.blaster;
  var bar = document.getElementById('bl-clock');
  if (!b || !bar || !b.game.round) return;
  var left = TVTBlaster.timeLeft(b.game) / b.game.roundMs;
  bar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, left)).toFixed(3) + ')';
}

function paintBlaster() {
  paintBlasterMotion();
  paintBlasterClock();
  var b = state.blaster;
  if (b && b.heardLine) paintBlasterHeard(b.heardLine);
}

function paintBlasterHeard(text) {
  var el = document.getElementById('bl-heard');
  if (!el) return;
  el.hidden = !text;
  el.textContent = text ? ui('blasterHeard') + ': “' + text + '”' : '';
}

function blasterNote(text) {
  var b = state.blaster;
  if (b) b.noteText = text || '';
  var el = document.getElementById('bl-note');
  if (el) {
    el.textContent = text || '';
    el.classList.toggle('is-on', !!text);
  }
}

function blasterMatchHeard(text, alts) {
  var b = state.blaster;
  if (!b || !b.game.round || b.phase !== 'ask') return null;
  var list = [text].concat(alts || []);
  return TVTBlaster.matchHeard(TVTGrade, b.game.round, list);
}

/* An answer came in from the mic (or the type box, if ever shown). */
function blasterHeard(best, match) {
  var b = state.blaster;
  if (!b || b.phase !== 'ask' || !b.game.round) return;
  var raw = best && best.raw ? best.raw : '';
  b.answers = (b.answers || 0) + 1;
  if (TVTCoach.isBlankAnswer(raw)) {
    sayThenListen(TVTSpeech.prompts['no-speech'] || TVTSpeech.prompts.missed);
    return;
  }
  b.heardLine = raw;
  paintBlasterHeard(raw);
  noteStt('blaster heard="' + raw + '" -> ' + (match ? (match.target.right ? 'right ' : 'other ') + match.target.id : 'no star'));
  if (match) {
    blasterHit(match.target.id, 'voice');
    return;
  }
  var out = TVTBlaster.noMatch(b.game);
  if (out.type === 'nudge') blasterNote(ui('blasterTapNudge'));
  sayThenListen(out.type === 'nudge'
    ? { ta: 'நட்சத்திரங்களில் ஒன்றைச் சொல்லுங்கள், அல்லது தட்டுங்கள்.', en: 'Say one of the stars, or tap it.' }
    : { ta: 'எந்த நட்சத்திரம்? மீண்டும் சொல்லுங்கள்.', en: 'Which star? Say it again.' });
}

/* A tap on a star: works any time in a live round, even while the tutor is
   talking or the mic is open, for noisy rooms or a mic that fails. */
function blasterTap(id) {
  var b = state.blaster;
  if (!b || state.view !== 'blaster' || b.phase !== 'ask' || state.busy) return;
  b.phase = 'resolving';
  noteStt('blaster tap ' + id);
  releaseRecognizer().then(function () {
    if (state.blaster !== b) return;
    b.phase = 'ask';
    blasterHit(id, 'tap');
  });
}

function blasterHit(id, via) {
  var b = state.blaster;
  if (!b || !b.game.round) return;
  var out = TVTBlaster.hit(b.game, id, via);
  if (out.type === 'ignored') {
    if (b.phase === 'ask' && !listeningNow() && !state.tutorSpeaking) sayThenListen({ ta: 'இன்னொன்றைச் சொல்லுங்கள்.', en: 'Say another one.' });
    return;
  }
  blasterFire(id);
  var score = document.getElementById('bl-score');
  if (score) score.textContent = String(b.game.score);
  if (out.type === 'correct') {
    b.phase = 'reveal';
    blasterSfx('pop');
    blasterLater(function () {
      blasterBurst(id, '+' + out.points);
      blasterSfx('zap');
    }, 200);
    var name = t(out.target.label);
    var cheeredAt = Date.now();
    blasterNote((out.firstTry ? '★ ' : '') + ui('correctBang') + ' ' + name);
    say(out.firstTry
      ? { ta: 'சூப்பர்! ' + TVTBlaster.pick(out.target.label, 'ta') + '.', en: 'Super! ' + TVTBlaster.pick(out.target.label, 'en') + '.' }
      : { ta: 'சரி! ' + TVTBlaster.pick(out.target.label, 'ta') + '.', en: 'Yes! ' + TVTBlaster.pick(out.target.label, 'en') + '.' })
      .then(function () {
        blasterLater(blasterNext, Math.max(400, 1800 - (Date.now() - cheeredAt)));
      });
    return;
  }
  if (out.type === 'miss') {
    blasterSfx('soft');
    blasterLater(function () { blasterWobble(id); }, 200);
    blasterNote(state.lang === 'en' ? 'Not that one. Try another!' : 'அது இல்லை. இன்னொன்றை முயற்சி செய்!');
    sayThenListen({ ta: 'அது இல்லை. இன்னொன்றை முயற்சி செய்!', en: 'Not that one. Try another!' });
    return;
  }
  /* second miss: show the answer kindly */
  blasterLater(function () { blasterWobble(id); }, 200);
  blasterReveal(out);
}

/* Kind reveal after two misses or when the round's time is up. */
function blasterReveal(out) {
  var b = state.blaster;
  if (!b) return;
  b.phase = 'reveal';
  var right = out && out.right;
  if (listeningNow() || state.holding || state.rec) {
    releaseRecognizer().then(function () { blasterRevealPaint(right); });
    return;
  }
  blasterRevealPaint(right);
}

function blasterRevealPaint(right) {
  var b = state.blaster;
  if (!b || !right) return;
  state.speakGen += 1;
  TVTSpeech.cancel();
  blasterSfx('reveal');
  var node = document.getElementById('bl-' + right.id);
  if (node) node.classList.add('is-reveal');
  document.querySelectorAll('.bl-star').forEach(function (el) {
    if (el.id !== 'bl-' + right.id) el.classList.add('is-dim');
  });
  blasterNote(ui('answerIs') + ': ' + t(right.label));
  var ta = TVTBlaster.pick(right.label, 'ta');
  var en = TVTBlaster.pick(right.label, 'en');
  var started = Date.now();
  say({ ta: 'பரவாயில்லை! சரியான பதில் ' + ta + '.', en: "That's okay! The answer is " + en + '.' }).then(function () {
    var wait = Math.max(600, 2400 - (Date.now() - started));
    blasterLater(blasterNext, wait);
  });
}

function blasterNext() {
  var b = state.blaster;
  if (!b) return;
  var out = TVTBlaster.next(b.game);
  if (out.type === 'ignored') return;
  if (out.type === 'done') { endBlaster(); return; }
  b.motion = TVTBlaster.layout(b.game.round.targets);
  b.noteText = '';
  blasterAsk();
}

function endBlaster() {
  var b = state.blaster;
  if (!b) return;
  cleanupBlaster();
  releaseMic();
  stopListening();
  state.speakGen += 1;
  TVTSpeech.cancel();
  b.summary = TVTBlaster.summary(b.game);
  var sum = b.summary;
  var prevBest = (state.progress && state.progress.blasterBest && state.progress.blasterBest[b.lessonId]) || 0;
  b.isNew = sum.score > prevBest && sum.score > 0;
  persist(function (data) {
    if (!data.blasterBest) data.blasterBest = {};
    data.blasterBest[b.lessonId] = Math.max(data.blasterBest[b.lessonId] || 0, sum.score);
  });
  state.view = 'blasterend';
  render();
  blasterSfx('done');
  say({
    ta: 'அருமை! நீ ' + sum.total + ' இல் ' + sum.correct + ' சரியாகச் சொன்னாய். ' + sum.score + ' புள்ளிகள்.',
    en: 'Well done! You got ' + sum.correct + ' out of ' + sum.total + '. ' + sum.score + ' points.'
  });
}

function quitBlaster() {
  var b = state.blaster;
  if (b && b.game && b.game.played.length) {
    /* the rounds played still count; the rest are left out of the report */
    b.game.over = true;
    b.game.round = null;
    endBlaster();
    return;
  }
  goHome();
}

/* The game's rounds go into the same recap and parent report as a lesson. */
function openBlasterRecap() {
  var b = state.blaster;
  if (!b || !b.summary) return;
  var loc = locateLesson(b.lessonId);
  if (!loc) return;
  var sum = b.summary;
  var results = sum.results.slice();
  var revise = [];
  results.forEach(function (item, index) {
    if (item.stars >= 2) return;
    var question = sum.lesson.questions[index];
    revise.push({ index: index + 1, prompt: question.prompt, answer: question.answer });
  });
  var report = TVTCoach.parentReport({ cls: loc.cls, sub: loc.sub, lesson: sum.lesson, results: results });
  stopListening();
  state.speakGen += 1;
  TVTSpeech.cancel();
  state.recap = {
    cls: loc.cls,
    sub: loc.sub,
    lesson: sum.lesson,
    results: results,
    correct: sum.correct,
    total: sum.total,
    starSum: results.reduce(function (n, r) { return n + r.stars; }, 0),
    rating: sum.stars,
    revise: revise,
    summary: report,
    seconds: estimateSeconds(report.ta),
    playing: false,
    tick: null,
    fromBlaster: true
  };
  state.view = 'recap';
  render();
  setTimeout(function () {
    if (state.view === 'recap' && state.recap && state.recap.summary === report) playSummary();
  }, 400);
}

/* ---- effects (DOM only, safe while the mic is open) ---- */
function blasterCenter(node, field) {
  var r = node.getBoundingClientRect();
  var f = field.getBoundingClientRect();
  return { x: r.left - f.left + r.width / 2, y: r.top - f.top + r.height / 2, h: r.height };
}

function blasterFire(id) {
  var field = document.getElementById('bl-field');
  var node = document.getElementById('bl-' + id);
  var ship = document.getElementById('bl-ship');
  if (!field || !node || !ship) return;
  var c = blasterCenter(node, field);
  ship.style.left = c.x + 'px';
  var top = c.y + c.h / 2;
  var bottom = field.clientHeight - 46;
  if (bottom - top > 4) {
    var beam = document.createElement('div');
    beam.className = 'bl-beam';
    beam.style.left = c.x + 'px';
    beam.style.top = top + 'px';
    beam.style.height = (bottom - top) + 'px';
    field.appendChild(beam);
    setTimeout(function () { beam.remove(); }, 320);
  }
  blasterSfx('zap');
}

function blasterBurst(id, label) {
  var field = document.getElementById('bl-field');
  var node = document.getElementById('bl-' + id);
  if (!field || !node) return;
  var c = blasterCenter(node, field);
  node.classList.add('is-pop');
  var cols = ['#fbbf24', '#f26522', '#2dd4bf', '#faf4ec'];
  var n;
  for (n = 0; n < 14; n++) {
    var sp = document.createElement('div');
    sp.className = 'bl-spark' + (n % 3 === 0 ? ' is-star' : '');
    sp.textContent = '';
    sp.style.left = c.x + 'px';
    sp.style.top = c.y + 'px';
    sp.style.color = cols[n % 4];
    if (n % 3) sp.style.background = cols[n % 4];
    field.appendChild(sp);
    var a = n / 14 * Math.PI * 2;
    var d = 34 + Math.random() * 40;
    if (sp.animate) {
      var anim = sp.animate([
        { transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: 'translate(calc(-50% + ' + (Math.cos(a) * d).toFixed(1) + 'px),calc(-50% + ' + (Math.sin(a) * d).toFixed(1) + 'px)) scale(.4)', opacity: 0 }
      ], { duration: 650, easing: 'ease-out' });
      anim.onfinish = (function (el) { return function () { el.remove(); }; })(sp);
    } else {
      setTimeout((function (el) { return function () { el.remove(); }; })(sp), 650);
    }
  }
  if (label) {
    var fl = document.createElement('div');
    fl.className = 'bl-float';
    fl.textContent = label;
    fl.style.left = c.x + 'px';
    fl.style.top = (c.y - 10) + 'px';
    field.appendChild(fl);
    setTimeout(function () { fl.remove(); }, 900);
  }
}

function blasterWobble(id) {
  var node = document.getElementById('bl-' + id);
  if (!node) return;
  node.classList.add('is-wobble');
  setTimeout(function () {
    node.classList.remove('is-wobble');
    node.classList.add('is-gone');
  }, 700);
}

/* ---- screens ---- */
function blasterHtml() {
  var b = state.blaster;
  var game = b.game;
  var round = game.round;
  var q = round.question;
  var dots = '';
  var i;
  for (i = 0; i < game.order.length; i++) {
    var p = game.played[i];
    var cls = p ? (p.status === 'correct' ? 'done' : 'helped') : (i === game.cursor ? 'on' : '');
    dots += '<i class="' + cls + '"></i>';
  }
  var other = state.lang === 'en' ? 'ta' : 'en';
  var stars = round.targets.map(function (target) {
    var main = t(target.label);
    var sub = TVTBlaster.pick(target.label, other);
    var state2 = target.gone ? ' is-gone' : (round.status === 'revealed' ? (target.right ? ' is-reveal' : ' is-dim') : '');
    if (round.status === 'correct' && target.right) state2 = ' is-pop';
    return '<button type="button" class="bl-star' + state2 + '" id="bl-' + esc(target.id) + '" data-action="blast" data-id="' + esc(target.id) + '" aria-label="' + esc(main) + '">' +
      '<span class="bl-star-glyph" aria-hidden="true">' + icon('star') + '</span>' +
      '<span class="bl-star-text"><b>' + esc(main) + '</b>' + (sub && sub !== main ? '<small>' + esc(sub) + '</small>' : '') + '</span></button>';
  }).join('');
  return '<section class="lesson blaster-screen">' +
    '<header class="bar"><span class="bar-l"><button type="button" class="icon-btn" data-action="blaster-quit" aria-label="' + esc(ui('endGame')) + '">' + icon('back') + '</button>' + barSubjectsHtml() + '</span>' +
    '<h1 class="bar-title gold">' + esc(ui('blaster')) + '</h1>' + langSwitchHtml() + '</header>' +
    '<div class="progress-row"><p class="step">' + esc(ui('blasterRound') + ' ' + (game.cursor + 1) + ' / ' + game.order.length) + '</p>' +
    '<div class="dots" aria-hidden="true">' + dots + '</div>' +
    '<p class="bl-points"><span id="bl-score">' + game.score + '</span> ' + icon('star') + '</p></div>' +
    '<div class="q-card bl-q"><p class="q-text">' + esc(t(q.prompt)) + '</p>' +
    '<button type="button" class="speak" data-action="replay" aria-label="' + esc(ui('repeatQuestion')) + '">' + icon('speaker') + '</button></div>' +
    '<div class="bl-clock-track" aria-hidden="true"><i id="bl-clock"></i></div>' +
    '<div class="bl-field" id="bl-field" style="--n:' + round.targets.length + '">' + stars +
    '<div class="bl-ship" id="bl-ship" aria-hidden="true">' + icon('rocket') + '</div></div>' +
    '<p class="bl-note' + (b.noteText ? ' is-on' : '') + '" id="bl-note" role="status">' + esc(b.noteText || ui('blasterSay')) + '</p>' +
    '<p class="bl-heard" id="bl-heard" hidden></p>' +
    noteHtml(b) +
    '<div class="mic-wrap bl-mic" id="mic-wrap" data-hear="wait">' +
    '<div class="mic-head"><div class="bot-slot">' + faceMarkup() + '</div>' +
    '<p class="hear-tag" id="hear-tag"><span class="hear-label">' + esc(ui('statusWait')) + '</span><span class="pulse-dots" aria-hidden="true"><i></i><i></i><i></i></span></p></div>' +
    '<div class="level" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>' +
    '<div class="mic-slot"><span class="chunk-ring" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><button type="button" id="mic-btn" class="mic' + (state.showPulse ? ' is-pulse' : '') + '" aria-pressed="false" aria-label="' + esc(ui('hold')) + '">' + icon('mic') + '</button></div></div>' +
    saidHtml() +
    '</section>';
}

function blasterEndHtml() {
  var b = state.blaster;
  var sum = b.summary || TVTBlaster.summary(b.game);
  var tags = sum.results.map(function (item, index) {
    var ok = item.stars >= 2;
    return '<span class="result-tag' + (ok ? ' is-on' : '') + '">' + (index + 1) + ' ' + (ok ? icon('star') : '·') + '</span>';
  }).join('');
  return '<section class="hud-screen is-happy blaster-end">' +
    '<header class="bar"><span class="bar-l"><button type="button" class="icon-btn" data-action="home" aria-label="' + esc(ui('home')) + '">' + icon('back') + '</button>' + barSubjectsHtml() + '</span>' +
    '<h1 class="bar-title gold">' + esc(ui('blasterDone')) + '</h1>' + langSwitchHtml() + '</header>' +
    '<div class="bl-end-sky" aria-hidden="true">' + icon('star') + icon('sparkles') + icon('star') + icon('sparkles') + icon('star') + '</div>' +
    '<div class="score-card"><p class="end-score" id="bl-end-score">' + sum.score + '</p>' +
    '<p class="score-label">' + esc(ui('score')) + '</p>' +
    (b.isNew ? '<p class="high">' + icon('trophy') + ' ' + esc(ui('newHigh')) + '</p>' : '') +
    '<div class="star-row">' + starsHtml(sum.stars) + '</div>' +
    '<div class="stat-pills"><span class="stat-pill">' + esc(ui('blasterRight')) + ': ' + sum.correct + ' / ' + sum.total + '</span>' +
    '<span class="stat-pill">' + esc(ui('bestStreak')) + ': ' + (sum.bestStreak || 0) + '</span></div>' +
    '<div class="tag-row">' + tags + '</div></div>' +
    '<div class="cta-stack">' +
    '<button type="button" class="go" data-action="blaster-again">' + icon('play') + '<span>' + esc(ui('playAgain')) + '</span></button>' +
    '<button type="button" class="btn-secondary" data-action="blaster-report">' + icon('wa') + '<span>' + esc(ui('blasterReport')) + '</span></button>' +
    '<button type="button" class="btn-ghost" data-action="home">' + esc(ui('home')) + '</button>' +
    '</div></section>';
}

var GATE_TIPS = [
  ['தெரியுமா? மயில் நமது தேசியப் பறவை.', 'Did you know? The peacock is our national bird.'],
  ['தெரியுமா? இந்தியக் கொடியில் மூன்று நிறங்கள்.', 'Did you know? The Indian flag has three colours.'],
  ['தெரியுமா? பசுவின் பாலைக் குடிக்கிறோம்.', 'Did you know? The milk we drink comes from cows.'],
  ['தெரியுமா? தமிழ்நாட்டின் தலைநகரம் சென்னை.', 'Did you know? Chennai is the capital of Tamil Nadu.']
];

function needsWhisperNow() {
  if (state.forceWhisper || state.useWhisper) return true;
  return !TVTSpeech.recognitionSupported();
}

function faceMarkup() {
  return '<svg class="face" viewBox="0 0 120 120" aria-hidden="true">' +
    '<g class="think-gear"><circle cx="60" cy="16" r="8" fill="none" stroke="#f26522" stroke-width="3"/>' +
    '<circle class="dot" cx="44" cy="18" r="3" fill="#fbbf24"/><circle class="dot" cx="60" cy="8" r="3" fill="#f26522"/>' +
    '<circle class="dot" cx="76" cy="18" r="3" fill="#fbbf24"/></g>' +
    '<rect class="ear left" x="12" y="50" width="14" height="22" rx="6" fill="#fff7ed" stroke="#f26522" stroke-width="3"/>' +
    '<rect class="ear right" x="94" y="50" width="14" height="22" rx="6" fill="#fff7ed" stroke="#f26522" stroke-width="3"/>' +
    '<rect x="26" y="32" width="68" height="62" rx="24" fill="#fffaf3" stroke="#f26522" stroke-width="4"/>' +
    '<circle cx="38" cy="70" r="4.5" fill="rgba(242,101,34,0.2)"/>' +
    '<circle cx="82" cy="70" r="4.5" fill="rgba(242,101,34,0.2)"/>' +
    '<path class="brow" d="M35 46 Q46 41 54 46" fill="none" stroke="#292524" stroke-width="3" stroke-linecap="round"/>' +
    '<path class="brow" d="M66 46 Q74 41 85 46" fill="none" stroke="#292524" stroke-width="3" stroke-linecap="round"/>' +
    '<g class="eyes"><circle class="eye" cx="46" cy="58" r="7.5" fill="#ea580c"/><circle class="eye" cx="74" cy="58" r="7.5" fill="#ea580c"/>' +
    '<circle class="pupil" cx="48" cy="56" r="2.8" fill="#1c1917"/><circle class="pupil" cx="76" cy="56" r="2.8" fill="#1c1917"/>' +
    '<path class="arc" d="M38 60 Q46 51 54 60" fill="none" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/>' +
    '<path class="arc" d="M66 60 Q74 51 82 60" fill="none" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/></g>' +
    '<path class="smile think" d="M50 80 Q60 84 70 80" fill="none" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/>' +
    '<path class="smile happy" d="M42 75 Q60 93 78 75" fill="none" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/>' +
    '<path class="smile soft" d="M46 80 Q60 87 74 80" fill="none" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/>' +
    '</svg>';
}

/* The loading ring must fill in step with the % pill. The pill is the overall
   progress (average of the three stage bars), so the ring lights
   round(overall / 100 * 18) of its 18 segments, not the raw model download. */
var RING_SEGMENTS = 18;
function ringLit(pct, count) {
  var n = count || RING_SEGMENTS;
  var p = Math.max(0, Math.min(100, Number(pct) || 0));
  if (p <= 0) return 0;
  if (p >= 100) return n;
  return Math.max(0, Math.min(n, Math.round(p / 100 * n)));
}

function faceInRing(pct) {
  return '<svg class="core-layer" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    '<svg class="face" x="148" y="148" width="104" height="104" viewBox="0 0 120 120">' +
    '<g class="think-gear"><circle cx="60" cy="16" r="8" fill="none" stroke="#f26522" stroke-width="3"/>' +
    '<circle class="dot" cx="44" cy="18" r="3" fill="#fbbf24"/><circle class="dot" cx="60" cy="8" r="3" fill="#f26522"/>' +
    '<circle class="dot" cx="76" cy="18" r="3" fill="#fbbf24"/></g>' +
    '<rect class="ear left" x="12" y="50" width="14" height="22" rx="6" fill="#fff7ed" stroke="#f26522" stroke-width="3"/>' +
    '<rect class="ear right" x="94" y="50" width="14" height="22" rx="6" fill="#fff7ed" stroke="#f26522" stroke-width="3"/>' +
    '<rect x="26" y="32" width="68" height="62" rx="24" fill="#fffaf3" stroke="#f26522" stroke-width="4"/>' +
    '<circle cx="38" cy="70" r="4.5" fill="rgba(242,101,34,0.2)"/>' +
    '<circle cx="82" cy="70" r="4.5" fill="rgba(242,101,34,0.2)"/>' +
    '<path class="brow" d="M35 46 Q46 41 54 46" fill="none" stroke="#292524" stroke-width="3" stroke-linecap="round"/>' +
    '<path class="brow" d="M66 46 Q74 41 85 46" fill="none" stroke="#292524" stroke-width="3" stroke-linecap="round"/>' +
    '<g class="eyes"><circle class="eye" cx="46" cy="58" r="7.5" fill="#ea580c"/><circle class="eye" cx="74" cy="58" r="7.5" fill="#ea580c"/>' +
    '<circle class="pupil" cx="48" cy="56" r="2.8" fill="#1c1917"/><circle class="pupil" cx="76" cy="56" r="2.8" fill="#1c1917"/>' +
    '<path class="arc" d="M38 60 Q46 51 54 60" fill="none" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/>' +
    '<path class="arc" d="M66 60 Q74 51 82 60" fill="none" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/></g>' +
    '<path class="smile think" d="M50 80 Q60 84 70 80" fill="none" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/>' +
    '<path class="smile happy" d="M42 75 Q60 93 78 75" fill="none" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/>' +
    '<path class="smile soft" d="M46 80 Q60 87 74 80" fill="none" stroke="#ea580c" stroke-width="4" stroke-linecap="round"/>' +
    '</svg></svg>';
}

function hudArc(cx, cy, r, a0, a1) {
  var s = (a0 - 90) * Math.PI / 180;
  var e = (a1 - 90) * Math.PI / 180;
  var x1 = (cx + Math.cos(s) * r).toFixed(1);
  var y1 = (cy + Math.sin(s) * r).toFixed(1);
  var x2 = (cx + Math.cos(e) * r).toFixed(1);
  var y2 = (cy + Math.sin(e) * r).toFixed(1);
  var large = (a1 - a0) > 180 ? 1 : 0;
  return 'M ' + x1 + ' ' + y1 + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x2 + ' ' + y2;
}

/* The loading checklist always plays in full: its bars are paced by time (a cached model must not skip it),
   then it holds on the finished ticks for a moment and fades into Subjects. */
function gateMin() {
  if (typeof window.__gateMin === 'number') return window.__gateMin;
  return SH_REDUCED ? 1400 : 3600;
}
function gateElapsed() {
  if (!state.gateT0) state.gateT0 = Date.now();
  return Date.now() - state.gateT0;
}
function gatePaced(bars) {
  var min = gateMin();
  var c = min <= 0 ? 300 : Math.min(300, gateElapsed() / min * 300);
  return { load: Math.min(bars.load, c), prep: Math.min(bars.prep, Math.max(0, c - 100)), open: Math.min(bars.open, Math.max(0, c - 200)) };
}
function gateDone() {
  return !!(whisperLib() && whisperLib().isReady()) && gateElapsed() >= gateMin();
}

function stageFill(pct, ready) {
  var load = ready ? 100 : Math.max(0, Math.min(100, pct || 0));
  if (ready) return { load: 100, prep: 100, open: 100 };
  if (load < 99) return { load: load, prep: 0, open: 0 };
  return { load: 100, prep: Math.max(0, Math.min(99, state.prepPct || 0)), open: 0 };
}

function gaugeSweep(fill) {
  if (!fill || fill <= 0) return 0;
  return Math.min(359, Math.max(6, fill * 3.59));
}

function gaugeSvg(id, fill) {
  var sweep = gaugeSweep(fill);
  var arc = sweep
    ? '<path id="' + id + '" d="' + hudArc(32, 32, 22, 0, sweep) + '" fill="none" stroke="#f26522" stroke-width="6" stroke-linecap="round"/>'
    : '<path id="' + id + '" d="" fill="none" stroke="none" stroke-width="6"/>';
  var mark = '<text id="' + id + '-check" x="32" y="38" text-anchor="middle" fill="#fff" font-size="16" font-weight="800">' + (fill >= 100 ? '✓' : '') + '</text>';
  return '<svg class="gauge" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" stroke="#fff" stroke-width="2"/>' + arc + mark + '</svg>';
}

function stageName(id) {
  if (id === 'load') return ui('loadVoice');
  if (id === 'prep') return ui('prepLesson');
  return ui('readyLabel');
}

function stageTag(id, label, fill) {
  var done = fill >= 100;
  return '<span class="tag stage' + (done ? ' is-done' : fill > 0 ? ' is-active' : '') + '" data-phase="' + id + '">' +
    '<i class="stage-fill" data-fill="' + id + '" style="width:' + fill + '%"></i>' +
    '<em><span>' + esc(label) + '</span><span>' + (done ? '✓' : Math.round(fill) + '%') + '</span></em></span>';
}

function gateHtml() {
  var realReady = !!(whisperLib() && whisperLib().isReady());
  var ready = gateDone();
  var bytes = whisperLib() && whisperLib().bytes ? whisperLib().bytes() : { loaded: 0, total: 0, pct: 0 };
  var pct = realReady ? 100 : (bytes.pct || 0);
  var bars = gatePaced(stageFill(pct, realReady));
  var overall = Math.round((bars.load + bars.prep + bars.open) / 3);
  var lit = ringLit(overall);
  var segs = '';
  var i;
  for (i = 0; i < 18; i++) {
    var on = i < lit;
    var stroke = ready ? '#22c55e' : (on ? '#f26522' : 'rgba(255,236,210,0.14)');
    segs += '<path class="seg' + (on ? ' on' : '') + '" data-i="' + i + '" d="' + hudArc(200, 200, 152, i * 20 + 4, i * 20 + 16) + '" fill="none" stroke="' + stroke + '" stroke-width="12" stroke-linecap="round"/>';
  }
  var ariaText = ready ? 'Ready, 100 percent' : ('Loading ' + overall + ' percent');
  return '<section id="gate" class="gate ' + (ready ? 'is-ready' : 'is-loading') + '" aria-labelledby="gate-title">' +
    '<div class="top-lang">' + langSwitchHtml() + '</div>' +
    '<div class="gate-head"><h1 class="gate-title" id="gate-title">' + esc(ui('appTitle')) + '</h1>' +
    '<p class="gate-sub">' + esc(ui('appSub')) + '</p></div>' +
    '<div class="gate-dial-wrap">' +
    '<div class="reactor" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + overall + '" aria-label="' + esc(ariaText) + '">' +
    '<div class="reactor-halo" aria-hidden="true"></div>' +
    '<svg class="ring spin-a" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    '<circle cx="200" cy="200" r="176" fill="none" stroke="rgba(255,236,210,0.16)" stroke-width="2" stroke-dasharray="6 10"/></svg>' +
    '<svg class="ring spin-b" viewBox="0 0 400 400" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' + segs + '</svg>' +
    faceInRing(pct) + '</div>' +
    '<span class="gate-pct-pill" id="gate-pct">' + overall + '%</span>' +
    '</div>' +
    '<div class="gate-steps">' +
    stageTag('load', stageName('load'), bars.load) +
    stageTag('prep', stageName('prep'), bars.prep) +
    stageTag('ready', stageName('ready'), bars.open) +
    '</div>' +
    '<p class="earphone-note">' + icon('headphones') + '<span>' + esc(ui('earphones')) + '</span></p>' +
    '<div class="gate-actions">' +
    '<button type="button" class="type-link" id="gate-type" data-action="gate-type"' + (state.allowTypingStart || state.gateRetry ? '' : ' hidden') + '>' + esc(ui('startTyping')) + '</button>' +
    '</div>' + builtWithHtml() + '</section>';
}

function paintGate() {
  if (window.__holdGate) return;
  if (state.view !== 'gate') return;
  var gate = document.getElementById('gate');
  if (!gate) return;
  var realReady = !!(whisperLib() && whisperLib().isReady());
  var ready = gateDone();
  var bytes = whisperLib() && whisperLib().bytes ? whisperLib().bytes() : { loaded: 0, total: 0, pct: 0 };
  var pct = realReady ? 100 : (bytes.pct || 0);
  var bars = gatePaced(stageFill(pct, realReady));
  var overall = Math.round((bars.load + bars.prep + bars.open) / 3);
  gate.classList.toggle('is-ready', ready);
  gate.classList.toggle('is-loading', !ready);
  var ring = gate.querySelector('.reactor');
  if (ring) {
    ring.setAttribute('aria-valuenow', String(overall));
    ring.setAttribute('aria-label', ready ? 'Ready, 100 percent' : ('Loading ' + overall + ' percent'));
  }
  gate.querySelectorAll('.seg').forEach(function (node) {
    var on = Number(node.getAttribute('data-i')) < ringLit(overall);
    node.classList.toggle('on', on);
    node.setAttribute('stroke', ready ? '#22c55e' : (on ? '#f26522' : 'rgba(255,236,210,0.14)'));
  });
  gate.querySelectorAll('.tag.stage').forEach(function (node) {
    var key = node.getAttribute('data-phase');
    var fill = key === 'load' ? bars.load : key === 'prep' ? bars.prep : bars.open;
    var ink = node.querySelector('.stage-fill');
    var done = fill >= 100;
    if (ink) ink.style.width = fill + '%';
    node.classList.toggle('is-done', done);
    node.classList.toggle('is-active', !done && fill > 0);
    var em = node.querySelector('em');
    if (em) em.innerHTML = '<span>' + esc(stageName(key)) + '</span><span>' + (done ? '✓' : Math.round(fill) + '%') + '</span>';
  });
  noteStageSounds(bars, ready);
  var pctEl = document.getElementById('gate-pct');
  if (pctEl) pctEl.textContent = overall + '%';
  gateMaybeEnter();
  var typing = document.getElementById('gate-type');
  if (typing) typing.hidden = !(state.allowTypingStart || state.gateRetry);
}

/* Decoration only: plays on top of the app, never waits for it and never
   delays the lesson or the mic. Any failure is ignored. */
function playSuitUp() {
  try {
    if (!window.TVTSuitUp || state.suitUpPlayed) return;
    state.suitUpPlayed = true;
    TVTSuitUp.start({
      document: document,
      window: window,
      ctx: uiAudio(),
      muted: !!state.muted,
      label: state.lang === 'en' ? 'VOICE TUTOR · ONLINE' : 'குரல் ஆசிரியர் · ONLINE',
      onEvent: function (what) { noteStt('suitup ' + what); }
    });
  } catch (err) { /* the intro must never stop a lesson */ }
}

/* No Start gate: when the loading checklist is done the app opens the Subjects screen by itself, silently
   (Chrome needs a tap before text to speech and the mic may run; the first tap on Subjects unlocks both). */
function gateMaybeEnter() {
  if (state.view !== 'gate' || state.gateEntering) return;
  if (!gateDone()) return;
  state.gateEntering = true;
  state.greeted = true;
  /* hold on the finished ticks, then a short fade (instant when motion is reduced) into Subjects */
  var hold = typeof window.__gateMin === 'number' && window.__gateMin <= 0 ? 0 : 700;
  setTimeout(function () {
    if (state.view !== 'gate') return;
    var g = document.getElementById('gate');
    if (g && !SH_REDUCED && hold) g.classList.add('is-leaving');
    setTimeout(function () { if (state.view === 'gate') showSubjects(); }, g && !SH_REDUCED && hold ? 300 : 0);
  }, hold);
}

/* the first tap on Subjects (a card, the mic or anywhere else): audio and the mic are allowed from now on */
function unlockVoice() {
  if (state.gesture) return;
  state.gesture = true;
  try { prepareDesktopVoice(); } catch (err) { /* decoration of the permission flow only */ }
  try { TVTSpeech.prime(); } catch (err) { /* no speech engine */ }
  if (isDesktop()) requestMicPermission();
}

/* Type mode: a small link on Subjects. No mic on this screen; the lesson screens still offer voice when it is ready. */
function subjType() {
  unlockVoice();
  subjStopVoice();
  state.subjAsked = true;
  state.typingUntilVoice = true;
  if (whisperLib() && whisperLib().deferBenchmark) whisperLib().deferBenchmark();
  setSubjSay(subjTxt('typing'), 'soft');
}

function greetThen(next) {
  if (state.greeted) {
    next();
    return;
  }
  state.greeted = true;
  var line = { ta: 'வணக்கம்! Ready to learn?', en: 'வணக்கம்! Ready to learn?' };
  releaseForSpeech().then(function () {
    return waitMs(300);
  }).then(function () {
    return TVTSpeech.speak(line);
  }).then(next, next);
}

function viewHtml() {
  if (state.view === 'gate') return gateHtml();
  if (state.loadError) return errorHtml();
  if (!state.content) return loadingHtml();
  if (state.view === 'tutor' && state.tutor) return tutorHtml();
  if (state.view === 'recap' && state.recap) return recapHtml();
  if (state.view === 'quiz' && state.quiz) return quizHtml();
  if (state.view === 'quizend' && state.quiz) return quizEndHtml();
  if (state.view === 'blaster' && state.blaster && state.blaster.game.round) return blasterHtml();
  if (state.view === 'blasterend' && state.blaster) return blasterEndHtml();
  if (state.view === 'lesson') return lessonPageHtml();
  if (state.view === 'subjects') return subjectsHtml();
  if (state.view === 'progress') return progressHtml();
  if (state.view === 'spell' && state.spell) return spellHtml();
  return homeHtml();
}


/* ==========================================================================
   Build t: hands-free wake phrase ("Hey Teacher" / "Hey Avvai" / "Hey Tutor"). Opt-in only (toggle or ?wake=1).
   One recogniser at a time: wake listening runs only on Subjects and the lesson list, and only while the
   screen's own tap-to-talk recogniser is not running. It never opens a microphone stream of its own.
   ========================================================================== */
var WAKE_VIEWS = { gate: 1, subjects: 1, home: 1, lesson: 1, tutor: 1, quiz: 1, quizend: 1, blaster: 1, blasterend: 1, recap: 1, spell: 1, progress: 1 };
var wake = { on: false, rec: null, gen: 0, timer: 0, backoff: 400, armed: false, awaiting: false, awaitTimer: 0, lastWake: 0, paused: false, greeting: false, ignoreUntil: 0 };
var WAKE_GREET = /^(hey|hi|hay|he|hello|ey|aye|ok|okay|ஹே|ஹாய்|ஹெ|ஏய்|வணக்கம்|vanakkam|vanakam|vanakam|vanakkam|wanakkam)$/i;
var WAKE_NAME_AFTER_GREETING = /^(avvai|avai|avvaiyar|avaiyar|ovvai|owai|awai|avvay|a\s?why|a\s?way|ஔவை|ஔவையார்|அவ்வை|அவ்வையார்|அவை|guru|guro|gooroo|gurú|group|groo|குரு|tutor|tuter|tooter|டியூட்டர்|ட்யூட்டர்|டூட்டர்|teacher|teachers|techer|teecher|teach|டீச்சர்|டீசர்)$/i;
/* build ac: the wake phrase is "Hey Teacher" (Chrome hears "Guru" as "group"); "teacher" alone wakes only as the FIRST word */
var WAKE_BARE = /^(teacher|teachers|techer|teecher|டீச்சர்|டீசர்)$/i;
var WAKE_FILLER = /^(oh|o|uh|um|the|a|hey|ஓ|அ)$/i;

function wakeNorm(text) {
  return String(text || '').toLowerCase().replace(/[.,!?;:"“”'’]/g, ' ').replace(/\s+/g, ' ').trim();
}
/* returns null when there is no wake phrase, otherwise the words after it (may be '') */
function wakeParse(text) {
  var words = wakeNorm(text).split(' ').filter(Boolean);
  if (words.length && WAKE_BARE.test(words[0])) return words.slice(1).join(' ');
  for (var i = 0; i < words.length && i < 3; i++) {
    if (!WAKE_GREET.test(words[i])) { if (i === 0) continue; break; }
    var j = i + 1;
    /* "ow wai" is two tokens */
    if (j + 1 < words.length && /^a$/i.test(words[j]) && /^(why|way|wai|vai)$/i.test(words[j + 1])) return words.slice(j + 2).join(' ');
    if (j + 1 < words.length && /^(ow|av)$/i.test(words[j]) && /^wai$/i.test(words[j + 1])) {
      return words.slice(j + 2).join(' ');
    }
    if (j < words.length && WAKE_NAME_AFTER_GREETING.test(words[j])) return words.slice(j + 1).join(' ');
    if (j + 1 < words.length && WAKE_FILLER.test(words[j]) && WAKE_NAME_AFTER_GREETING.test(words[j + 1])) return words.slice(j + 2).join(' ');
    if (j < words.length) return null; /* greeting followed by something that is not a name */
  }
  return null;
}
function wakeWanted() {
  return /(?:^|[?&])wake=1(?:&|$)/.test(location.search || '');
}
function wakeForcedOff() {
  return /(?:^|[?&])wake=0(?:&|$)/.test(location.search || '');
}
/* build w: hands-free is on by default, like Hey Google / Siri. It listens by itself when the microphone is
   already allowed; otherwise the first tap anywhere lets it listen. A denial fails quietly, once. */
function wakeMicReady() { return !!(wake.micOk || wake.gestured); }
function wakeDeniedQuietly() {
  if (wake.denied) return;
  wake.denied = true;
  wake.micOk = false;
  wakeStopRec();
  wakeReplyShow(state.lang === 'en' ? 'The microphone is off for this page. Tap the mic to talk.' : 'இந்தப் பக்கத்திற்கு ஒலிவாங்கி அணைக்கப்பட்டுள்ளது. பேச ஒலிவாங்கியைத் தட்டவும்.');
  wakeLivePaint();
}
function wakePermCheck() {
  if (wake.permAsked) return;
  wake.permAsked = true;
  var q = navigator.permissions && navigator.permissions.query;
  if (!q) { wakeLivePaint(); return; }
  try {
    Promise.resolve(navigator.permissions.query({ name: 'microphone' })).then(function (st) {
      wake.perm = st && st.state;
      if (wake.perm === 'granted') { wake.micOk = true; wakeSync(); }
      else if (wake.perm === 'denied') wakeDeniedQuietly();
      if (st && st.addEventListener) st.addEventListener('change', function () {
        wake.perm = st.state;
        if (st.state === 'granted') { wake.denied = false; wake.micOk = true; wakeSync(); }
        else if (st.state === 'denied') wakeDeniedQuietly();
      });
      wakeLivePaint();
    }, function () { wakeLivePaint(); });
  } catch (err) { wakeLivePaint(); }
}
/* build aa: coming back to the tab (or the page being restored) restarts listening at once */
function wakeResume(why) {
  if (!wake.on) return;
  if (why === 'visible' && wake.hiddenAt && Date.now() - wake.hiddenAt > 8000) {
    /* Chrome ends every recogniser while the tab is away: forget them all and start fresh */
    if (wake.rec) wakeStopRec();
    if (state.view === 'subjects' || state.view === 'home') { try { subjStopVoice(); } catch (err) { /* idle */ } try { stopVoicePick(); } catch (err) { /* idle */ } state.subjVoicePending = false; }
  }
  wake.hiddenAt = 0;
  wakeSchedule(100);
}
/* build ac3b: Android Chrome suspends speech when the tab or app goes away, and onend never fires. So speech is cancelled
   on the way out, and on the way back the speaking state is cleared (unless a line is really playing) and listening restarts. */
function speakAway(why) {
  wake.greeting = false;
  try { TVTSpeech.abort(); } catch (err) { /* idle */ }
  try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch (err) { /* idle */ }
  if (state.tutorSpeaking) speakForceClear(why); else { speakWatchState.lineSince = 0; speakWatchState.idleSince = 0; speakWatchState.synthSince = 0; micStatePaint(); }
}
function speakBack(why) {
  wake.greeting = false;
  var playing = false;
  try { playing = !!(window.speechSynthesis && window.speechSynthesis.speaking); } catch (err) { playing = false; }
  speakWatchState.lineSince = 0; speakWatchState.idleSince = 0; speakWatchState.synthSince = 0; wake.ttsSince = 0;
  if (!playing || wake.hiddenAt) speakForceClear(why);
  wake.ignoreUntil = 0;
  try { if (!state.holding && state.view === 'tutor') applyMicMode(); } catch (err) { /* none */ }
  micStatePaint();
}
document.addEventListener('visibilitychange', function () {
  if (document.hidden) { wake.hiddenAt = Date.now(); speakAway('hidden'); return; }
  speakBack('visible');
  wakeResume('visible');
});
window.addEventListener('pagehide', function () { wake.hiddenAt = wake.hiddenAt || Date.now(); speakAway('pagehide'); });
window.addEventListener('pageshow', function (e) {
  if (e && e.persisted && !wake.hiddenAt) wake.hiddenAt = Date.now() - 9000; /* restored from the back-forward cache */
  speakBack('pageshow');
  wakeResume(e && e.persisted ? 'visible' : 'pageshow');
});
window.addEventListener('focus', function () { wakeSchedule(100); });
function wakeGesture() {
  if (wake.needTap) { wake.needTap = false; if (wake.on && !wake.denied) wakeSchedule(50); wakeLivePaint(); }
  if (wake.gestured) return;
  wake.gestured = true;
  if (wake.on && !wake.denied) wakeSchedule(50);
  wakeLivePaint();
}
/* the small always-visible listening indicator (and the calm "tap once" hint before the first tap) */
function wakeLiveMode() { return wake.denied ? 'off' : (wake.needTap ? 'tap' : wake.armed ? 'armed' : (wakeMicReady() && wake.rec ? 'on' : (wakeMicReady() ? 'idle' : 'tap'))); }
function wakeLivePaint() {
  var el = document.getElementById('wake-live');
  var show = wake.on && wakeSupported() && !!state.content && !state.loadError && state.view !== 'gate' && !document.getElementById('mic-strip') && (!document.querySelector('.ux-voice') || wakeLiveMode() === 'tap'); /* build ab: the big mic stage already says it; the pill only shows where there is none, except the one-tap call to action */
  try { document.body.classList.toggle('has-pill', !!show); } catch (err) { /* no body yet */ }
  if (!show) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement('div');
    el.id = 'wake-live';
    el.className = 'wake-live';
    el.setAttribute('role', 'status');
    document.body.appendChild(el);
  }
  var mode = wakeLiveMode();
  var en = { on: 'Hands-free on', armed: 'Listening\u2026', idle: 'Hands-free on', tap: 'Tap once to let Teacher listen', off: 'Hands-free paused' };
  var ta = { on: '\u0BB9\u0BC7\u0BA3\u0BCD\u0B9F\u0BCD\u0BB8\u0BCD-\u0B83\u0BAA\u0BCD\u0BB0\u0BC0', armed: '\u0B95\u0BC7\u0B9F\u0BCD\u0B95\u0BBF\u0BB1\u0BA4\u0BC1\u2026', idle: '\u0BB9\u0BC7\u0BA3\u0BCD\u0B9F\u0BCD\u0BB8\u0BCD-\u0B83\u0BAA\u0BCD\u0BB0\u0BC0', tap: '\u0B9F\u0BC0\u0B9A\u0BCD\u0B9A\u0BB0\u0BCD \u0B95\u0BC7\u0B9F\u0BCD\u0B95 \u0B92\u0BB0\u0BC1 \u0BAE\u0BC1\u0BB1\u0BC8 \u0BA4\u0B9F\u0BCD\u0B9F\u0BB5\u0BC1\u0BAE\u0BCD', off: '\u0BB9\u0BC7\u0BA3\u0BCD\u0B9F\u0BCD\u0BB8\u0BCD-\u0B83\u0BAA\u0BCD\u0BB0\u0BC0 \u0B87\u0B9F\u0BC8\u0BA8\u0BBF\u0BB1\u0BC1\u0BA4\u0BCD\u0BA4\u0BAE\u0BCD' };
  el.dataset.mode = mode;
  el.innerHTML = '<i class="wake-live-dot" aria-hidden="true"></i><span>' + esc((state.lang === 'en' ? en : ta)[mode]) + '</span>';
}
function wakeSupported() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }
function wakeTxt(key) {
  var en = { toggle: 'Hands-free', hint: 'Say \u201CHey Teacher\u201D or \u201CHey Avvai\u201D', listening: 'Listening\u2026', on: 'Hands-free on', off: 'Hands-free off' };
  var ta = { toggle: '\u0BB9\u0BC7\u0BA3\u0BCD\u0B9F\u0BCD\u0BB8\u0BCD-\u0B83\u0BAA\u0BCD\u0BB0\u0BC0', hint: '\u201C\u0BB9\u0BC7 \u0B9F\u0BC0\u0B9A\u0BCD\u0B9A\u0BB0\u0BCD\u201D \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 \u201C\u0BB9\u0BC7 \u0B85\u0BB5\u0BCD\u0BB5\u0BC8\u201D \u0B8E\u0BA9\u0BCD\u0BB1\u0BC1 \u0B9A\u0BCA\u0BB2\u0BCD\u0BB2\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD', listening: '\u0B95\u0BC7\u0B9F\u0BCD\u0B95\u0BBF\u0BB1\u0BA4\u0BC1\u2026', on: '\u0BB9\u0BC7\u0BA3\u0BCD\u0B9F\u0BCD\u0BB8\u0BCD-\u0B83\u0BAA\u0BCD\u0BB0\u0BC0 \u0B87\u0BAF\u0B95\u0BCD\u0B95\u0BAE\u0BCD', off: '\u0BB9\u0BC7\u0BA3\u0BCD\u0B9F\u0BCD\u0BB8\u0BCD-\u0B83\u0BAA\u0BCD\u0BB0\u0BC0 \u0BA8\u0BBF\u0BB1\u0BC1\u0BA4\u0BCD\u0BA4\u0BAE\u0BCD' };
  return (state.lang === 'en' ? en : ta)[key];
}
function wakeToggleHtml() {
  if (!wakeSupported()) return '';
  return '<button type="button" class="wake-toggle' + (wake.on ? ' is-on' : '') + '" id="wake-toggle" data-action="wake-toggle" aria-pressed="' + (wake.on ? 'true' : 'false') + '" title="' + esc(wakeTxt('toggle')) + '">' +
    icon('headphones') + '<span>' + esc(wakeTxt('toggle')) + '</span><i class="wake-dot" aria-hidden="true"></i></button>' +
    '<span class="wake-hint" id="wake-hint"' + (wake.on ? '' : ' hidden') + '>' + esc(wake.armed ? wakeTxt('listening') : wakeTxt('hint')) + '</span>';
}
function wakeSay(text, mode) {
  if (state.view === 'subjects') setSubjSay(text, mode);
  else if (state.view === 'home') setPickSay(text, mode);
}
function wakeChime() {
  try {
    var ctx = uiAudio();
    if (!ctx || state.muted) return;
    var t = ctx.currentTime;
    [880, 1318.5].forEach(function (f, i) {
      var o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * 0.09);
      g.gain.exponentialRampToValueAtTime(0.06, t + i * 0.09 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.09 + 0.22);
      o.connect(g); g.connect(ctx.destination);
      o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.25);
    });
  } catch (err) { /* no audio */ }
}
function wakePulse() {
  var orbs = document.querySelectorAll('.ux-orb');
  for (var i = 0; i < orbs.length; i++) { orbs[i].classList.add('is-woken'); }
  orbPulse(0.9);
  setTimeout(function () { var o = document.querySelectorAll('.ux-orb'); for (var k = 0; k < o.length; k++) o[k].classList.remove('is-woken'); }, 1400);
}
function wakeHintPaint() {
  var h = document.getElementById('wake-hint');
  if (h) h.textContent = wake.armed ? wakeTxt('listening') : wakeTxt('hint');
  var b = document.getElementById('wake-toggle');
  if (b) b.classList.toggle('is-armed', !!(wake.on && wake.rec));
  wakeLivePaint();
}
function wakeBusyElsewhere() {
  /* another recogniser owns the mic: tap-to-talk on this screen, the tutor, a game */
  if (state.subjRec || state.subjVoicePending || state.pickRec || state.recRunning || state.holding || state.spellRec) {
    /* build aa: a screen recogniser that dies without an end event must not keep hands-free out for good. On the two pick
       screens (one short question each) 45 s is far past any real turn, so they are released and wake listening resumes. */
    if (!wake.ownSince) wake.ownSince = Date.now();
    if (Date.now() - wake.ownSince > 45000 && (state.view === 'subjects' || state.view === 'home')) {
      wake.ownSince = 0;
      try { subjStopVoice(); } catch (err) { /* idle */ }
      try { stopVoicePick(); } catch (err) { /* idle */ }
      state.subjVoicePending = false;
    } else return true;
  } else wake.ownSince = 0;
  if (state.tutorSpeaking) return true;
  if (window.speechSynthesis && window.speechSynthesis.speaking) {
    /* build aa: Chrome sometimes leaves "speaking" on after a line ends (never fires onend). After 25 s of it the flag is
       stuck, so clear it: hands-free must never wait forever on a voice that is not talking. */
    if (!wake.ttsSince) wake.ttsSince = Date.now();
    if (Date.now() - wake.ttsSince > 25000 && !state.tutorSpeaking) {
      try { window.speechSynthesis.cancel(); } catch (err) { /* idle */ }
      try { window.speechSynthesis.resume(); } catch (err) { /* idle */ }
      wake.ttsSince = 0;
    } else return true;
  } else wake.ttsSince = 0;
  if (document.querySelector('.su-root')) return true;
  return false;
}
function wakeCanRun() {
  return (wake.on || talk.open) && (wakeMicReady() || talk.open) && !wake.denied && !wake.needTap && wakeSupported() && !!WAKE_VIEWS[state.view] && !state.loadError && !!state.content;
}
function wakeStopRec() {
  wake.gen++;
  if (wake.rec) { var r = wake.rec; wake.rec = null; try { r.onend = null; r.abort(); } catch (err) { /* ended */ } }
  wakeHintPaint();
}
function wakeSchedule(ms) {
  clearTimeout(wake.timer);
  wake.timer = setTimeout(wakeSync, ms);
}
/* keep the wake recogniser in step with the screen */
function wakeSync() {
  if (!wakeCanRun()) { if (wake.rec) wakeStopRec(); wake.armed = false; wake.auto = false; return; }
  if (wakeBusyElsewhere()) { if (wake.rec) wakeStopRec(); wakeSchedule(600); return; }
  if (wake.rec) {
    /* build aa: a recogniser that never reported it started (Chrome can drop it silently) is recycled */
    if (!wake.recUp && Date.now() - wake.recAt > 6000) { wakeStopRec(); wake.backoff = 400; wakeSchedule(200); return; }
    wakeAutoArmMaybe();
    wakeSchedule(600);
    return;
  } /* keep watching for tap-to-talk or TTS taking the mic */
  wakeStart();
}
/* build aa: the student never taps the mic. On the screens that have no mic of their own (lesson list, lesson page,
   progress, recaps, end screens), arriving on the screen opens a short command window: say "start practice" or
   "unit 2" straight away, no wake phrase. Silence just closes it quietly; "Hey Teacher" always works. */
var WAKE_AUTO_VIEWS = { home: 1, lesson: 1, progress: 1, recap: 1, quizend: 1, blasterend: 1 };
var WAKE_AUTO_MS = 10000;
function wakeScreenKey() { return state.view + '|' + (state.lessonId || '') + '|' + (state.part || '') + '|' + (state.section || ''); }
function wakeAutoArmMaybe() {
  if (wake.armed || !wake.rec || !wake.recUp || !WAKE_AUTO_VIEWS[state.view] || talk.open) return;
  var key = wakeScreenKey();
  if (wake.autoKey === key) return;
  wake.autoKey = key;
  wake.armed = true;
  wake.auto = true;
  wake.armAt = Date.now();
  wakeArmPaint();
  wakeHintPaint();
  clearTimeout(wake.awaitTimer);
  wake.awaitTimer = setTimeout(function () {
    if (!wake.armed || !wake.auto) return;
    wakeDisarm();
  }, WAKE_AUTO_MS);
}
function wakeStart() {
  var Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
  var rec;
  try { rec = new Ctor(); } catch (err) { return; }
  var gen = ++wake.gen;
  rec.lang = state.lang === 'en' ? 'en-IN' : 'ta-IN';
  rec.interimResults = true;
  rec.maxAlternatives = 3;
  rec.continuous = true;
  var startedAt = Date.now();
  wake.recAt = startedAt;
  wake.recUp = false;
  rec.onstart = function () { if (gen === wake.gen) { wake.recUp = true; wake.everUp = true; } };
  rec.onaudiostart = function () { if (gen === wake.gen) { wake.recUp = true; wake.everUp = true; } };
  rec.onresult = function (event) {
    if (gen !== wake.gen) return;
    wake.recUp = true;
    var rows = [], final = false, i, j;
    for (i = event.resultIndex || 0; i < event.results.length; i++) {
      if (event.results[i].isFinal) final = true;
      var alts = [];
      for (j = 0; j < event.results[i].length; j++) alts.push(event.results[i][j].transcript);
      rows.push(alts);
    }
    wakeHeard(rows, final);
  };
  rec.onerror = function (e) {
    if (gen !== wake.gen) return;
    var err = e && e.error;
    if (err === 'not-allowed' || err === 'service-not-allowed') {
      /* build aa: on a phone this can mean "no tap yet" rather than "permission refused". If listening worked before, or
         the permission reads granted, wait for the next tap anywhere and restart then, instead of giving up for good. */
      if (wake.everUp || wake.perm === 'granted') { wake.needTap = true; wakeStopRec(); wakeReplyShow(state.lang === 'en' ? 'Tap once to let Teacher listen.' : '\u0B92\u0BB0\u0BC1 \u0BA4\u0B9F\u0BCD\u0B9F\u0BC1 \u0BA4\u0B9F\u0BCD\u0B9F\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD.'); wakeLivePaint(); return; }
      wakeDeniedQuietly(); return;
    }
    if (err === 'audio-capture') { wake.backoff = Math.min(8000, Math.max(wake.backoff, 1000) * 2); }
    /* build aa: no-speech, aborted, network and the rest normally end the session; if onend never comes, recycle anyway */
    setTimeout(function () { if (gen === wake.gen && wake.rec === rec) { wakeStopRec(); wakeSchedule(Math.max(400, wake.backoff)); } }, 1500);
  };
  rec.onend = function () {
    if (gen !== wake.gen) return;
    wake.rec = null;
    /* quick ends back off; a long healthy session restarts promptly */
    wake.backoff = Date.now() - startedAt < 1500 ? Math.min(4000, wake.backoff * 2) : 400;
    wakeSchedule(wake.backoff);
    wakeHintPaint();
  };
  wake.rec = rec;
  try { rec.start(); } catch (err) { wake.rec = null; wakeSchedule(1500); return; }
  wakeHintPaint();
}
/* build w: a wake phrase arms command-listening at once, on the interim result, with a soft cue, a visible armed
   ring and a "Listening…" caption. No speech prompt first, no recogniser restart, and never the chat panel. */
var WAKE_ARM_MS = 6000;
function wakeCueShort() {
  try {
    var ctx = uiAudio();
    if (!ctx || state.muted) return;
    var t = ctx.currentTime;
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(988, t); o.frequency.exponentialRampToValueAtTime(1318.5, t + 0.12);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.07, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    o.connect(g); g.connect(ctx.destination);
    o.start(t); o.stop(t + 0.2);
  } catch (err) { /* no audio */ }
}
/* a greeting that follows the clock (Good morning / afternoon / evening, \u0B95\u0BBE\u0BB2\u0BC8 / \u0BAE\u0BA4\u0BBF\u0BAF / \u0BAE\u0BBE\u0BB2\u0BC8 \u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD) */
function greetingText() {
  var h = new Date().getHours();
  var k = h < 12 ? 0 : (h < 17 ? 1 : 2);
  if (state.lang === 'en') return ['Good morning', 'Good afternoon', 'Good evening'][k];
  return ['\u0B95\u0BBE\u0BB2\u0BC8 \u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD', '\u0BAE\u0BA4\u0BBF\u0BAF \u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD', '\u0BAE\u0BBE\u0BB2\u0BC8 \u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD'][k];
}
/* build ad1: "Hey Teacher" greets by the clock, asks the question that fits THIS screen, then listens right away.
   Its own voice is never taken as an answer: results are ignored while it speaks and for 300 ms after. */
function wakePromptLine() {
  var en = state.lang === 'en';
  var v = state.view;
  if (v === 'subjects') return en ? 'Which subject?' : subjTxt('ask');
  if (v === 'home') return en ? 'Which lesson?' : uxTxt('pickUnit');
  if (v === 'lesson') return en ? 'Say a section name, or say start.' : '';
  if (v === 'gate') return en ? 'Say a subject to begin.' : '';
  if (v === 'tutor') {
    var sh = false, rd = false;
    try { sh = shooterLive(); } catch (err) { sh = false; }
    try { rd = fcLive() && fcStage(state.tutor) === 'read'; } catch (err) { rd = false; }
    if (sh) return en ? 'Say a word to shoot.' : '';
    if (rd) return en ? 'Read the words aloud, or say next.' : '';
    return en ? 'Say your answer, next, repeat, or ask me anything.' : '';
  }
  if (v === 'quiz') return en ? 'Say your answer, or ask me anything.' : '';
  if (v === 'blaster') return en ? 'Say a word to blast.' : '';
  if (v === 'spell') return en ? 'Say the letters, or ask me anything.' : '';
  if (v === 'quizend' || v === 'blasterend' || v === 'recap') return en ? 'Well done. Say next lesson, home, or ask me anything.' : '';
  if (v === 'progress') return en ? 'Say back, or ask me anything.' : '';
  return en ? 'How can I help?' : '';
}
function wakeGreetLine() {
  var g = greetingText(), q = wakePromptLine();
  return g + (state.lang === 'en' ? '! ' : '. ') + q;
}
function wakeGreetThenArm() {
  if (wake.greeting) return;
  wake.greeting = true;
  var line = wakeGreetLine();
  wake.armed = true; wake.armAt = Date.now(); wake.auto = false;
  wakeHintPaint(); wakeArmPaint();
  wakeSpeakLine(line, line, function () {
    wake.ignoreUntil = Date.now() + 300;
    wake.greeting = false;
    wakeArm(); /* listen right away */
  });
}
function wakeArmPaint() {
  document.body.classList.toggle('wake-listening', !!wake.armed);
  var h = document.getElementById('wake-hint');
  if (h) h.classList.toggle('is-listening', !!wake.armed);
}
function wakeArm() {
  wake.armed = true;
  wake.auto = false;
  wake.armAt = Date.now();
  wakeCueShort();
  wakePulse();
  wakeSay(wakeTxt('listening'), 'listen');
  if (state.view !== 'subjects') wakeReplyShow(wakeTxt('listening'));
  wakeHintPaint();
  wakeArmPaint();
  clearTimeout(wake.awaitTimer);
  wake.awaitTimer = setTimeout(wakeArmTimeout, WAKE_ARM_MS);
}
/* no command within about 6 s: quietly back to wake-listening, with a gentle hint. Never stuck. */
function wakeArmTimeout() {
  if (!wake.armed) return;
  wake.armed = false;
  wakeHintPaint();
  wakeArmPaint();
  wakeReplyShow('');
  wakeSpeakLine('I didn\u2019t hear a command. Say \u201CHey Teacher\u201D when you need me.', '\u0B95\u0B9F\u0BCD\u0B9F\u0BB3\u0BC8 \u0B95\u0BC7\u0B9F\u0BCD\u0B95\u0BB5\u0BBF\u0BB2\u0BCD\u0BB2\u0BC8. \u0BA4\u0BC7\u0BB5\u0BC8\u0BAA\u0BCD\u0BAA\u0B9F\u0BCD\u0B9F\u0BBE\u0BB2\u0BCD \u201C\u0BB9\u0BC7 \u0B9F\u0BC0\u0B9A\u0BCD\u0B9A\u0BB0\u0BCD\u201D \u0B8E\u0BA9\u0BCD\u0BB1\u0BC1 \u0B9A\u0BCA\u0BB2\u0BCD\u0BB2\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD.');
  if (state.view === 'subjects' || state.view === 'home') wakeIdle();
}
function wakeDisarm() {
  wake.armed = false;
  wake.auto = false;
  clearTimeout(wake.awaitTimer);
  wakeHintPaint();
  wakeArmPaint();
}
function wakeRowsRest(rows) {
  var rest = null;
  for (var k = 0; k < rows.length && rest === null; k++) for (var a = 0; a < rows[k].length && rest === null; a++) rest = wakeParse(rows[k][a]);
  return rest;
}
/* one utterance while armed: words after the wake phrase (or the whole utterance) are the command */
function wakeArmedHeard(rows, final) {
  var first = rows.length ? rows[0][0] : '';
  if (first && String(first).trim()) { try { orbWords(first); } catch (e) { /* none */ } } /* the orb follows the words while a command window is open */
  var rest = wakeRowsRest(rows);
  var cmd = rest !== null ? rest : String(first || '').trim();
  if (!final) {
    if (cmd) { wakeSay('\u201C' + cmd + '\u201D', 'listen'); if (state.view !== 'subjects') wakeReplyShow('\u201C' + cmd + '\u201D'); }
    return;
  }
  var quiet = !!wake.auto;
  wakeDisarm();
  if (cmd) wakeRunCommand(rows.map(function (r) { return wakeStripLead(r[0]); }), quiet);
  else if (!wake.armed) { /* the final of the wake phrase itself: keep listening for the command */ }
}
function wakeHeard(rows, final) {
  var first = rows.length ? rows[0][0] : '';
  if (wake.greeting || state.tutorSpeaking || Date.now() < (wake.ignoreUntil || 0)) return; /* its own voice is never an answer */
  /* build w: hands-free holds the mic on screens without their own recogniser, so the orb still reacts to words */
  if (first && String(first).trim()) { try { orbWords(first); } catch (e) {} }
  if (wake.armed) {
    /* waiting for the command. The final result of the bare wake phrase itself just settles it. */
    var r0 = wakeRowsRest(rows);
    if (r0 !== null && !r0) { if (!final) return; return; }
    wakeArmedHeard(rows, final);
    return;
  }
  if (talk.open) {
    /* the chat panel is open (opened only by its button): speech goes to it, but a wake never adds to it */
    if (wakeRowsRest(rows) !== null) {
      if (!final) { wakeArm(); return; }
      var rest1 = wakeRowsRest(rows);
      wake.armed = true; wake.armAt = Date.now();
      clearTimeout(wake.awaitTimer);
      wake.awaitTimer = setTimeout(wakeArmTimeout, WAKE_ARM_MS);
      if (rest1) { wakeDisarm(); wakeRunCommand(rows.map(function (r) { var p = wakeParse(r[0]); return p === null ? r[0] : p; })); }
      return;
    }
    var said = String(first || '').trim();
    if (!final) return;
    if (said) { if (/^(close|stop talking|bye bye)\b|மூடு/.test(said.toLowerCase()) && said.split(' ').length <= 3) { talkClose(); return; } talkTurn(said); }
    return;
  }
  var rest = wakeRowsRest(rows);
  if (rest === null) return; /* not woken: ignore silently */
  var now = Date.now();
  if (now - wake.lastWake < 1500) return; /* debounce */
  wake.lastWake = now;
  if (rest) {
    if (!final) {
      /* same breath: show the cue, run the command on the final result as before */
      wakeCueShort(); wakePulse();
      wakeSay('\u201C' + rest + '\u201D', 'listen');
      return;
    }
    wakeRunCommand(rows.map(function (r) { var p = wakeParse(r[0]); return p === null ? r[0] : p; }));
    return;
  }
  /* bare wake phrase: a time-aware greeting and the screen's question, then listening */
  wakeGreetThenArm();
}
function wakeStripLead(text) {
  var p = wakeParse(text);
  return p === null ? String(text || '').trim() : p;
}
function wakeIdle() {
  if (state.view === 'subjects') setSubjSay(subjTxt('idle'), '');
  else if (state.view === 'home') setPickSay(uxSayLine(), '');
}
function wakeRunCommand(texts, quiet) {
  texts = texts.filter(function (t) { return t && t.trim(); });
  if (!texts.length) { wakeIdle(); return; }
  /* build t addition: voice navigation works from any screen */
  if (wakeHeadChoice.ids && wakeHeadChoiceTry(texts)) { wake.lastCmd = texts[0]; wake.lastOk = true; wakeReplyPaint(); wakeHintPaint(); return; }
  var cmd = null, c;
  for (c = 0; c < texts.length && !cmd; c++) cmd = wakeCmdParse(texts[c]);
  var done = false;
  if (cmd) {
    cmd.alts = texts.filter(function (x) { return x !== texts[c - 1]; });
    try { done = wakeNavExec(cmd); } catch (err) { done = false; }
  }
  if (!done && (state.view === 'subjects' || state.view === 'home')) {
    /* older subject / unit matching on the pick screens */
    if (texts.some(matchProgress)) { showProgress(); done = true; }
    else if (state.view === 'subjects') {
      var allowed = subjOpenIds();
      var hits = [];
      for (var i = 0; i < texts.length && hits.length !== 1; i++) hits = matchSubjects(texts[i], allowed);
      if (hits.length === 1) { chooseSubject(hits[0]); done = true; }
      if (!done && window.TVTMatch) {
        var sopts = allowed.map(function (id) { var sb = SUBJECTS.filter(function (x) { return x.id === id; })[0]; return { id: id, labels: [sb.en, sb.ta].concat(sb.words || []) }; });
        var sres = TVTMatch.pick(texts, sopts);
        var nm = function (id) { return subjName(SUBJECTS.filter(function (x) { return x.id === id; })[0]); };
        if (sres.kind === 'match') { chooseSubject(sres.id); done = true; }
        else if (sres.kind === 'ambiguous') { var two = sres.ids.slice(0, 2); wakeHeadChoice = { ids: null, at: 0 }; wakeSpeakLine('Did you mean ' + nm(two[0]) + ' or ' + nm(two[1]) + '?', subjTxt('which').replace('{a}', nm(two[0])).replace('{b}', nm(two[1])), function () { wakeArm(); }); done = true; }
      }
    } else if (homePart()) {
      var lessons = subjectLessons(homePart());
      var ures = parseUnitVoiceEx(texts, lessons);
      if (ures.kind === 'match' || ures.kind === 'ambiguous') { unitVoiceAct(ures, lessons, true); done = true; }
    }
  }
  wake.lastCmd = texts[0];
  wake.lastOk = done;
  if (!done && quiet) { wakeHintPaint(); return; } /* build aa: a command window that heard something else stays quiet */
  if (done) wake.autoKey = ''; /* a command was done: the next screen opens its own window */
  if (!done && window.AvvaiBrain && (AvvaiBrain.intentOf(texts[0]) || (AvvaiBrain.level1.state === 'ready' && texts[0].split(' ').length >= 2))) {
    /* build w: not a navigation command, so Avvai answers it as conversation: a short spoken answer and a caption.
       The chat panel is never opened by a wake; it opens only from its own button. */
    wakeAnswerAloud(texts[0]);
    done = true;
  }
  if (!done) wakeUnknown();
  else { wakeReply.text = ''; wakeReplyPaint(); }
  wakeHintPaint();
}

/* ==========================================================================
   Build t (addition): after a wake phrase, the whole app is voice-navigable from any screen.
   Commands are matched loosely in English, Tamil script and Tanglish, and reuse the app's own handlers.
   ========================================================================== */
var WAKE_ALL_VIEWS = { subjects: 1, home: 1, lesson: 1, tutor: 1, quiz: 1, quizend: 1, blaster: 1, blasterend: 1, recap: 1, spell: 1, progress: 1 };
var wakeReply = { text: '', timer: 0 };

function wakeCmdNorm(t) {
  return String(t || '').toLowerCase().normalize('NFC').replace(/[.,!?;:"“”'’]/g, ' ').replace(/\s+/g, ' ').trim();
}
/* returns { kind, ... } or null */
function wakeCmdParse(text) {
  var t = wakeCmdNorm(text);
  if (!t) return null;
  /* build w: on a flashcard, "flip" words flip the card */
  if (/^(please )?(flip|turn|turn over|turn it over|show answer|show the answer|answer)( the card| it| over)?$|திருப்பு|பதில் காட்டு|^பதில்$/.test(t)) return { kind: 'flip' };
  var has = function (re) { return re.test(t); };
  if (has(/\b(stop|be quiet|quiet|silence|shut up|pause speaking)\b|நிறுத்து|அமைதி|போதும்|niruthu|niruttu|amaidhi|podhum/)) return { kind: 'stop' };
  if (has(/\b(slower|slow down|slowly|slow)\b|மெதுவாக|மெதுவா|medhuva|medhuvaa|medhaga/)) return { kind: 'slower' };
  if (has(/\b(read again|repeat|say again|say it again|read it again|once more|again please)\b|மீண்டும் படி|மறுபடி|மீண்டும் சொல்|திரும்ப|marubadi|meendum|thirumba/)) return { kind: 'repeat' };
  var hid = subjHiddenAsk(t);
  if (hid && !/\b(unit|lesson|chapter)\b/.test(t)) return { kind: 'hidden', say: hid };
  var partWord = /\b(prose|poem|poems|poetry|grammar)\b|உரைநடை|செய்யுள்|இலக்கணம்/.test(t);
  if (!partWord && has(/\b(english|inglish)\b|ஆங்கிலம்|ஆங்கிலத்தில்/) && !has(/\b(tamil|thamizh|tamizh)\b|தமிழ்/)) return { kind: 'lang', lang: 'en' };
  if (has(/\b(tamil|thamizh|tamizh)\b|தமிழ்|தமிழில்|tamill?il/)) return { kind: 'lang', lang: 'ta' };
  if (matchProgress(t) || has(/முன்னேற்றம்|என் முன்னேற்றம்/)) return { kind: 'progress' };
  if (has(/\b(home|subjects|subject list|main menu|go home)\b|முகப்பு|பாடங்கள்|வீடு|mugappu|paadangal/)) return { kind: 'subjects' };
  if (has(/^(go )?back\b|\bgo back\b|பின்னால்|பின் செல்|திரும்பு|திரும்பி|pinnadi|pinnal|thirumbi/)) return { kind: 'back' };
  if (has(/\b(previous|prev|before|last one|go back one)\b|முந்தைய|முந்தையது|முன்னால்|mundhaiya|munthiya|munnadi/)) return { kind: 'prev' };
  if (has(/\b(next|forward|skip|continue)\b|அடுத்த|அடுத்தது|அடுத்ததை|adhutha|adutha|aduthathu|adutha/)) return { kind: 'next' };
  if (has(/\b(quiz|test me)\b|வினாடி வினா|தேர்வு|வினாடிவினா|vinadi vina|vinadivina/)) return { kind: 'quiz' };
  if (has(/\b(game|play|blaster|shooter)\b|விளையாட்டு|விளையாட|vilaiyattu|vilayattu|vilaiyadu/)) return { kind: 'game' };
  var subs = matchSubjects(t, null);
  var startWord = /\b(start|begin|practi[cs]e|study)\b|தொடங்கு|ஆரம்பி|பயிற்சி|thodangu|aarambi|payirchi/.test(t);
  if (startWord && !/\b(unit|lesson|chapter)\b/.test(t)) return { kind: 'start' };
  var unitWord = /\b(unit|lesson|chapter|alagu|paadam|padam)\b|அலகு|பாடம்/.test(t);
  if (subs.length === 1 && !unitWord) {
    /* build y: "Geography Lithosphere": a subject plus other words is a heading inside that subject */
    var restToks = t.replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter(function (tk) {
      if (tk.length < 4 || /^(open|show|take|please|class|subject|subjects|lesson|lessons|unit|units|chapter|start|study|learn|about|want|guru|avvai|hey|with|from|into|that|this)$/.test(tk)) return false;
      return !SUBJECTS.some(function (s) { return s.words.some(function (w) { return w === tk || (tk.length >= 5 && w.length >= 5 && w.indexOf(tk.slice(0, 5)) === 0); }); });
    });
    if (restToks.length) return { kind: 'unit', subject: subs[0], text: t };
    return { kind: 'subject', id: subs[0] };
  }
  if (unitWord || /\d/.test(t) || subs.length === 0) {
    return { kind: 'unit', subject: subs.length === 1 ? subs[0] : '', text: t };
  }
  if (subs.length === 1) return { kind: 'subject', id: subs[0] };

  return null;
}

function wakeGameOk() {
  var b = currentBundle();
  return !!(b && b.lesson && (b.lesson.questions || []).some(function (q) { return TVTExercise.gameOk(q); }));
}
function wakeNavLessonId() {
  if (state.view === 'tutor' && state.tutor) return state.tutor.lessonId;
  if (state.view === 'quiz' && state.quiz) return state.quiz.lessonId || state.lessonId;
  if (state.view === 'blaster' && state.blaster) return state.blaster.lessonId || state.lessonId;
  return state.lessonId;
}
function wakeNavPart() {
  var id = wakeNavLessonId();
  var loc = id ? locateLesson(id) : null;
  if (loc && loc.lesson && loc.lesson.part) return loc.lesson.part;
  return homePart();
}
/* build y: find a lesson heading by voice in any open subject: fuzzy whole words, stems, one-letter slips, both languages */
var HEAD_STOP = /^(open|show|take|please|the|and|for|with|into|from|class|subject|subjects|lesson|lessons|unit|units|chapter|chapters|number|start|study|learn|about|want|guru|avvai|hey|that|this|you|can|let|lets|play|read|tell|go|goto|ku|po|thirandhu|thiru|\u0BA4\u0BBF\u0BB1|\u0BAA\u0BCB|\u0B95\u0BCD\u0B95\u0BC1)$/;
function headToks(str) {
  return String(str || '').toLowerCase().normalize('NFC').replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean);
}
function headTokScore(q, w) {
  if (q === w) return 1;
  if (q.length >= 4 && w.length >= 4 && (w.indexOf(q) === 0 || q.indexOf(w) === 0)) return 0.9;
  if (/[^\x00-\x7f]/.test(q) && q.length >= 4 && w.length >= 4 && w.slice(0, 4) === q.slice(0, 4)) return 0.8;
  if (q.length >= 6 && w.length >= 6 && subjEdit1(q, w)) return 0.85;
  return 0;
}
function headNumberOf(text) {
  var raw = String(text || '').toLowerCase().replace(/[.,!?"'\u201C\u201D]/g, ' ').replace(/\s+/g, ' ').trim();
  var m = raw.match(/(?:unit|lesson|chapter|number|no|\u0B85\u0BB2\u0B95\u0BC1|\u0BAA\u0BBE\u0B9F\u0BAE\u0BCD)\s*(\d{1,2}|[a-z\u0B80-\u0BFF]+)/);
  var n = 0;
  if (m) n = /^\d+$/.test(m[1]) ? parseInt(m[1], 10) : (NUM_WORDS[m[1]] || 0);
  if (!n) { var d = raw.match(/^\D*(\d{1,2})\D*$/); if (d) n = parseInt(d[1], 10); }
  return n;
}
/* generic words never pick a lesson on their own (unless that is all that was said) */
var HEAD_GENERIC = /^(india|indian|tamil|nadu|world|state|states|early|age|ages|modern|ancient|forms?|\u0B87\u0BA8\u0BCD\u0BA4\u0BBF\u0BAF\u0BBE|\u0B87\u0BA8\u0BCD\u0BA4\u0BBF\u0BAF|\u0BA4\u0BAE\u0BBF\u0BB4\u0BCD|\u0BA8\u0BBE\u0B9F\u0BC1|\u0B89\u0BB2\u0B95\u0BAE\u0BCD|\u0BAA\u0BBE\u0B9F\u0BAE\u0BCD|\u0B85\u0BB2\u0B95\u0BC1)$/;
var HEAD_QUESTION = /^(what|whats|why|how|who|when|where|which|tell|explain|define|describe|is|are|do|does|can|could|would|should)\b|\?$/;
/* -> { ids: [best, ...close seconds], many: bool (more than three fit), part } ; ids is empty when nothing fits */
function wakeFindHeading(text, subj, alts) {
  /* build ad1: only what is visible. On a subject's lesson list that is that subject's lessons; elsewhere every open subject */
  var part = subj || (state.view === 'home' && !wakeFindHeading.deep ? homePart() : '');
  var parts = part ? [part] : subjOpenIds();
  var pool = [];
  parts.forEach(function (pt) { subjectLessons(pt).forEach(function (l) { if (pool.indexOf(l) < 0) pool.push(l); }); });
  var num = headNumberOf(text);
  if (num && part) {
    var sorted = unitsSorted(pool);
    var byNum = sorted.filter(function (l) { return unitInfo(l).n === num; })[0] || (sorted.some(function (l) { return unitInfo(l).n; }) ? null : sorted[num - 1]);
    if (byNum) return { ids: [byNum.id], num: true };
  }
  var lowered = String(text || '').toLowerCase().trim();
  if (!part && HEAD_QUESTION.test(lowered) && !/\b(unit|lesson|chapter)\b/.test(lowered)) return { ids: [] };
  var opts = lessonOptions(pool);
  if (!part) opts.forEach(function (o) { o.n = 0; }); /* unit numbers collide between subjects */
  var texts = [text].concat(alts || []);
  /* a subject word in the sentence ("Geography Lithosphere") is not part of the heading */
  var res = window.TVTMatch ? TVTMatch.pick(texts, opts) : { kind: 'none', ids: [] };
  if (res.kind === 'match') return { ids: [res.id], num: !!part && TVTMatch.tokens(text).n.length > 0 };
  if (res.kind === 'ambiguous') {
    if (res.many) { var pl = locateLesson(res.ids[0]); return { ids: res.ranked.filter(function (r) { return r.score >= res.ranked[0].score - 0.12; }).map(function (r) { return r.id; }), many: true, part: pl && pl.lesson.part, word: TVTMatch.tokens(text).w[0] || '' }; }
    return { ids: res.ids };
  }
  /* nothing fits on this list: a heading from any other open subject still jumps there (visible options always win first) */
  if (part && !wakeFindHeading.deep) { wakeFindHeading.deep = true; try { return wakeFindHeading(text, '', alts); } finally { wakeFindHeading.deep = false; } }
  return { ids: [] };
}
function wakeHeadName(id) {
  var loc = locateLesson(id);
  if (!loc) return '';
  var u = unitInfo(loc.lesson);
  var sub = SUBJECTS.filter(function (s) { return s.id === loc.lesson.part; })[0];
  return (sub ? subjName(sub) + ' \u00B7 ' : '') + (u.n ? (state.lang === 'en' ? 'Unit ' : '\u0B85\u0BB2\u0B95\u0BC1 ') + u.n + ': ' : '') + u.title;
}
/* "Did you mean X or Y?": speak it, then listen for the answer without needing the wake phrase again */
function wakeAskHeading(ids) {
  wakeHeadChoice = { ids: ids.slice(0, 3), at: Date.now() };
  var names = ids.map(wakeHeadName);
  var en = 'Did you mean ' + names.join(', or ') + '?';
  var ta = '\u0BA8\u0BC0\u0B99\u0BCD\u0B95\u0BB3\u0BCD \u0B9A\u0BCA\u0BB2\u0BCD\u0BB5\u0BA4\u0BC1 ' + names.join(' \u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 ') + ' \u0B86?';
  wakeSpeakLine(en, ta, function () { if (wakeHeadChoice.ids && Date.now() - wakeHeadChoice.at < 30000) wakeArm(); });
  return true;
}
function wakeHeadChoiceTry(texts) {
  var ch = wakeHeadChoice;
  if (!ch.ids || Date.now() - ch.at > 30000) { wakeHeadChoice = { ids: null, at: 0 }; return false; }
  for (var i = 0; i < texts.length; i++) {
    var tt = String(texts[i] || '').toLowerCase();
    var pick = -1;
    if (/\b(first|1st|one|1)\b|\u0BAE\u0BC1\u0BA4\u0BB2\u0BCD|\u0B92\u0BA9\u0BCD\u0BB1\u0BC1/.test(tt)) pick = 0;
    else if (/\b(second|2nd|two|2)\b|\u0B87\u0BB0\u0BA3\u0BCD\u0B9F\u0BBE\u0BB5\u0BA4\u0BC1|\u0B87\u0BB0\u0BA3\u0BCD\u0B9F\u0BC1/.test(tt) && ch.ids.length > 1) pick = 1;
    else if (/\b(third|3rd|three|3)\b|\u0BAE\u0BC2\u0BA9\u0BCD\u0BB1\u0BBE\u0BB5\u0BA4\u0BC1|\u0BAE\u0BC2\u0BA9\u0BCD\u0BB1\u0BC1/.test(tt) && ch.ids.length > 2) pick = 2;
    if (pick < 0) {
      var pool = ch.ids.map(function (id) { return locateLesson(id).lesson; });
      var best = -1, bs = 0, tie = false;
      pool.forEach(function (l, k) {
        var u = unitInfo(l).title.toLowerCase();
        var toks = headToks(u).filter(function (w) { return w.length >= 4 && !HEAD_STOP.test(w); });
        var sc = 0;
        headToks(tt).forEach(function (qt) { if (toks.some(function (w) { return headTokScore(qt, w) >= 0.85; })) sc++; });
        if (sc > bs) { bs = sc; best = k; tie = false; } else if (sc === bs && sc > 0) tie = true;
      });
      if (best >= 0 && !tie) pick = best;
    }
    if (pick >= 0) {
      var id = ch.ids[pick];
      wakeHeadChoice = { ids: null, at: 0 };
      return wakeJump(function () { wakeOpenLesson(id); });
    }
  }
  wakeHeadChoice = { ids: null, at: 0 };
  return false;
}
function wakeSoonReply(subjId) {
  var sub = SUBJECTS.filter(function (s) { return s.id === subjId; })[0];
  var open = SUBJECTS.filter(function (s) { return subjectLessons(s.id).length > 0; });
  var nm = function (x, ta) { return ta ? x.ta : x.en; };
  wakeSpeakLine((sub ? sub.en : 'That subject') + ' is coming soon. You can open ' + open.slice(0, 3).map(function (x) { return x.en; }).join(', ') + '.',
    (sub ? sub.ta : '') + ' \u0B95\u0BC1\u0BB1\u0BC1\u0B95\u0BBF\u0BAF \u0B95\u0BBE\u0BB2\u0BA4\u0BCD\u0BA4\u0BBF\u0BB2\u0BCD \u0BB5\u0BB0\u0BC1\u0B95\u0BBF\u0BA9\u0BCD\u0BB1\u0BA4\u0BC1. ' + open.slice(0, 3).map(function (x) { return nm(x, true); }).join(', ') + ' \u0BA4\u0BBF\u0BB1\u0B95\u0BCD\u0B95\u0BB2\u0BBE\u0BAE\u0BCD.');
  return true;
}
function wakeOpenLesson(id) {
  var loc = locateLesson(id);
  if (!loc) return false;
  if (loc.lesson.part) state.part = loc.lesson.part;
  state.view = 'home';
  chooseLesson(id);
  if (state.view === 'home') openLessonPage();
  return true;
}
function wakeClick(sel) {
  var el = document.querySelector(sel);
  if (!el || el.disabled) return false;
  el.click();
  return true;
}
function wakeSpeakLine(en, ta, after) {
  wake.ignoreUntil = Date.now() + 60000; /* cleared 300 ms after the line ends */
  wakeReply.text = state.lang === 'en' ? en : ta;
  wakeReplyPaint();
  clearTimeout(wakeReply.timer);
  wakeReply.timer = setTimeout(function () { wakeReply.text = ''; wakeReplyPaint(); }, 6000);
  wakeStopRec();
  state.tutorSpeaking = true;
  var done = function () { state.tutorSpeaking = false; wake.ignoreUntil = Date.now() + 300; wakeSchedule(400); if (after) { try { after(); } catch (err) { /* none */ } } };
  var p;
  try { p = TVTSpeech.speak({ ta: ta, en: en, lang: state.lang, rate: state.lang === 'ta' ? 0.9 : 0.95 }); } catch (err) { p = null; }
  if (p && p.then) p.then(done, done); else done();
}
function wakeReplyPaint() {
  var el = document.getElementById('avvai-reply');
  /* build ac2: never on the splash / loading screen: a loose headphones button there looked clipped and sat on the title */
  if (!wake.on || !wakeSupported() || !state.content || state.view === 'gate' || !!document.getElementById('gate')) { if (el) el.remove(); return; }
  if (!el) {
    el = document.createElement('div');
    el.id = 'avvai-reply';
    el.className = 'avvai-reply';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-live', 'polite');
    document.body.appendChild(el);
  }
  var toggle = document.getElementById('wake-toggle');
  var msg = wakeReply.text || '';
  var choice = '';
  if (wakeHeadChoice.ids && Date.now() - wakeHeadChoice.at < 30000) {
    choice = wakeHeadChoice.ids.map(function (hid) { return '<button type="button" class="avvai-choice" data-action="head-choice" data-id="' + esc(hid) + '">' + esc(wakeHeadName(hid)) + '</button>'; }).join('');
  }
  el.innerHTML = (!toggle ? wakeToggleHtml() : '') + (msg ? '<span class="avvai-reply-t">' + esc(msg) + '</span>' : '') + choice;
  el.hidden = !el.innerHTML;
}
/* build w: answer a question after a wake, aloud, with a caption. Never opens or adds to the chat panel. */
function wakeAnswerAloud(text) {
  try { talkStartBrain(); } catch (err) { /* the brain is optional */ }
  var lang = /[\u0B80-\u0BFF]/.test(text) ? 'ta' : 'en';
  var gen = (wake.ansGen = (wake.ansGen || 0) + 1);
  var finished = false;
  var say = function (reply) {
    if (finished || gen !== wake.ansGen) return;
    finished = true;
    var r = reply || {};
    /* the reply is spoken and shown as a short caption, no transcript; then it listens again (its own voice is ignored for 300 ms) */
    wakeSpeakLine(r.en || 'Sorry, say it again.', r.ta || r.en || '', function () { if (wake.on) wakeArm(); });
  };
  var timer = setTimeout(function () {
    var r = AvvaiBrain.replyFor('later', lang);
    say(r);
  }, 4000);
  var run;
  try { run = AvvaiBrain.respond(text, { lang: state.lang, passages: talkPassages() }); } catch (err) { run = Promise.reject(err); }
  Promise.resolve(run).then(function (res) {
    clearTimeout(timer);
    say(res && res.reply);
  }, function () {
    clearTimeout(timer);
    say(AvvaiBrain.replyFor('unsure', lang));
  });
}

function wakeUnknown() {
  /* gentle: name two or three options that are on this screen */
  var names = [], en;
  if (state.view === 'subjects') names = subjOpenIds().slice(0, 3).map(function (id) { return subjName(SUBJECTS.filter(function (x) { return x.id === id; })[0]); });
  else if (state.view === 'home' && homePart()) names = unitsSorted(subjectLessons(homePart())).slice(0, 3).map(function (l) { return unitInfo(l).title.replace(/\s*[\u2013-]\s*.*$/, '').trim(); });
  var ex = names.length > 1 ? names.slice(0, -1).join(', ') + ' or ' + names[names.length - 1] : (names[0] || 'Civics');
  en = names.length ? 'Sorry, say it again. You can say ' + ex + '.' : 'Sorry, say it again \u2014 like \u201Copen Civics\u201D.';
  wakeSpeakLine(en, '\u0BAE\u0BA9\u0BCD\u0BA9\u0BBF\u0B95\u0BCD\u0B95\u0BB5\u0BC1\u0BAE\u0BCD, \u0BAE\u0BC0\u0BA3\u0BCD\u0B9F\u0BC1\u0BAE\u0BCD \u0B9A\u0BCA\u0BB2\u0BCD\u0BB2\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD \u2014 \u0B89\u0BA4\u0BBE\u0BB0\u0BA3\u0BAE\u0BBE\u0B95 \u201C\u0B95\u0BC1\u0B9F\u0BBF\u0BAE\u0BC8\u0BAF\u0BBF\u0BAF\u0BB2\u0BCD \u0BA4\u0BBF\u0BB1\u201D.');
}
function wakeNavExec(cmd) {
  var v = state.view, ok = false, part, lessons, id;
  if (!cmd) return false;
  switch (cmd.kind) {
    case 'stop':
      try { TVTSpeech.cancel(); } catch (err) { /* none */ }
      state.speakGen = (state.speakGen || 0) + 1;
      state.tutorSpeaking = false;
      wakeReply.text = ''; wakeReplyPaint();
      return true;
    case 'lang':
      if (state.lang === cmd.lang) return true;
      setLang(cmd.lang);
      return true;
    case 'hidden':
      /* a subject or class this app does not carry: a short spoken reply with a caption, nothing opens */
      wakeSpeakLine(cmd.say, cmd.say);
      return true;
    case 'progress':
      return wakeJump(showProgress);
    case 'subjects':
      return wakeJump(showSubjects);
    case 'back':
      /* build w: on a study card, "back" is the previous card */
      if (v === 'subjects') return true;
      navBack(); return true;
    case 'subject':
      if (!subjectLessons(cmd.id).length) return wakeSoonReply(cmd.id);
      return wakeJump(function () { chooseSubject(cmd.id); });
    case 'unit':
      /* build y: a heading by title, in any open subject, from any screen; two close ones get a gentle question */
      var hf = wakeFindHeading(cmd.text, cmd.subject, cmd.alts);
      if (hf.ids.length === 1) return wakeJump(function () { wakeOpenLesson(hf.ids[0]); });
      if (hf.many) {
        /* more than three fit: the subject's lesson list, with the matching lessons highlighted */
        return wakeJump(function () {
          chooseSubject(hf.part);
          state.headHit = hf.ids.filter(function (hid) { var lc = locateLesson(hid); return lc && lc.lesson.part === hf.part; });
          render();
          setTimeout(function () { var h = document.querySelector('.ux-unit.is-hit'); if (h && h.scrollIntoView) { try { h.scrollIntoView({ block: 'center' }); } catch (err) { /* old */ } } }, 50);
          wakeSpeakLine('Several lessons fit \u201C' + hf.word + '\u201D. I have highlighted them.', '\u0BAA\u0BCA\u0BB0\u0BC1\u0BA4\u0BCD\u0BA4\u0BAE\u0BBE\u0BA9 \u0BAA\u0BBE\u0B9F\u0B99\u0BCD\u0B95\u0BB3\u0BC8 \u0B95\u0BC1\u0BB1\u0BBF\u0BA4\u0BCD\u0BA4\u0BC1\u0BB3\u0BCD\u0BB3\u0BC7\u0BA9\u0BCD.');
        });
      }
      if (hf.ids.length > 1) return wakeAskHeading(hf.ids);
      if (cmd.subject && !subjectLessons(cmd.subject).length) return wakeSoonReply(cmd.subject);
      if (!cmd.subject && HEAD_QUESTION.test(String(cmd.text || '').toLowerCase().trim()) && !/\b(unit|lesson|chapter)\b/.test(cmd.text)) return false; /* a question is Avvai's to answer */
      part = cmd.subject || wakeNavPart();
      if (part) {
        lessons = subjectLessons(part);
        id = parseUnitVoice(cmd.text, lessons);
        if (id) return wakeJump(function () { wakeOpenLesson(id); });
        if (cmd.subject) return wakeJump(function () { chooseSubject(cmd.subject); });
      } else {
        /* no subject in view: search every subject's units by title words */
        var found = [];
        SUBJECTS.forEach(function (s) { var h = parseUnitVoice(cmd.text, subjectLessons(s.id)); if (h) found.push(h); });
        if (found.length === 1) return wakeJump(function () { wakeOpenLesson(found[0]); });
      }
      return false;
    case 'flip':
      if (v === 'tutor' && fcLive() && fcStage(state.tutor) === 'study') {
        var fq = activeQuestion();
        if (fq && !TVTExercise.isBrief(fq)) { fcLaunch(); return true; }
        fcTurn(state.tutor.fc && state.tutor.fc.back ? false : true);
        return true;
      }
      return false;
    case 'next':
    case 'prev':
      var d = cmd.kind === 'next' ? 1 : -1;
      if (v === 'tutor' && state.tutor) {
        if (fcLive() && document.querySelector(d > 0 ? '[data-action="fc-nextcard"]' : '[data-action="fc-prev"]')) { fcGoCard(d); return true; }
        if (d > 0) { onNext(); return true; }
        if (state.tutor.index > 0) { fcStep(-1); return true; }
        return false;
      }
      if (v === 'lesson') {
        var loc = locateLesson(state.lessonId);
        if (!loc) return false;
        var secs = lessonSections(loc.lesson).map(function (x) { return x.type; });
        var i = secs.indexOf(state.section || 'all'); /* 'all' (nothing picked) is -1: next goes to the first section */
        var j = i + d;
        if (j < 0 || j >= secs.length) return false;
        state.section = secs[j]; render(); return true;
      }
      if (v === 'home') {
        var list = unitsSorted(subjectLessons(homePart() || state.part));
        var k = list.map(function (l) { return l.id; }).indexOf(state.lessonId);
        var m = k + d;
        if (m < 0 || m >= list.length) return false;
        state.lessonId = list[m].id; render(); return true;
      }
      return false;
    case 'start':
      if (v === 'lesson') { if (!wakeClick('.ux-start')) startSection(state.section || 'all'); return true; }
      if (v === 'home' && homePart() && state.lessonId) { if (lessonHasSections(locateLesson(state.lessonId).lesson)) { openLessonPage(); return true; } startLesson(); return true; }
      if (v === 'home' && state.lessonId) { startLesson(); return true; }
      return false;
    case 'quiz':
      if ((v === 'lesson' || v === 'home') && state.lessonId && currentBundle() && currentBundle().lesson) {
        if (!wakeGameOk()) return false;
        if (v === 'home') { state.view = 'lesson'; }
        startQuiz(); return state.view === 'quiz';
      }
      return false;
    case 'game':
      if ((v === 'lesson' || v === 'home') && state.lessonId) {
        if (!wakeGameOk()) return false;
        startBlaster(state.lessonId); return state.view === 'blaster';
      }
      return false;
    case 'slower':
      if (v === 'spell') { spellSayWord(0.5); return true; }
      if (activeQuestion()) { speakQuestion(activeQuestion(), { rate: 0.7 }); return true; }
      return false;
    case 'repeat':
      if (v === 'spell') { spellSayWord(0.85); return true; }
      if (v === 'recap') { playSummary(); return true; }
      if (v === 'tutor' && activeQuestion() && document.querySelector('[data-action="fc-listen"]')) { fcListenAloud(state.tutor, activeQuestion()); return true; }
      if (activeQuestion()) { speakQuestion(activeQuestion()); return true; }
      return false;
  }
  return ok;
}


/* build t: on screens where the lesson's own recogniser holds the mic, wake listening rides on it.
   Rows are grouped into utterances (a new utterance starts after a final row). Only an utterance that
   begins with the wake phrase is treated as a command; everything else goes to the screen as before. */
var wakeTapState = { rec: null, done: {}, utt: 0, inUtt: false, consumed: {}, armedUtt: -1 };
function wakeTap(event) {
  if (!(wake.on || talk.open) || !wakeSupported()) return false;
  if (talk.open) {
    try {
      var last = event.results[event.results.length - 1];
      if (last && last[0] && last[0].transcript) {
        var key = event.results.length + '|' + last[0].transcript;
        var isWake = wakeParse(last[0].transcript) !== null;
        if (talk.lastTap !== key) {
          if (isWake || wake.armed) {
            /* build w: a wake (or the command after it) never adds to the chat panel */
            if (last.isFinal || isWake || wake.armed) { talk.lastTap = last.isFinal ? key : talk.lastTap; wakeHeard([[last[0].transcript]], !!last.isFinal); }
          } else if (last.isFinal) { talk.lastTap = key; talkTurn(wakeStripLead(last[0].transcript)); }
        }
      }
      return true;
    } catch (err) { return true; }
  }
  /* build z: an auto-armed command window belongs to the wake recogniser; a screen recogniser that holds the mic now
     (unit picker, subjects, lesson) must hear the utterance itself, so the auto window closes quietly */
  if (wake.armed && wake.auto) wakeDisarm();
  /* build ac3b: the teacher's own greeting / reply is never heard as a command or an answer */
  if (wake.greeting || Date.now() < (wake.ignoreUntil || 0)) return true;
  try {
    if (wakeTapState.rec !== event.target && event.target) { wakeTapState = { rec: event.target, done: {}, utt: 0, inUtt: false, consumed: {}, armedUtt: -1 }; }
    var groups = {}, order = [], consumedNow = false;
    for (var i = 0; i < event.results.length; i++) {
      if (!wakeTapState.inUtt) { wakeTapState.utt++; wakeTapState.inUtt = true; }
      var u = wakeTapState.utt;
      if (event.results[i].isFinal) wakeTapState.inUtt = false;
      if (wakeTapState.consumed[u]) { consumedNow = true; continue; }
      if (wakeTapState.done[i]) continue;
      if (!groups[u]) { groups[u] = { rows: [], final: false, idx: [] }; order.push(u); }
      var alts = [];
      for (var j = 0; j < event.results[i].length; j++) alts.push(event.results[i][j].transcript);
      groups[u].rows.push(alts);
      groups[u].idx.push(i);
      if (event.results[i].isFinal) groups[u].final = true;
    }
    order.forEach(function (u) {
      var g = groups[u];
      if (wake.armed && wakeTapState.armedUtt !== u) {
        /* the command after a bare wake phrase */
        wakeArmedHeard(g.rows, g.final);
        wakeTapState.consumed[u] = true; consumedNow = true;
        return;
      }
      var rest = null;
      for (var k = 0; k < g.rows.length && rest === null; k++) for (var a = 0; a < g.rows[k].length && rest === null; a++) rest = wakeParse(g.rows[k][a]);
      if (rest === null) {
        if (g.final) g.idx.forEach(function (x) { wakeTapState.done[x] = true; });
        return;
      }
      wakeTapState.consumed[u] = true; consumedNow = true;
      var now = Date.now();
      if (now - wake.lastWake < 1500 && !rest) return;
      wake.lastWake = now;
      if (rest) {
        if (!g.final) { wakeCueShort(); wakePulse(); wakeReplyShow('\u201C' + rest + '\u201D'); return; }
        wakeRunCommand(g.rows.map(function (r) { var p = wakeParse(r[0]); return p === null ? r[0] : p; }));
        return;
      }
      /* build ac3b: a bare "Hey Teacher" heard by a screen's own recogniser (lesson, question, shooter, games) greets too */
      if (!wake.armed) { wakeTapState.armedUtt = u; wakeGreetThenArm(); }
    });
    return consumedNow;
  } catch (err) { return false; }
}
function wakeReplyShow(text) {
  wakeReply.text = text || '';
  wakeReplyPaint();
  clearTimeout(wakeReply.timer);
  if (text) wakeReply.timer = setTimeout(function () { wakeReply.text = ''; wakeReplyPaint(); }, 6000);
}


/* ==========================================================================
   Build u: Talk to Avvai. A bottom sheet opened by the "Talk to Avvai" button, or by a wake phrase whose words
   are not a navigation command. Avvai answers with the on-device brain (Level 0 at once, Level 1 once loaded).
   It listens on the one Web Speech recogniser the wake code already manages, never a second microphone, and it
   never changes the Hands-free setting. Typing in the sheet works too, so it is never stuck.
   ========================================================================== */
var talk = { open: false, busy: false, gen: 0, lines: [], pending: null, passages: null, last: null, lastTap: '' };
var brainAuto = { scheduled: false, started: false, pre: null };

function talkMs() { return window.__talkMs || 6000; }
function talkPassages() {
  if (!talk.passages && window.AvvaiBrain && state.content) talk.passages = AvvaiBrain.buildPassages(state.content);
  return talk.passages || [];
}
function talkTxt(k) {
  var en = { title: 'Talk to Avvai', btn: 'Talk to Avvai', ph: 'Or type here, like \u201Ctell me a fact\u201D', send: 'Send', listening: 'Listening\u2026', thinking: 'Thinking\u2026', typeOnly: 'Type your question below.', close: 'Close', you: 'You',
    openLesson: 'Open lesson', quizGo: 'Start quiz', progGo: 'Open My progress', another: 'Another fact', openSubj: 'Open {s}', hello: 'Hi, I am Avvai! Ask me anything, or say \u201Ctell me a fact\u201D.' };
  var ta = { title: '\u0B94\u0BB5\u0BCD\u0BB5\u0BC8\u0BAF\u0BBF\u0B9F\u0BAE\u0BCD \u0BAA\u0BC7\u0B9A\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD', btn: '\u0B94\u0BB5\u0BCD\u0BB5\u0BC8\u0BAF\u0BBF\u0B9F\u0BAE\u0BCD \u0BAA\u0BC7\u0B9A\u0BC1', ph: '\u0B85\u0BB2\u0BCD\u0BB2\u0BA4\u0BC1 \u0B87\u0B99\u0BCD\u0B95\u0BC7 \u0B9F\u0BC8\u0BAA\u0BCD \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD', send: '\u0B85\u0BA9\u0BC1\u0BAA\u0BCD\u0BAA\u0BC1', listening: '\u0B95\u0BC7\u0B9F\u0BCD\u0B95\u0BBF\u0BB1\u0BA4\u0BC1\u2026', thinking: '\u0BAF\u0BCB\u0B9A\u0BBF\u0B95\u0BCD\u0B95\u0BBF\u0BB1\u0BA4\u0BC1\u2026', typeOnly: '\u0B95\u0BC0\u0BB4\u0BC7 \u0B9F\u0BC8\u0BAA\u0BCD \u0B9A\u0BC6\u0BAF\u0BCD\u0BAF\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD.', close: '\u0BAE\u0BC2\u0B9F\u0BC1', you: '\u0BA8\u0BC0\u0B99\u0BCD\u0B95\u0BB3\u0BCD',
    openLesson: '\u0BAA\u0BBE\u0B9F\u0BA4\u0BCD\u0BA4\u0BC8\u0BA4\u0BCD \u0BA4\u0BBF\u0BB1', quizGo: '\u0BB5\u0BBF\u0BA9\u0BBE\u0B9F\u0BBF \u0BB5\u0BBF\u0BA9\u0BBE \u0BA4\u0BCA\u0B9F\u0B99\u0BCD\u0B95\u0BC1', progGo: '\u0B8E\u0BA9\u0BCD \u0BAE\u0BC1\u0BA9\u0BCD\u0BA9\u0BC7\u0BB1\u0BCD\u0BB1\u0BAE\u0BCD', another: '\u0B87\u0BA9\u0BCD\u0BA9\u0BCA\u0BB0\u0BC1 \u0BA4\u0B95\u0BB5\u0BB2\u0BCD', openSubj: '{s} \u0BA4\u0BBF\u0BB1', hello: '\u0BB5\u0BA3\u0B95\u0BCD\u0B95\u0BAE\u0BCD, \u0BA8\u0BBE\u0BA9\u0BCD \u0B94\u0BB5\u0BCD\u0BB5\u0BC8! \u0B8E\u0BA4\u0BC8 \u0BB5\u0BC7\u0BA3\u0BCD\u0B9F\u0BC1\u0BAE\u0BBE\u0BA9\u0BBE\u0BB2\u0BC1\u0BAE\u0BCD \u0B95\u0BC7\u0BB3\u0BC1\u0B99\u0BCD\u0B95\u0BB3\u0BCD.' };
  return (state.lang === 'en' ? en : ta)[k];
}
function talkLangTxt(k, lang) { var was = state.lang; state.lang = lang; try { return talkTxt(k); } finally { state.lang = was; } }
function talkButtonHtml() {
  /* build ac3: no separate "Talk to" button or chat panel any more: the teacher is reached by "Hey Teacher" on any screen */
  return '';
  if (!window.AvvaiBrain) return '';
  return '<button type="button" class="subj-other talk-btn" id="talk-btn" data-action="talk-avvai">' + icon('message-square-text') + '<span>' + esc(talkTxt('btn')) + '</span></button>';
}
function talkOfferLabel(o, lang) {
  if (!o) return '';
  if (o.kind === 'subject') return talkLangTxt('openSubj', lang).replace('{s}', lang === 'ta' ? ((SUBJECTS.filter(function (x) { return x.id === o.subject; })[0] || {}).ta || o.subject) : o.subject);
  if (o.kind === 'quiz') return talkLangTxt('quizGo', lang);
  if (o.kind === 'progress') return talkLangTxt('progGo', lang);
  if (o.kind === 'fact') return talkLangTxt('another', lang);
  return talkLangTxt('openLesson', lang);
}
function talkPaint() {
  var el = document.getElementById('avvai-talk');
  if (!talk.open) {
    if (el) el.remove();
    document.body.classList.remove('talk-open');
    document.body.style.removeProperty('--talk-h');
    return;
  }
  var fresh = !el;
  if (!el) {
    el = document.createElement('div');
    el.id = 'avvai-talk';
    el.className = 'avvai-talk';
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', talkTxt('title'));
    document.body.appendChild(el);
  }
  var level = window.AvvaiBrain ? AvvaiBrain.level1.state : 'idle';
  var lines = talk.lines.slice(-6).map(function (l) {
    var offer = l.offer ? ' <button type="button" class="talk-offer" data-talk-offer="1">' + esc(talkOfferLabel(l.offer, l.lang || state.lang)) + '</button>' : '';
    return '<div class="talk-line ' + (l.who === 'you' ? 'is-you' : 'is-avvai') + '"><b>' + esc(l.who === 'you' ? talkTxt('you') : 'Avvai') + '</b><span>' + esc(l.text) + '</span>' + offer + '</div>';
  }).join('');
  var input = el.querySelector('#talk-input');
  var typed = input ? input.value : '';
  var status = talk.busy ? talkTxt('thinking') : (wakeSupported() ? talkTxt('listening') : talkTxt('typeOnly'));
  el.innerHTML = '<div class="talk-head"><b>' + esc(talkTxt('title')) + '</b><span class="talk-level" data-level="' + esc(level) + '">' + (level === 'ready' ? 'Level 1' : 'Level 0') + '</span>' +
    '<button type="button" class="talk-close" data-talk-close="1" aria-label="' + esc(talkTxt('close')) + '">\u00D7</button></div>' +
    '<div class="talk-lines" id="talk-lines">' + lines + '</div>' +
    '<form class="talk-form" id="talk-form"><input id="talk-input" type="text" autocomplete="off" enterkeyhint="send" placeholder="' + esc(talkTxt('ph')) + '" aria-label="' + esc(talkTxt('ph')) + '"><button type="submit" class="talk-send">' + esc(talkTxt('send')) + '</button></form>' +
    '<p class="talk-status" role="status" aria-live="polite">' + esc(status) + '</p>';
  var again = el.querySelector('#talk-input');
  if (again && typed) again.value = typed;
  if (again && fresh && !(window.matchMedia && window.matchMedia('(pointer: coarse)').matches)) { try { again.focus({ preventScroll: true }); } catch (err) { /* old */ } }
  document.body.classList.add('talk-open');
  document.body.style.setProperty('--talk-h', el.offsetHeight + 'px');
  talkScroll(fresh);
}
/* build v: the newest line is always fully in view: at the bottom when it fits, and at its own top when it is taller than the
   list (so its first words are never cut off). When the sheet opens, the subject tiles are scrolled into the space above it. */
function talkScroll(fresh) {
  var box = document.getElementById('talk-lines');
  if (box) {
    var last = box.lastElementChild;
    var room = box.clientHeight - 16;
    if (last && last.offsetHeight > room) box.scrollTop += last.getBoundingClientRect().top - box.getBoundingClientRect().top - 8;
    else box.scrollTop = box.scrollHeight;
  }
  if (fresh) {
    var grid = document.querySelector('.subj-grid');
    var scroller = grid && grid.parentElement;
    while (scroller && scroller !== document.body) {
      var oy = getComputedStyle(scroller).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && scroller.scrollHeight > scroller.clientHeight) break;
      scroller = scroller.parentElement;
    }
    if (grid && scroller && scroller !== document.body) scroller.scrollTop += grid.getBoundingClientRect().top - scroller.getBoundingClientRect().top - 8;
  }
}
/* Level 1 loads quietly in the background: only once the core is ready, the screen is past the loading gate, the student is
   not speaking or being listened to, and a few idle seconds have passed. ?brain=0 keeps it off. */
function brainWanted() {
  if (!window.AvvaiBrain) return false;
  var q = location.search || '';
  if (/(?:^|[?&])brain=0(?:&|$)/.test(q)) return false;
  if (window.__brainOff && !/(?:^|[?&])brain=1(?:&|$)/.test(q)) return false;
  try { if (navigator.connection && navigator.connection.saveData) return false; } catch (err) { /* none */ }
  return true;
}
function brainAutoCheck() {
  if (brainAuto.scheduled || brainAuto.started || !brainWanted()) return;
  if (!state.content || state.view === 'gate' || state.loadError) return;
  brainAuto.scheduled = true;
  var go = function () {
    brainAuto.scheduled = false;
    if (brainAuto.started) return;
    if (state.holding || state.recRunning || state.tutorSpeaking || state.subjRec || state.pickRec || state.view === 'gate') { setTimeout(function () { brainAutoCheck(); }, 3000); return; }
    talkStartBrain();
  };
  setTimeout(function () {
    if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 8000 }); else go();
  }, window.__brainDelay != null ? window.__brainDelay : 6000);
}
function talkStartBrain() {
  if (!brainWanted() || brainAuto.started) return;
  brainAuto.started = true;
  var B = AvvaiBrain;
  var mock = window.__avvaiTransformers || null;
  var t0 = Date.now();
  var opts = mock ? { transformers: mock, modelBase: '', modelId: 'mock' } : {
    libUrl: new URL('vendor/avvai/transformers.min.js', location.href).href, modelBase: new URL('vendor/avvai/', location.href).href,
    wasmBase: new URL('vendor/avvai/wasm/', location.href).href, modelId: 'model' };
  var pre = mock ? Promise.resolve(null) : fetch('data/avvai-embeddings.json').then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; });
  B.loadLevel1(opts).then(function () {
    if (B.level1.state !== 'ready') return null;
    return pre.then(function (p) { return B.prepare(talkPassages(), p); });
  }).then(function () { B.level1.readyMs = Date.now() - t0; if (talk.open) talkPaint(); }, function (e) { B.level1.state = 'failed'; B.level1.error = String(e); });
}
function talkOpen(firstText) {
  /* build ac3: there is no chat panel. The brain still loads in the background for "Hey Teacher" answers. */
  talkStartBrain();
  return;
  talk.open = true;
  talk.busy = false;
  if (!talk.lines.length) talk.lines.push({ who: 'avvai', text: talkTxt('hello'), lang: state.lang });
  talkPaint();
  talkStartBrain();
  wakeSync();
  if (firstText) talkTurn(firstText);
}
function talkClose() {
  talk.open = false;
  talk.gen++;
  talk.busy = false;
  talk.pending = null;
  talkPaint();
  wakeSync();
}
function talkSpeak(reply) {
  var lang = reply.lang === 'ta' ? 'ta' : 'en';
  wakeStopRec();
  state.tutorSpeaking = true;
  var gen = talk.gen;
  var done = function () { state.tutorSpeaking = false; if (gen === talk.gen) { talk.busy = false; talkPaint(); } wakeSchedule(400); };
  var p;
  try { p = TVTSpeech.speak({ ta: reply.ta, en: reply.en, lang: lang, rate: 0.95 }); } catch (err) { p = null; }
  if (p && p.then) p.then(done, done); else done();
}
function talkFindQuizLesson() {
  var ok = function (id) { var b = id && locateLesson(id); return !!(b && (b.lesson.questions || []).some(function (q) { return TVTExercise.gameOk(q); })); };
  if (ok(state.lessonId)) return state.lessonId;
  var part = homePart();
  var list = part ? subjectLessons(part) : [];
  for (var i = 0; i < list.length; i++) if (ok(list[i].id)) return list[i].id;
  for (var s = 0; s < SUBJECTS.length; s++) { var l2 = subjectLessons(SUBJECTS[s].id); for (var j = 0; j < l2.length; j++) if (ok(l2[j].id)) return l2[j].id; }
  return '';
}
function talkRunOffer(o) {
  if (!o) return;
  talkClose();
  if (o.kind === 'subject') { if (subjectLessons(o.subject).length) chooseSubject(o.subject); return; }
  if (o.kind === 'progress') { showProgress(); return; }
  if (o.kind === 'lesson') { if (o.lessonId && locateLesson(o.lessonId)) wakeOpenLesson(o.lessonId); else if (state.lessonId) wakeOpenLesson(state.lessonId); return; }
  if (o.kind === 'quiz') {
    var id = talkFindQuizLesson();
    if (!id) return;
    var loc = locateLesson(id);
    if (loc && loc.lesson.part) state.part = loc.lesson.part;
    state.lessonId = id;
    state.view = 'lesson';
    startQuiz();
  }
}
function talkTurn(text) {
  text = String(text || '').trim();
  if (!text || !window.AvvaiBrain) return;
  talk.lines.forEach(function (l) { delete l.offer; }); /* only the newest offer stays clickable */
  talk.lines.push({ who: 'you', text: text });
  /* "yes" to the last offer does it */
  if (talk.pending && AvvaiBrain.isYes(text)) { var o = talk.pending; talk.pending = null; if (o.kind !== 'fact') { talkPaint(); talkRunOffer(o); return; } text = 'tell me a fact'; }
  talk.busy = true;
  talk.pending = null;
  talkPaint();
  var gen = ++talk.gen;
  var fallback = setTimeout(function () {
    if (gen !== talk.gen || !talk.busy) return;
    talk.gen++;
    var r = AvvaiBrain.replyFor('later', TAMIL_RE.test(text) ? 'ta' : 'en');
    talk.lines.push({ who: 'avvai', text: r[r.lang], lang: r.lang });
    talk.last = { intent: 'timeout', reply: r };
    talkSpeak(r);
    talkPaint();
  }, talkMs());
  var run;
  try { run = AvvaiBrain.respond(text, { lang: state.lang, passages: talkPassages() }); } catch (err) { run = Promise.reject(err); }
  Promise.resolve(run).then(function (res) {
    clearTimeout(fallback);
    if (gen !== talk.gen) return;
    talk.last = res;
    var offer = null;
    if (res.intent === 'open' && res.subject) offer = { kind: 'subject', subject: res.subject };
    else if (res.intent === 'quiz') offer = { kind: 'quiz' };
    else if (res.intent === 'progress') offer = { kind: 'progress' };
    else if (res.intent === 'fact') offer = { kind: 'fact' };
    else if (res.intent === 'answer') offer = { kind: 'lesson', lessonId: res.lessonId };
    else if ((res.intent === 'unsure' || res.intent === 'confused') && state.lessonId) offer = { kind: 'lesson', lessonId: state.lessonId };
    talk.pending = offer;
    talk.lines.push({ who: 'avvai', text: res.reply[res.reply.lang], lang: res.reply.lang, offer: offer });
    talkSpeak(res.reply);
    talkPaint();
    if (res.intent === 'bye') setTimeout(function () { if (gen === talk.gen) talkClose(); }, 4000);
  }, function () {
    clearTimeout(fallback);
    if (gen !== talk.gen) return;
    var r = AvvaiBrain.replyFor('later', TAMIL_RE.test(text) ? 'ta' : 'en');
    talk.lines.push({ who: 'avvai', text: r[r.lang], lang: r.lang });
    talk.last = { intent: 'error', reply: r };
    talkSpeak(r);
    talkPaint();
  });
}
var TAMIL_RE = /[\u0B80-\u0BFF]/;
document.addEventListener('click', function (event) {
  var t = event.target.closest && event.target.closest('#avvai-talk [data-talk-close], #avvai-talk [data-talk-offer]');
  if (!t) return;
  event.preventDefault();
  if (t.hasAttribute('data-talk-close')) { talkClose(); return; }
  var line = t.closest('.talk-line');
  var idx = line ? Array.prototype.indexOf.call(line.parentNode.children, line) : -1;
  var shown = talk.lines.slice(-6);
  var o = idx >= 0 && shown[idx] ? shown[idx].offer : null;
  if (o && o.kind === 'fact') { talkTurn('tell me a fact'); return; }
  talkRunOffer(o);
});
/* build y: a tap on one of the "Did you mean" answers */
document.addEventListener('click', function (event) {
  var t = event.target.closest && event.target.closest('#avvai-reply [data-action="head-choice"]');
  if (!t) return;
  event.preventDefault();
  var hid = t.getAttribute('data-id');
  wakeDisarm();
  wakeReply.text = '';
  wakeHeadChoice = { ids: null, at: 0 };
  wakeJump(function () { wakeOpenLesson(hid); });
  wakeReplyPaint();
});
document.addEventListener('submit', function (event) {
  if (!event.target || event.target.id !== 'talk-form') return;
  event.preventDefault();
  var input = event.target.querySelector('#talk-input');
  var v = input ? input.value : '';
  if (input) input.value = '';
  talkTurn(v);
});

function wakeSet(on) {
  wake.on = !!on;
  wake.armed = false;
  if (wake.on) { wake.denied = false; wake.gestured = true; }
  if (!wake.on) wakeStopRec();
  try { localStorage.setItem('tvt-wake', wake.on ? '1' : '0'); } catch (err) { /* private mode */ }
  render();
  wakeSync();
}

var renderLastView = '';
function render() {
  /* build ac3b: leaving a question screen cancels its spoken line (a Hey Teacher reply that leads the move is kept) */
  if (renderLastView && renderLastView !== state.view && (renderLastView === 'tutor' || renderLastView === 'quiz' || renderLastView === 'spell') && state.tutorSpeaking && !(Date.now() < (wake.ignoreUntil || 0))) speakAway('screen');
  renderLastView = state.view;
  if (state.view !== 'spell' && state.spellRec) spellStop();
  if (state.view !== 'subjects') state.subjVoicePending = false;
  if (state.view !== 'subjects' && (state.subjRec || state.subjGen)) { if (state.subjRec) subjStopVoice(); }
  if (state.view !== 'home' && state.pickRec) stopVoicePick();
  if (state.holding || state.rec) stopListening();
  if (state.view !== 'gate' && state.tipTimer) {
    clearInterval(state.tipTimer);
    state.tipTimer = null;
  }
  var root = document.getElementById('app');
  if (!root) return;
  try {
    var sheet = state.view === 'home' ? sheetHtml() : '';
    var fit = state.view === 'subjects' || state.view === 'progress' || state.view === 'spell' || state.view === 'lesson' || state.view === 'tutor' || state.view === 'home' || state.view === 'quiz' || state.view === 'recap' || state.view === 'quizend' || state.view === 'blaster' || state.view === 'blasterend';
    var viewChanged = state._lastView !== state.view;
    state._lastView = state.view;
    document.documentElement.classList.toggle('fit-screen', fit);
    document.body.classList.toggle('fit-screen', fit);
    root.classList.toggle('fit-screen', fit);
    root.innerHTML = viewHtml() + sheet;
    if (viewChanged) {
      root.scrollTop = 0;
      if (typeof window !== 'undefined' && window.scrollTo) window.scrollTo(0, 0);
    }
    bind();
    afterRender();
    if (!wake.watch) wake.watch = setInterval(wakeSync, 500);
    wakeReplyPaint();
    wakeLivePaint();
    switchHintPaint();
    micStatePaint();
    brainAutoCheck();
  } catch (err) {
    root.textContent = 'Something went wrong. ' + (err && err.message ? err.message : '');
    console.error(err);
  }
}

function afterRender() {
  navSync();
  if (state.view === 'gate') gateMaybeEnter();
  paintTimer();
  paintEar();
  showVoiceBanner();
  if (voiceView() && state.micDenied && state.micProblemKind) {
    showMicMessage(state.micProblemKind);
  }
  if (document.getElementById('mic-wrap')) applyMicMode();
  if (state.view === 'blaster') paintBlaster();
  shooterBoot();
  fcWatch();
  fcFadeSetup();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fcFadeSetup);
  var input = document.getElementById('type-input');
  if (input && state.typedAnswer) {
    input.value = state.typedAnswer;
    if (String(state.typedAnswer).trim()) input.dataset.userEdit = '1';
  }
  if (state.saidMode === 'hearing' && !state.holding && !state.recRunning) {
    state.saidMode = '';
    paintHeard('', 'clear');
  } else if (state.saidMode) {
    paintHeard(state.saidText, state.saidMode);
  } else if (!state.saidText) {
    paintHeard('', 'clear');
  }
  var note = document.getElementById('ai-note');
  if (note) note.textContent = state.ai ? 'AI grading is on' : 'AI key not set – using offline grading';
}

function onMicPointerUp(event) {
  if (event.pointerType === 'mouse' && event.button !== 0) return;
  event.preventDefault();
  event.stopPropagation();
  var now = Date.now();
  if (now - state.lastMicToggle < 400) return;
  state.lastMicToggle = now;
  toggleMic();
}

function onMicKeyUp(event) {
  if (event.repeat) return;
  if (event.key !== ' ' && event.key !== 'Enter') return;
  event.preventDefault();
  var now = Date.now();
  if (now - state.lastMicToggle < 400) return;
  state.lastMicToggle = now;
  toggleMic();
}

function onTypeSubmit(event) {
  event.preventDefault();
  if (state.view === 'quiz' && state.quiz && state.quiz.phase !== 'ask') return;
  var input = document.getElementById('type-input');
  var text = input ? input.value.trim() : '';
  if (!text) {
    showVoiceNote('no-speech');
    return;
  }
  if (state.view === 'tutor' && state.tutor && state.tutor.phase === 'feedback') {
    state.tutor.phase = 'ask';
    state.tutor.last = null;
  }
  submitAnswer(text, [text]);
}

function onClick(event) {
  if (event.target.closest('a[data-wa]')) { shareSummary(); return; }
  var el = event.target.closest('[data-action]');
  if (state.view === 'subjects' && !state.gesture) {
    var first = el && el.getAttribute('data-action');
    if (first !== 'lang' && first !== 'subj-type' && first !== 'wake-toggle' && first !== 'talk-avvai' && !talk.open) {
      unlockVoice();
      /* a tap anywhere on the screen (not a card) wakes the voice: heading spoken once, then the mic */
      if (first !== 'choose-subject' && first !== 'subj-other') { subjVoiceStart(!state.subjAsked); if (first === 'subj-mic') return; }
    }
  }
  if (!el) return;
  var action = el.getAttribute('data-action');
  if (action === 'lang') { setLang(el.getAttribute('data-lang')); return; }
  if (action === 'whisper-toggle') { toggleWhisperPref(); return; }
  if (action === 'sheet') { state.sheet = el.getAttribute('data-sheet'); render(); return; }
  if (action === 'close-sheet') {
    state.sheet = null;
    render();
    return;
  }
  if (action === 'choose-class') { chooseClass(el.getAttribute('data-id')); return; }
  if (action === 'choose-lesson') { stopVoicePick(); chooseLesson(el.getAttribute('data-id')); return; }
  if (action === 'voice-pick') { voicePick(); return; }
  if (action === 'start-spell') { startSpell(); return; }
  if (action === 'spell-back') { navBack(); return; }
  if (action === 'spell-listen') { spellSayWord(0.85); return; }
  if (action === 'spell-slow') { spellSayWord(0.5); return; }
  if (action === 'spell-reveal') { spellRevealOne(); return; }
  if (action === 'spell-skip') { spellNext(); return; }
  if (action === 'spell-again') { startSpell(); return; }
  if (action === 'spell-mic') { if (state.spellRec) { spellStop(); spellPaint(); } else { state.spellGen = (state.spellGen || 0) + 1; spellListen(); } return; }
  if (action === 'choose-subject') { chooseSubject(el.getAttribute('data-part')); return; }
  if (action === 'wake-toggle') { wakeSet(!wake.on); return; }
  if (action === 'subj-mic') { if (state.subjRec) { subjStopVoice(); setSubjSay(subjTxt('idle'), ''); } else subjVoiceStart(false); return; }
  if (action === 'subj-type') { subjType(); return; }
  if (action === 'talk-avvai') { return; }
  if (action === 'open-progress') { showProgress(); return; }
  if (action === 'subj-other') { subjStopVoice(); state.part = null; showLessons(); return; }
  if (action === 'to-subjects') { stopVoicePick(); navBack(); return; }
  if (action === 'to-subjects-hard') { toSubjectsHard(); return; }
  if (action === 'switch-subject') { var sp = el.getAttribute('data-part'); if (sp === homePart() && state.view === 'home') return; if (talk.open) { try { talkClose(); } catch (err) { /* none */ } } stopVoicePick(); navTearDown(navLevel()); chooseSubject(sp); return; }
  if (action === 'continue') { continueLesson(el.getAttribute('data-id')); return; }
  if (action === 'start-section') { startSection(el.getAttribute('data-section')); return; }
  if (action === 'lesson-back') { lessonBack(); return; }
  if (action === 'pick-class') { pickClass(el.getAttribute('data-id')); return; }
  if (action === 'pick-subject') { pickSubject(el.getAttribute('data-id')); return; }
  if (action === 'pick-lesson') { pickLesson(el.getAttribute('data-id')); return; }
  if (action === 'start') { startLesson(); return; }
  if (action === 'quiz') { startQuiz(); return; }
  if (action === 'blaster') { startBlaster(el.getAttribute('data-lesson')); return; }
  if (action === 'blast') { blasterTap(el.getAttribute('data-id')); return; }
  if (action === 'blaster-report') { openBlasterRecap(); return; }
  if (action === 'blaster-again') { startBlaster(state.blaster && state.blaster.lessonId); return; }
  if (action === 'blaster-quit') { quitBlaster(); return; }
  if (action === 'home') {
    /* the play views' home button still goes to the lessons; everything else steps up one level */
    if (navLevel() === 'play') { goHome(); return; }
    navBack();
    return;
  }
  if (action === 'replay') { speakQuestion(activeQuestion()); return; }
  if (action === 'hint') { onHint(); return; }
  if (action === 'retry') { onRetry(); return; }
  if (action === 'next') { onNext(); return; }
  if (action === 'send-parent') { event.preventDefault(); shareSummary(); return; }
  if (action === 'copy-summary') { copySummary(); return; }
  if (action === 'copy-log') { copyLog(); return; }
  if (action === 'play-rec') { playLastRecording(); return; }
  if (action === 'retry-rec') { retryRecognition(); return; }
  if (action === 'choose-answer') { pickChoice(Number(el.getAttribute('data-i'))); return; }
  if (action === 'pick-option') { pickOption(Number(el.getAttribute('data-i'))); return; }
  if (action === 'shoot-go') { shooterGoTap(); return; }
  if (action === 'fc-flip') { fcFlipToPlay('memory'); return; }
  if (action === 'fc-launch') { fcLaunch(); return; }
  if (action === 'fc-readdone') { fcReadDone(); return; }
  if (action === 'fc-turn') { if (state.fcSwiped && Date.now() - state.fcSwiped < 400) return; fcTurn(); return; }
  if (action === 'fc-reveal') { fcTurn(true); return; }
  if (action === 'fc-prev') { fcGoCard(-1); return; }
  if (action === 'fc-nextcard') { fcGoCard(1); return; }
  if (action === 'fc-hints') { fcFlipToPlay('hints'); return; }
  if (action === 'fc-study') { fcShowCard('study'); return; }
  if (action === 'fc-again') {
    var againSession = state.tutor;
    if (againSession && againSession.fc) { againSession.fc.mode = 'memory'; againSession.fc.stage = 'play'; fcResetRun(againSession); againSession.shot.phase = 'play'; againSession.fcAnim = !SH_REDUCED; render(); fcShooterMicSoon(); }
    return;
  }
  if (action === 'fc-next') { fcNext(); return; }
  if (action === 'fc-listen') { if (state.tutor && activeQuestion()) fcListenAloud(state.tutor, activeQuestion()); return; }
  if (action === 'gate-type') { state.view = 'gate'; state.gateEntering = true; state.greeted = true; showSubjects(); subjType(); return; }
  if (action === 'dismiss-voice') { state.voiceNoteDismissed = true; var banner = document.getElementById('voice-banner'); if (banner) banner.remove(); return; }
  if (action === 'voice-chip') { var chip = document.getElementById('voice-banner'); if (chip) { var full = chip.querySelector('.ux-chip-full'); var open = full.hidden; full.hidden = !open; el.setAttribute('aria-expanded', open ? 'true' : 'false'); chip.classList.toggle('is-open', open); } return; }
  if (action === 'play-summary') { event.preventDefault(); playSummary(); return; }
  if (action === 'play-again') { playAgain(); return; }
  if (action === 'quit') { quitQuiz(); return; }
  if (action === 'reload') { window.location.reload(); }
}

function playAgain() {
  var lessonId = state.quiz && state.quiz.lessonId;
  cleanupQuizTimers();
  state.quiz = null;
  if (lessonId) {
    var found = locateLesson(lessonId);
    if (found) {
      state.classId = found.cls.id;
      state.subjectId = found.sub.id;
      state.lessonId = found.lesson.id;
    }
  }
  startQuiz();
}

function bind() {
  setInterval(micStatePaint, 200);
  var root = document.getElementById('app');
  root.onclick = onClick;
  document.addEventListener('click', function (event) {
    var t = event.target.closest && event.target.closest('#avvai-reply [data-action="wake-toggle"]');
    if (t) { event.preventDefault(); wakeSet(!wake.on); }
  });
  var mic = document.getElementById('mic-btn');
  if (mic) {
    mic.addEventListener('pointerup', onMicPointerUp);
    mic.addEventListener('click', function (event) { event.preventDefault(); });
    mic.addEventListener('contextmenu', function (event) { event.preventDefault(); });
    mic.addEventListener('keyup', onMicKeyUp);
  }
  var form = document.getElementById('type-form');
  if (form) form.addEventListener('submit', onTypeSubmit);
  var spIn = document.getElementById('sp-input');
  if (spIn) {
    spIn.addEventListener('input', function () { var v = spIn.value; spIn.value = ''; spellTyped(v); });
  }
  ['class-select', 'subject-select', 'lesson-select'].forEach(function (id) {
    var select = document.getElementById(id);
    if (!select) return;
    function onPick() {
      if (id === 'class-select') pickClass(select.value);
      else if (id === 'subject-select') pickSubject(select.value);
      else pickLesson(select.value);
    }
    select.addEventListener('change', onPick);
    select.addEventListener('input', onPick);
  });
  var typed = document.getElementById('type-input');
  if (typed) {
    typed.addEventListener('input', function () {
      state.typedAnswer = typed.value;
      if (typed.value.trim()) typed.dataset.userEdit = '1';
    });
  }
}

function onKey(event) {
  if ((event.key === 'ArrowRight' || event.key === 'ArrowLeft') && fcLive() && fcStage(state.tutor) !== 'result') {
    var t0 = event.target && event.target.tagName ? event.target.tagName.toLowerCase() : '';
    if (t0 !== 'input' && t0 !== 'textarea') { event.preventDefault(); fcGoCard(event.key === 'ArrowRight' ? 1 : -1); return; }
  }
  if ((event.key === ' ' || event.code === 'Space') && fcLive() && fcStage(state.tutor) === 'study') {
    var tag = event.target && event.target.tagName ? event.target.tagName.toLowerCase() : '';
    if (tag !== 'input' && tag !== 'textarea' && tag !== 'button' && tag !== 'select' && tag !== 'a') {
      event.preventDefault();
      fcTurn();
      return;
    }
  }
  if (event.key === 'Enter' && event.target && event.target.id === 'fc-card' && fcLive() && fcStage(state.tutor) === 'study') {
    event.preventDefault();
    fcTurn();
    return;
  }
  if (state.view === 'spell' && state.spell && !state.spell.over && /^[a-zA-Z]$/.test(event.key || '') && !(event.target && event.target.id === 'sp-input') && !event.ctrlKey && !event.metaKey && !event.altKey) { spellFeed(event.key); return; }
  if (event.key === 'Escape' && state.view === 'spell') { navBack(); return; }
  if (event.key === 'Escape' && state.view === 'lesson' && !state.sheet) { lessonBack(); return; }
  if (event.key === 'Escape' && state.sheet) {
    state.sheet = null;
    render();
  }
}

async function refreshAi() {
  if (onGithubPages()) {
    state.ai = false;
    return;
  }
  try {
    var res = await fetch('api/status', { cache: 'no-store' });
    if (!res.ok) {
      state.ai = false;
      return;
    }
    var data = await res.json();
    state.ai = !!data.ai;
  } catch (err) {
    state.ai = false;
  }
  var note = document.getElementById('ai-note');
  if (note) note.textContent = state.ai ? 'AI grading is on' : 'AI key not set – using offline grading';
}

async function loadContent() {
  try {
    var res = await fetch('data/content.json', { cache: 'no-store' });
    if (!res.ok) throw new Error('content');
    state.content = await res.json();
    ensureSelection();
    state.loadError = '';
  } catch (err) {
    state.loadError = 'content';
  }
  if (state.pendingStart && state.content) {
    startLesson();
    return;
  }
  render();
}

function boot() {
  state.progress = TVTStore.load();
  if (state.progress.lang === 'en' || state.progress.lang === 'ta') state.lang = state.progress.lang;
  document.documentElement.lang = state.lang === 'en' ? 'en' : 'ta';
  if (state.progress.lastSelection) {
    state.classId = state.progress.lastSelection.classId || state.classId;
    state.subjectId = state.progress.lastSelection.subjectId || state.subjectId;
    state.lessonId = state.progress.lastSelection.lessonId || state.lessonId;
    state.part = state.progress.lastSelection.part || null;
  }
  state.debug = /(?:^|[?&])debug=1(?:&|$)/.test(location.search);
  /* build t: hands-free wake is opt-in; ?wake=1 starts it on for the demo */
  /* build w: on by default; the student's own "off" is remembered; ?wake=0 forces it off, ?wake=1 forces it on */
  try {
    var saved = localStorage.getItem('tvt-wake');
    wake.on = wakeForcedOff() ? false : (wakeWanted() ? true : saved !== '0');
  } catch (err) { wake.on = !wakeForcedOff(); }
  document.addEventListener('pointerdown', wakeGesture, true);
  document.addEventListener('keydown', wakeGesture, true);
  wakePermCheck();
  state.showAll = state.debug || /(?:^|[?&])all=1(?:&|$)/.test(location.search);
  state.forceWhisper = /(?:^|[?&])whisper=1(?:&|$)/.test(location.search);
  if (!state.forceWhisper) {
    state.useWhisper = false;
    state.sessionWhisper = false;
    persist(function (data) {
      data.useWhisper = false;
      data.whisperPref = false;
    });
  } else {
    state.useWhisper = true;
  }
  if (needsWhisperNow() || TVTSpeech.recognitionSupported()) {
    state.view = 'gate';
    state.tipIndex = 0;
    state.tipTimer = setInterval(function () {
      state.tipIndex = ((state.tipIndex || 0) + 1) % GATE_TIPS.length;
      paintGate();
    }, 5000);
    state.gateT0 = Date.now();
    state.gatePaint = setInterval(function () { if (state.view !== 'gate') { clearInterval(state.gatePaint); state.gatePaint = null; return; } paintGate(); }, 120);
    setTimeout(function () {
      state.allowTypingStart = true;
      paintGate();
    }, 20000);
    loadWhisperScript().then(function (api) { api.warmUp(onWhisperProgress); }).catch(function () {});
  } else if (state.useWhisper || state.forceWhisper) {
    state.switchedNotice = !!state.progress.useWhisper;
    loadWhisperScript().then(function (api) { api.warmUp(onWhisperProgress); }).catch(function () {});
  }
  render();
  loadContent();
  refreshAi();
  if (window.speechSynthesis) {
    try { window.speechSynthesis.getVoices(); } catch (err) { /* ignore */ }
    var onVoices = function () {
      var voices = [];
      try { voices = window.speechSynthesis.getVoices() || []; } catch (err) { voices = []; }
      if (!voices.length) return;
      state.tamilVoiceMissing = !TVTSpeech.hasTamilVoice();
      showVoiceBanner();
    };
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', onVoices);
    } else {
      window.speechSynthesis.onvoiceschanged = onVoices;
    }
  }
  startMicWatchdog();
  document.addEventListener('keydown', onKey);
  /* swipe left / right on the card moves between cards */
  var fcSwipeX = null;
  var fcSwipeY = null;
  document.addEventListener('pointerdown', function (e) {
    var c = e.target && e.target.closest && e.target.closest('#fc-card');
    fcSwipeX = c ? e.clientX : null;
    fcSwipeY = c ? e.clientY : null;
  }, { passive: true });
  document.addEventListener('pointerup', function (e) {
    if (fcSwipeX == null) return;
    var dx = e.clientX - fcSwipeX;
    var dy = e.clientY - fcSwipeY;
    fcSwipeX = null;
    if (Math.abs(dx) < 60 || Math.abs(dy) > Math.abs(dx)) return;
    if (!fcLive()) return;
    state.fcSwiped = Date.now();
    fcGoCard(dx < 0 ? 1 : -1);
  }, { passive: true });
  document.addEventListener('pointerdown', unlockAudio);
  document.addEventListener('keydown', unlockAudio);
}

boot();
