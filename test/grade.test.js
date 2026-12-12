'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const grade = require('../js/grade.js');
const server = require('../server.js');

const content = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/content.json'), 'utf8'));

function eachQuestion(fn) {
  content.classes.forEach(function (cls) {
    (cls.subjects || []).forEach(function (sub) {
      (sub.lessons || []).forEach(function (lesson) {
        lesson.questions.forEach(function (question, index) {
          fn(question, lesson, cls, index);
        });
      });
    });
  });
}

test('lesson bank matches the hackathon brief', function () {
  const c9 = content.classes.find(function (cls) { return cls.id === 'c9'; });
  assert.ok(c9);
  /* build aa: Social Science, Science and English, each lesson tagged with its part */
  assert.deepEqual(c9.subjects.map(function (s) { return s.id; }), ['ss', 'sci', 'en']);
  const sb = c9.subjects[0].lessons.slice(4);
  assert.ok(sb.length >= 20, 'imported lessons ' + sb.length);
  sb.forEach(function (lesson) {
    assert.match(lesson.id, /^c9-ss-sb-[hgce]\d+$/);
    assert.ok(['History', 'Geography', 'Civics', 'Economics'].includes(lesson.part), lesson.id);
    assert.ok(lesson.questions.length > 0, lesson.id);
  });
  c9.subjects.slice(1).forEach(function (sub) { sub.lessons.forEach(function (lesson) { assert.ok(lesson.part && lesson.questions.length > 0, lesson.id); }); });
  assert.ok(!JSON.stringify(content).includes('adminSecret'));
  c9.subjects[0].lessons.slice(0, 3).forEach(function (lesson) {
    assert.equal(lesson.questions.length, 5, lesson.id);
  });
  /* lesson 4 is the History Unit 1 exercise (26 textbook questions, see test/history-unit1.test.js) */
  assert.equal(c9.subjects[0].lessons[3].id, 'c9-ss-l4');
  const levels = content.classes.map(function (cls) { return cls.level; });
  assert.deepEqual(levels, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('every published answer earns 3 stars in Tamil and English', function () {
  eachQuestion(function (question) {
    ['ta', 'en'].forEach(function (lang) {
      const result = grade.gradeAnswer(question, question.answer[lang]);
      assert.equal(result.stars, 3, question.id + ' ' + lang + ' "' + question.answer[lang] + '" -> ' + result.stars + ' best ' + result.bestScore);
    });
  });
});

test('a wrong answer does not pass', function () {
  eachQuestion(function (question) {
    const result = grade.gradeAnswer(question, 'banana');
    assert.equal(result.stars, 0, question.id);
  });
});

test('fuzzy, mixed, and echoed speech', function () {
  const capital = content.classes.find(function (cls) { return cls.id === 'c9'; }).subjects[0].lessons[0].questions[0];
  assert.ok(grade.gradeAnswer(capital, 'the capital is chennai').stars >= 2);
  assert.ok(grade.gradeAnswer(capital, 'chenai').stars >= 2);
  assert.ok(grade.gradeAnswer(capital, 'சென் னை').stars >= 2);
  assert.equal(grade.gradeAnswer(capital, 'delhi').stars, 0);
  assert.equal(grade.gradeAnswer(capital, '').kind, 'empty');

  const language = content.classes.find(function (cls) { return cls.id === 'c9'; }).subjects[0].lessons[0].questions[1];
  assert.equal(grade.gradeAnswer(language, language.prompt.ta).stars, 0);
  assert.equal(grade.gradeAnswer(language, 'தமிழ்').stars, 3);

  const districts = content.classes.find(function (cls) { return cls.id === 'c9'; }).subjects[0].lessons[0].questions[3];
  assert.equal(grade.gradeAnswer(districts, 'there are 38 districts').stars, 3);
  assert.equal(grade.gradeAnswer(districts, 'thirty eight').stars, 3);
  assert.equal(grade.gradeAnswer(districts, '௩௮').stars, 3);
  assert.equal(grade.gradeAnswer(districts, '380').stars, 0);
  assert.equal(grade.gradeAnswer(districts, 'I think maybe it is around forty something').kind, 'noise');

  const fuel = content.classes.find(function (cls) { return cls.id === 'c9'; }).subjects[0].lessons[2].questions[4];
  assert.equal(grade.gradeAnswer(fuel, 'coal').stars, 1);
  assert.equal(grade.gradeAnswer(fuel, 'coal and water').stars, 3);

  const steam = content.classes.find(function (cls) { return cls.id === 'c9'; }).subjects[0].lessons[2].questions[1];
  assert.equal(grade.gradeAnswer(steam, 'engineer').stars, 0);
  assert.ok(grade.gradeAnswer(steam, 'steam engine').stars >= 2);
});

test('noisy Whisper transcripts still hit the key point', function () {
  function question(id) {
    var found = null;
    eachQuestion(function (item) { if (item.id === id) found = item; });
    return found;
  }
  var samples = [
    ['c3-evs-l1-q1', 'peacock'],
    ['c3-evs-l1-q1', 'mayil'],
    ['c3-evs-l1-q1', 'myil'],
    ['c3-evs-l1-q1', 'the peacock is national bird'],
    ['c9-ss-l3-q4', 'james hargreeves'],
    ['c9-ss-l3-q4', 'jams hargreaves'],
    ['c9-ss-l3-q5', 'coal and water'],
    ['c9-ss-l3-q5', 'coal'],
    ['c9-ss-l1-q2', 'thamizh']
  ];
  samples.forEach(function (pair) {
    var result = grade.gradeAnswer(question(pair[0]), pair[1]);
    assert.ok(result.matchedIds.length > 0, pair[0] + ' "' + pair[1] + '" matched nothing');
  });
  assert.equal(grade.gradeAnswer(question('c9-ss-l3-q5'), 'coal').stars, 1);
  assert.ok(grade.gradeAnswer(question('c9-ss-l3-q5'), 'coal and water').stars >= 2);
  assert.ok(grade.gradeAnswer(question('c3-evs-l1-q1'), 'the peacock is national bird').stars >= 2);

  eachQuestion(function (item) {
    var english = item.answer && item.answer.en;
    if (!english) return;
    var noisy = 'i think the answer is ' + String(english).toLowerCase();
    var result = grade.gradeAnswer(item, noisy);
    assert.ok(result.matchedIds.length > 0, item.id + ' wrapped answer matched nothing: ' + noisy);
  });
});

test('wrong answers and the question read back score zero', function () {
  function question(id) {
    var found = null;
    eachQuestion(function (item) { if (item.id === id) found = item; });
    return found;
  }
  var bird = question('c3-evs-l1-q1');
  ['banana', "I don't know", 'tiger', 'parrot', 'தெரியலை', 'the cat sat on the mat yesterday afternoon'].forEach(function (text) {
    assert.equal(grade.gradeAnswer(bird, text).stars, 0, text);
  });
  assert.equal(grade.gradeAnswer(bird, bird.prompt.en).stars, 0);
  assert.equal(grade.gradeAnswer(bird, bird.prompt.ta).stars, 0);
  var capital = question('c9-ss-l1-q1');
  assert.equal(grade.gradeAnswer(capital, capital.prompt.en).stars, 0);
  assert.equal(grade.gradeAnswer(capital, 'What is the capital of Tamil Nadu').stars, 0);
  var hit = grade.gradeAnswer(bird, 'peacock');
  assert.equal(hit.detail[0].token, 'peacock');
  assert.ok(hit.detail[0].score >= 0.88);
});

test('a one-word moon answer scores and a wrong word does not', function () {
  function question(id) {
    var found = null;
    eachQuestion(function (item) { if (item.id === id) found = item; });
    return found;
  }
  var moon = question('c5-sci-l1-q2');
  ['moon', 'moon.', 'the moon', 'நிலா', 'நிலவு', 'சந்திரன்'].forEach(function (text) {
    var result = grade.gradeAnswer(moon, text);
    assert.ok(result.stars >= 2, text + ' -> ' + result.stars);
  });
  assert.equal(grade.gradeAnswer(moon, 'mon').stars, 0, 'mon');
  ['banana', 'sun', 'earth', 'tiger'].forEach(function (text) {
    assert.equal(grade.gradeAnswer(moon, text).stars, 0, text);
  });
});

test('every Class 1 question accepts its answer and rejects hint words and other numbers', function () {
  var coach = require('../js/coach.js');
  var wrong = {
    'c1-evs-l1-q1': ['3', '4', 'three', 'four', 'eyes, ears', 'Eyes, ears, nose, tongue and skin', 'கண், காது, மூக்கு, நாக்கு, தோல்'],
    'c1-evs-l1-q2': ['ears', 'nose', 'five', '3', 'cow', 'two'],
    'c1-evs-l1-q3': ['moo', 'bee', '3', 'eyes', 'farm'],
    'c1-evs-l1-q4': ['5', 'five', '4', 'saffron', 'white', 'green', 'காவி, வெள்ளை, பச்சை']
  };
  eachQuestion(function (question) {
    if (question.id.indexOf('c1-') !== 0) return;
    ['ta', 'en'].forEach(function (lang) {
      var ok = grade.gradeAnswer(question, question.answer[lang]);
      assert.ok(ok.stars >= 2, question.id + ' ' + lang);
      var plan = coach.planReply({ question: question, transcript: question.answer.en, attempt: 0, previousMatched: [] });
      assert.equal(plan.feedback, 'correct', question.id);
    });
    (wrong[question.id] || []).forEach(function (text) {
      var result = grade.gradeAnswer(question, text);
      assert.ok(result.stars < 2, question.id + ' wrong "' + text + '" -> ' + result.stars);
      var plan = coach.planReply({ question: question, transcript: text, attempt: 0, previousMatched: [] });
      assert.notEqual(plan.feedback, 'correct', question.id + ' ' + text);
      assert.equal(plan.feedback, 'hint', question.id + ' ' + text + ' ' + plan.feedback);
    });
  });
});

test('spelled eyes is correct and a spelled wrong word is not', function () {
  var coach = require('../js/coach.js');
  var eyes = null;
  eachQuestion(function (question) { if (question.id === 'c1-evs-l1-q2') eyes = question; });
  ['E Y E S', 'e-y-e-s', 'E. Y. E. S.', 'eye', 'eyes', 'ice', "i's"].forEach(function (text) {
    var result = grade.gradeAnswer(eyes, text);
    assert.ok(result.stars >= 2, text + ' -> ' + result.stars);
    var plan = coach.planReply({ question: eyes, transcript: text, attempt: 0, previousMatched: [] });
    assert.equal(plan.feedback, 'correct', text);
  });
  ['C A T', 'N O S E', 'c-a-t'].forEach(function (text) {
    var result = grade.gradeAnswer(eyes, text);
    assert.ok(result.stars < 2, text);
    var plan = coach.planReply({ question: eyes, transcript: text, attempt: 0, previousMatched: [] });
    assert.equal(plan.feedback, 'hint', text + ' ' + plan.feedback);
  });
  eachQuestion(function (question) {
    if (question.id === eyes.id) return;
    var result = grade.gradeAnswer(question, 'ice');
    assert.ok(result.stars < 2, question.id + ' ice -> ' + result.stars);
  });
});

test('a spoken 4 matches four and a repeated 4 still counts', function () {
  var four = {
    id: 'q1',
    prompt: { ta: 'எத்தனை?', en: 'How many?' },
    answer: { ta: 'நான்கு', en: 'Four' },
    keyPoints: [{
      id: 'q1',
      label: { ta: 'நான்கு', en: 'Four' },
      accept: ['நான்கு', 'four', '4']
    }]
  };
  ['4', 'four', '4 4', 'நான்கு', 'naangu', 'nalu'].forEach(function (text) {
    var result = grade.gradeAnswer(four, text);
    assert.ok(result.stars >= 2, text + ' -> ' + result.stars + ' token ' + (result.detail[0] && result.detail[0].token));
  });
  ['5', 'five', 'banana', '10'].forEach(function (text) {
    assert.equal(grade.gradeAnswer(four, text).stars, 0, text);
  });
  var senses = null;
  eachQuestion(function (item) { if (item.id === 'c1-evs-l1-q1') senses = item; });
  assert.ok(grade.gradeAnswer(senses, '5').stars >= 2);
  assert.ok(grade.gradeAnswer(senses, 'five').stars >= 2);
  assert.ok(grade.gradeAnswer(senses, 'ஐந்து').stars >= 2);
  assert.equal(grade.gradeAnswer(senses, '4').stars, 0);
  assert.equal(grade.gradeAnswer(senses, 'four').stars, 0);
  ['5', 'five', 'Five!', 'five.', '5.', '5 senses', 'fife', 'ஐந்து', '55', '5 5', 'five five'].forEach(function (text) {
    assert.ok(grade.gradeAnswer(senses, text).stars >= 2, 'q1 ' + text);
  });
  var colours = null;
  eachQuestion(function (item) { if (item.id === 'c1-evs-l1-q4') colours = item; });
  ['3', 'three', 'Three!', '3.', 'மூன்று', '3 colours'].forEach(function (text) {
    assert.ok(grade.gradeAnswer(colours, text).stars >= 2, 'q4 ' + text);
  });
  assert.equal(grade.gradeAnswer(colours, 'five').stars, 0);
  assert.equal(grade.gradeAnswer(senses, 'three').stars, 0);
});

test('placeholder keys stay offline', function () {
  assert.equal(server.keyIsReal(''), false);
  assert.equal(server.keyIsReal('sk-your-key-here'), false);
  assert.equal(server.keyIsReal('changeme'), false);
  assert.equal(server.keyIsReal('sk-live-example-key-123456'), true);
});

test('English recognizer mishearings of Nilgiris and other Indian names still score', function () {
  function question(id) {
    var found = null;
    eachQuestion(function (item) { if (item.id === id) found = item; });
    return found;
  }
  var tahr = question('c9-ss-l1-q3');
  var capital = question('c9-ss-l1-q1');
  var delhi = question('c4-ss-l1-q1');
  var heard = [
    'Neil guitar',
    'Neil greater',
    'Nilgreat',
    'Neil greet',
    'Neil greetar',
    'nil giri',
    'nilgiri',
    'neelgiri',
    'Nilgiris',
    'nilgiri tahr'
  ];
  heard.forEach(function (text) {
    var result = grade.gradeAnswer(tahr, text);
    assert.ok(result.stars >= 2, text + ' -> ' + result.stars + ' score ' + result.bestScore);
  });
  assert.ok(grade.gradeAnswer(tahr, 'Neil guitar', []).stars >= 2);
  assert.ok(grade.gradeAnswer(tahr, 'something', ['Neil guitar']).stars >= 2);
  assert.ok(grade.gradeAnswer(tahr, 'Neil guitar', { alternatives: ['Neil guitar'], interims: ['Neil', 'Nilgreat', 'Neil guitar'] }).stars >= 2);
  assert.ok(grade.gradeAnswer(tahr, 'El', { interims: ['Neil', 'Neil greet', 'Neil greetar'], alternatives: ['Neil greater'] }).stars >= 2);

  assert.ok(grade.gradeAnswer(capital, 'shennai').stars >= 2);
  assert.ok(grade.gradeAnswer(delhi, 'new dilli').stars >= 2);
  assert.ok(grade.gradeAnswer(question('c8-ss-l1-q2'), 'dandy').stars >= 2);
});

test('en-IN mishearing of Tamil / தமிழ் on lesson question 2 still scores, and does not pass neighbours', function () {
  function question(id) {
    var found = null;
    eachQuestion(function (item) { if (item.id === id) found = item; });
    return found;
  }
  var q2 = question('c9-ss-l1-q2');
  assert.equal(q2.answer.en, 'Tamil');
  ['Tamil', 'தமிழ்', 'thamizh', 'tamizh', 'thamil', 'One thing on', 'the thing on', 'thamizh than', 'tha mizh', 'one thing'].forEach(function (text) {
    var result = grade.gradeAnswer(q2, text);
    assert.ok(result.stars >= 2, '"' + text + '" -> ' + result.stars + ' score ' + result.bestScore + ' ' + JSON.stringify(result.detail));
  });
  ['c9-ss-l1-q1', 'c9-ss-l1-q3', 'c9-ss-l1-q4', 'c9-ss-l1-q5'].forEach(function (id) {
    assert.equal(grade.gradeAnswer(question(id), 'One thing on').stars, 0, id + ' must not accept One thing on');
  });
  ['Chennai', 'Nilgiri tahr', 'Bay of Bengal', '38', 'something'].forEach(function (text) {
    assert.equal(grade.gradeAnswer(q2, text).stars, 0, 'q2 must reject "' + text + '"');
  });
});


test('wrong place names and partial mishearings still fail', function () {
  function question(id) {
    var found = null;
    eachQuestion(function (item) { if (item.id === id) found = item; });
    return found;
  }
  var tahr = question('c9-ss-l1-q3');
  var capital = question('c9-ss-l1-q1');
  var delhi = question('c4-ss-l1-q1');
  var steam = question('c9-ss-l3-q2');
  var moon = question('c5-sci-l1-q2');
  ['guitar', 'neil', 'greater', 'banana', 'chennai', 'madurai', 'coimbatore', 'kanyakumari', 'thanjavur', 'delhi'].forEach(function (text) {
    assert.equal(grade.gradeAnswer(tahr, text).stars, 0, 'tahr "' + text + '"');
  });
  ['Neil guitar', 'Neil greater', 'Nilgreat', 'madurai', 'coimbatore', 'kanyakumari', 'thanjavur', 'delhi', 'banana', 'china'].forEach(function (text) {
    assert.equal(grade.gradeAnswer(capital, text).stars, 0, 'chennai "' + text + '"');
  });
  assert.equal(grade.gradeAnswer(delhi, 'chennai').stars, 0);
  assert.equal(grade.gradeAnswer(delhi, 'Neil guitar').stars, 0);
  assert.equal(grade.gradeAnswer(steam, 'engineer').stars, 0);
  assert.equal(grade.gradeAnswer(moon, 'mon').stars, 0);
  assert.equal(grade.gradeAnswer(capital, 'Neil guitar', { interims: ['guitar', 'neil'] }).stars, 0);
});
