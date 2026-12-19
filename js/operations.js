(function (root, factory) {
  const core = typeof module === 'object' && module.exports ? require('./matrix.js') : root.MatrixCore;
  const api = factory(core);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MatrixOperations = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Core) {
  'use strict';

  if (!Core) throw new Error('MatrixCore is required before MatrixOperations.');

  const DEFINITIONS = {
    add: { label: 'Addition', needsB: true, formula: 'A + B', description: 'Add corresponding entries from matrices with the same dimensions.' },
    subtract: { label: 'Subtraction', needsB: true, formula: 'A − B', description: 'Subtract each entry of B from the corresponding entry of A.' },
    multiply: { label: 'Multiplication', needsB: true, formula: 'A × B', description: 'Multiply rows of A by columns of B. The columns of A must equal the rows of B.' },
    transpose: { label: 'Transpose', needsB: false, formula: 'Aᵀ', description: 'Exchange the rows and columns of A.' },
    determinant: { label: 'Determinant', needsB: false, formula: 'det(A) = |A|', description: 'Find the determinant of a square matrix.' },
    inverse: { label: 'Inverse', needsB: false, formula: 'A⁻¹', description: 'Find the matrix that multiplies A to produce the identity matrix.' }
  };

  function sameDimensions(a, b) {
    const da = Core.assertMatrix(a, 'Matrix A');
    const db = Core.assertMatrix(b, 'Matrix B');
    return da.rows === db.rows && da.cols === db.cols;
  }

  function calculate(operation, a, b) {
    const definition = DEFINITIONS[operation];
    if (!definition) throw new Error('Choose a valid matrix operation.');
    Core.assertMatrix(a, 'Matrix A');
    if (definition.needsB) Core.assertMatrix(b, 'Matrix B');

    let result;
    let method;
    switch (operation) {
      case 'add':
        if (!sameDimensions(a, b)) throw new Error('Addition requires Matrix A and Matrix B to have the same number of rows and columns.');
        result = a.map((row, i) => row.map((value, j) => value + b[i][j]));
        method = 'Add each pair of corresponding entries: cᵢⱼ = aᵢⱼ + bᵢⱼ.';
        break;
      case 'subtract':
        if (!sameDimensions(a, b)) throw new Error('Subtraction requires Matrix A and Matrix B to have the same number of rows and columns.');
        result = a.map((row, i) => row.map((value, j) => value - b[i][j]));
        method = 'Subtract corresponding entries: cᵢⱼ = aᵢⱼ − bᵢⱼ.';
        break;
      case 'multiply': {
        const da = Core.assertMatrix(a, 'Matrix A');
        const db = Core.assertMatrix(b, 'Matrix B');
        if (da.cols !== db.rows) throw new Error(`Multiplication is not defined: Matrix A has ${da.cols} columns, while Matrix B has ${db.rows} rows. These numbers must match.`);
        result = Array.from({ length: da.rows }, (_, i) =>
          Array.from({ length: db.cols }, (_, j) => {
            let sum = 0;
            for (let k = 0; k < da.cols; k += 1) sum += a[i][k] * b[k][j];
            return sum;
          })
        );
        method = 'For each result entry, multiply matching row-and-column values and add the products: cᵢⱼ = Σ aᵢₖbₖⱼ.';
        break;
      }
      case 'transpose':
        result = a[0].map((_, col) => a.map((row) => row[col]));
        method = 'Turn each row of A into a column. The dimensions change from m × n to n × m.';
        break;
      case 'determinant':
        Core.isSquare(a, 'Matrix A');
        result = Core.determinant(a);
        method = 'Use Gaussian elimination with row pivoting, accounting for row swaps, then multiply the diagonal entries.';
        break;
      case 'inverse':
        Core.isSquare(a, 'Matrix A');
        result = Core.inverse(a);
        method = 'Use Gauss–Jordan elimination on the augmented matrix [A | I] until the left side becomes I. The right side is A⁻¹.';
        break;
      default:
        throw new Error('This operation is not supported.');
    }

    const computedValues = typeof result === 'number' ? [result] : result.flat();
    if (computedValues.some((value) => !Number.isFinite(value))) {
      throw new Error('This calculation exceeded the supported numerical range. Try using smaller input values.');
    }

    return {
      operation,
      label: definition.label,
      formula: definition.formula,
      description: definition.description,
      method,
      result
    };
  }

  return { DEFINITIONS, calculate };
});
