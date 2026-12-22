import { AmbientSoundType } from '../types';

/**
 * Lush, audible, soothing procedural Web Audio API soundscape generator.
 * Properly gain-staged so rain, breeze, soft tanpura drone, and chimes are
 * clearly audible on laptop and phone speakers while sitting calmly beneath speech.
 */
class AmbientSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private activeNodes: AudioNode[] = [];
  private timers: number[] = [];
  private currentType: AmbientSoundType = 'off';
  private volume = 0.45;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private clearActiveNodes() {
    for (const id of this.timers) {
      window.clearInterval(id);
      window.clearTimeout(id);
    }
    this.timers = [];

    for (const node of this.activeNodes) {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // Ignore already stopped nodes
      }
    }
    this.activeNodes = [];
  }

  private createNormalizedNoiseBuffer(ctx: AudioContext, seconds = 4, pink = true): AudioBuffer {
    const length = Math.floor(ctx.sampleRate * seconds);
    const buffer = ctx.createBuffer(2, length, ctx.sampleRate);

    for (let ch = 0; ch < 2; ch++) {
      const data = buffer.getChannelData(ch);
      if (pink) {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        let maxAbs = 0.0001;
        for (let i = 0; i < length; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          const sample = b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362;
          data[i] = sample;
          if (Math.abs(sample) > maxAbs) maxAbs = Math.abs(sample);
          b6 = white * 0.115926;
        }
        // Normalize nicely to 0.72 peak so filters never starve the signal
        const norm = 0.72 / maxAbs;
        for (let i = 0; i < length; i++) {
          data[i] *= norm;
        }
      } else {
        for (let i = 0; i < length; i++) {
          data[i] = (Math.random() * 2 - 1) * 0.45;
        }
      }
    }
    return buffer;
  }

  private startRain(ctx: AudioContext, dest: GainNode) {
    // Layer 1: Warm steady rainfall bed (stereo pink noise, gently shaped)
    const buffer = this.createNormalizedNoiseBuffer(ctx, 5, true);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 2600;

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 280;

    const bedGain = ctx.createGain();
    bedGain.gain.value = 0.52;

    src.connect(lp);
    lp.connect(hp);
    hp.connect(bedGain);
    bedGain.connect(dest);
    src.start();
    this.activeNodes.push(src, lp, hp, bedGain);

    // Layer 2: Soft high drizzle shimmer
    const drizzleBuf = this.createNormalizedNoiseBuffer(ctx, 3, false);
    const drizzleSrc = ctx.createBufferSource();
    drizzleSrc.buffer = drizzleBuf;
    drizzleSrc.loop = true;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 3400;
    bp.Q.value = 0.8;

    const drizzleGain = ctx.createGain();
    drizzleGain.gain.value = 0.11;

    drizzleSrc.connect(bp);
    bp.connect(drizzleGain);
    drizzleGain.connect(dest);
    drizzleSrc.start();
    this.activeNodes.push(drizzleSrc, bp, drizzleGain);

    // Layer 3: Gentle distinct raindrops landing on glass / courtyard water
    const spawnDrop = () => {
      if (!this.ctx || this.currentType !== 'rain') return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const freq = 620 + Math.random() * 1150;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.65, now + 0.065);
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.09 + Math.random() * 0.08, now + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.15);
      osc.connect(g);
      g.connect(dest);
      osc.start(now);
      osc.stop(now + 0.18);
    };

    spawnDrop();
    const dropTimer = window.setInterval(spawnDrop, 460);
    this.timers.push(dropTimer);
  }

  private startBreeze(ctx: AudioContext, dest: GainNode) {
    const buffer = this.createNormalizedNoiseBuffer(ctx, 5, true);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 520;
    filter.Q.value = 1.6;

    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.14;
    lfoGain.gain.value = 280;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);

    const gain = ctx.createGain();
    gain.gain.value = 0.68;

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    src.start();
    lfo.start();
    this.activeNodes.push(src, filter, lfo, lfoGain, gain);
  }

  private startDrone(ctx: AudioContext, dest: GainNode) {
    // Warm resonant tanpura-inspired fifths harmonic drone (D3, A3, D4)
    const freqs = [146.83, 220.0, 293.66, 440.0];
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 820;

    const mixGain = ctx.createGain();
    mixGain.gain.value = 0.48;
    lp.connect(mixGain);
    mixGain.connect(dest);
    this.activeNodes.push(lp, mixGain);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.value = f;

      const oscGain = ctx.createGain();
      oscGain.gain.value = idx === 0 ? 0.42 : idx === 1 ? 0.28 : idx === 2 ? 0.18 : 0.08;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.12 + idx * 0.04;
      lfoGain.gain.value = oscGain.gain.value * 0.3;
      lfo.connect(lfoGain);
      lfoGain.connect(oscGain.gain);

      osc.connect(oscGain);
      oscGain.connect(lp);
      osc.start();
      lfo.start();
      this.activeNodes.push(osc, oscGain, lfo, lfoGain);
    });
  }

  private startChimes(ctx: AudioContext, dest: GainNode) {
    // Contemplative pentatonic wind chimes
    const notes = [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 659.25];
    const triggerNote = () => {
      if (!this.ctx || this.currentType !== 'chimes') return;
      const now = this.ctx.currentTime;
      const freq = notes[Math.floor(Math.random() * notes.length)];

      const osc = this.ctx.createOscillator();
      const overtone = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      const og = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.value = freq;
      overtone.type = 'triangle';
      overtone.frequency.value = freq * 2.003;
      og.gain.value = 0.22;

      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.28, now + 0.025);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);

      osc.connect(g);
      overtone.connect(og);
      og.connect(g);
      g.connect(dest);

      osc.start(now);
      overtone.start(now);
      osc.stop(now + 3.6);
      overtone.stop(now + 3.6);
    };

    triggerNote();
    const timer = window.setInterval(triggerNote, 2400);
    this.timers.push(timer);
  }

  public setSound(type: AmbientSoundType, nextVolume?: number) {
    if (typeof nextVolume === 'number') {
      this.volume = Math.max(0, Math.min(1, nextVolume));
    }

    if (type === 'off') {
      this.stop();
      return;
    }

    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;

    const targetGain = this.volume * 0.85;

    if (this.currentType === type && this.activeNodes.length > 0) {
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      this.masterGain.gain.cancelScheduledValues(ctx.currentTime);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, ctx.currentTime);
      this.masterGain.gain.linearRampToValueAtTime(targetGain, ctx.currentTime + 0.2);
      return;
    }

    this.clearActiveNodes();
    this.currentType = type;

    const dest = this.masterGain;
    const now = ctx.currentTime;
    dest.gain.cancelScheduledValues(now);
    dest.gain.setValueAtTime(0.001, now);
    dest.gain.linearRampToValueAtTime(targetGain, now + 0.45);

    if (type === 'rain') this.startRain(ctx, dest);
    else if (type === 'breeze') this.startBreeze(ctx, dest);
    else if (type === 'drone') this.startDrone(ctx, dest);
    else if (type === 'chimes') this.startChimes(ctx, dest);

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  }

  public setVolume(nextVolume: number) {
    this.volume = Math.max(0, Math.min(1, nextVolume));
    if (this.ctx && this.masterGain && this.currentType !== 'off') {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(this.volume * 0.85, now + 0.12);
    }
  }

  public stop() {
    this.currentType = 'off';
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.3);
      const timer = window.setTimeout(() => {
        if (this.currentType === 'off') {
          this.clearActiveNodes();
        }
      }, 340);
      this.timers.push(timer);
    } else {
      this.clearActiveNodes();
    }
  }
}

export const ambientSound = new AmbientSoundEngine();
