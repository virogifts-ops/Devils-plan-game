import { useEffect, useState, useSyncExternalStore } from 'react';
import { CAMPAIGN_TIME_SEC } from '../engine/campaign-clock';
import { expireAngelClock, getAngel, subscribeAngel } from './angelStore';

/** Seconds left on the Angel's Plan campaign clock, ending the campaign when it runs out. */
export function useAngelClock() {
  const angel = useSyncExternalStore(subscribeAngel, getAngel);
  const [secondsLeft, setSecondsLeft] = useState(CAMPAIGN_TIME_SEC);
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState !== 'visible') return;
      const { campaignDeadline, campaignPausedAt } = getAngel();
      const remaining = campaignDeadline === null ? CAMPAIGN_TIME_SEC : Math.max(0, Math.ceil((campaignDeadline - (campaignPausedAt ?? Date.now())) / 1000));
      setSecondsLeft(remaining);
      if (campaignDeadline !== null && remaining === 0 && !campaignPausedAt) expireAngelClock();
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [angel.campaignDeadline, angel.campaignPausedAt, angel.campaignExpired]);
  return secondsLeft;
}
