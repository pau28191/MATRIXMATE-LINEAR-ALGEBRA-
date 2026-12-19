(function () {
  'use strict';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const operationButtons = $$('.operation-option');
  const rowsA = $('#rowsA');
  const colsA = $('#colsA');
  const rowsB = $('#rowsB');
  const colsB = $('#colsB');
  const matrixBCard = $('#matrixBCard');
  const betweenMatrices = $('#betweenMatrices');
  const inputMessage = $('#inputMessage');
  const resultEmpty = $('#resultEmpty');
  const resultContent = $('#resultContent');
  const resultMatrix = $('#resultMatrix');
  const scalarResult = $('#scalarResult');
  const calculateBtn = $('#calculateBtn');
  let activeOperation = 'add';
  let latestCalculation = null;
  let latestPlainResult = '';
  const tips = {
    add: 'For addition, both matrices need to have exactly the same dimensions.',
    subtract: 'For subtraction, both matrices need to have exactly the same dimensions.',
    multiply: 'For multiplication, the number of columns in A must equal the number of rows in B.',
    transpose: 'A transpose switches rows and columns. A 2 × 3 matrix becomes a 3 × 2 matrix.',
    determinant: 'A determinant is defined only for square matrices. If it equals zero, the matrix is singular.',
    inverse: 'A matrix has an inverse only when it is square and its determinant is not zero.'
  };

  function sampleMatrix(rows, cols, offset) {
    return Array.from({ length: rows }, (_, i) =>
      Array.from({ length: cols }, (_, j) => offset + (i * cols) + j)
    );
  }

  function dimensions(letter) {
    const r = letter === 'A' ? rowsA : rowsB;
    const c = letter === 'A' ? colsA : colsB;
    return { rows: Number(r.value), cols: Number(c.value) };
  }

  function getRawMatrix(letter) {
    return $$('#grid' + letter + ' .matrix-cell').map((input) => input.value);
  }

  function renderGrid(letter, values) {
    const { rows, cols } = dimensions(letter);
    const grid = $('#grid' + letter);
    grid.innerHTML = '';
    grid.dataset.cols = String(cols);
    grid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
    for (let i = 0; i < rows; i += 1) {
      for (let j = 0; j < cols; j += 1) {
        const input = document.createElement('input');
        input.type = 'number';
        input.step = 'any';
        input.inputMode = 'decimal';
        input.autocomplete = 'off';
        input.className = 'matrix-cell';
        input.setAttribute('aria-label', `Matrix ${letter}, row ${i + 1}, column ${j + 1}`);
        const value = values && values[i] && values[i][j] !== undefined ? values[i][j] : '';
        input.value = value;
        input.addEventListener('input', () => { input.classList.remove('invalid'); clearResult(); });
        grid.appendChild(input);
      }
    }
    const badge = $('#dimension' + letter);
    if (badge) badge.textContent = `${rows} × ${cols}`;
  }

  function resizeGrid(letter) {
    const grid = $('#grid' + letter);
    const before = getRawMatrix(letter);
    const oldCols = Number(grid.dataset.cols || (letter === 'A' ? colsA.value : colsB.value));
    const { rows, cols } = dimensions(letter);
    const next = sampleMatrix(rows, cols, letter === 'A' ? 1 : 5);
    before.forEach((value, index) => {
      const row = Math.floor(index / oldCols);
      const col = index % oldCols;
      if (row < rows && col < cols) next[row][col] = value;
    });
    renderGrid(letter, next);
    clearInputMessage();
    clearResult();
  }

  function setOperation(operation) {
    if (!MatrixOperations.DEFINITIONS[operation]) return;
    if (activeOperation !== operation) {
      const editors = $('#matrixEditors');
      editors.classList.add('operation-switching');
      window.setTimeout(() => editors.classList.remove('operation-switching'), 210);
    }
    activeOperation = operation;
    operationButtons.forEach((button) => {
      const selected = button.dataset.operation === operation;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
    const needsB = MatrixOperations.DEFINITIONS[operation].needsB;
    $('#matrixEditors').classList.toggle('single-matrix', !needsB);
    matrixBCard.hidden = !needsB;
    betweenMatrices.hidden = !needsB;
    betweenMatrices.querySelector('span').textContent = operation === 'subtract' ? '−' : operation === 'multiply' ? '×' : '＋';
    $('#mathTip').textContent = tips[operation];
    clearInputMessage();
    clearResult();
  }

  function clearInputMessage() {
    inputMessage.hidden = true;
    inputMessage.textContent = '';
    $$('.matrix-cell').forEach((cell) => cell.classList.remove('invalid'));
  }

  function showInputMessage(message) {
    inputMessage.textContent = message;
    inputMessage.hidden = false;
  }

  function readMatrix(letter) {
    const cells = $$('#grid' + letter + ' .matrix-cell');
    const { rows, cols } = dimensions(letter);
    const values = [];
    let invalid = null;
    cells.forEach((cell, index) => {
      const row = Math.floor(index / cols);
      const col = index % cols;
      const raw = cell.value.trim();
      const value = raw === '' ? NaN : Number(raw);
      if (!Number.isFinite(value)) {
        cell.classList.add('invalid');
        if (!invalid) invalid = { row: row + 1, col: col + 1, blank: raw === '' };
      } else {
        cell.classList.remove('invalid');
        if (!values[row]) values[row] = [];
        values[row][col] = value;
      }
    });
    if (invalid) {
      throw new Error(`Matrix ${letter}: ${invalid.blank ? 'Please fill in' : 'Enter a valid finite number in'} row ${invalid.row}, column ${invalid.col}.`);
    }
    return values;
  }

  function createOutputMatrix(matrix) {
    const wrapper = document.createElement('div');
    wrapper.className = 'output-matrix';
    wrapper.style.gridTemplateColumns = `repeat(${matrix[0].length}, minmax(37px, auto))`;
    matrix.forEach((row) => row.forEach((value) => {
      const cell = document.createElement('span');
      cell.className = 'output-cell';
      cell.textContent = MatrixCore.formatNumber(value);
      wrapper.appendChild(cell);
    }));
    return wrapper;
  }

  function matrixToText(matrix) {
    if (typeof matrix === 'number') return MatrixCore.formatNumber(matrix);
    return matrix.map((row) => `[ ${row.map((v) => MatrixCore.formatNumber(v)).join(', ')} ]`).join('\n');
  }

  function clearResult() {
    latestCalculation = null;
    latestPlainResult = '';
    resultEmpty.hidden = false;
    resultContent.hidden = true;
    resultMatrix.replaceChildren();
    scalarResult.hidden = true;
  }

  function displayResult(calculation, matrixA, matrixB) {
    resultEmpty.hidden = true;
    resultContent.hidden = false;
    $('#resultOperation').textContent = calculation.label;
    $('#resultFormula').textContent = calculation.formula;
    $('#resultDescription').textContent = calculation.description;
    $('#resultMethod').textContent = calculation.method;
    const inputSummary = $('#resultInputs');
    inputSummary.replaceChildren();
    [[ 'A', matrixA ], ...(matrixB ? [['B', matrixB]] : [])].forEach(([label, matrix]) => {
      const block = document.createElement('div');
      block.className = 'input-summary-block';
      const heading = document.createElement('span');
      heading.className = 'input-summary-label';
      heading.textContent = `MATRIX ${label}`;
      const values = document.createElement('span');
      values.className = 'input-summary-values';
      values.textContent = matrix.map((row) => `[${row.map((value) => MatrixCore.formatNumber(value)).join(', ')}]`).join('  ');
      block.append(heading, values);
      inputSummary.appendChild(block);
    });
    resultMatrix.replaceChildren();
    if (typeof calculation.result === 'number') {
      scalarResult.hidden = false;
      scalarResult.textContent = MatrixCore.formatNumber(calculation.result);
      $('#resultSize').textContent = 'Scalar';
      latestPlainResult = MatrixCore.formatNumber(calculation.result);
    } else {
      scalarResult.hidden = true;
      resultMatrix.appendChild(createOutputMatrix(calculation.result));
      $('#resultSize').textContent = `${calculation.result.length} × ${calculation.result[0].length}`;
      latestPlainResult = matrixToText(calculation.result);
    }
    latestCalculation = { calculation, matrixA, matrixB };
  }

  function showToast(message, type = 'success') {
    const region = $('#toastRegion');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    region.appendChild(toast);
    window.setTimeout(() => toast.remove(), 2800);
  }

  async function copyText(text, successMessage) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const temporary = document.createElement('textarea');
        temporary.value = text;
        temporary.style.position = 'fixed';
        temporary.style.opacity = '0';
        document.body.appendChild(temporary);
        temporary.select();
        const copied = document.execCommand('copy');
        temporary.remove();
        if (!copied) throw new Error('Copy command unavailable');
      }
      showToast(successMessage || 'Copied to clipboard!');
      return true;
    } catch (_) {
      showToast('Copy is not available in this browser context.', 'error');
      return false;
    }
  }

  function renderHistory() {
    const history = MatrixHistory.read();
    const totalStat = document.getElementById('totalCalculations');
    if (totalStat) totalStat.textContent = String(history.length);
    const recent = document.getElementById('homeRecent');
    if (recent) {
      recent.replaceChildren();
      if (!history.length) {
        const note=document.createElement('p'); note.textContent='Your latest calculations will appear here.'; recent.appendChild(note);
      } else history.slice(0,3).forEach(item => {
        const row=document.createElement('div'); row.className='recent-row';
        const title=document.createElement('strong'); title.textContent=item.label || 'Matrix calculation';
        const preview=document.createElement('small'); preview.textContent=typeof item.result==='number'?MatrixCore.formatNumber(item.result):matrixToText(item.result).replace(/\\n/g,' · ');
        const date=document.createElement('span'); const d=new Date(item.timestamp); date.textContent=Number.isNaN(d.getTime())?'Saved':d.toLocaleDateString();
        row.append(title,preview,date); recent.appendChild(row);
      });
    }
    const empty = $('#historyEmpty');
    const list = $('#historyList');
    list.replaceChildren();
    empty.hidden = history.length > 0;
    history.forEach((item) => {
      const row = document.createElement('div');
      row.className = 'history-item';
      const main = document.createElement('div');
      main.className = 'history-main';
      const icon = document.createElement('span');
      icon.className = 'history-op-icon';
      icon.textContent = item.operation === 'multiply' ? '×' : item.operation === 'transpose' ? 'ᵀ' : item.operation === 'determinant' ? '|A|' : item.operation === 'inverse' ? 'A⁻¹' : item.operation === 'subtract' ? '−' : '＋';
      const labelWrap = document.createElement('div');
      const title = document.createElement('strong');
      title.textContent = item.label || 'Matrix calculation';
      const meta = document.createElement('small');
      const date = new Date(item.timestamp);
      meta.textContent = Number.isNaN(date.getTime()) ? 'Saved calculation' : date.toLocaleString();
      labelWrap.append(title, meta);
      main.append(icon, labelWrap);
      const answer = document.createElement('span');
      answer.className = 'history-answer';
      answer.textContent = typeof item.result === 'number' ? MatrixCore.formatNumber(item.result) : matrixToText(item.result).replace(/\n/g, ' · ');
      const actions = document.createElement('div');
      actions.className = 'history-actions';
      const copy = document.createElement('button');
      copy.type = 'button'; copy.dataset.action = 'copy'; copy.textContent = 'Copy';
      const load = document.createElement('button');
      load.type = 'button'; load.dataset.action = 'load'; load.textContent = 'Load';
      actions.append(copy, load);
      row.append(main, answer, actions);
      row.dataset.id = item.id;
      list.appendChild(row);
    });
  }

  function calculate() {
    clearInputMessage();
    calculateBtn.disabled = true;
    try {
      const matrixA = readMatrix('A');
      const matrixB = MatrixOperations.DEFINITIONS[activeOperation].needsB ? readMatrix('B') : null;
      const calculation = MatrixOperations.calculate(activeOperation, matrixA, matrixB);
      displayResult(calculation, matrixA, matrixB);
      const stored = MatrixHistory.add({
        operation: activeOperation,
        label: calculation.label,
        formula: calculation.formula,
        matrixA,
        matrixB,
        result: calculation.result
      });
      renderHistory();
      if (!stored) showToast('Result calculated, but browser storage is unavailable.', 'error');
      else showToast('Calculation completed!');
      if (window.MatrixSounds) MatrixSounds.play('success');
    } catch (error) {
      showInputMessage(error.message || 'Something went wrong. Check your matrix values and try again.');
      if (window.MatrixSounds) MatrixSounds.play('error');
    } finally {
      calculateBtn.disabled = false;
    }
  }

  function applyMatrix(letter, matrix) {
    const r = letter === 'A' ? rowsA : rowsB;
    const c = letter === 'A' ? colsA : colsB;
    r.value = String(matrix.length);
    c.value = String(matrix[0].length);
    renderGrid(letter, matrix);
  }

  operationButtons.forEach((button) => button.addEventListener('click', () => {
    setOperation(button.dataset.operation);
    if (window.MatrixSounds) MatrixSounds.play('click');
  }));
  rowsA.addEventListener('change', () => resizeGrid('A'));
  colsA.addEventListener('change', () => resizeGrid('A'));
  rowsB.addEventListener('change', () => resizeGrid('B'));
  colsB.addEventListener('change', () => resizeGrid('B'));

  $('#sampleA').addEventListener('click', () => { const d = dimensions('A'); renderGrid('A', sampleMatrix(d.rows, d.cols, 1)); clearResult(); if (window.MatrixSounds) MatrixSounds.play('click'); });
  $('#sampleB').addEventListener('click', () => { const d = dimensions('B'); renderGrid('B', sampleMatrix(d.rows, d.cols, 5)); clearResult(); if (window.MatrixSounds) MatrixSounds.play('click'); });
  calculateBtn.addEventListener('click', calculate);

  $('#clearBtn').addEventListener('click', () => {
    renderGrid('A', Array.from({ length: dimensions('A').rows }, () => Array(dimensions('A').cols).fill('')));
    renderGrid('B', Array.from({ length: dimensions('B').rows }, () => Array(dimensions('B').cols).fill('')));
    clearInputMessage(); clearResult();
    showToast('Matrix values cleared.');
    if (window.MatrixSounds) MatrixSounds.play('click');
  });

  $('#resetBtn').addEventListener('click', () => {
    rowsA.value = '2'; colsA.value = '2'; rowsB.value = '2'; colsB.value = '2';
    renderGrid('A', [[1, 2], [3, 4]]);
    renderGrid('B', [[5, 6], [7, 8]]);
    setOperation('add'); clearInputMessage();
    showToast('Calculator reset to the sample matrices.');
    if (window.MatrixSounds) MatrixSounds.play('click');
  });

  $('#copyResult').addEventListener('click', () => { if (latestPlainResult) copyText(latestPlainResult, 'Result copied!'); });
  $('#askMati').addEventListener('click', () => {
    if (!latestCalculation) return;
    if (window.MatrixNavigation) MatrixNavigation.go('ask-mati', true);
    const { calculation, matrixA, matrixB } = latestCalculation;
    const prompt = `Please explain my ${calculation.label.toLowerCase()} result step by step. Matrix A = ${JSON.stringify(matrixA)}${matrixB ? ` and Matrix B = ${JSON.stringify(matrixB)}` : ''}. The result shown is ${JSON.stringify(calculation.result)}. Explain the mathematical process in a student-friendly way.`;
    MatrixChat.sendPrompt(prompt);
  });

  $('#clearHistoryBtn').addEventListener('click', () => {
    const items = MatrixHistory.read();
    if (!items.length) { showToast('There is no history to clear.'); return; }
    if (!window.confirm('Clear all saved calculations from this device?')) return;
    MatrixHistory.clear(); renderHistory(); showToast('Calculation history cleared.');
  });

  $('#historyList').addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const row = button.closest('.history-item');
    const item = MatrixHistory.read().find((entry) => entry.id === row.dataset.id);
    if (!item) return;
    if (button.dataset.action === 'copy') {
      await copyText(matrixToText(item.result), 'Saved result copied!');
    } else if (button.dataset.action === 'load') {
      if (item.matrixA) applyMatrix('A', item.matrixA);
      if (item.matrixB) applyMatrix('B', item.matrixB);
      setOperation(item.operation);
      clearInputMessage(); clearResult();
      if (window.MatrixNavigation) MatrixNavigation.go('calculator', true);
      document.getElementById('calculator').scrollIntoView({ behavior: 'smooth' });
      showToast('Saved matrices loaded into the calculator.');
    }
  });

  // Initial sample matrices and persistent calculation history.
  renderGrid('A', [[1, 2], [3, 4]]);
  renderGrid('B', [[5, 6], [7, 8]]);
  setOperation('add');
  renderHistory();
  if (window.MatrixTheme) MatrixTheme.sync();
  if (window.MatrixSounds) MatrixSounds.sync();
})();
