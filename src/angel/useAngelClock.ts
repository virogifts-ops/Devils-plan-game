import { useEffect, useState, useSyncExternalStore } from 'react';
import { expireAngelClock, getAngel, subscribeAngel } from './angelStore';

const HOUR = 60 * 60;

/** Seconds left on the Angel's Plan campaign clock, ending the campaign when it runs out. */
export function useAngelClock() {
  const angel = useSyncExternalStore(subscribeAngel, getAngel);
  const [secondsLeft, setSecondsLeft] = useState(HOUR);
  useEffect(() => {
    const tick = () => {
      const { campaignDeadline, campaignPausedAt } = getAngel();
      const remaining = campaignDeadline === null ? HOUR : Math.max(0, Math.ceil((campaignDeadline - (campaignPausedAt ?? Date.now())) / 1000));
      setSecondsLeft(remaining);
      if (campaignDeadline !== null && remaining === 0 && !campaignPausedAt) expireAngelClock();
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [angel.campaignDeadline, angel.campaignPausedAt, angel.campaignExpired]);
  return secondsLeft;
}
