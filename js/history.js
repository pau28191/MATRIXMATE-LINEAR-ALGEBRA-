(function (root) {
  'use strict';
  const KEY = 'matrixmate-history';
  const LIMIT = 15;

  function read() {
    try {
      const value = JSON.parse(localStorage.getItem(KEY) || '[]');
      return Array.isArray(value) ? value.filter((item) => item && typeof item === 'object') : [];
    } catch (_) { return []; }
  }

  function save(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items.slice(0, LIMIT))); return true; }
    catch (_) { return false; }
  }

  function add(entry) {
    const items = read();
    items.unshift({ ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, timestamp: new Date().toISOString() });
    return save(items.slice(0, LIMIT));
  }

  function clear() {
    try { localStorage.removeItem(KEY); return true; }
    catch (_) { return false; }
  }

  root.MatrixHistory = { read, add, clear, limit: LIMIT };
})(window);
