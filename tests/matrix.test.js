const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../js/matrix.js');
const Ops = require('../js/operations.js');

test('matrix addition and subtraction', () => {
  assert.deepEqual(Ops.calculate('add', [[1, 2], [3, 4]], [[5, 6], [7, 8]]).result, [[6, 8], [10, 12]]);
  assert.deepEqual(Ops.calculate('subtract', [[5, 6], [7, 8]], [[1, 2], [3, 4]]).result, [[4, 4], [4, 4]]);
});

test('matrix multiplication', () => {
  assert.deepEqual(Ops.calculate('multiply', [[1, 2, 3], [4, 5, 6]], [[7, 8], [9, 10], [11, 12]]).result, [[58, 64], [139, 154]]);
});

test('matrix transpose changes dimensions', () => {
  assert.deepEqual(Ops.calculate('transpose', [[1, 2, 3], [4, 5, 6]]).result, [[1, 4], [2, 5], [3, 6]]);
});

test('determinant supports 1x1, 2x2, row swaps, and 3x3 matrices', () => {
  assert.equal(Core.determinant([[7]]), 7);
  assert.equal(Core.determinant([[1, 2], [3, 4]]), -2);
  assert.equal(Core.determinant([[0, 1], [2, 3]]), -2);
  assert.equal(Core.determinant([[6, 1, 1], [4, -2, 5], [2, 8, 7]]), -306);
});

test('inverse produces the expected 2x2 inverse', () => {
  const result = Core.inverse([[4, 7], [2, 6]]);
  const expected = [[0.6, -0.7], [-0.2, 0.4]];
  result.forEach((row, i) => row.forEach((value, j) => assert.ok(Math.abs(value - expected[i][j]) < 1e-9)));
});

test('inverse works for a 1x1 matrix and small nonzero values', () => {
  assert.deepEqual(Core.inverse([[4]]), [[0.25]]);
  assert.equal(Core.determinant([[1e-12]]), 1e-12);
  assert.ok(Math.abs(Core.inverse([[1e-12]])[0][0] - 1e12) < 1);
  assert.equal(Core.inverse([[1e18]])[0][0], 1e-18);
});

test('singular matrices have no inverse and determinant zero', () => {
  const singular = [[1, 2], [2, 4]];
  assert.equal(Core.determinant(singular), 0);
  assert.throws(() => Core.inverse(singular), /singular/i);
});

test('non-square determinant and inverse are rejected', () => {
  assert.throws(() => Core.determinant([[1, 2, 3], [4, 5, 6]]), /square/i);
  assert.throws(() => Core.inverse([[1, 2, 3], [4, 5, 6]]), /square/i);
});

test('incompatible addition and multiplication are rejected', () => {
  assert.throws(() => Ops.calculate('add', [[1, 2]], [[1], [2]]), /same number/i);
  assert.throws(() => Ops.calculate('multiply', [[1, 2]], [[1, 2]]), /must match/i);
});

test('invalid matrix entries and ragged matrices are rejected', () => {
  assert.throws(() => Core.assertMatrix([[1, NaN]]), /invalid number/i);
  assert.throws(() => Core.assertMatrix([[1, 2], [3]]), /rectangular/i);
});

test('number formatting avoids negative zero, preserves tiny values, and trims trailing zeros', () => {
  assert.equal(Core.formatNumber(-0.00000001), '-1.0000e-8');
  assert.equal(Core.formatNumber(2.500000), '2.5');
  assert.equal(Core.formatNumber(-0), '0');
});


test('5x5 matrices are supported for determinant and inverse', () => {
  const matrix = [
    [1, 2, 3, 4, 5],
    [0, 2, 3, 4, 5],
    [0, 0, 3, 4, 5],
    [0, 0, 0, 4, 5],
    [0, 0, 0, 0, 5]
  ];
  assert.equal(Core.determinant(matrix), 120);
  const inv = Core.inverse(matrix);
  const identity = Ops.calculate('multiply', matrix, inv).result;
  identity.forEach((row, i) => row.forEach((value, j) => {
    assert.ok(Math.abs(value - (i === j ? 1 : 0)) < 1e-9);
  }));
});
