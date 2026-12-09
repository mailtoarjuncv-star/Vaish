/**
 * Drift-Free Lookahead Web Audio Engine — Cute Morning Music & Playful SFX
 * - Synchronously unlocks AudioContext inside user tap gestures (iOS Safari & Android Chrome reliable)
 * - Uses Web Audio lookahead clock (ctx.currentTime) for zero rhythm drift or timer glitches
 * - Two cute original melodies: "Cute Glockenspiel" & "Sleepy Kalimba"
 */

export type MusicTrackId = 'cute_glockenspiel' | 'sleepy_kalimba';

interface ScheduledStep {
  melody?: number; // MIDI note
  counter?: number; // Soft counter-note / chime
  bass?: number; // Warm marimba/kalimba bass
  chord?: number[]; // Lush soft pad chord
  beats: number;
}

// Track 1: Vaishu's Cute Glockenspiel Waltz (Bright, bouncy, heartwarming G Major 3/4)
const CUTE_GLOCKENSPIEL: ScheduledStep[] = [
  { melody: 79, bass: 55, chord: [59, 62, 67], beats: 1 }, // G5 over Gmaj
  { melody: 83, counter: 74, beats: 0.5 }, // B5
  { melody: 81, beats: 0.5 }, // A5
  { melody: 79, bass: 62, beats: 1 }, // G5
  { melody: 76, bass: 52, chord: [55, 59, 64], beats: 1 }, // E5 over Em
  { melody: 79, counter: 71, beats: 1 }, // G5
  { melody: 74, bass: 59, beats: 1 }, // D5
  { melody: 72, bass: 48, chord: [55, 60, 64], beats: 1 }, // C5 over Cmaj
  { melody: 76, counter: 67, beats: 0.5 }, // E5
  { melody: 79, beats: 0.5 }, // G5
  { melody: 81, bass: 55, beats: 1 }, // A5
  { melody: 78, bass: 50, chord: [57, 62, 66], beats: 1.5 }, // F#5 over Dmaj
  { melody: 76, beats: 0.5 }, // E5
  { melody: 74, bass: 57, beats: 1 }, // D5

  { melody: 79, bass: 55, chord: [59, 62, 67], beats: 1 }, // G5
  { melody: 83, counter: 74, beats: 0.5 }, // B5
  { melody: 86, beats: 0.5 }, // D6 (sweet peak!)
  { melody: 83, bass: 62, beats: 1 }, // B5
  { melody: 81, bass: 48, chord: [55, 60, 64], beats: 1 }, // A5 over Cmaj
  { melody: 79, counter: 72, beats: 1 }, // G5
  { melody: 76, bass: 55, beats: 1 }, // E5
  { melody: 74, bass: 50, chord: [57, 62, 66], beats: 1 }, // D5 over Dmaj
  { melody: 76, beats: 0.5 }, // E5
  { melody: 78, beats: 0.5 }, // F#5
  { melody: 81, bass: 57, beats: 1 }, // A5
  { melody: 79, bass: 55, chord: [59, 62, 67], beats: 2 }, // G5 home
  { melody: 74, counter: 71, beats: 1 }, // gentle pickup
];

// Track 2: Sleepy Kalimba Lullaby (Cozy, tender F Major pentatonic for sleepy care moments)
const SLEEPY_KALIMBA: ScheduledStep[] = [
  { melody: 72, bass: 53, chord: [57, 60, 65], beats: 1 }, // C5 over Fmaj
  { melody: 74, beats: 1 }, // D5
  { melody: 77, counter: 69, beats: 1 }, // F5
  { melody: 76, bass: 57, chord: [60, 64, 69], beats: 1.5 }, // E5 over Am
  { melody: 72, beats: 0.5 }, // C5
  { melody: 69, beats: 1 }, // A4
  { melody: 70, bass: 58, chord: [62, 65, 70], beats: 1 }, // Bb4 over Bbmaj
  { melody: 74, counter: 65, beats: 1 }, // D5
  { melody: 72, beats: 1 }, // C5
  { melody: 69, bass: 53, chord: [57, 60, 65], beats: 2 }, // A4 over Fmaj
  { melody: 67, beats: 1 }, // G4

  { melody: 69, bass: 50, chord: [57, 62, 65], beats: 1 }, // A4 over Dm
  { melody: 72, counter: 65, beats: 1 }, // C5
  { melody: 77, beats: 1 }, // F5
  { melody: 74, bass: 58, chord: [62, 65, 70], beats: 1.5 }, // D5 over Bbmaj
  { melody: 72, beats: 0.5 }, // C5
  { melody: 70, beats: 1 }, // Bb4
  { melody: 72, bass: 60, chord: [64, 67, 72], beats: 1.5 }, // C5 over Cmaj
  { melody: 74, beats: 0.5 }, // D5
  { melody: 72, beats: 1 }, // C5
  { melody: 69, bass: 53, chord: [57, 60, 65], beats: 3 }, // A4 peaceful resolve
];

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class MorningAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private isPlaying = false;
  private track: MusicTrackId = 'cute_glockenspiel';
  private stepIndex = 0;
  private nextNoteTime = 0;
  private lookaheadTimer: number | null = null;
  private unlocked = false;

  /**
   * Must be called synchronously inside a tap/click event handler so iOS Safari
   * and Android Chrome immediately grant Web Audio playback permission.
   */
  public unlockSync(): AudioContext | null {
    if (typeof window === 'undefined') return null;

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.9;
      this.masterGain.connect(this.ctx.destination);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.25;
      this.musicGain.connect(this.masterGain);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.36;
      this.sfxGain.connect(this.masterGain);
    }

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    // Play a silent 1-sample buffer to permanently unlock iOS Safari audio hardware
    if (!this.unlocked && this.ctx) {
      try {
        const buffer = this.ctx.createBuffer(1, 1, 22050);
        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.connect(this.ctx.destination);
        source.start(0);
        this.unlocked = true;
      } catch {
        // Ignore if already unlocked
      }
    }

    return this.ctx;
  }

  private playGlockenspielNote(
    freq: number,
    time: number,
    durationSec: number,
    volume: number,
    dest: GainNode,
    softKalimba = false
  ) {
    if (!this.ctx) return;

    const mainOsc = this.ctx.createOscillator();
    const overtoneOsc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const overtoneGain = this.ctx.createGain();

    mainOsc.type = softKalimba ? 'triangle' : 'sine';
    mainOsc.frequency.setValueAtTime(freq, time);

    // Cute music-box shimmer harmonic (2x for warm kalimba, 3x delicate ping for glockenspiel)
    overtoneOsc.type = 'sine';
    overtoneOsc.frequency.setValueAtTime(freq * (softKalimba ? 2 : 3), time);
    overtoneGain.gain.setValueAtTime(softKalimba ? 0.1 : 0.08, time);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0008, time + Math.min(durationSec * 0.45, 0.35));

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(volume, time + 0.015);
    env.gain.exponentialRampToValueAtTime(0.0008, time + durationSec);

    mainOsc.connect(env);
    overtoneOsc.connect(overtoneGain);
    overtoneGain.connect(env);
    env.connect(dest);

    mainOsc.start(time);
    overtoneOsc.start(time);
    mainOsc.stop(time + durationSec + 0.05);
    overtoneOsc.stop(time + durationSec + 0.05);
  }

  private playMarimbaBass(freq: number, time: number, durationSec: number) {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const env = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, time);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(620, time);

    env.gain.setValueAtTime(0.0001, time);
    env.gain.linearRampToValueAtTime(0.22, time + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0008, time + durationSec);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.musicGain);

    osc.start(time);
    osc.stop(time + durationSec + 0.05);
  }

  private playSoftChord(notes: number[], time: number, durationSec: number) {
    if (!this.ctx || !this.musicGain) return;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(760, time);
    filter.connect(this.musicGain);

    notes.forEach((midi) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(midiToFreq(midi), time);

      env.gain.setValueAtTime(0.0001, time);
      env.gain.linearRampToValueAtTime(0.085, time + 0.18);
      env.gain.exponentialRampToValueAtTime(0.0008, time + durationSec + 0.35);

      osc.connect(env);
      env.connect(filter);
      osc.start(time);
      osc.stop(time + durationSec + 0.4);
    });
  }

  private schedulerTick = () => {
    if (!this.isPlaying || !this.ctx || !this.musicGain) return;

    const lookaheadSec = 0.28;
    const sequence =
      this.track === 'cute_glockenspiel' ? CUTE_GLOCKENSPIEL : SLEEPY_KALIMBA;
    const secPerBeat = this.track === 'cute_glockenspiel' ? 0.44 : 0.56;
    const isKalimba = this.track === 'sleepy_kalimba';

    // Catch up cleanly if browser tab was backgrounded
    if (this.nextNoteTime < this.ctx.currentTime - 0.1) {
      this.nextNoteTime = this.ctx.currentTime + 0.04;
    }

    while (this.nextNoteTime < this.ctx.currentTime + lookaheadSec) {
      const step = sequence[this.stepIndex % sequence.length];
      const stepDur = step.beats * secPerBeat;
      const t = this.nextNoteTime;

      if (step.melody) {
        this.playGlockenspielNote(
          midiToFreq(step.melody),
          t,
          Math.max(0.7, stepDur * 1.45),
          isKalimba ? 0.3 : 0.28,
          this.musicGain,
          isKalimba
        );
      }

      if (step.counter) {
        this.playGlockenspielNote(
          midiToFreq(step.counter),
          t + 0.03,
          Math.max(0.55, stepDur * 1.1),
          0.14,
          this.musicGain,
          true
        );
      }

      if (step.bass) {
        this.playMarimbaBass(midiToFreq(step.bass), t, Math.max(0.5, stepDur * 1.2));
      }

      if (step.chord) {
        this.playSoftChord(step.chord, t, Math.max(1.2, stepDur * 2.1));
      }

      this.nextNoteTime += stepDur;
      this.stepIndex = (this.stepIndex + 1) % sequence.length;
    }
  };

  public startMusic(track?: MusicTrackId): boolean {
    if (track) this.track = track;
    const ctx = this.unlockSync();
    if (!ctx) return false;

    if (this.isPlaying) return true;
    this.isPlaying = true;
    this.nextNoteTime = ctx.currentTime + 0.05;
    this.schedulerTick();
    this.lookaheadTimer = window.setInterval(this.schedulerTick, 80);
    return true;
  }

  public stopMusic() {
    this.isPlaying = false;
    if (this.lookaheadTimer !== null) {
      window.clearInterval(this.lookaheadTimer);
      this.lookaheadTimer = null;
    }
  }

  public switchTrack(track: MusicTrackId) {
    this.track = track;
    this.stepIndex = 0;
    const ctx = this.unlockSync();
    if (this.isPlaying && ctx) {
      this.nextNoteTime = ctx.currentTime + 0.05;
    }
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getTrack(): MusicTrackId {
    return this.track;
  }

  // Rising glockenspiel sparkle when Vaishu opens her morning surprise
  public playEnvelopeOpen() {
    const ctx = this.unlockSync();
    if (!ctx || !this.sfxGain) return;
    const notes = [67, 71, 74, 79, 83, 86];
    const now = ctx.currentTime + 0.01;
    notes.forEach((midi, idx) => {
      this.playGlockenspielNote(midiToFreq(midi), now + idx * 0.055, 1.1, 0.24, this.sfxGain!);
    });
  }

  public playPageTurn() {
    const ctx = this.unlockSync();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime + 0.01;
    this.playGlockenspielNote(midiToFreq(74), now, 0.35, 0.18, this.sfxGain, true);
    this.playGlockenspielNote(midiToFreq(79), now + 0.06, 0.45, 0.16, this.sfxGain, true);
  }

  // Cute rising harmonic chime for each sleepy-boy care step (level 1..4)
  public playCareChime(level: number) {
    const ctx = this.unlockSync();
    if (!ctx || !this.sfxGain) return;
    const baseNotes = [69, 72, 76, 79];
    const root = baseNotes[Math.min(Math.max(level - 1, 0), baseNotes.length - 1)];
    const now = ctx.currentTime + 0.01;
    this.playGlockenspielNote(midiToFreq(root), now, 0.55, 0.24, this.sfxGain, true);
    this.playGlockenspielNote(midiToFreq(root + 4), now + 0.07, 0.65, 0.22, this.sfxGain);
    this.playGlockenspielNote(midiToFreq(root + 7), now + 0.14, 0.85, 0.2, this.sfxGain);
  }

  // Joyful sparkling arpeggio when Vaishu taps Love or fully wakes her sleepy boy
  public playLoveBurst() {
    const ctx = this.unlockSync();
    if (!ctx || !this.sfxGain) return;
    const notes = [71, 74, 79, 83, 86, 91];
    const now = ctx.currentTime + 0.01;
    notes.forEach((midi, idx) => {
      this.playGlockenspielNote(midiToFreq(midi), now + idx * 0.05, 1.0, 0.25, this.sfxGain!);
    });
  }

  // Cute soft comical descending boing when she tests the Hate button
  public playHateBoing() {
    const ctx = this.unlockSync();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime + 0.01;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(410, now);
    osc.frequency.exponentialRampToValueAtTime(235, now + 0.16);
    osc.frequency.exponentialRampToValueAtTime(265, now + 0.25);
    osc.frequency.exponentialRampToValueAtTime(185, now + 0.38);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.25, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.001, now + 0.4);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.42);
  }

  // Cute gentle sleepy boop when tapping the sleeping boy baby
  public playSleepyBoop() {
    const ctx = this.unlockSync();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime + 0.01;
    this.playGlockenspielNote(midiToFreq(65), now, 0.45, 0.2, this.sfxGain, true);
    this.playGlockenspielNote(midiToFreq(69), now + 0.09, 0.5, 0.16, this.sfxGain, true);
  }

  public playGigglePing() {
    const ctx = this.unlockSync();
    if (!ctx || !this.sfxGain) return;
    const now = ctx.currentTime + 0.01;
    const pitch = [79, 83, 86][Math.floor(Math.random() * 3)];
    this.playGlockenspielNote(midiToFreq(pitch), now, 0.4, 0.21, this.sfxGain);
    this.playGlockenspielNote(midiToFreq(pitch + 4), now + 0.055, 0.45, 0.16, this.sfxGain);
  }
}

export const morningAudio = new MorningAudioEngine();
