'use strict';
/* Read-along: the highlight never runs ahead of the word being said. A half-said word ("photosynth") does not advance,
   the finished word does (final, followed by a later word, or stable over two interim updates), and a missing short
   word still does not stall it. */
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../js/shooter.js');
const bite = ['plants', 'make', 'food', 'by', 'photosynthesis', 'in', 'sunlight'].map((w) => ({ w, n: w }));
const L = (text, from, pos, final, stable) => S.listen(text, from, bite, pos, null, final, true, stable);

test('an interim ending mid-word does not advance the highlight', () => {
  assert.equal(L('plants make food by photosynth', 0, 0, false, false).pos, 4, 'lit up to "by", not the half word');
  assert.equal(L('plants make food by photosynth', 0, 0, false, true).pos, 4, 'even when stable, a half word is not the word');
  assert.equal(L('plants make food by photosynthes', 0, 0, false, true).pos, 4, 'a long near-prefix is still half said');
});

test('the finished word advances: final, followed by a later word, or stable over two updates', () => {
  assert.equal(L('plants make food by photosynthesis', 0, 0, false, false).pos, 4, 'first sighting of the last word waits');
  assert.equal(L('plants make food by photosynthesis', 0, 0, false, true).pos, 5, 'stable: accepted');
  assert.equal(L('plants make food by photosynthesis in', 0, 0, false, false).pos, 5, 'followed by a later word: complete');
  assert.equal(L('plants make food by photosynthesis', 0, 0, true, false).pos, 5, 'final: accepted');
});

test('never skips ahead more than the words heard; near spellings still work when complete', () => {
  assert.equal(L('plants make', 0, 0, false, false).pos, 1, 'only "plants" is complete');
  assert.equal(L('plants make', 0, 0, true, false).pos, 2);
  assert.equal(L('plants make food by photosynthesys in sunlight', 0, 0, true, false).pos, 7, 'en-IN misspelling accepted once complete');
  assert.equal(L('blah blah', 0, 0, true, false).pos, 0, 'nothing heard, nothing lit');
});

test('tailWord / isPartOf helpers', () => {
  assert.equal(S.tailWord('plants make Photosynth.'), 'photosynth');
  assert.equal(S.isPartOf('photosynth', 'photosynthesis'), true);
  assert.equal(S.isPartOf('photosynthesis', 'photosynthesis'), false);
  assert.equal(S.isPartOf('sun', 'sunlight'), true);
});
