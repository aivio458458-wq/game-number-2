import type {SoundPrefs} from '../types/game';

/**
 * Offline Web Audio API sound synthesizer — zero external audio files required.
 * Sound stays strictly OFF until the user explicitly enables it.
 */
class AudioEngine {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private prefs: SoundPrefs = {enabled: false, sfx: true, music: false};

  updatePrefs(prefs: SoundPrefs) {
    this.prefs = prefs;
    if (prefs.enabled && prefs.music) {
      this.startMusic();
    } else {
      this.stopMusic();
    }
  }

  private ensureContext(): AudioContext | null {
    if (!this.prefs.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainLevel = 0.08,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  tap() {
    if (!this.prefs.enabled || !this.prefs.sfx) return;
    this.playTone(540, 0.07, 'sine', 0.05);
  }

  correct() {
    if (!this.prefs.enabled || !this.prefs.sfx) return;
    this.playTone(523.25, 0.12, 'triangle', 0.09, 0);
    this.playTone(659.25, 0.12, 'triangle', 0.09, 0.08);
    this.playTone(783.99, 0.2, 'triangle', 0.09, 0.16);
  }

  wrong() {
    if (!this.prefs.enabled || !this.prefs.sfx) return;
    this.playTone(260, 0.14, 'sine', 0.07, 0);
    this.playTone(210, 0.2, 'sine', 0.06, 0.1);
  }

  flip() {
    if (!this.prefs.enabled || !this.prefs.sfx) return;
    this.playTone(440, 0.06, 'sine', 0.045);
  }

  complete() {
    if (!this.prefs.enabled || !this.prefs.sfx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.26, 'triangle', 0.1, i * 0.1);
    });
  }

  startMusic() {
    if (this.musicTimer !== null || !this.prefs.enabled || !this.prefs.music) return;
    // Gentle cheerful pentatonic marimba loop
    const melody = [523.25, 659.25, 587.33, 783.99, 659.25, 523.25, 440, 587.33];
    this.musicTimer = window.setInterval(() => {
      if (!this.prefs.enabled || !this.prefs.music) {
        this.stopMusic();
        return;
      }
      const note = melody[this.musicStep % melody.length];
      this.playTone(note, 0.34, 'sine', 0.025);
      if (this.musicStep % 2 === 0) {
        this.playTone(note / 2, 0.45, 'triangle', 0.015);
      }
      this.musicStep += 1;
    }, 620);
  }

  stopMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioEngine = new AudioEngine();
