import { useEffect, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import openingVideo from './assets/opening-king.mp4';
import openingPoster from './assets/opening-king-poster.webp';

// Seconds after the first tap at which each beat lands. CSS delays use the same numbers.
const T_EYEBROW = 0.6;
const T_TITLE = 1.6;
const T_SOLO = 3.0;
const T_LINE = 4.2;
const T_BUTTON = 5.6;

const EMBERS = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 53 + 11) % 100,
  size: 2 + ((i * 7) % 4),
  delay: ((i * 37) % 90) / 10,
  duration: 7 + ((i * 13) % 60) / 10,
  drift: ((i * 29) % 40) - 20
}));

/** Low drone, a boom on the title and a soft chime on the button. Synthesised, so there are no audio files. */
function startMusic(): (() => void) | undefined {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctx) return undefined;
    const ctx = new Ctx();
    void ctx.resume?.();
    const master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ctx.destination);
    const t0 = ctx.currentTime + 0.05;

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(160, t0);
    lp.frequency.linearRampToValueAtTime(700, t0 + T_TITLE);
    lp.frequency.linearRampToValueAtTime(380, t0 + 9);
    const drone = ctx.createGain();
    drone.gain.setValueAtTime(0.0001, t0);
    drone.gain.exponentialRampToValueAtTime(0.22, t0 + T_TITLE);
    drone.gain.linearRampToValueAtTime(0.12, t0 + 9);
    lp.connect(drone); drone.connect(master);
    [55, 55.6, 82.4].forEach(freq => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;
      osc.connect(lp);
      osc.start(t0);
    });

    // title boom
    const boomAt = t0 + T_TITLE;
    const boom = ctx.createOscillator();
    const bg = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(95, boomAt);
    boom.frequency.exponentialRampToValueAtTime(32, boomAt + 0.7);
    bg.gain.setValueAtTime(0.0001, boomAt);
    bg.gain.exponentialRampToValueAtTime(0.95, boomAt + 0.02);
    bg.gain.exponentialRampToValueAtTime(0.0001, boomAt + 1.4);
    boom.connect(bg); bg.connect(master);
    boom.start(boomAt); boom.stop(boomAt + 1.5);
    const len = Math.floor(ctx.sampleRate * 0.9);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
    const rumble = ctx.createBufferSource();
    rumble.buffer = buf;
    const rf = ctx.createBiquadFilter();
    rf.type = 'lowpass'; rf.frequency.value = 420;
    const rg = ctx.createGain();
    rg.gain.value = 0.55;
    rumble.connect(rf); rf.connect(rg); rg.connect(master);
    rumble.start(boomAt);

    // chime as the button appears
    [659.25, 987.77].forEach((freq, i) => {
      const at = t0 + T_BUTTON + i * 0.12;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.12, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, at + 1.6);
      osc.connect(g); g.connect(master);
      osc.start(at); osc.stop(at + 1.7);
    });

    return () => {
      try {
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0.0001, ctx.currentTime + 0.4);
        window.setTimeout(() => { try { void ctx.close(); } catch { /* already closed */ } }, 500);
      } catch { /* audio already gone */ }
    };
  } catch {
    return undefined; // no audio: the visuals still play
  }
}

export function OpeningSequence({ onDone }: { onDone: () => void }) {
  const [started, setStarted] = useState(false);
  const [buttonReady, setButtonReady] = useState(false);
  const stopMusic = useRef<(() => void) | undefined>(undefined);
  const finished = useRef(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (!started) return;
    stopMusic.current = startMusic();
    const timer = window.setTimeout(() => setButtonReady(true), T_BUTTON * 1000);
    return () => window.clearTimeout(timer);
  }, [started]);
  useEffect(() => () => { stopMusic.current?.(); }, []);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    stopMusic.current?.();
    setLeaving(true);
    window.setTimeout(onDone, 650);
  };

  return (
    <main className={`opening ${started ? 'opening-started' : ''} ${leaving ? 'opening-leaving' : ''}`} aria-label="The Devil's Plan — Solo">
      <video className="opening-video" src={openingVideo} poster={openingPoster} autoPlay muted loop playsInline preload="auto" aria-hidden="true" />
      <div className="opening-vignette" aria-hidden="true" /><div className="opening-dim" aria-hidden="true" />
      <div className="opening-embers" aria-hidden="true">
        {EMBERS.map((e, i) => (
          <span key={i} style={{ left: `${e.left}%`, width: e.size, height: e.size, animationDelay: `${e.delay}s`, animationDuration: `${e.duration}s`, ['--drift' as string]: `${e.drift}px` }} />
        ))}
      </div>
      {!started ? (
        <button className="opening-tap" onClick={() => setStarted(true)} aria-label="Touch to enter">
          <span>TOUCH TO ENTER</span>
        </button>
      ) : (
        <>
          <div className="opening-copy">
            <div className="opening-eyebrow" style={{ animationDelay: `${T_EYEBROW}s` }}>A TEST OF INTELLIGENCE</div>
            <h1 className="opening-title" style={{ animationDelay: `${T_TITLE}s` }}>THE DEVIL’S<br /><em>PLAN</em></h1>
            <div className="opening-solo" style={{ animationDelay: `${T_SOLO}s` }}>SOLO</div>
            <p className="opening-line" style={{ animationDelay: `${T_LINE}s` }}>Fifty trials. Thirty minutes on the clock. Every puzzle has a solution — not every solution is obvious.</p>
            <button className="primary-button opening-enter" style={{ visibility: buttonReady ? "visible" : "hidden" }} disabled={!buttonReady} onClick={finish}>ENTER THE GAME <ArrowRight size={16} /></button>
            <span className="opening-foot" style={{ animationDelay: `${T_BUTTON}s` }}>YOUR PROGRESS IS SAVED ON THIS DEVICE</span>
          </div>
          <button className="opening-skip" onClick={finish}>SKIP</button>
        </>
      )}
    </main>
  );
}
