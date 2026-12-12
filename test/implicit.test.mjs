import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const I = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

const circle = [1, 0, 1, 0, 0, -25];

test('a circle at (3,4) has slope -3/4', () => {
  const r = I.analysis(...circle, 3, 4);
  near(r.slope, -0.75);
  near(r.tangentIntercept, 6.25);
  near(r.normalSlope, 4 / 3);
  assert.equal(r.vertical, false);
});

test('the numerical slope along the curve agrees with the analytic one', () => {
  const r = I.analysis(...circle, 3, 4);
  assert.ok(r.diff < 1e-6, `diff ${r.diff}`);
  const p = I.analysis(0, 0, 1, -4, 0, 0, 1, 2);
  assert.ok(p.diff < 1e-6, `diff ${p.diff}`);
  near(p.slope, 1);
  near(p.tangentIntercept, 1);
});

test('at the end of the horizontal axis the tangent is vertical', () => {
  const r = I.analysis(1 / 25, 0, 1 / 9, 0, 0, -1, 5, 0);
  assert.equal(r.vertical, true);
  assert.equal(r.slope, null);
  assert.equal(r.tangent, 'x = 5');
  near(r.normalSlope, 0);
});

test('a horizontal tangent gives a vertical normal', () => {
  const r = I.analysis(1, 0, 1, 0, 0, -25, 0, 5);
  near(r.slope, 0);
  assert.equal(r.normalSlope, null);
  assert.equal(r.normal, 'x = 0');
});

test('a rectangular hyperbola from the xy term', () => {
  const r = I.analysis(0, 1, 0, 0, 0, -6, 2, 3);
  near(r.slope, -1.5);
  near(r.tangentIntercept, 6);
  assert.ok(r.diff < 1e-6);
});

test('a point off the curve is refused with its value', () => {
  assert.throws(() => I.analysis(...circle, 1, 1), /النقطة مش على المنحنى/);
});

test('a singular point is refused', () => {
  assert.throws(() => I.analysis(1, 0, -1, 0, 0, 0, 0, 0), /المشتقتين الاتنين صفر/);
});

test('a curve with no second degree term is refused', () => {
  assert.throws(() => I.analysis(0, 0, 0, 1, 1, 1, 0, 0), /حد من الدرجة التانية/);
});

test('a non-numeric coefficient or point is refused', () => {
  assert.throws(() => I.analysis(1, 0, 1, 0, 0, 'x', 3, 4), /قيمة غير صالحة/);
  assert.throws(() => I.analysis(...circle, 3, null), /قيمة غير صالحة/);
});

test('the curve value is exactly zero on the curve', () => {
  assert.equal(I.value(...circle, 3, 4), 0);
  assert.equal(I.value(...circle, 0, 5), 0);
  assert.equal(I.value(0, 1, 0, 0, 0, -6, 2, 3), 0);
});

test('the branch solve returns null where the curve has no point', () => {
  assert.equal(I.branchY(1, 0, 1, 0, 0, -25, 6, 0), null);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Implicit.analysis, 'function');
  near(sandbox.Implicit.analysis(1, 0, 1, 0, 0, -25, 3, 4).slope, -0.75);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not differentiate itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Implicit\.analysis/);
  assert.doesNotMatch(page, /-\s*fx\s*\//);
});
