type SoundName = 'tap' | 'correct' | 'wrong' | 'win' | 'lose' | 'life-lost' | 'hint' | 'tick' | 'heartbeat' | 'clink' | 'slam';
type SafeGet = (key: string) => string | null;
type SafeSet = (key: string, value: string) => void;
const STORAGE_KEY = 'devils-plan-sound-enabled';
let read: SafeGet = key => { try { return localStorage.getItem(key); } catch { return null; } };
let write: SafeSet = (key, value) => { try { localStorage.setItem(key, value); } catch { /* unavailable */ } };
let enabled = read(STORAGE_KEY) !== '0';
let context: AudioContext | null = null;
export function configureAudioStorage(safeGet: SafeGet, safeSet: SafeSet): void { read = safeGet; write = safeSet; enabled = read(STORAGE_KEY) !== '0'; }
export function getAudioEnabled(): boolean { return enabled; }
export function setAudioEnabled(value: boolean): void { enabled = value; try { write(STORAGE_KEY, value ? '1' : '0'); } catch { /* unavailable */ } }
function getContext(): AudioContext | null {
  try {
    if (typeof window === 'undefined') return null;
    const Ctor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    if (!context || context.state === 'closed') context = new Ctor();
    if (context.state === 'suspended') void context.resume().catch(() => undefined);
    return context;
  } catch { return null; }
}
export function playSound(name: SoundName): (() => void) | undefined {
  if (!enabled) return undefined;
  try {
    const ctx = getContext(); if (!ctx) return undefined;
    const bus = ctx.createGain(); bus.gain.value = name === 'slam' ? 0.42 : 0.16; bus.connect(ctx.destination);
    const start = ctx.currentTime + 0.035;
    let pending = 0;
    const releaseBus = () => { pending -= 1; if (pending <= 0) { try { bus.disconnect(); } catch { /* already disconnected */ } } };
    const tone = (hz: number, offset: number, duration: number, volume = 0.3, type: OscillatorType = 'sine', endHz?: number) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain(); osc.type = type; osc.frequency.setValueAtTime(hz, start + offset);
      if (endHz) osc.frequency.exponentialRampToValueAtTime(Math.max(1, endHz), start + offset + duration);
      gain.gain.setValueAtTime(0.0001, start + offset); gain.gain.exponentialRampToValueAtTime(volume, start + offset + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + duration); osc.connect(gain); gain.connect(bus); pending += 1; osc.onended = releaseBus; osc.start(start + offset); osc.stop(start + offset + duration + 0.03);
    };
    const noise = (offset: number, duration: number, volume: number) => {
      const buffer = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * duration)), ctx.sampleRate), data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter(), gain = ctx.createGain(); source.buffer = buffer; filter.type = 'lowpass'; filter.frequency.value = 2200;
      gain.gain.setValueAtTime(volume, start + offset); gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + duration);
      source.connect(filter); filter.connect(gain); gain.connect(bus); pending += 1; source.onended = releaseBus; source.start(start + offset); source.stop(start + offset + duration + 0.02);
    };
    switch (name) {
      case 'tap': tone(720, 0, 0.045, 0.12, 'triangle'); break;
      case 'correct': tone(660, 0, 0.12, 0.22); tone(990, 0.105, 0.18, 0.2); break;
      case 'wrong': tone(240, 0, 0.19, 0.24, 'sawtooth', 115); break;
      case 'win': [523, 659, 784, 1047].forEach((hz, i) => tone(hz, i * 0.13, 0.38, 0.2)); break;
      case 'lose': tone(330, 0, 0.34, 0.24, 'triangle', 82); tone(110, 0.22, 0.5, 0.2); break;
      case 'life-lost': tone(520, 0, 0.12, 0.22, 'triangle', 180); noise(0.035, 0.18, 0.11); break;
      case 'hint': tone(880, 0, 0.08, 0.16); tone(1175, 0.09, 0.18, 0.15); break;
      case 'tick': tone(1050, 0, 0.035, 0.1, 'square'); break;
      case 'heartbeat': tone(68, 0, 0.16, 0.34, 'sine', 48); tone(58, 0.22, 0.18, 0.28, 'sine', 42); break;
      case 'clink': tone(1450, 0, 0.24, 0.2); tone(2120, 0.015, 0.16, 0.09); break;
      case 'slam': for (let i = 0; i < 7; i++) tone(1500 + i * 70, 0.45 + i * 0.09, 0.16, 0.12, 'triangle'); noise(1.6, 0.34, 0.55); tone(330, 1.6, 1.1, 0.5, 'triangle', 52); tone(110, 1.6, 0.55, 0.55, 'sine', 38); break;
    }
    return () => { try { bus.gain.cancelScheduledValues(ctx.currentTime); bus.gain.setTargetAtTime(0, ctx.currentTime, 0.012); } catch { /* already stopped */ } };
  } catch { return undefined; }
}
