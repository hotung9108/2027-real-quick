/**
 * Upgraded romantic audio engine:
 * - Warm Felt Piano (multi-harmonic filtered voices) + Soft Strings + Hall Reverb (ConvolverNode)
 * - Optional custom MP3 override via VITE_BGM_URL
 * - Realistic 3D firework launch/burst SFX and crystal UI chimes
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private sfxGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private bgmAudio: HTMLAudioElement | null = null;
  private musicTimer: number | null = null;
  private stepIndex = 0;
  private muted = false;
  private started = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.88;
      this.masterGain.connect(this.ctx.destination);

      // Hall reverb for lush piano & strings
      this.reverbNode = this.createHallReverb(this.ctx, 2.4, 2.8);
      const reverbGain = this.ctx.createGain();
      reverbGain.gain.value = 0.42;
      this.reverbNode.connect(reverbGain);
      reverbGain.connect(this.masterGain);

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.34;
      this.musicGain.connect(this.masterGain);
      this.musicGain.connect(this.reverbNode);

      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.48;
      this.sfxGain.connect(this.masterGain);

      this.noiseBuffer = this.createNoiseBuffer(this.ctx);
    }
    return this.ctx;
  }

  private createHallReverb(ctx: AudioContext, duration: number, decay: number): ConvolverNode {
    const length = Math.floor(ctx.sampleRate * duration);
    const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < length; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
      }
    }
    const convolver = ctx.createConvolver();
    convolver.buffer = impulse;
    return convolver;
  }

  private createNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const length = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  public async start(): Promise<void> {
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (ctx.state === 'suspended') {
      await ctx.resume();
    }

    if (!this.started) {
      this.started = true;
      const customUrl = import.meta.env.VITE_BGM_URL?.trim();
      if (customUrl) {
        this.startCustomAudio(customUrl);
      } else {
        this.startFeltPianoLoop();
      }
    }
  }

  private startCustomAudio(url: string): void {
    try {
      const audio = new Audio(url);
      audio.loop = true;
      audio.volume = this.muted ? 0 : 0.55;
      this.bgmAudio = audio;
      void audio.play().catch(() => {
        // Fallback to procedural felt piano if external URL fails
        this.bgmAudio = null;
        this.startFeltPianoLoop();
      });
    } catch {
      this.startFeltPianoLoop();
    }
  }

  public setMuted(mute: boolean): void {
    this.muted = mute;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(mute ? 0 : 0.88, this.ctx.currentTime, 0.08);
    }
    if (this.bgmAudio) {
      this.bgmAudio.volume = mute ? 0 : 0.55;
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  /**
   * Plays a gentle, emotional romantic felt-piano progression (C -> G/B -> Am7 -> Fmaj7)
   * inspired by timeless New Year ballads.
   */
  private startFeltPianoLoop(): void {
    if (this.musicTimer !== null) return;

    const bars = [
      { bass: 130.81, arp: [261.63, 329.63, 392.0, 493.88], melody: [523.25, 659.25, 587.33, 523.25] }, // Cmaj7
      { bass: 123.47, arp: [246.94, 293.66, 392.0, 493.88], melody: [587.33, 493.88, 440.0, 392.0] },  // G/B
      { bass: 110.0, arp: [220.0, 261.63, 329.63, 392.0], melody: [440.0, 523.25, 659.25, 587.33] },   // Am7
      { bass: 87.31, arp: [174.61, 220.0, 261.63, 329.63], melody: [523.25, 440.0, 392.0, 329.63] },   // Fmaj7
    ];

    const playBeat = () => {
      if (!this.ctx || !this.musicGain || this.muted || this.ctx.state !== 'running') {
        this.stepIndex = (this.stepIndex + 1) % 16;
        return;
      }

      const now = this.ctx.currentTime;
      const barIdx = Math.floor(this.stepIndex / 4) % bars.length;
      const beatInBar = this.stepIndex % 4;
      const bar = bars[barIdx];

      // Warm bass + string pad on beat 0
      if (beatInBar === 0) {
        this.playFeltPianoNote(bar.bass, now, 3.6, 0.14);
        this.playWarmString(bar.bass * 2, now, 3.4, 0.045);
      }

      // Soft rolling piano arpeggio
      this.playFeltPianoNote(bar.arp[beatInBar], now + 0.02, 1.9, 0.085);

      // Expressive top melody
      if (beatInBar === 0 || beatInBar === 2 || beatInBar === 3) {
        this.playFeltPianoNote(bar.melody[beatInBar], now + 0.04, 2.2, 0.105);
      }

      this.stepIndex = (this.stepIndex + 1) % 16;
    };

    playBeat();
    this.musicTimer = window.setInterval(playBeat, 760);
  }

  private playFeltPianoNote(freq: number, startTime: number, duration: number, volume: number): void {
    if (!this.ctx || !this.musicGain) return;

    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, startTime);

    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, startTime);

    // Mellow felt-piano lowpass envelope
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(1600, startTime);
    filter.frequency.exponentialRampToValueAtTime(420, startTime + duration * 0.8);

    const osc2Gain = this.ctx.createGain();
    osc2Gain.gain.value = 0.25;

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(volume, startTime + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc1.connect(filter);
    osc2.connect(osc2Gain);
    osc2Gain.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.05);
    osc2.stop(startTime + duration + 0.05);
  }

  private playWarmString(freq: number, startTime: number, duration: number, volume: number): void {
    if (!this.ctx || !this.musicGain) return;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, startTime);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(680, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(volume, startTime + 0.9);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.musicGain);

    osc.start(startTime);
    osc.stop(startTime + duration + 0.05);
  }

  public playFireworkLaunch(): void {
    if (!this.ctx || !this.sfxGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(280 + Math.random() * 120, now);
    osc.frequency.exponentialRampToValueAtTime(880 + Math.random() * 240, now + 0.35);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  public playFireworkBurst(intensity = 1): void {
    if (!this.ctx || !this.sfxGain || !this.noiseBuffer || this.muted || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;

    const boomSource = this.ctx.createBufferSource();
    boomSource.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, now);
    filter.frequency.exponentialRampToValueAtTime(75, now + 0.8);

    const boomGain = this.ctx.createGain();
    boomGain.gain.setValueAtTime(0.26 * intensity, now);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);

    boomSource.connect(filter);
    filter.connect(boomGain);
    boomGain.connect(this.sfxGain);
    boomSource.start(now);
    boomSource.stop(now + 0.95);

    const crackleSource = this.ctx.createBufferSource();
    crackleSource.buffer = this.noiseBuffer;

    const highpass = this.ctx.createBiquadFilter();
    highpass.type = 'bandpass';
    highpass.frequency.setValueAtTime(2800 + Math.random() * 1200, now + 0.08);
    highpass.Q.value = 1.4;

    const crackleGain = this.ctx.createGain();
    crackleGain.gain.setValueAtTime(0.0001, now);
    crackleGain.gain.linearRampToValueAtTime(0.07 * intensity, now + 0.12);
    crackleGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

    crackleSource.connect(highpass);
    highpass.connect(crackleGain);
    crackleGain.connect(this.sfxGain);
    crackleSource.start(now + 0.05);
    crackleSource.stop(now + 0.8);
  }

  public playChime(): void {
    if (!this.ctx || !this.sfxGain || this.muted || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const notes = [659.25, 880, 1046.5];
    notes.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.07);
      gain.gain.setValueAtTime(0.0001, now + idx * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.1, now + idx * 0.07 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.07 + 0.9);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + idx * 0.07);
      osc.stop(now + idx * 0.07 + 0.95);
    });
  }

  public dispose(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.bgmAudio) {
      this.bgmAudio.pause();
      this.bgmAudio = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
  }
}

export const soundEngine = new SoundEngine();
