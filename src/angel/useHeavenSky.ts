import { useEffect } from 'react';
import './heaven-sky.css';

const SKY = '#fffdf6';
let holders = 0;
let night = '#080b0a';

/** Turns the phone's own strip above the app cream while a heavenly screen is showing. */
export function useHeavenSky(active: boolean) {
  useEffect(() => {
    if (!active) return;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (holders++ === 0) {
      night = meta?.getAttribute('content') || night;
      meta?.setAttribute('content', SKY);
      document.documentElement.classList.add('heaven-sky');
    }
    return () => {
      if (--holders > 0) return;
      meta?.setAttribute('content', night);
      document.documentElement.classList.remove('heaven-sky');
    };
  }, [active]);
}
