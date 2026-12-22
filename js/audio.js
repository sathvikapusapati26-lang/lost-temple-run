/* Procedural Web Audio API sound effects & dynamic adventure music */
window.LTR = window.LTR || {};

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.noiseBuffer = null;

    const S = window.LTR.CONFIG.STORAGE;
    this.musicEnabled = localStorage.getItem(S.MUSIC_ENABLED) !== 'false';
    this.sfxEnabled = localStorage.getItem(S.SFX_ENABLED) !== 'false';

    this.musicTimer = null;
    this.beatIndex = 0;
    this.isPlayingMusic = false;
    this.musicIntensity = 0;
    this.coinStreak = 0;
    this.lastCoinTime = 0;
    this.footstepToggle = false;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.85;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicEnabled ? 0.34 : 0;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = this.sfxEnabled ? 0.78 : 0;
      this.sfxGain.connect(this.masterGain);

      this._createNoiseBuffer();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  _createNoiseBuffer() {
    const sampleRate = this.ctx.sampleRate;
    const length = sampleRate * 1.5;
    const buffer = this.ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
  }

  setMusicEnabled(enabled) {
    this.musicEnabled = enabled;
    localStorage.setItem(window.LTR.CONFIG.STORAGE.MUSIC_ENABLED, String(enabled));
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(enabled ? 0.34 : 0, this.ctx.currentTime, 0.06);
    }
    if (enabled && this.isPlayingMusic && !this.musicTimer) {
      this._scheduleMusicLoop();
    }
  }

  setSfxEnabled(enabled) {
    this.sfxEnabled = enabled;
    localStorage.setItem(window.LTR.CONFIG.STORAGE.SFX_ENABLED, String(enabled));
    if (this.sfxGain && this.ctx) {
      this.sfxGain.gain.setTargetAtTime(enabled ? 0.78 : 0, this.ctx.currentTime, 0.04);
    }
  }

  startMusic() {
    this.unlock();
    this.isPlayingMusic = true;
    this.beatIndex = 0;
    if (!this.musicTimer && this.ctx) {
      this._scheduleMusicLoop();
    }
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.musicTimer) {
      clearTimeout(this.musicTimer);
      this.musicTimer = null;
    }
  }

  setMusicIntensity(level) {
    this.musicIntensity = Math.max(0, Math.min(1, level));
  }

  _scheduleMusicLoop() {
    if (!this.isPlayingMusic) {
      this.musicTimer = null;
      return;
    }
    // Dynamic tempo: 122 BPM -> 148 BPM as run heats up
    const bpm = 122 + this.musicIntensity * 26;
    const stepMs = (60 / bpm / 2) * 1000; // eighth notes

    if (this.musicEnabled && this.ctx && this.ctx.state === 'running') {
      this._playMusicStep(this.beatIndex);
    }
    this.beatIndex = (this.beatIndex + 1) % 32;
    this.musicTimer = setTimeout(() => this._scheduleMusicLoop(), stepMs);
  }

  _playMusicStep(step) {
    const t = this.ctx.currentTime;
    const barStep = step % 8;

    // Deep tribal taiko/frame drum kick
    if (barStep === 0 || barStep === 3 || (barStep === 6 && this.musicIntensity > 0.25)) {
      this._drumHit(t, barStep === 0 ? 105 : 88, 0.22, barStep === 0 ? 0.55 : 0.36);
    }

    // Higher wooden conga / tom pulse
    if (barStep === 2 || barStep === 5 || barStep === 7) {
      const pitch = barStep === 5 ? 195 : barStep === 2 ? 160 : 225;
      this._drumHit(t, pitch, 0.11, 0.18 + this.musicIntensity * 0.1);
    }

    // Shaker pulse
    if (barStep % 2 === 1 || this.musicIntensity > 0.45) {
      this._shaker(t, barStep % 2 === 0 ? 0.05 : 0.09);
    }

    // Mysterious D-minor pentatonic ancient marimba/kalimba motif
    // D3=146.8, F3=174.6, G3=196, A3=220, C4=261.6, D4=293.7, F4=349.2, G4=392, A4=440
    const motif = [
      293.66, 0, 349.23, 0, 392.0, 349.23, 261.63, 0,
      293.66, 0, 440.0, 0, 392.0, 349.23, 220.0, 0,
      293.66, 349.23, 392.0, 0, 523.25, 440.0, 392.0, 0,
      349.23, 0, 293.66, 261.63, 220.0, 0, 196.0, 0,
    ];
    const freq = motif[step];
    if (freq > 0) {
      this._kalimbaNote(t, freq, 0.24, 0.17 + this.musicIntensity * 0.07);
    }

    // Low mysterious bass drone on bar starts
    if (step % 16 === 0) {
      this._bassDrone(t, step === 0 ? 73.42 : 65.41, 1.8, 0.2);
    }
    if (step % 16 === 8 && this.musicIntensity > 0.35) {
      this._bassDrone(t, 87.31, 1.2, 0.16);
    }
  }

  _drumHit(t, freq, dur, vol) {
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.38, t + dur);
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + dur + 0.02);
  }

  _shaker(t, vol) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 5200;
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(vol, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    src.start(t, Math.random() * 0.5, 0.06);
  }

  _kalimbaNote(t, freq, dur, vol) {
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(freq, t);
    osc2.frequency.setValueAtTime(freq * 2, t);
    const g2 = this.ctx.createGain();
    g2.gain.value = 0.25;
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain);
    osc2.connect(g2);
    g2.connect(gain);
    gain.connect(this.musicGain);
    osc.start(t);
    osc2.start(t);
    osc.stop(t + dur + 0.03);
    osc2.stop(t + dur + 0.03);
  }

  _bassDrone(t, freq, dur, vol) {
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, t);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.14);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  }

  // ===== SFX =====
  playFootstep(surface) {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    this.footstepToggle = !this.footstepToggle;
    const pitchMod = this.footstepToggle ? 1.0 : 1.12;

    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = (surface === 'BRIDGE' ? 420 : surface === 'JUNGLE' ? 280 : 620) * pitchMod;
      filter.Q.value = surface === 'BRIDGE' ? 2.4 : 1.2;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.065);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(t, Math.random() * 0.4, 0.07);
    }

    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime((surface === 'BRIDGE' ? 120 : 95) * pitchMod, t);
    osc.frequency.exponentialRampToValueAtTime(38, t + 0.05);
    g.gain.setValueAtTime(0.1, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.055);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.06);
  }

  playCoin() {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    if (t - this.lastCoinTime < 0.55) {
      this.coinStreak = Math.min(this.coinStreak + 1, 10);
    } else {
      this.coinStreak = 0;
    }
    this.lastCoinTime = t;
    const base = 880 * Math.pow(1.045, this.coinStreak);

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc2.type = 'triangle';
    osc.frequency.setValueAtTime(base, t);
    osc.frequency.setValueAtTime(base * 1.498, t + 0.045);
    osc2.frequency.setValueAtTime(base * 2, t + 0.045);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.22, t + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc2.start(t + 0.04);
    osc.stop(t + 0.26);
    osc2.stop(t + 0.26);
  }

  playGem() {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const notes = [659.25, 987.77, 1318.5, 1975.5];
    notes.forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t + i * 0.045);
      g.gain.setValueAtTime(0.001, t + i * 0.045);
      g.gain.linearRampToValueAtTime(0.18, t + i * 0.045 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.045 + 0.36);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t + i * 0.045);
      osc.stop(t + i * 0.045 + 0.38);
    });
  }

  playJump() {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(175, t);
    osc.frequency.exponentialRampToValueAtTime(420, t + 0.14);
    gain.gain.setValueAtTime(0.18, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc.stop(t + 0.19);
    this._whoosh(t, 520, 1400, 0.12, 0.09);
  }

  playSlide() {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    this._whoosh(t, 1200, 260, 0.34, 0.18);
  }

  playLaneSwitch() {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    this._whoosh(t, 380, 920, 0.09, 0.08);
  }

  playPowerup() {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const chord = [440, 554.37, 659.25, 880, 1108.73];
    chord.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t + idx * 0.05);
      gain.gain.setValueAtTime(0.001, t + idx * 0.05);
      gain.gain.linearRampToValueAtTime(0.19, t + idx * 0.05 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.05 + 0.42);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t + idx * 0.05);
      osc.stop(t + idx * 0.05 + 0.45);
    });
  }

  playShieldBreak() {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    [1400, 1080, 820, 620].forEach((f, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t + i * 0.025);
      osc.frequency.exponentialRampToValueAtTime(f * 0.45, t + 0.25);
      g.gain.setValueAtTime(0.14, t + i * 0.025);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
      osc.connect(g);
      g.connect(this.sfxGain);
      osc.start(t + i * 0.025);
      osc.stop(t + 0.32);
    });
  }

  playCollision(heavy) {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    this._drumHit(t, heavy ? 110 : 140, heavy ? 0.38 : 0.2, heavy ? 0.65 : 0.4);
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(heavy ? 1800 : 950, t);
      filter.frequency.exponentialRampToValueAtTime(160, t + 0.26);
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(heavy ? 0.42 : 0.26, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (heavy ? 0.34 : 0.2));
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(t, 0, 0.36);
    }
  }

  playGuardianRoar() {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc2.type = 'square';
    osc.frequency.setValueAtTime(92, t);
    osc.frequency.linearRampToValueAtTime(64, t + 0.55);
    osc2.frequency.setValueAtTime(46, t);
    osc2.frequency.linearRampToValueAtTime(34, t + 0.55);
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(340, t);
    filter.frequency.exponentialRampToValueAtTime(120, t + 0.6);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(0.28, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.65);
    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(t);
    osc2.start(t);
    osc.stop(t + 0.68);
    osc2.stop(t + 0.68);
  }

  playGameOver() {
    if (!this.sfxEnabled || !this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime;
    const notes = [293.66, 261.63, 220.0, 146.83];
    notes.forEach((f, idx) => {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, t + idx * 0.16);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(750, t + idx * 0.16);
      filter.frequency.exponentialRampToValueAtTime(180, t + idx * 0.16 + 0.5);
      gain.gain.setValueAtTime(0.001, t + idx * 0.16);
      gain.gain.linearRampToValueAtTime(0.2, t + idx * 0.16 + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + idx * 0.16 + 0.58);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t + idx * 0.16);
      osc.stop(t + idx * 0.16 + 0.62);
    });
  }

  _whoosh(t, startF, endF, dur, vol) {
    if (!this.noiseBuffer) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.6;
    filter.frequency.setValueAtTime(startF, t);
    filter.frequency.exponentialRampToValueAtTime(endF, t + dur);
    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + dur * 0.2);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(t, Math.random() * 0.4, dur + 0.02);
  }
}

window.LTR.SoundEngine = SoundEngine;
