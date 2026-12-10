'use strict';

/* The loading ring on the start screen must fill in proportion to the % pill. */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const app = fs.readFileSync(path.join(__dirname, '..', 'js/app.js'), 'utf8');
const start = app.indexOf('var RING_SEGMENTS');
const end = app.indexOf('function faceInRing(');
const ctx = {};
vm.createContext(ctx);
vm.runInContext(app.slice(start, end) + '\nthis.ringLit = ringLit;', ctx);

test('ring lights round(pct / 100 * 18) segments at 0, 25, 50, 75, 100', () => {
  const lit = [0, 25, 50, 75, 100].map((p) => ctx.ringLit(p));
  assert.deepEqual(lit, [0, 5, 9, 14, 18]);
  [0, 25, 50, 75, 100].forEach((p, i) => {
    const share = (lit[i] / 18) * 100;
    assert.ok(Math.abs(share - p) <= 100 / 18 / 2 + 0.01, p + '% -> ring ' + share.toFixed(1) + '%');
  });
});

test('the ring follows the overall % shown in the pill, not the raw download %', () => {
  const gate = app.slice(app.indexOf('function gateHtml'), app.indexOf('function paintGate'));
  const paint = app.slice(app.indexOf('function paintGate'), app.indexOf('function paintGate') + 3000);
  assert.match(gate, /var on = i < lit;/);
  assert.match(gate, /var lit = ringLit\(overall\);/);
  assert.match(paint, /Number\(node\.getAttribute\('data-i'\)\) < ringLit\(overall\)/);
  assert.doesNotMatch(app, /\(i \+ 1\) \/ 18 \* 100 <= pct/);
});
