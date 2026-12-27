import { useEffect } from 'react';
import { Avatar } from './art/ShowArt';
import { playSound } from './audio';

const BAR_COUNT = 7;
const BAR_START = 0.55;
const BAR_GAP = 0.09;
const SLAM_AT = BAR_START + BAR_COUNT * BAR_GAP + 0.45;
const TOTAL_MS = 3600;

export function JailSlam({ variant, skin, onDone, angel }: { variant: number; skin?: number; onDone: () => void; angel?: boolean }) {
  useEffect(() => {
    const stopAudio = playSound('slam');
    const timer = window.setTimeout(onDone, TOTAL_MS);
    return () => { window.clearTimeout(timer); stopAudio?.(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className={`jail-slam ${angel ? 'angel' : ''}`} role="alert" aria-label="You are going to jail" onClick={onDone} style={{ ['--slam-at' as string]: `${SLAM_AT}s` }}>
      <div className="jail-slam-stage">
        <Avatar own variant={variant} skin={skin} className="jail-slam-avatar" />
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
