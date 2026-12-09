'use strict';

/* Spoken viva: one gentle hint, a second try, then the answer and move on.
   Parent report: covered, explained well, to practise, shared by a wa.me link. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const coach = require('../js/coach.js');
const grade = require('../js/grade.js');
const content = require('../data/content.json');

function allQuestions(fn) {
  content.classes.forEach(function (cls) {
    cls.subjects.forEach(function (sub) {
      sub.lessons.forEach(function (lesson) {
        lesson.questions.forEach(function (q) { fn(q, lesson, sub, cls); });
      });
    });
  });
}
function find(id) {
  var found = null;
  allQuestions(function (q) { if (q.id === id) found = q; });
  return found;
}
function plan(q, text, extra) {
  return coach.planReply(Object.assign({ question: q, transcript: text, attempt: 0, hintUsed: false, previousMatched: [] }, extra || {}));
}

test('viva: wrong, hint, wrong again, kind answer, move on', function () {
  var q = find('c2-evs-l1-q1');
  var first = plan(q, 'tiger');
  assert.equal(first.feedback, 'hint');
  assert.equal(first.advance, false);
  assert.ok(first.speech.en.indexOf(q.hint.en.replace(/[.]+$/, '')) !== -1, first.speech.en);
  assert.ok(first.speech.ta.indexOf(q.hint.ta.replace(/[.]+$/, '')) !== -1, first.speech.ta);
  assert.equal(first.speech.en.indexOf('Elephant'), -1);
  assert.doesNotMatch(first.speech.en, /wrong|no!|incorrect/i);

  var second = plan(q, 'lion', { attempt: 1, hintUsed: true, previousMatched: first.matchedIds });
  assert.equal(second.feedback, 'answer');
  assert.equal(second.advance, true);
  assert.equal(second.revealed, true);
  assert.match(second.speech.en, /Elephant/);
  assert.match(second.speech.ta, /யானை/);
  assert.match(second.speech.ta, /அடுத்த கேள்வி/);
});

test('viva: right on the second try after the hint scores 2 stars', function () {
  var q = find('c2-evs-l1-q1');
  var p = plan(q, 'yaanai elephant', { attempt: 1, hintUsed: true });
  assert.equal(p.feedback, 'correct');
  assert.equal(p.stars, 2);
  assert.equal(plan(q, 'யானை').stars, 3);
});

test('viva: I do not know gets the hint first, then the answer', function () {
  var q = find('c5-sci-l1-q1') || find('c2-evs-l1-q2');
  var p1 = plan(q, "I don't know");
  assert.equal(p1.feedback, 'hint');
  var p2 = plan(q, 'தெரியலை', { attempt: 1, hintUsed: true });
  assert.equal(p2.feedback, 'answer');
  assert.equal(p2.advance, true);
});

test('viva: only ONE hint, even if the child tapped Hint first', function () {
  var q = find('c2-evs-l1-q1');
  var p = plan(q, 'tiger', { attempt: 0, hintUsed: true });
  assert.equal(p.feedback, 'answer');
  assert.equal(p.advance, true);
});

test('viva: a partial answer is acknowledged before the hint', function () {
  var multi = null;
  allQuestions(function (q) { if (!multi && q.keyPoints.length >= 2) multi = q; });
  if (!multi) return;
  var one = multi.keyPoints[0].accept[0];
  var p = plan(multi, one);
  assert.notEqual(p.feedback, 'correct');
  assert.equal(p.feedback, 'hint');
  assert.ok(p.matchedIds.indexOf(multi.keyPoints[0].id) !== -1);
});

test('viva: every question in every class has a scripted hint and a kind answer line', function () {
  allQuestions(function (q) {
    var h = plan(q, 'zzz qqq banana');
    assert.equal(h.feedback, 'hint', q.id);
    assert.ok(h.speech.ta && h.speech.en, q.id);
    assert.equal(h.speech.en.indexOf('Correct'), -1, q.id);
    var a = plan(q, 'zzz qqq banana', { attempt: 1, hintUsed: true });
    assert.equal(a.feedback, 'answer', q.id);
    assert.equal(a.advance, true, q.id);
    assert.ok(a.speech.ta.indexOf(q.answer.ta) !== -1, q.id);
  });
});

test('viva: no attempt count can make the tutor wait forever', function () {
  var q = find('c9-ss-l1-q1');
  [1, 2, 3, 7].forEach(function (attempt) {
    [false, true].forEach(function (explained) {
      var p = plan(q, 'Mumbai', { attempt: attempt, hintUsed: true, explained: explained });
      assert.equal(p.advance, true, attempt + ' ' + explained);
    });
  });
});

test('parent report: covered, explained well, to practise, in Tamil first', function () {
  var cls = content.classes.filter(function (c) { return c.id === 'c2'; })[0];
  var sub = cls.subjects[0];
  var lesson = sub.lessons[0];
  var r = coach.parentReport({ cls: cls, sub: sub, lesson: lesson, results: [
    { stars: 3 }, { stars: 2, hinted: true }, { stars: 0, hinted: true, revealed: true }, { stars: 1, hinted: true, revealed: true }
  ] });
  assert.equal(r.correct, 2);
  assert.equal(r.total, 4);
  assert.match(r.ta, /^வணக்கம்/);
  assert.ok(r.ta.indexOf(lesson.title.ta) !== -1);
  assert.ok(r.ta.indexOf('நன்றாக விளக்கியது') !== -1);
  assert.ok(r.ta.indexOf(lesson.questions[0].answer.ta) !== -1);
  assert.ok(r.ta.indexOf('பயிற்சி செய்ய வேண்டியது') !== -1);
  assert.ok(r.ta.indexOf(lesson.questions[2].answer.ta) !== -1);
  assert.ok(r.en.indexOf('To practise') !== -1);
  assert.deepEqual(r.practise.map(function (x) { return x.index; }), [3, 4]);
  assert.ok(r.ta.length < 600, 'short enough to speak: ' + r.ta.length);
});

test('parent report: all correct and all missed both read kindly', function () {
  var cls = content.classes[0];
  var sub = cls.subjects[0];
  var lesson = sub.lessons[0];
  var good = coach.parentReport({ cls: cls, sub: sub, lesson: lesson, results: lesson.questions.map(function () { return { stars: 3 }; }) });
  assert.equal(good.practise.length, 0);
  assert.match(good.ta, /எல்லாம் தெளிவாக/);
  var miss = coach.parentReport({ cls: cls, sub: sub, lesson: lesson, results: lesson.questions.map(function () { return { stars: 0, revealed: true }; }) });
  assert.equal(miss.strong.length, 0);
  assert.match(miss.ta, /உதவி தேவைப்பட்டது/);
  assert.match(miss.ta, /மேலும் \d+ கேள்விகள்/);
});

test('parent report: Share on WhatsApp is a wa.me/?text= link with the summary', function () {
  var cls = content.classes[0];
  var r = coach.parentReport({ cls: cls, sub: cls.subjects[0], lesson: cls.subjects[0].lessons[0], results: [{ stars: 3 }] });
  assert.ok(r.waUrl.indexOf('https://wa.me/?text=') === 0);
  var text = decodeURIComponent(r.waUrl.slice('https://wa.me/?text='.length));
  assert.equal(text, r.wa);
  assert.ok(text.indexOf(r.ta) !== -1);
  assert.ok(text.indexOf(r.en) !== -1);
});

test('classes 1-10 all pass the content check, and a broken class is caught', function () {
  assert.equal(content.classes.length, 10);
  content.classes.forEach(function (cls) {
    assert.deepEqual(coach.classProblems(cls), [], cls.id);
    assert.equal(coach.classPlayable(cls), true, cls.id);
  });
  var broken = JSON.parse(JSON.stringify(content.classes[1]));
  broken.subjects[0].lessons[0].questions[0].answer = { ta: '', en: '' };
  assert.equal(coach.classPlayable(broken), false);
  var empty = { id: 'cx', label: { ta: 'x', en: 'x' }, subjects: [] };
  assert.equal(coach.classPlayable(empty), false);
});

const app = fs.readFileSync(path.join(__dirname, '..', 'js', 'app.js'), 'utf8');

test('app shows every playable class by default (no Class 1 only gate)', function () {
  assert.doesNotMatch(app, /cls\.level === 1/);
  assert.doesNotMatch(app, /cls\.level !== 1/);
  assert.match(app, /list = list\.filter\(classVisible\)/);
  assert.match(app, /TVTCoach\.classProblems\(cls\)/);
});

test('app recap: report cards, auto-spoken Tamil summary, wa.me link, nothing sent by the app', function () {
  assert.match(app, /TVTCoach\.parentReport\(/);
  assert.match(app, /id="parent-report"/);
  assert.match(app, /href="' \+ esc\(recap\.summary\.waUrl\) \+ '" target="_blank" rel="noopener noreferrer"/);
  assert.match(app, /Share on WhatsApp/);
  assert.match(app, /if \(state\.view === 'recap' && state\.recap && state\.recap\.summary === summary\) playSummary\(\)/);
  var share = app.slice(app.indexOf('function shareSummary'), app.indexOf('function copySummary'));
  assert.doesNotMatch(share, /fetch\(|window\.open|XMLHttpRequest|sendBeacon/);
});

test('app viva: a miss after the hint speaks the answer then moves on, and the hint never buzzes', function () {
  var body = app.slice(app.indexOf('function handleTutorAnswer'), app.indexOf('function maybeCoach'));
  assert.match(body, /if \(plan\.advance\)/);
  assert.match(body, /lockAndContinue\(plan\.stars, transcript, plan\)/);
  assert.match(body, /session\.hintUsed = true/);
  assert.doesNotMatch(body, /playHud\('again'\)/);
  assert.doesNotMatch(body, /sayitwithme/);
});

test('the suit-up intro and its sound are unchanged from ui-transcript', function () {
  var sum = crypto.createHash('sha256').update(fs.readFileSync(path.join(__dirname, '..', 'js', 'suitup.js'))).digest('hex');
  assert.equal(sum, '7149a2bfe207b5fa8ea58edc455f5bf37d553983ea254ff5cc266f4b2ed8e445');
});
