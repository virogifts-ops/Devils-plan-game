// The Angel's Plan is over when the last life goes: the campaign starts again from Trial 1.
import { useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import { playSound } from '../audio';
import { ANGEL_LIVES, restartAngelCampaign } from './angelStore';
import { switchCampaign } from './AngelLayer';
import './angel-theme.css';

export function AngelGameOver() {
  useEffect(() => { playSound('lose'); }, []);
  return <main className="app-shell angel-theme angel-prison"><div className="intro-overlay" role="dialog" aria-modal="true" aria-labelledby="angel-over-title"><section className="intro-panel angel-over">
    <div className="angel-over-sky" aria-hidden="true"><span className="angel-over-halo" />{Array.from({ length: 6 }, (_, i) => <i key={i} style={{ left: `${8 + i * 17}%`, animationDelay: `${i * .45}s` }}>🪶</i>)}</div>
    <div className="eyebrow">THE ANGEL’S PLAN — SOLO · CAMPAIGN TERMINATED</div>
    <h2 id="angel-over-title">GAME<br /><em>OVER.</em></h2>
    <p>Your final life is gone and the light has faded. Your Angel’s Plan stars are cleared; you begin again from Trial 1 with {ANGEL_LIVES} lives. The Devil’s Plan is not touched.</p>
    <button className="primary-button full" onClick={restartAngelCampaign}>BEGIN AGAIN <ArrowRight size={15} /></button>
    <button className="subtle-button" onClick={() => switchCampaign('devil')}>RETURN TO THE DEVIL’S PLAN</button>
  </section></div></main>;
}
