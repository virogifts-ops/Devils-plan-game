import { useEffect } from 'react';
import { Avatar } from './art/ShowArt';

const BAR_COUNT = 7;
const BAR_START = 0.55;
const BAR_GAP = 0.09;
const SLAM_AT = BAR_START + BAR_COUNT * BAR_GAP + 0.45;
const TOTAL_MS = 3600;

/** Synthesised prison-door sound. Everything is scheduled on the audio clock, so there are no timers to leak. */
function playSlam(): (() => void) | undefined {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return undefined;
    const ctx = new Ctx();
    void ctx.resume?.();
    const out = ctx.createGain();
    out.gain.value = 0.6;
    out.connect(ctx.destination);
    const t0 = ctx.currentTime + 0.05;
    const noise = (len: number) => {
      const buf = ctx.createBuffer(1, Math.max(1, Math.floor(ctx.sampleRate * len)), ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      return buf;
    };
    const clang = (at: number, volume: number, pitch: number, decay: number) => {
      // metallic partials plus a short noise strike
      [1, 2.76, 5.4, 8.93].forEach((mult, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = i === 0 ? 'triangle' : 'sine';
        osc.frequency.value = pitch * mult;
        g.gain.setValueAtTime(0.0001, at);
        g.gain.exponentialRampToValueAtTime(volume / (i + 1), at + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, at + decay / (i + 1));
        osc.connect(g); g.connect(out);
        osc.start(at); osc.stop(at + decay + 0.05);
      });
      const src = ctx.createBufferSource();
      src.buffer = noise(0.08);
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass'; hp.frequency.value = 2500;
      const g = ctx.createGain();
      g.gain.setValueAtTime(volume, at);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 0.08);
      src.connect(hp); hp.connect(g); g.connect(out);
      src.start(at);
    };
    for (let i = 0; i < BAR_COUNT; i++) clang(t0 + BAR_START + 0.3 + i * BAR_GAP, 0.07, 1500 + i * 70, 0.18);
    // final slam: big clang + low thud
    const slam = t0 + SLAM_AT;
    clang(slam, 0.5, 330, 1.4);
    const thud = ctx.createOscillator();
    const tg = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(110, slam);
    thud.frequency.exponentialRampToValueAtTime(38, slam + 0.35);
    tg.gain.setValueAtTime(0.0001, slam);
    tg.gain.exponentialRampToValueAtTime(0.9, slam + 0.01);
    tg.gain.exponentialRampToValueAtTime(0.0001, slam + 0.5);
    thud.connect(tg); tg.connect(out);
    thud.start(slam); thud.stop(slam + 0.6);
    return () => { try { void ctx.close(); } catch { /* already closed */ } };
  } catch {
    return undefined; // no audio available: the animation still plays
  }
}

export function JailSlam({ variant, skin, onDone }: { variant: number; skin?: number; onDone: () => void }) {
  useEffect(() => {
    const stopAudio = playSlam();
    const timer = window.setTimeout(onDone, TOTAL_MS);
    return () => { window.clearTimeout(timer); stopAudio?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="jail-slam" role="alert" aria-label="You are going to jail" onClick={onDone} style={{ ['--slam-at' as string]: `${SLAM_AT}s` }}>
      <div className="jail-slam-stage">
        <Avatar variant={variant} skin={skin} className="jail-slam-avatar" />
        <div className="jail-slam-bars" aria-hidden="true">
          {Array.from({ length: BAR_COUNT }, (_, i) => (
            <span key={i} style={{ animationDelay: `${BAR_START + i * BAR_GAP}s` }} />
          ))}
          <i className="jail-slam-rail top" /><i className="jail-slam-rail bottom" />
        </div>
      </div>
      <div className="jail-slam-text">BUSTED</div>
      <div className="jail-slam-flash" />
      <div className="jail-slam-skip">TAP TO SKIP</div>
    </div>
  );
}
