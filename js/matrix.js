(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MatrixCore = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const DEFAULT_EPSILON = Number.EPSILON * 16;

  function pivotTolerance(matrix, epsilon) {
    const scale = Math.max(...matrix.flat().map((value) => Math.abs(value)));
    return scale * epsilon * matrix.length;
  }

  function assertMatrix(matrix, name = 'Matrix') {
    if (!Array.isArray(matrix) || matrix.length === 0 || !Array.isArray(matrix[0]) || matrix[0].length === 0) {
      throw new Error(`${name} must contain at least one row and one column.`);
    }
    const cols = matrix[0].length;
    for (let i = 0; i < matrix.length; i += 1) {
      if (!Array.isArray(matrix[i]) || matrix[i].length !== cols) {
        throw new Error(`${name} must be rectangular. Every row must have the same number of columns.`);
      }
      for (let j = 0; j < cols; j += 1) {
        if (typeof matrix[i][j] !== 'number' || !Number.isFinite(matrix[i][j])) {
          throw new Error(`${name} contains an invalid number at row ${i + 1}, column ${j + 1}.`);
        }
      }
    }
    return { rows: matrix.length, cols };
  }

  function cloneMatrix(matrix) {
    assertMatrix(matrix);
    return matrix.map((row) => row.slice());
  }

  function isSquare(matrix, name = 'Matrix') {
    const { rows, cols } = assertMatrix(matrix, name);
    if (rows !== cols) throw new Error(`${name} must be square. It currently has ${rows} rows and ${cols} columns.`);
    return rows;
  }

  function formatNumber(value, precision = 6) {
    if (!Number.isFinite(value)) return String(value);
    if (value !== 0 && (Math.abs(value) < 10 ** -precision || Math.abs(value) >= 1e12)) return value.toExponential(4);
    const rounded = Number(value.toFixed(precision));
    return Object.is(rounded, -0) ? '0' : String(rounded);
  }

  function determinant(matrix, epsilon = DEFAULT_EPSILON) {
    const n = isSquare(matrix);
    const work = cloneMatrix(matrix);
    const tolerance = pivotTolerance(work, epsilon);
    let sign = 1;
    let det = 1;

    for (let col = 0; col < n; col += 1) {
      let pivotRow = col;
      for (let row = col + 1; row < n; row += 1) {
        if (Math.abs(work[row][col]) > Math.abs(work[pivotRow][col])) pivotRow = row;
      }

      const pivot = work[pivotRow][col];
      if (Math.abs(pivot) <= tolerance) return 0;

      if (pivotRow !== col) {
        [work[col], work[pivotRow]] = [work[pivotRow], work[col]];
        sign *= -1;
      }

      const diagonal = work[col][col];
      det *= diagonal;
      for (let row = col + 1; row < n; row += 1) {
        const factor = work[row][col] / diagonal;
        for (let j = col + 1; j < n; j += 1) work[row][j] -= factor * work[col][j];
        work[row][col] = 0;
      }
    }

    return sign * det;
  }

  function inverse(matrix, epsilon = DEFAULT_EPSILON) {
    const n = isSquare(matrix);
    const left = cloneMatrix(matrix);
    const tolerance = pivotTolerance(left, epsilon);
    const right = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
    );

    for (let col = 0; col < n; col += 1) {
      let pivotRow = col;
      for (let row = col + 1; row < n; row += 1) {
        if (Math.abs(left[row][col]) > Math.abs(left[pivotRow][col])) pivotRow = row;
      }

      if (Math.abs(left[pivotRow][col]) <= tolerance) {
        throw new Error('This matrix is singular (its determinant is 0), so it has no inverse.');
      }

      if (pivotRow !== col) {
        [left[col], left[pivotRow]] = [left[pivotRow], left[col]];
        [right[col], right[pivotRow]] = [right[pivotRow], right[col]];
      }

      const pivot = left[col][col];
      for (let j = 0; j < n; j += 1) {
        left[col][j] /= pivot;
        right[col][j] /= pivot;
      }

      for (let row = 0; row < n; row += 1) {
        if (row === col) continue;
        const factor = left[row][col];
        for (let j = 0; j < n; j += 1) {
          left[row][j] -= factor * left[col][j];
          right[row][j] -= factor * right[col][j];
        }
      }
    }

    return right;
  }

  return { assertMatrix, cloneMatrix, isSquare, formatNumber, determinant, inverse, DEFAULT_EPSILON };
});
