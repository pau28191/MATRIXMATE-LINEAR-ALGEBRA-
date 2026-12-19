(function (root) {
  'use strict';
  const KEY = 'matrixmate-theme';
  const html = document.documentElement;
  const controls = ['themeToggle', 'themeToggleSide'];

  function readSavedTheme() {
    try {
      const saved = localStorage.getItem(KEY);
      return saved === 'dark' || saved === 'light' ? saved : null;
    } catch (_) { return null; }
  }

  function current() { return html.getAttribute('data-theme') || 'light'; }

  function sync() {
    const isDark = current() === 'dark';
    controls.forEach((id) => {
      const button = document.getElementById(id);
      if (!button) return;
      if (button.classList.contains('mini-toggle')) button.classList.toggle('on', isDark);
      else {
        button.setAttribute('aria-label', `Switch to ${isDark ? 'light' : 'dark'} mode`);
        button.title = `Switch to ${isDark ? 'light' : 'dark'} mode`;
      }
    });
    const icon = document.getElementById('themeIcon');
    if (icon) icon.textContent = isDark ? '☀' : '☾';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#171624' : '#f7f5ff');
  }

  function set(theme) {
    html.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
    try { localStorage.setItem(KEY, current()); } catch (_) { /* Storage may be disabled. */ }
    sync();
  }

  function toggle() { set(current() === 'dark' ? 'light' : 'dark'); }

  document.addEventListener('DOMContentLoaded', () => {
    set(readSavedTheme() || 'light');
    controls.forEach((id) => {
      const button = document.getElementById(id);
      if (button) button.addEventListener('click', () => { toggle(); if (window.MatrixSounds) MatrixSounds.play('click'); });
    });
  });

  root.MatrixTheme = { current, set, toggle, sync };
})(window);
