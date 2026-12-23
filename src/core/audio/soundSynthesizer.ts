/**
 * Sintetizador de efeitos sonoros procedurais via Web Audio API
 * Funciona 100% offline e sem necessidade de arquivos externos para presets rápidos.
 */

class SoundSynthesizer {
  private ctx: AudioContext | null = null;

  public getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public play(synthKey: string, volume: number = 0.8) {
    const ctx = this.getContext();
    if (!ctx) return;

    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), ctx.currentTime);
    masterGain.connect(ctx.destination);

    switch (synthKey) {
      case "synth:sword":
        this.playSword(ctx, masterGain);
        break;
      case "synth:domain":
        this.playDomain(ctx, masterGain);
        break;
      case "synth:thunder":
        this.playThunder(ctx, masterGain);
        break;
      case "synth:impact":
        this.playImpact(ctx, masterGain);
        break;
      case "synth:curse":
        this.playCurse(ctx, masterGain);
        break;
      case "synth:suspense":
        this.playSuspense(ctx, masterGain);
        break;
      default:
        this.playUrl(synthKey, volume);
        break;
    }
  }

  private playSword(ctx: AudioContext, destination: GainNode) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(150, ctx.currentTime + 0.25);
    gain.gain.setValueAtTime(0.8, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.3);
    osc.connect(gain);
    gain.connect(destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.3);
  }

  private playDomain(ctx: AudioContext, destination: GainNode) {
    const freqs = [220, 330, 440, 660, 880];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.05);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.5, ctx.currentTime + 1.2);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.8);
      osc.connect(gain);
      gain.connect(destination);
      osc.start();
      osc.stop(ctx.currentTime + 1.8);
    });
  }

  private playThunder(ctx: AudioContext, destination: GainNode) {
    const bufferSize = ctx.sampleRate * 1.2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(300, ctx.currentTime);
    filter.frequency.linearRampToValueAtTime(50, ctx.currentTime + 1.2);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 1.2);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(destination);
    noise.start();
    noise.stop(ctx.currentTime + 1.2);
  }

  private playImpact(ctx: AudioContext, destination: GainNode) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(140, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(20, ctx.currentTime + 0.4);
    gain.gain.setValueAtTime(1.0, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc.connect(gain);
    gain.connect(destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.4);
  }

  private playCurse(ctx: AudioContext, destination: GainNode) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(120, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(280, ctx.currentTime + 0.6);
    gain.gain.setValueAtTime(0.6, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.7);
    osc.connect(gain);
    gain.connect(destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.7);
  }

  private playSuspense(ctx: AudioContext, destination: GainNode) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(65, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(75, ctx.currentTime + 1.5);
    gain.gain.setValueAtTime(0.7, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.0);
    osc.connect(gain);
    gain.connect(destination);
    osc.start();
    osc.stop(ctx.currentTime + 2.0);
  }

  private playUrl(url: string, volume: number) {
    try {
      const audio = new Audio(url);
      audio.volume = Math.max(0, Math.min(1, volume));
      audio.play().catch((err) => console.warn("Erro ao tocar áudio URL:", err));
    } catch (err) {
      console.warn("Erro ao instanciar áudio:", err);
    }
  }
}

export const soundSynth = new SoundSynthesizer();

// ── Sons sutis de sistema (dados e turnos) ─────────────────

function playTone(
  ctx: AudioContext,
  freq: number,
  startOffset: number,
  duration: number,
  type: OscillatorType = "sine",
  gainPeak = 0.08
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + startOffset);
  gain.gain.setValueAtTime(0.0001, ctx.currentTime + startOffset);
  gain.gain.exponentialRampToValueAtTime(gainPeak, ctx.currentTime + startOffset + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + startOffset + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(ctx.currentTime + startOffset);
  osc.stop(ctx.currentTime + startOffset + duration + 0.02);
}

/** Som curto de chocalho/clique de dado. */
export function playDiceRollSound() {
  const ctx = soundSynth.getContext();
  if (!ctx) return;
  [0, 0.045, 0.095, 0.15].forEach((offset, i) => {
    playTone(ctx, [240, 310, 270, 350][i], offset, 0.04, "triangle", 0.055);
  });
}

/** Acorde ascendente sutil e heroico para Crítico (20 Natural). */
export function playCriticalSound() {
  const ctx = soundSynth.getContext();
  if (!ctx) return;
  playTone(ctx, 523.25, 0, 0.25, "triangle", 0.08);
  playTone(ctx, 659.25, 0.07, 0.28, "triangle", 0.08);
  playTone(ctx, 783.99, 0.14, 0.35, "sine", 0.09);
  playTone(ctx, 1046.5, 0.21, 0.48, "sine", 0.07);
}

/** Descida grave curta para Falha Crítica (1 Natural). */
export function playFumbleSound() {
  const ctx = soundSynth.getContext();
  if (!ctx) return;
  playTone(ctx, 220, 0, 0.18, "sawtooth", 0.045);
  playTone(ctx, 165, 0.12, 0.32, "triangle", 0.06);
}

/** Sino suave de troca de turno na iniciativa. */
export function playTurnChangeSound() {
  const ctx = soundSynth.getContext();
  if (!ctx) return;
  playTone(ctx, 587.33, 0, 0.18, "sine", 0.06);
  playTone(ctx, 880, 0.09, 0.28, "sine", 0.05);
}
