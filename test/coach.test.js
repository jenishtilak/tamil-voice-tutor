'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const coach = require('../js/coach.js');

const content = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/content.json'), 'utf8'));

function question(id) {
  var found = null;
  content.classes.forEach(function (cls) {
    (cls.subjects || []).forEach(function (sub) {
      (sub.lessons || []).forEach(function (lesson) {
        lesson.questions.forEach(function (item) {
          if (item.id === id) found = item;
        });
      });
    });
  });
  if (!found) throw new Error('missing ' + id);
  return found;
}

test('a clear first answer is 3 stars and says Correct', function () {
  var plan = coach.planReply({
    question: question('c9-ss-l1-q1'),
    transcript: 'Chennai',
    attempt: 0,
    hintUsed: false,
    previousMatched: []
  });
  assert.equal(plan.action, 'pass');
  assert.equal(plan.stars, 3);
  assert.equal(plan.speech.en, 'Correct!');
  assert.match(plan.speech.ta, /நன்று/);
});

test('a correct answer after a hint is still Correct, with 2 stars', function () {
  var plan = coach.planReply({
    question: question('c3-evs-l1-q1'),
    transcript: 'peacock',
    attempt: 0,
    hintUsed: true,
    previousMatched: []
  });
  assert.equal(plan.action, 'pass');
  assert.equal(plan.stars, 2);
  assert.equal(plan.speech.en, 'Correct!');
  assert.equal(plan.speech.en.indexOf('Almost'), -1);
});

test('wrong then right is the second attempt and scores 2, not 3', function () {
  var q = question('c9-ss-l1-q1');
  var first = coach.planReply({
    question: q,
    transcript: 'Delhi',
    attempt: 0,
    hintUsed: false,
    previousMatched: []
  });
  assert.equal(first.feedback, 'try-again');
  assert.match(first.speech.en, /Try again/);
  assert.match(first.speech.en, /Chennai/);
  assert.equal(first.speech.en.indexOf('Correct'), -1);

  var second = coach.planReply({
    question: q,
    transcript: 'Chennai',
    attempt: 1,
    hintUsed: false,
    previousMatched: first.matchedIds
  });
  assert.equal(second.action, 'pass');
  assert.equal(second.stars, 2);
  assert.equal(second.speech.en, 'Correct!');
});

test('I do not know goes to a guiding question', function () {
  var q = question('c9-ss-l1-q1');
  ['I don\'t know', 'தெரியலை'].forEach(function (text) {
    var plan = coach.planReply({
      question: q,
      transcript: text,
      attempt: 0,
      hintUsed: false,
      previousMatched: []
    });
    assert.equal(plan.action, 'guide', JSON.stringify(text));
    assert.equal(plan.speech.en.indexOf('Chennai'), -1);
  });
});

test('the spoken answer is a student bubble before the tutor replies', function () {
  var chat = coach.appendHeard(
    [{ role: 'tutor', text: 'What is the national bird of India?' }],
    'banana',
    'en',
    "That's okay."
  );
  assert.equal(chat[1].role, 'student');
  assert.equal(chat[1].text, 'You said: banana');
  assert.equal(chat[2].role, 'tutor');
  var html = chat.map(coach.bubbleMarkup).join('');
  assert.match(html, /class="bubble student"/);
  assert.ok(html.indexOf('bubble student') < html.lastIndexOf('bubble tutor'));
  assert.equal(coach.youSaid('மயில்', 'ta'), 'நீங்கள் சொன்னது: மயில்');
});

test('empty or tiny transcripts are never graded or answered with ok', function () {
  var q = question('c9-ss-l1-q1');
  ['', ' ', '?', 'a', '..'].forEach(function (text) {
    assert.equal(coach.isBlankAnswer(text), true, JSON.stringify(text));
    var plan = coach.planReply({
      question: q,
      transcript: text,
      attempt: 0,
      hintUsed: false,
      previousMatched: [],
      explained: true
    });
    assert.equal(plan.action, 'ignore', JSON.stringify(text));
    assert.equal(plan.advance, false);
    assert.equal(plan.speech, null);
  });
  assert.equal(coach.isBlankAnswer('moon'), false);
  assert.equal(coach.isBlankAnswer('ok'), false);
});

test('a second miss reveals the answer and the repeat earns 1 star', function () {
  var q = question('c9-ss-l1-q1');
  var again = coach.planReply({
    question: q,
    transcript: 'Mumbai',
    attempt: 1,
    hintUsed: false,
    previousMatched: []
  });
  assert.equal(again.action, 'reveal');
  assert.match(again.speech.en, /Chennai/);
  assert.match(again.speech.en, /Say it with me/);

  var repeat = coach.planReply({
    question: q,
    transcript: 'Chennai',
    attempt: 2,
    explained: true,
    previousMatched: []
  });
  assert.equal(repeat.action, 'credit');
  assert.equal(repeat.stars, 1);
  assert.equal(repeat.feedback, 'correct');
  assert.match(repeat.speech.en, /Correct/);

  var stillWrong = coach.planReply({
    question: q,
    transcript: 'Mumbai',
    attempt: 2,
    explained: true,
    previousMatched: []
  });
  assert.equal(stillWrong.feedback, 'try-again');
  assert.equal(stillWrong.speech.en.indexOf('Correct'), -1);
  assert.equal(stillWrong.advance, false);
});

test('q1 answer 3 is try-again and 4 is correct', function () {
  var four = {
    id: 'q1',
    prompt: { ta: 'எத்தனை?', en: 'How many?' },
    answer: { ta: 'நான்கு', en: 'Four' },
    hint: { ta: 'நான்கு', en: 'Four' },
    keyPoints: [{
      id: 'q1',
      label: { ta: 'நான்கு', en: 'Four' },
      accept: ['நான்கு', 'four', '4', 'naangu', 'nalu']
    }]
  };
  ['3', '3 3', 'three'].forEach(function (text) {
    var plan = coach.planReply({
      question: four,
      transcript: text,
      attempt: 0,
      hintUsed: false,
      previousMatched: []
    });
    assert.equal(plan.feedback, 'try-again', text);
    assert.match(plan.speech.en, /Try again/);
    assert.match(plan.speech.en, /Four/);
    assert.equal(plan.speech.en.indexOf('Correct'), -1);
    assert.equal(plan.advance, false);
    assert.ok(plan.stars < 2);
  });
  var second = coach.planReply({
    question: four,
    transcript: '3 3',
    attempt: 1,
    hintUsed: false,
    previousMatched: []
  });
  assert.notEqual(second.feedback, 'correct');
  assert.equal(second.feedback, 'sayitwithme');
  assert.equal(second.speech.en.indexOf('Correct'), -1);
  ['4', 'four', '4 4', 'நான்கு'].forEach(function (text) {
    var plan = coach.planReply({
      question: four,
      transcript: text,
      attempt: 0,
      hintUsed: false,
      previousMatched: []
    });
    assert.equal(plan.feedback, 'correct', text);
    assert.ok(plan.stars >= 2, text);
    assert.match(plan.speech.en, /Correct/);
  });
});
