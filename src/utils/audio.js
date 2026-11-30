/**
 * MOTOR DE AUDIO ATMOSFÉRICO — WEB AUDIO API
 * ==========================================
 * Sintetiza de forma procedural un "dark drone" grave y sutil, más efectos
 * táctiles secos para hover y selección de nodos.
 *
 * También soporta cargar un archivo real `/audio/ambient.mp3` cuando se define
 * `SITE_CONFIG.audio.customAmbientUrl`.
 */
import { SITE_CONFIG } from '../data/archiveData';

class ArchiveAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambientGain = null;
    this.sfxGain = null;
    this.isMuted = true;
    this.isInitialized = false;
    this.isDucked = false;
    this.droneNodes = [];
    this.customAudioEl = null;
    this.customSource = null;
    this.baseAmbientVolume = SITE_CONFIG.audio.ambientVolume ?? 0.28;
  }

  _ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;
    this.masterGain.connect(this.ctx.destination);

    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = this.baseAmbientVolume;
    this.ambientGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = 0.35;
    this.sfxGain.connect(this.masterGain);

    return this.ctx;
  }

  _startProceduralDrone() {
    const ctx = this.ctx;
    if (!ctx || this.droneNodes.length > 0) return;

    // Filtro paso-bajo cálido para mantener un timbre cinematográfico profundo
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 165;
    filter.Q.value = 1.8;
    filter.connect(this.ambientGain);

    // LFO lento que hace respirar el filtro como niebla oscura
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.value = 0.075; // ~13 segundos por ciclo
    lfoGain.gain.value = 55;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    // Tres osciladores graves ligeramente desafinados (acorde oscuro D1 / A1)
    const freqs = [
      { f: 36.71, type: 'sawtooth', gain: 0.22 }, // D1
      { f: 36.98, type: 'triangle', gain: 0.26 }, // D1 detune
      { f: 55.0, type: 'sine', gain: 0.16 }, // A1 quinta grave
      { f: 73.42, type: 'sine', gain: 0.08 }, // D2 armónico fantasmal
    ];

    const oscillators = freqs.map(({ f, type, gain }) => {
      const osc = ctx.createOscillator();
      const oscGain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = f;
      oscGain.gain.value = gain;
      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      return { osc, oscGain };
    });

    // Capa de aire/polvo analógico muy sutil (ruido filtrado)
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      output[i] = (lastOut + 0.02 * white) / 1.02;
      lastOut = output[i];
      output[i] *= 1.6;
    }

    const noiseSource = ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const noiseFilter = ctx.createBiquadFilter();
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.value = 280;
    noiseFilter.Q.value = 0.7;

    const noiseGain = ctx.createGain();
    noiseGain.gain.value = 0.09;

    noiseSource.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.ambientGain);
    noiseSource.start();

    this.droneNodes = [
      lfo,
      lfoGain,
      filter,
      noiseSource,
      noiseFilter,
      noiseGain,
      ...oscillators.flatMap((o) => [o.osc, o.oscGain]),
    ];
  }

  async _startCustomAmbient(url) {
    try {
      const ctx = this.ctx;
      const audioEl = new Audio(url);
      audioEl.loop = true;
      audioEl.crossOrigin = 'anonymous';
      this.customAudioEl = audioEl;
      this.customSource = ctx.createMediaElementSource(audioEl);
      this.customSource.connect(this.ambientGain);
      await audioEl.play();
    } catch {
      // Si el archivo no existe todavía, cae al dark drone procedural sin error
      this._startProceduralDrone();
    }
  }

  async unlockAndStart({ muted = false } = {}) {
    const ctx = this._ensureContext();
    if (!ctx) return false;

    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        // Ignorar si el navegador bloquea antes de gesto
      }
    }

    if (!this.isInitialized) {
      this.isInitialized = true;
      if (SITE_CONFIG.audio.customAmbientUrl) {
        await this._startCustomAmbient(SITE_CONFIG.audio.customAmbientUrl);
      } else {
        this._startProceduralDrone();
      }
    }

    this.setMuted(muted);
    return !this.isMuted;
  }

  setMuted(muted) {
    this.isMuted = Boolean(muted);
    if (!this.ctx || !this.masterGain) return;

    if (!this.isMuted && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.linearRampToValueAtTime(this.isMuted ? 0.0001 : 1.0, now + 0.65);
  }

  toggleMute() {
    if (!this.isInitialized) {
      this.unlockAndStart({ muted: false });
      return true;
    }
    this.setMuted(!this.isMuted);
    return !this.isMuted;
  }

  setDucked(ducked) {
    this.isDucked = Boolean(ducked);
    if (!this.ctx || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    const target = this.isDucked ? 0.03 : this.baseAmbientVolume;
    this.ambientGain.gain.cancelScheduledValues(now);
    this.ambientGain.gain.setValueAtTime(this.ambientGain.gain.value, now);
    this.ambientGain.gain.linearRampToValueAtTime(target, now + 0.45);
  }

  /**
   * Tick seco y sutil al pasar el ratón sobre un nodo o elemento interactivo.
   */
  playHover() {
    if (this.isMuted || !this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.045);

    filter.type = 'bandpass';
    filter.frequency.value = 950;
    filter.Q.value = 2.0;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);

    osc.start(now);
    osc.stop(now + 0.06);
  }

  /**
   * Clic grave y seco tipo mecanismo antiguo / expediente al seleccionar un nodo.
   */
  playClick() {
    if (this.isMuted || !this.ctx || this.ctx.state !== 'running') return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    // Golpe seco grave
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.17);

    // Chasquido metálico fino
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(1250, now);
    clickOsc.frequency.exponentialRampToValueAtTime(340, now + 0.03);

    clickGain.gain.setValueAtTime(0.0001, now);
    clickGain.gain.linearRampToValueAtTime(0.09, now + 0.002);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

    clickOsc.connect(clickGain);
    clickGain.connect(this.sfxGain);
    clickOsc.start(now);
    clickOsc.stop(now + 0.04);
  }

  dispose() {
    if (this.customAudioEl) {
      this.customAudioEl.pause();
      this.customAudioEl = null;
    }
    this.droneNodes.forEach((node) => {
      try {
        if (typeof node.stop === 'function') node.stop();
        if (typeof node.disconnect === 'function') node.disconnect();
      } catch {
        // Nodo ya detenido
      }
    });
    this.droneNodes = [];
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.isInitialized = false;
  }
}

export const audioEngine = new ArchiveAudioEngine();
