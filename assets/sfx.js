(function () {
  'use strict';

  function unlockAudio() {
    try {
      if (typeof zzfxX !== 'undefined' && zzfxX && zzfxX.state === 'suspended') {
        zzfxX.resume().catch(() => {});
      }
    } catch (_) {}
  }

  if (typeof window !== 'undefined') {
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
  }

  function isEnabled() {
    if (window.HubV2 && typeof window.HubV2.isSfxEnabled === 'function') {
      return window.HubV2.isSfxEnabled();
    }
    return true;
  }

  function play(params) {
    if (!isEnabled()) return false;
    if (typeof zzfx !== 'function') return false;
    try {
      unlockAudio();
      zzfx(...params);
      return true;
    } catch (_) {
      return false;
    }
  }

  function burstConfetti(options) {
    try {
      if (typeof window.confetti === 'function') {
        window.confetti(options || { particleCount: 75, spread: 72, origin: { y: 0.65 } });
      }
    } catch (_) {}
  }

  function correct(combo) {
    const step = Math.min(Math.max(1, Number(combo) || 1) - 1, 10);
    const freq = Math.round(523.25 * Math.pow(1.06, step));
    return play([0.42, 0.02, freq, 0.01, 0.07, 0.14, 0, 1.1, 0.8, 0, 90, 0.05]);
  }

  function wrong() {
    return play([0.3, 0.02, 190, 0.01, 0.06, 0.14, 0, 0.9, -1.5]);
  }

  function bossHit() {
    return play([0.45, 0.03, 290, 0.005, 0.04, 0.12, 1, 1.35, -7.5, 0, 0, 0, 0, 0.35]);
  }

  function bossDefeat() {
    burstConfetti({ particleCount: 75, spread: 75, origin: { y: 0.62 } });
    setTimeout(() => burstConfetti({ particleCount: 55, spread: 95, origin: { y: 0.56 } }), 180);
    if (!isEnabled()) return false;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      setTimeout(() => {
        play([0.4, 0.01, freq, 0.01, 0.08, 0.16, 0, 1.05]);
      }, i * 85);
    });
    return true;
  }

  function coin() {
    const ok = play([0.32, 0.01, 987.77, 0.005, 0.035, 0.09, 0, 1.0]);
    if (ok) {
      setTimeout(() => {
        play([0.32, 0.01, 1318.51, 0.005, 0.04, 0.12, 0, 1.0]);
      }, 60);
    }
    return ok;
  }

  function keyClick() {
    return play([0.2, 0.01, 1250, 0.002, 0.008, 0.016, 0, 0.7, -3.5]);
  }

  function setEnabled(val) {
    if (window.HubV2 && typeof window.HubV2.setSfxEnabled === 'function') {
      return window.HubV2.setSfxEnabled(Boolean(val));
    }
    return Boolean(val);
  }

  function toggle() {
    const next = window.HubV2 && typeof window.HubV2.toggleSfx === 'function'
      ? window.HubV2.toggleSfx()
      : !isEnabled();
    if (next) keyClick();
    return next;
  }

  window.Sfx = {
    isEnabled,
    setEnabled,
    toggle,
    play,
    correct,
    wrong,
    bossHit,
    bossDefeat,
    coin,
    keyClick,
    burstConfetti
  };
})();
