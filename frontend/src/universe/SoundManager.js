/**
 * Procedural Web Audio API sound engine for ResearchVerse.
 * Generates an era-reactive cosmic ambient pad, scroll-velocity air swells,
 * and glass/metallic UI chimes without external audio assets.
 */
export class SoundManager {
  constructor(options = {}) {
    this.reducedMotion = options.reducedMotion ?? false;
    this.muted = options.muted ?? false;
    this.ctx = null;
    this.masterGain = null;
    this.ambientFilter = null;
    this.oscA = null;
    this.oscB = null;
    this.isUnlocked = false;
    this.lastScrollTime = 0;
    this.lastProgress = 0;
  }

  unlock() {
    if (this.isUnlocked || this.reducedMotion) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.22;
      this.masterGain.connect(this.ctx.destination);

      // Soft cosmic ambient drone
      this.ambientFilter = this.ctx.createBiquadFilter();
      this.ambientFilter.type = 'lowpass';
      this.ambientFilter.frequency.value = 320;
      this.ambientFilter.Q.value = 1.8;

      const padGain = this.ctx.createGain();
      padGain.gain.value = 0.28;

      this.oscA = this.ctx.createOscillator();
      this.oscA.type = 'sine';
      this.oscA.frequency.value = 110; // A2

      this.oscB = this.ctx.createOscillator();
      this.oscB.type = 'triangle';
      this.oscB.frequency.value = 164.81; // E3 fifth

      this.oscA.connect(this.ambientFilter);
      this.oscB.connect(this.ambientFilter);
      this.ambientFilter.connect(padGain);
      padGain.connect(this.masterGain);

      this.oscA.start();
      this.oscB.start();
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.isUnlocked = true;
  }

  setMuted(muted) {
    this.muted = muted;
    if (!muted && !this.isUnlocked) {
      this.unlock();
    }
    if (this.masterGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.22, now, 0.08);
    }
  }

  updateScroll(progress) {
    if (!this.isUnlocked || this.muted || !this.ctx || !this.ambientFilter) return;

    const now = this.ctx.currentTime;
    // Shift harmonic frequency & filter brightness smoothly across eras
    const baseFreq = 110 + progress * 36;
    const fifthFreq = baseFreq * 1.498;
    const cutoff = 260 + Math.sin(progress * Math.PI) * 420;

    this.oscA.frequency.setTargetAtTime(baseFreq, now, 0.15);
    this.oscB.frequency.setTargetAtTime(fifthFreq, now, 0.15);
    this.ambientFilter.frequency.setTargetAtTime(cutoff, now, 0.15);

    const delta = Math.abs(progress - this.lastProgress);
    this.lastProgress = progress;

    // Trigger subtle air swell when scrolling briskly
    if (delta > 0.012 && now - this.lastScrollTime > 0.22) {
      this.lastScrollTime = now;
      this._playWhoosh(Math.min(delta * 4, 0.14));
    }
  }

  _playWhoosh(level = 0.08) {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(180, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.28);

    filter.type = 'bandpass';
    filter.frequency.value = 340;

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(level, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.32);
  }

  playChime(variant = 'click') {
    if (!this.isUnlocked) {
      this.unlock();
    }
    if (!this.ctx || !this.masterGain || this.muted) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const freq = variant === 'era' ? 587.33 : variant === 'enter' ? 659.25 : 523.25;
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.18);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.14, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + 0.38);
  }

  dispose() {
    if (this.oscA) {
      try {
        this.oscA.stop();
      } catch {
        // Ignore already stopped
      }
    }
    if (this.oscB) {
      try {
        this.oscB.stop();
      } catch {
        // Ignore already stopped
      }
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.isUnlocked = false;
  }
}
