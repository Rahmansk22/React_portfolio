class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.engineOsc = null;
    this.engineGain = null;
    this.rainActive = false;
    this.rainSource = null;
    this.rainFilter = null;
    this.rainGain = null;
  }

  init() {
    if (this.ctx || typeof window === "undefined") return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      this.ctx = new AudioCtx();
      this.engineOsc = this.ctx.createOscillator();
      this.engineGain = this.ctx.createGain();
      this.engineOsc.type = "sawtooth";
      this.engineOsc.frequency.value = 55;
      this.engineGain.gain.value = 0;
      this.engineOsc.connect(this.engineGain);
      this.engineGain.connect(this.ctx.destination);
      this.engineOsc.start();
    } catch {
      this.ctx = null;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.ctx) {
      if (muted && this.engineGain) {
        this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
      }
      if (this.rainGain) {
        const target = !muted && this.rainActive ? 0.045 : 0;
        this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
      }
    }
  }

  setRainAmbience(active) {
    this.rainActive = Boolean(active);
    if (this.rainActive && !this.ctx) {
      this.init();
    }
    if (!this.ctx) return;
    if (this.rainActive && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }

    if (this.rainActive && !this.rainSource) {
      try {
        const bufferSize = this.ctx.sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          // Soften high-frequency harshness for natural rain/city ambience
          data[i] = (lastOut + 0.08 * white) / 1.08;
          lastOut = data[i];
          data[i] *= 2.2;
        }

        const source = this.ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;

        const filter = this.ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.value = 1100;
        filter.Q.value = 0.55;

        const gain = this.ctx.createGain();
        gain.gain.value = 0;

        source.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);
        source.start();

        this.rainSource = source;
        this.rainFilter = filter;
        this.rainGain = gain;
      } catch {
        // ignore audio error
      }
    }

    if (this.rainGain) {
      const target = this.rainActive && !this.muted ? 0.045 : 0;
      this.rainGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.25);
    }
  }

  updateEngine(active, speedRatio) {
    if (!this.ctx || !this.engineOsc || !this.engineGain) return;
    if (this.muted || !active) {
      this.engineGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      return;
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    const freq = 48 + Math.min(1.5, Math.abs(speedRatio)) * 95;
    this.engineOsc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.06);
    this.engineGain.gain.setTargetAtTime(0.028, this.ctx.currentTime, 0.08);
  }

  playTone(freq, duration = 0.14, type = "sine", vol = 0.08) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {});
    try {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(vol, this.ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);
      osc.connect(g);
      g.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch {
      // ignore audio error
    }
  }

  playHorn() {
    this.playTone(320, 0.22, "sawtooth", 0.06);
    setTimeout(() => this.playTone(405, 0.22, "sawtooth", 0.05), 30);
  }

  playDoor(open = true) {
    this.playTone(open ? 520 : 390, 0.1, "triangle", 0.045);
    setTimeout(() => this.playTone(open ? 760 : 300, 0.08, "triangle", 0.03), 65);
  }

  playCrash(intensity = 1) {
    const vol = Math.min(0.14, 0.04 + intensity * 0.07);
    this.playTone(110, 0.16, "sawtooth", vol);
    setTimeout(() => this.playTone(72, 0.22, "square", vol * 0.8), 35);
  }

  playPickup() {
    this.playTone(660, 0.12, "triangle", 0.08);
    setTimeout(() => this.playTone(990, 0.18, "triangle", 0.08), 80);
  }

  playMissionComplete() {
    [523, 659, 784, 1046].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.22, "triangle", 0.09), i * 110);
    });
  }

  dispose() {
    if (this.engineOsc) {
      try {
        this.engineOsc.stop();
      } catch {
        // ignore
      }
    }
    if (this.rainSource) {
      try {
        this.rainSource.stop();
      } catch {
        // ignore
      }
      this.rainSource = null;
      this.rainFilter = null;
      this.rainGain = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}

export const soundEngine = new SoundEngine();

export function setRainAmbience(active) {
  soundEngine.setRainAmbience(active);
}
