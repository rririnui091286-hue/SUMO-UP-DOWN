export type SfxKey = 'jump' | 'slide' | 'hit' | 'countdown' | 'go' | 'gameover';

type ToneOptions = {
  freq: number;
  durationMs: number;
  type?: OscillatorType;
  gain?: number;
};

export class AudioSystem {
  private ctx: AudioContext | null = null;
  private musicEl: HTMLAudioElement | null = null;
  private musicStarted = false;
  private musicMuted = false;

  unlock() {
    this.ensureContext();
    if (this.ctx?.state === 'suspended') {
      this.ctx.resume().catch(() => undefined);
    }
  }

  startMusic() {
    const music = this.ensureMusicElement();
    if (!music || this.musicMuted) return;
    this.musicStarted = true;
    music.volume = 0.35;
    music.muted = false;
    music.play().catch(() => undefined);
  }

  setMusicMuted(muted: boolean) {
    this.musicMuted = muted;
    const music = this.ensureMusicElement();
    if (!music) return;
    music.muted = muted;
    if (muted) {
      music.pause();
      return;
    }
    if (this.musicStarted) {
      music.play().catch(() => undefined);
    }
  }

  isMusicMuted() {
    return this.musicMuted;
  }

  play(key: SfxKey) {
    switch (key) {
      case 'jump':
        this.playTone({ freq: 720, durationMs: 90, type: 'sine', gain: 0.12 });
        break;
      case 'slide':
        this.playTone({ freq: 420, durationMs: 110, type: 'square', gain: 0.08 });
        break;
      case 'hit':
        this.playTone({ freq: 220, durationMs: 160, type: 'square', gain: 0.14 });
        break;
      case 'countdown':
        this.playTone({ freq: 880, durationMs: 70, type: 'sine', gain: 0.1 });
        break;
      case 'go':
        this.playTone({ freq: 1040, durationMs: 140, type: 'sine', gain: 0.12 });
        break;
      case 'gameover':
        this.playTone({ freq: 140, durationMs: 260, type: 'square', gain: 0.16 });
        break;
      default:
        break;
    }
  }

  private playTone({ freq, durationMs, type = 'sine', gain = 0.1 }: ToneOptions) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.type = type;
    oscillator.frequency.value = freq;
    gainNode.gain.value = gain;

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    const now = ctx.currentTime;
    oscillator.start(now);
    oscillator.stop(now + durationMs / 1000);
  }

  private ensureContext() {
    if (this.ctx) return this.ctx;
    if (typeof window === 'undefined') return null;
    const Ctor = window.AudioContext || (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    this.ctx = new Ctor();
    return this.ctx;
  }

  private ensureMusicElement() {
    if (this.musicEl) return this.musicEl;
    if (typeof window === 'undefined') return null;
    const audio = new Audio();
    audio.src = `${import.meta.env.BASE_URL}assets/audio/music_loop.mp3`;
    audio.loop = true;
    audio.preload = 'auto';
    this.musicEl = audio;
    return audio;
  }
}
