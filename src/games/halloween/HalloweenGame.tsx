import { useEffect, useMemo, useState } from 'react';
import { ALL_WEAPONS, ALLIANCE_ROUND, LEADER_TAX, PLAYER_NAMES, WEAPON_INFO, generateHalloween, leaderIndex, monstersLeft, playRound, suggestAction, targetsNeeded, validAction } from './index';
import type { HalloweenState, Weapon } from './index';

const MAX_ADVICE = 3;

export function HalloweenGame({ seed, difficulty = 8, onWin, onLose, hintRef }: { seed: number; difficulty?: number; onWin: () => void; onLose?: () => void; hintRef?: { current: ((tier: 1 | 2 | 3) => string) | null } }) {
  const initial = useMemo(() => generateHalloween(seed, difficulty), [seed, difficulty]);
  const [state, setState] = useState<HalloweenState>(initial);
  const [weapon, setWeapon] = useState<Weapon>('dagger');
  const [targets, setTargets] = useState<number[]>([]);
  const [warned, setWarned] = useState(false);
  const [adviceLeft, setAdviceLeft] = useState(MAX_ADVICE);
  const [advice, setAdvice] = useState<{ weapon: Weapon; targets: number[] } | null>(null);
  const [fx, setFx] = useState<number[]>([]);

  const over = state.phase !== 'play';
  if (hintRef) hintRef.current = tier => {
    if (over) return 'The match is over.';
    const a = suggestAction(state);
    const names = a.targets.map(t => state.lanes[t]?.name ?? 'a monster').join(' and ');
    const reason = a.weapon === 'dynamite' ? 'Dynamite explodes before anyone can attack next round, so the kill is yours.' : a.weapon === 'dagger' ? 'Chip the weakest monster so you can finish it first.' : 'It is strong enough to finish the monster before a rival can.';
    return tier === 1 ? `Best weapon this round: ${WEAPON_INFO[a.weapon].name}. ${reason}` : `Use the ${WEAPON_INFO[a.weapon].name} on ${names}. ${reason}`;
  };
  const need = targetsNeeded(state, weapon);
  const ready = validAction(state, { weapon, targets });
  const leader = leaderIndex(state.vp);
  const showWarning = state.allianceBroken && !warned;

  useEffect(() => { if (state.phase === 'won') onWin(); else if (state.phase === 'lost') onLose?.(); }, [state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  function chooseWeapon(w: Weapon) {
    setWeapon(w); setAdvice(null);
    setTargets(old => old.slice(0, targetsNeeded(state, w)));
  }
  function tapMonster(lane: number) {
    if (over || !state.lanes[lane]) return;
    setAdvice(null);
    setTargets(old => {
      if (old.includes(lane)) return old.filter(x => x !== lane);
      return need === 1 ? [lane] : old.length < need ? [...old, lane] : [old[1], lane];
    });
  }
  function lockIn() {
    if (!ready) return;
    setFx(targets);
    const next = playRound(state, { weapon, targets });
    window.setTimeout(() => setFx([]), 600);
    setState(next);
    setTargets([]); setAdvice(null);
    const hand = next.hands[0];
    if (weapon !== 'dagger' && !hand.includes(weapon)) setWeapon('dagger');
  }
  function askAdvice() {
    if (adviceLeft <= 0 || over) return;
    const a = suggestAction(state);
    setAdviceLeft(n => n - 1); setAdvice(a); setWeapon(a.weapon); setTargets(a.targets);
  }

  return <>
    <div className="hw-bar">
      <span>ROUND <b>{state.round}</b></span>
      <span><b>{monstersLeft(state)}</b> MONSTERS LEFT</span>
      <span className={state.round >= ALLIANCE_ROUND ? 'hw-hot' : ''}>{state.round >= ALLIANCE_ROUND ? 'ALLIANCE OVER' : `ALLIANCE ENDS R${ALLIANCE_ROUND}`}</span>
    </div>

    <div className="hw-scores">
      {PLAYER_NAMES.map((n, i) => <div key={n} className={`hw-score${i === 0 ? ' me' : ''}${i === leader && state.vp[i] > 0 ? ' lead' : ''}`}><small>{i === leader ? '♛ ' : ''}{n.toUpperCase()}</small><strong>{state.vp[i]}</strong></div>)}
    </div>

    <div className="hw-field">
      {state.lanes.map((m, i) => {
        const picked = targets.indexOf(i);
        const poisoned = m && state.poison.some(p => p.monsterId === m.id);
        const bomb = m && state.dynamite.some(d => d.monsterId === m.id);
        return <button key={i} className={`hw-monster${picked >= 0 ? ' picked' : ''}${fx.includes(i) ? ' hit' : ''}${!m ? ' gone' : ''}`} disabled={!m || over} onClick={() => tapMonster(i)} aria-pressed={picked >= 0}>
          {m ? <>
            <span className="hw-face">👹</span>
            <strong>{m.name.replace('The ', '')}</strong>
            <div className="hw-hp"><i style={{ width: `${Math.max(0, m.hp / m.max * 100)}%` }} /></div>
            <small>{m.hp}/{m.max} HP</small>
            <small className="hw-prize">WORTH {m.max} VP</small>
            <span className="hw-tags">{poisoned && <em>☠️</em>}{bomb && <em>🧨</em>}<em title="drops">{WEAPON_INFO[m.loot].icon}</em></span>
            {picked >= 0 && need === 2 && <span className="hw-pick">{picked + 1}</span>}
          </> : <small>CLEARED</small>}
        </button>;
      })}
    </div>

    {!over && <>
      <p className="hw-step">1 · PICK A WEAPON</p>
      <div className="hw-hand">
        {ALL_WEAPONS.map(w => {
          const have = w === 'dagger' || state.hands[0].includes(w);
          return <button key={w} disabled={!have} className={`hw-weapon${weapon === w ? ' on' : ''}${advice?.weapon === w ? ' advised' : ''}`} onClick={() => chooseWeapon(w)} aria-pressed={weapon === w}><b>{WEAPON_INFO[w].icon} {WEAPON_INFO[w].name}</b><small>{WEAPON_INFO[w].short}</small></button>;
        })}
      </div>
      <p className="hw-step">2 · TAP {need === 2 ? 'TWO MONSTERS' : 'A MONSTER'} {targets.length}/{need}</p>
      <button className="primary-button full" disabled={!ready} onClick={lockIn}>{ready ? `ATTACK WITH ${WEAPON_INFO[weapon].name.toUpperCase()}` : 'CHOOSE A TARGET'}</button>
      <button className="subtle-button hw-advice" disabled={adviceLeft <= 0} onClick={askAdvice}>SUGGEST A MOVE · {adviceLeft} LEFT</button>
    </>}

    {over && <div className={`hw-result ${state.phase}`}><strong>{state.phase === 'won' ? 'YOU WIN THE MATCH' : 'YOU LOSE THE MATCH'}</strong><span>Final points: you {state.vp[0]}, best rival {Math.max(...state.vp.slice(1))}.</span></div>}

    <div className="hw-log"><b>LAST ROUND</b>{state.log.map((l, i) => <p key={i}>{l}</p>)}</div>

    <details className="hw-rules"><summary>HOW THIS WORKS</summary>
      <p>You and three rivals each pick one attack per round, and all four resolve together. The player with the fewest points strikes first.</p>
      <p>Whoever lands the final blow on a monster wins its full HP as victory points. Finish the monsters with more points than every rival.</p>
      <p>Dagger never runs out. Every other weapon is one use, but killing a monster gives you the weapon it carries back. From round {ALLIANCE_ROUND}, the leader loses {LEADER_TAX} VP a round, so being in front is costly until the end.</p>
      <p>Dynamite explodes at the start of the next round, before anyone attacks, so it is a sure kill on a monster of 7–10 HP.</p>
    </details>

    {showWarning && <div className="hw-modal" role="dialog" aria-modal="true"><div><h2>THE ALLIANCE IS OVER</h2><p>From now on, whoever leads on points loses {LEADER_TAX} VP every round. Stay close behind the leader and take the last kills.</p><button className="primary-button full" onClick={() => setWarned(true)}>UNDERSTOOD</button></div></div>}
  </>;
}
