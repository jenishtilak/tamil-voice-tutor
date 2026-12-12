'use strict';
/* Build ac3: small talk in EN, Tamil script and Tanglish, warm replies that steer back to study, a time-of-day greeting
   that answers with the REAL time of day, "your teacher" instead of the old persona, and no navigation stolen. */
const test = require('node:test');
const assert = require('node:assert/strict');
const B = require('../js/avvai-brain.js');
const M = require('../js/match.js');

test('small-talk intents in English, Tamil and Tanglish', () => {
  const cases = {
    how_are_you: ['how are you', 'how r u', 'எப்படி இருக்கீங்க', 'eppadi irukka', 'eppadi irukeenga'],
    im_fine: ["I'm fine", 'fine', 'I am fine', 'நல்லா இருக்கேன்', 'nalla irukken'],
    timegreet: ['good morning', 'Good afternoon', 'good evening', 'காலை வணக்கம்', 'மதிய வணக்கம்', 'மாலை வணக்கம்'],
    whats_up: ["what's up", 'whats up'],
  };
  for (const [id, list] of Object.entries(cases)) for (const t of list) assert.equal((B.intentOf(t) || {}).id, id, t);
});
test('the time-of-day greeting answers with the correct one, not the one that was said', () => {
  assert.match(B.replyFor('timegreet', 'en', { hour: 8 }).en, /^Good morning!/);
  assert.match(B.replyFor('timegreet', 'en', { hour: 14 }).en, /^Good afternoon!/);
  assert.match(B.replyFor('timegreet', 'en', { hour: 19 }).en, /^Good evening!/);
  assert.match(B.replyFor('timegreet', 'ta', { hour: 8 }).ta, /^காலை வணக்கம்!/);
  assert.match(B.replyFor('timegreet', 'ta', { hour: 14 }).ta, /^மதிய வணக்கம்!/);
  assert.match(B.replyFor('timegreet', 'ta', { hour: 19 }).ta, /^மாலை வணக்கம்!/);
});
test('replies are warm and steer back to studying; the persona is "your teacher"', () => {
  for (const id of ['how_are_you', 'im_fine', 'whats_up', 'timegreet', 'greet', 'who']) {
    const r = B.replyFor(id, 'en', { hour: 10 });
    assert.match(r.en, /\?$/, id + ' ends with a question that steers back to study');
    assert.doesNotMatch(r.en + r.ta, /Avvai|ஒளவை/, id + ' no old persona');
  }
  assert.match(B.replyFor('how_are_you', 'en').en, /doing great, thank you for asking/);
  assert.match(B.replyFor('greet', 'en').en, /your teacher/); assert.match(B.replyFor('who', 'ta').ta, /உங்கள் ஆசிரியர்/);
});
test('small talk never matches a subject, lesson or section', () => {
  const lessons = [{ id: 'a', labels: ['Evolution of Humans and Society'] }, { id: 'b', labels: ['The Age of Revolutions'] }, { id: 'c', labels: ['Lithosphere'] }];
  const subjects = [{ id: 'History', labels: ['History', 'வரலாறு'] }, { id: 'Geography', labels: ['Geography', 'புவியியல்'] }, { id: 'Civics', labels: ['Civics'] }, { id: 'Economics', labels: ['Economics'] }];
  for (const t of ['how are you', 'how r u', "I'm fine", 'good morning', "what's up", 'eppadi irukka', 'நல்லா இருக்கேன்', 'காலை வணக்கம்']) {
    assert.equal(M.pick([t], lessons).kind, 'none', t + ' vs lessons');
    assert.equal(M.pick([t], subjects).kind, 'none', t + ' vs subjects');
  }
});
