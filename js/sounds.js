(function (root) {
  'use strict';
  const KEY = 'matrixmate-sound';
  let enabled = true;
  let context = null;

  try {
    const saved = localStorage.getItem(KEY);
    if (saved === 'off') enabled = false;
  } catch (_) { /* Use the default preference when storage is unavailable. */ }

  function sync() {
    ['soundToggle', 'soundToggleSide'].forEach((id) => {
      const button = document.getElementById(id);
      if (!button) return;
      if (button.classList.contains('mini-toggle')) button.classList.toggle('on', enabled);
      else {
        button.setAttribute('aria-label', `Turn sounds ${enabled ? 'off' : 'on'}`);
        button.title = `Turn sounds ${enabled ? 'off' : 'on'}`;
      }
    });
    const icon = document.getElementById('soundIcon');
    if (icon) icon.textContent = enabled ? '♫' : '♩';
  }

  function toggle() {
    enabled = !enabled;
    try { localStorage.setItem(KEY, enabled ? 'on' : 'off'); } catch (_) { /* Preference remains active for this session. */ }
    sync();
    if (enabled) play('click');
  }

  function tone(frequency, duration, type, volume, delay = 0) {
    if (!enabled) return;
    try {
      const AudioContext = root.AudioContext || root.webkitAudioContext;
      if (!AudioContext) return;
      if (!context) context = new AudioContext();
      if (context.state === 'suspended') context.resume();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const start = context.currentTime + delay;
      oscillator.type = type || 'sine';
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume || 0.045, start + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(start);
      oscillator.stop(start + duration + 0.02);
    } catch (_) { /* Audio is an optional enhancement. */ }
  }

  function play(kind) {
    if (!enabled) return;
    switch (kind) {
      case 'success': tone(660, .13, 'sine', .045); tone(880, .16, 'sine', .035, .09); break;
      case 'error': tone(260, .18, 'triangle', .035); tone(210, .2, 'triangle', .03, .11); break;
      case 'message': tone(740, .1, 'sine', .025); break;
      default: tone(520, .055, 'sine', .025);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    ['soundToggle', 'soundToggleSide'].forEach((id) => {
      const button = document.getElementById(id);
      if (button) button.addEventListener('click', toggle);
    });
    sync();
  });

  root.MatrixSounds = { play, toggle, sync, isEnabled: () => enabled };
})(window);
