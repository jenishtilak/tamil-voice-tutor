'use strict';

/* Class 9 History Unit 1 (Prehistoric Period): all five textbook exercise types.
   Content is checked against the official answer key, options are matched by
   voice or tap, and Answer in brief is scored by key points. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const grade = require('../js/grade.js');
const coach = require('../js/coach.js');
const ex = require('../js/exercise.js');
const content = require('../data/content.json');

const root = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
const cls9 = content.classes.find((c) => c.id === 'c9');
const sub = cls9.subjects.find((s) => s.id === 'ss');
const lesson = sub.lessons.find((l) => l.id === 'c9-ss-l4');
const qs = lesson.questions;
const of = (type) => qs.filter((q) => q.type === type);

test('lesson sits under Class 9 Social Science with a Tamil and English title', () => {
  assert.ok(lesson, 'lesson c9-ss-l4 exists');
  assert.equal(lesson.number, 4);
  assert.match(lesson.title.en, /Unit 1.*Evolution of Humans and Society.*Prehistoric Period/);
  assert.match(lesson.title.ta, /மனிதப் பரிணாம/);
});

test('uses all five textbook exercise types with the right counts', () => {
  assert.equal(of('mcq').length, 8);
  assert.equal(of('fill').length, 3);
  assert.equal(of('tf').length, 6);
  assert.equal(of('match').length, 5);
  assert.equal(of('brief').length, 3);
  assert.equal(qs.length, 25);
  assert.deepEqual(qs.map((q) => q.type).filter((t, i, a) => a.indexOf(t) === i), ['mcq', 'fill', 'tf', 'match', 'brief']);
});

test('every question names at least two sources, and the lesson lists them', () => {
  qs.forEach((q) => {
    assert.ok(Array.isArray(q.source) && q.source.length >= 2, q.id + ' has two or more sources');
    q.source.forEach((u) => assert.match(u, /^https:\/\//));
  });
  const all = new Set();
  qs.forEach((q) => q.source.forEach((u) => all.add(u)));
  assert.ok(all.has('https://cdn1.byjus.com/wp-content/uploads/2020/01/Samacheer-Kalvi-Class-9-Social-Science-Book-EM-History.pdf'));
  assert.ok(all.size >= 4);
});

test('Tamil is present for every prompt, option and answer', () => {
  const tamil = /[\u0B80-\u0BFF]/;
  qs.forEach((q) => {
    assert.match(q.prompt.ta, tamil, q.id + ' prompt');
    assert.match(q.answer.ta, tamil, q.id + ' answer');
    (q.options || []).forEach((o, i) => assert.ok(o.ta && o.en, q.id + ' option ' + i));
    (q.keyPoints || []).forEach((p) => {
      if (q.type !== 'brief') return;
      assert.ok(p.label && p.label.ta && p.label.en, q.id + ' label');
      assert.ok(p.full && p.full.ta && p.full.en, q.id + ' full');
    });
  });
});

test('classProblems finds nothing wrong with the lesson bank', () => {
  assert.deepEqual(coach.classProblems(cls9), []);
  content.classes.forEach((c) => assert.deepEqual(coach.classProblems(c), []));
});

test('Choose the correct answer matches the textbook key', () => {
  const key = ['Chimpanzee', 'Neolithic', 'Homo erectus', 'Fertile Crescent', 'Palaeolithic'];
  of('mcq').slice(0, 5).forEach((q, i) => assert.equal(q.options[q.correct].en, key[i]));
  const stmt = of('mcq').slice(5);
  assert.match(stmt[0].options[stmt[0].correct].en, /\(i\) and \(ii\) are correct/);
  assert.match(stmt[1].options[stmt[1].correct].en, /\(i\) is correct/);
  assert.match(stmt[2].options[stmt[2].correct].en, /A is correct but R is incorrect/);
  of('mcq').forEach((q) => assert.equal(q.options.length, 4));
});

test('Fill in the blanks matches the key and can be answered in Tamil or English', () => {
  assert.deepEqual(of('fill').map((q) => q.answer.en), ['Lower Palaeolithic', 'Lithic', 'Mesolithic']);
  const q = of('fill')[0];
  assert.ok(grade.gradeAnswer(q, 'lower palaeolithic', []).stars >= 2);
  assert.ok(grade.gradeAnswer(q, 'banana', []).stars === 0);
});

test('True or False key is T F F T F F (StudyBuddy database order) and the false ones explain why', () => {
  assert.deepEqual(of('tf').map((q) => q.options[q.correct].en), ['True', 'False', 'False', 'True', 'False', 'False']);
  of('tf').forEach((q) => {
    assert.equal(q.options.length, 2);
    if (q.options[q.correct].en === 'False') assert.ok(q.explain && q.explain.en && q.explain.ta, q.id + ' explains');
  });
});

test('Match the following: five items share one right column with the verified pairs', () => {
  const m = of('match');
  const right = ['Teris', 'Venus', 'Acheulian', 'Microliths', 'The study of the human ancestors'];
  m.forEach((q) => assert.deepEqual(q.options.map((o) => o.en), right));
  assert.deepEqual(m.map((q) => q.correct), [4, 2, 1, 0, 3]);
  assert.deepEqual(m.map((q) => q.options[q.correct].en), [right[4], right[2], right[1], right[0], right[3]]);
});

test('option matching: letters, words, ordinals, numerals, statements and negation', () => {
  const q1 = of('mcq')[0];
  assert.equal(ex.matchOption(q1, 'option b').index, 1);
  assert.equal(ex.matchOption(q1, 'B').index, 1);
  assert.equal(ex.matchOption(q1, 'it is chimpanzee').index, 1);
  assert.equal(ex.matchOption(q1, 'the second one').index, 1);
  assert.equal(ex.matchOption(q1, 'orang-utan').index, 2);
  assert.equal(ex.matchOption(q1, 'banana chocolate').index, -1);
  const stmt = of('mcq')[5];
  assert.equal(ex.matchOption(stmt, 'i and iv').index, 2);
  assert.equal(ex.matchOption(stmt, 'option c').index, 2);
  const ar = of('mcq')[7];
  assert.equal(ex.matchOption(ar, 'both are incorrect').index, 3);
  assert.equal(ex.matchOption(ar, 'a and r both correct but r does not explain a').index, 1);
  const tf = of('tf')[0];
  assert.equal(ex.matchOption(tf, 'true').index, 0);
  assert.equal(ex.matchOption(tf, 'yes').index, 0);
  assert.equal(ex.matchOption(tf, 'false').index, 1);
  assert.equal(ex.matchOption(tf, 'it is false').index, 1);
  assert.equal(ex.matchOption(tf, 'not true').index, 1);
  assert.equal(ex.matchOption(tf, 'maybe').index, -1);
});

test('match options can be spoken by letter, name or Tamil name, and used ones are skipped', () => {
  const q = of('match')[1];
  assert.equal(ex.matchOption(q, 'acheulian').index, 2);
  assert.equal(ex.matchOption(q, 'e').index, 4);
  assert.equal(ex.matchOption(q, 'option c').index, 2);
  assert.equal(ex.matchOption(q, 'acheulian', [2]).index, -1);
});

test('gradeChoice gives 3 stars for the right option and 0 for a miss', () => {
  const q = of('mcq')[1];
  assert.equal(ex.gradeChoice(q, q.correct).stars, 3);
  assert.equal(ex.gradeChoice(q, 0).stars, 0);
  assert.equal(ex.gradeChoice(q, -1).stars, 0);
});

test('spoken question reads every option, and True or False asks plainly', () => {
  const q = of('mcq')[0];
  const sp = ex.spokenFor(q, {});
  assert.match(sp.en, /A, Gorilla\. B, Chimpanzee\. C, Orang-utan\. D, Great Apes/);
  assert.match(ex.spokenFor(of('tf')[0], {}).en, /True or false\?$/);
  assert.match(ex.spokenFor(of('tf')[0], {}).ta, /சரியா, தவறா\?$/);
  assert.ok(ex.noOptionSpeech(q).en.length > 5);
});

test('Answer in brief: each key point is a star with a 1 to 3 word label, a full sentence and accepted words', () => {
  const b = of('brief');
  assert.deepEqual(b.map((q) => q.keyPoints.length), [2, 1, 3]);
  b.forEach((q) => {
    q.keyPoints.forEach((p) => {
      assert.ok(p.label.en.split(/\s+/).length <= 3, p.label.en);
      assert.ok(p.accept.length >= 3, p.id + ' accepts');
      assert.ok(!q.answer.en.toLowerCase().startsWith(p.label.en.toLowerCase() + '.'), 'label is a topic word');
    });
    assert.equal(ex.briefPassAt(q), Math.ceil(q.keyPoints.length / 2));
  });
});

test('Answer in brief: keywords in English, Tamil or Tanglish light the stars', () => {
  const q = of('brief')[1];
  let s = ex.briefNew();
  assert.equal(ex.briefHear(s, q, 'the human ancestors flaked large stone blocks and designed various tools including hand axes', []).newly.length, 1);
  assert.equal(s.hit.length, 1);
  s = ex.briefNew();
  assert.ok(ex.briefHear(s, q, 'மனித முன்னோர்கள் கைக்கோடரிகள்', []).newly.length >= 1);
  s = ex.briefNew();
  assert.ok(ex.briefHear(s, q, 'hand axes', []).newly.length >= 1);
  s = ex.briefNew();
  assert.equal(ex.briefHear(s, q, 'banana chocolate', []).newly.length, 0);
  const e = of('brief')[2];
  s = ex.briefNew();
  assert.deepEqual(ex.briefHear(s, e, 'geological archaeological and biological records in its upper layers', []).newly, ['records']);
});

test('Answer in brief: covered points stay covered across tries and never count twice', () => {
  const q = of('brief')[0];
  const s = ex.briefNew();
  ex.briefHear(s, q, 'humans are the only species on earth', []);
  const first = s.hit.slice();
  assert.ok(first.length >= 1);
  const again = ex.briefHear(s, q, 'humans are the only species on earth', []);
  assert.equal(again.newly.length, 0);
  assert.deepEqual(s.hit.slice(0, first.length), first);
});

test('Answer in brief: two tries, then the rest is read kindly with the full model answer', () => {
  const q = of('brief')[0];
  const s = ex.briefNew();
  ex.briefHear(s, q, 'they think and ask questions', []);
  assert.equal(ex.briefState(s, q), '');
  ex.briefHear(s, q, 'banana', []);
  assert.equal(ex.briefState(s, q), 'reveal');
  const speech = ex.briefSpeech('reveal', s, q, []);
  assert.match(speech.en, /^Good try\./);
  assert.match(speech.en, /ideas we missed/);
  assert.ok(speech.en.includes(q.answer.en), 'reads the full model answer');
  assert.match(speech.en, /Let's go on\.$/);
  assert.ok(speech.ta.includes(q.answer.ta));
  assert.ok(!/[A-Z]{5,}/.test(speech.en), 'no shouting');
});

test('Answer in brief: gentle prompt while stars are left, a cheer when all are covered', () => {
  const q = of('brief')[2];
  const s = ex.briefNew();
  const r = ex.briefHear(s, q, 'geological archaeological and biological records', []);
  assert.equal(r.newly.length, 1);
  assert.match(ex.briefSpeech('more', s, q, r.newly).en, /One more idea\?$/);
  assert.match(ex.briefSpeech('more', ex.briefNew(), q, []).en, /one more idea/i);
  const f = ex.briefNew();
  ex.briefHear(f, q, q.answer.en, []);
  assert.equal(ex.briefState(f, q), 'full');
  assert.match(ex.briefSpeech('full', f, q, []).en, /Wonderful/);
  assert.equal(ex.briefStars(f, q), 3);
});

test('Answer in brief: partial credit by the points covered', () => {
  const q = of('brief')[2];
  const mk = (n) => { const s = ex.briefNew(); s.hit = q.keyPoints.slice(0, n).map((p) => p.id); s.tries = 2; return s; };
  assert.equal(ex.briefStars(mk(0), q), 0);
  assert.equal(ex.briefStars(mk(1), q), 1);
  assert.equal(ex.briefStars(mk(2), q), 2);
  assert.equal(ex.briefStars(mk(3), q), 2);
  const one = mk(3); one.tries = 1;
  assert.equal(ex.briefStars(one, q), 3);
});

test('Answer in brief: tap to reveal a star works, is read out, and is not counted as said', () => {
  const q = of('brief')[2];
  const s = ex.briefNew();
  const id = q.keyPoints[2].id;
  assert.equal(ex.briefTap(s, q, id), true);
  assert.equal(s.hit.length, 0);
  assert.deepEqual(s.tapped, [id]);
  assert.equal(ex.briefTap(s, q, id), false);
  assert.equal(ex.briefSpeech('tap', s, q, [id]).en, q.keyPoints[2].full.en);
  assert.ok(!ex.briefLeft(s, q).includes(id));
});

test('Answer in brief: nobody is stuck, even when every star is tapped or nothing is said', () => {
  const q = of('brief')[2];
  const s = ex.briefNew();
  q.keyPoints.forEach((p) => ex.briefTap(s, q, p.id));
  assert.equal(ex.briefState(s, q), 'reveal');
  const t = ex.briefNew();
  ex.briefHear(t, q, '', []);
  ex.briefHear(t, q, '', []);
  assert.equal(ex.briefState(t, q), 'reveal');
});

test('Answer in brief: every model answer grades fully in English and Tamil', () => {
  of('brief').forEach((q) => {
    ['en', 'ta'].forEach((l) => {
      const s = ex.briefNew();
      ex.briefHear(s, q, q.answer[l], []);
      assert.equal(s.hit.length, q.keyPoints.length, q.id + ' ' + l + ' model answer lights every star');
    });
    q.keyPoints.forEach((p) => {
      ['en', 'ta'].forEach((l) => {
        const s = ex.briefNew();
        ex.briefHear(s, q, p.full[l], []);
        assert.ok(s.hit.indexOf(p.id) >= 0, p.id + ' ' + l + ' sentence lights its own star');
      });
    });
  });
});

test('parent report and To practise include this lesson, with idea counts for brief answers', () => {
  const brief = of('brief')[0];
  const results = qs.map((q, i) => {
    if (q === brief) return { stars: 1, hinted: true, revealed: true, matchedIds: [brief.keyPoints[0].id], missedIds: brief.keyPoints.slice(1).map((p) => p.id), points: { got: 1, total: 4 } };
    return { stars: 3, hinted: false, revealed: false, matchedIds: [], missedIds: [] };
  });
  const rep = coach.parentReport({ lesson, results, cls: cls9, sub });
  assert.equal(rep.ideasGot, 1);
  assert.equal(rep.ideasTotal, 4);
  const text = JSON.stringify(rep);
  assert.match(text, /Prehistoric Period/);
  assert.match(text, /1 of 4 key ideas/);
  const p = rep.practise.find((x) => x.points);
  assert.ok(p, 'brief answer is in To practise');
  assert.ok(p.answer.en.includes(brief.keyPoints[1].full.en));
  assert.ok(!p.answer.en.includes(brief.keyPoints[0].full.en), 'only the missed ideas');
});

test('practise shows the stem for statement questions and the explanation for false statements', () => {
  const stmt = of('mcq')[5];
  const results = qs.map((q) => ({ stars: q === stmt ? 0 : 3, hinted: false, revealed: q === stmt }));
  const rep = coach.parentReport({ lesson, results, cls: cls9, sub });
  assert.ok(rep.practise.some((x) => /Statements \(i\) to \(iv\) about pre-history/.test(x.prompt.en)));
});

test('Answer Blaster and Voice Quiz only get questions that work as a spoken answer', () => {
  const eligible = qs.filter(ex.gameOk);
  assert.equal(eligible.length, 8);
  of('tf').concat(of('match'), of('brief')).forEach((q) => assert.equal(ex.gameOk(q), false));
  assert.match(read('js/app.js'), /filter\(TVTExercise\.gameOk\)/);
});

test('app wiring: exercise.js loads before app.js, option cards and the shooting game have actions', () => {
  const html = read('index.html');
  assert.ok(html.indexOf('js/exercise.js') > html.indexOf('js/coach.js'));
  assert.ok(html.indexOf('js/exercise.js') < html.indexOf('js/app.js'));
  const app = read('js/app.js');
  assert.match(app, /data-action="pick-option"/);
  assert.match(app, /data-action="shoot-go"/);
  const css = read('css/styles.css');
  ['.opt-card', '.opt-badge', '.mq-q-tag', '.sh-pill', '.opt-card.correct', '.opt-card.wrong'].forEach((s) => assert.ok(css.includes(s), s));
});

test('build string is bumped everywhere and suitup.js is untouched', () => {
  const build = 'vivamain-20261212ac3b';
  ['index.html', 'js/speech.js', 'js/app.js'].forEach((f) => assert.ok(read(f).includes(build), f));
  assert.ok(read('index.html').includes('js/exercise.js?v=' + build));
  const sha = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, 'js/suitup.js'))).digest('hex');
  assert.ok(sha.startsWith('7149a2bf'), sha);
  assert.ok(sha.endsWith('e445'), sha);
});

test('a bare letter such as "b" is an answer on a choice question, and still blank elsewhere', () => {
  assert.equal(coach.isBlankAnswer('e'), true);
  coach.setLetterHook(() => true);
  assert.equal(coach.isBlankAnswer('e'), false);
  assert.equal(coach.isBlankAnswer('B.'), false);
  assert.equal(coach.isBlankAnswer('z'), true);
  assert.equal(coach.isBlankAnswer(''), true);
  coach.setLetterHook(null);
  assert.equal(coach.isBlankAnswer('e'), true);
  const q = of('match')[0];
  assert.equal(ex.matchOption(q, 'e').index, 4);
});

test('lesson c9-ss-l4 matches StudyBuddy\'s lesson database (lessons/h1) word for word in English', () => {
  const db = require('./fixtures/studybuddy-hist-u1.json').questions;
  const E = (x) => (x && typeof x === 'object' ? x.en : x);
  of('mcq').forEach((q, i) => {
    assert.equal(q.prompt.en, db.mcq[i].q, 'mcq ' + (i + 1) + ' question');
    assert.deepEqual(q.options.map((o) => o.en), db.mcq[i].options, 'mcq ' + (i + 1) + ' options');
    assert.equal(q.correct, db.mcq[i].correct, 'mcq ' + (i + 1) + ' answer');
  });
  of('fill').forEach((q, i) => {
    assert.equal(q.prompt.en, db.fill[i].sentence, 'fill ' + (i + 1));
    assert.ok(db.fill[i].answers.includes(q.answer.en), 'fill ' + (i + 1) + ' answer');
  });
  of('tf').forEach((q, i) => {
    assert.equal(q.prompt.en, db.truefalse[i].statement, 'tf ' + (i + 1));
    assert.equal(q.options[q.correct].en.toLowerCase(), db.truefalse[i].answer, 'tf ' + (i + 1) + ' answer');
    assert.equal(E(q.explain), db.truefalse[i].reason, 'tf ' + (i + 1) + ' reason');
  });
  const m = of('match');
  assert.equal(m.length, 5);
  assert.deepEqual(m.map((q) => q.prompt.en.replace(/^Match: /, '')), db.match[0].left);
  m.forEach((q) => assert.deepEqual(q.options.map((o) => o.en), db.match[0].right));
  assert.deepEqual(m.map((q) => q.correct), db.match[0].correct);
  const b = of('brief');
  assert.equal(b.length, db.brief.length);
  b.forEach((q, i) => {
    assert.equal(q.prompt.en, db.brief[i].q, 'brief ' + (i + 1) + ' question');
    assert.equal(q.answer.en, db.brief[i].answer, 'brief ' + (i + 1) + ' model answer');
    assert.equal(q.keyPoints.map((p) => p.full.en).join(' '), db.brief[i].answer, 'brief ' + (i + 1) + ' shooter ideas are its sentences');
    const sentences = db.brief[i].answer.match(/[^.!?]+[.!?]+/g).map((x) => x.trim());
    assert.deepEqual(q.keyPoints.map((p) => p.full.en), sentences, 'brief ' + (i + 1) + ' split by sentence');
  });
  assert.ok(!JSON.stringify(qs).includes('Adichanallur') && !JSON.stringify(qs).includes('pastoralism'), 'our extra brief questions are gone');
});
