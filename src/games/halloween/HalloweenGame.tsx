import { useEffect, useMemo, useState } from 'react';
import { ALL_WEAPONS, ALLIANCE_ROUND, LEADER_TAX, PLAYER_NAMES, WEAPON_INFO, generateHalloween, leaderIndex, monstersLeft, playRound, suggestAction, targetsNeeded, validAction } from './index';
import type { HalloweenState, Weapon } from './index';

const MAX_ADVICE = 3;

export function HalloweenGame({ seed, difficulty = 8, onWin, onLose, hintRef }: { seed: number; difficulty?: number; onWin: () => void; onLose?: () => void; hintRef?: { current: ((tier: 1 | 2 | 3) => string) | null } }) {
  const initial = useMemo(() => generateHalloween(seed, difficulty), [seed, difficulty]);
  const [state, setState] = useState<HalloweenState>(initial);
  const [weapon, setWeapon] = useState<Weapon>('dagger');
  const [targets, setTargets] = useState<number[]>([]);
  const [playerTargets, setPlayerTargets] = useState<number[]>([]);
  const [warned, setWarned] = useState(false);
  const [adviceLeft, setAdviceLeft] = useState(MAX_ADVICE);
  const [advice, setAdvice] = useState<{ weapon: Weapon; targets: number[] } | null>(null);
  const [fx, setFx] = useState<number[]>([]);

  const over = state.phase !== 'play';
  if (hintRef) hintRef.current = tier => {
    if (over) return 'The match is over.';
    const a = suggestAction(state);
    const names = [...a.targets.map(t => state.lanes[t]?.name ?? 'a monster'), ...(a.playerTargets ?? []).map(p => PLAYER_NAMES[p])].join(' and ');
    const reason = a.weapon === 'dynamite' ? 'Dynamite explodes before anyone can attack next round, so the kill is yours.' : a.weapon === 'dagger' ? 'Chip the weakest monster so you can finish it first.' : 'It is strong enough to finish the monster before a rival can.';
    const firstTarget=a.targets[0]!==undefined?(state.lanes[a.targets[0]]?.name??'the selected monster'):a.playerTargets?.[0]!==undefined?PLAYER_NAMES[a.playerTargets[0]]:'the current threat';
    return tier === 1 ? `Best weapon this round: ${WEAPON_INFO[a.weapon].name}. ${reason}` : `The first target to consider is ${firstTarget}. Check the monster's remaining health and whether the round requires another target before locking in.`;
  };
  const need = targetsNeeded(state, weapon);
  const ready = validAction(state, { weapon, targets, playerTargets });
  const leader = leaderIndex(state.vp);
  const showWarning = state.allianceBroken && !warned;

  useEffect(() => { if (state.phase === 'won') onWin(); else if (state.phase === 'lost') onLose?.(); }, [state.phase]); // eslint-disable-line react-hooks/exhaustive-deps

  function chooseWeapon(w: Weapon) {
    setWeapon(w); setAdvice(null);
    setTargets(old => old.slice(0, targetsNeeded(state, w)));
    setPlayerTargets(old => old.slice(0, Math.max(0, targetsNeeded(state, w) - targets.length)));
  }
  function tapMonster(lane: number) {
    if (over || !state.lanes[lane]) return;
    setAdvice(null);
    if (targets.includes(lane)) { setTargets(old => old.filter(x => x !== lane)); return; }
    if (targets.length + playerTargets.length >= need) {
      if (targets.length) setTargets(old => [...old.slice(1), lane]);
      else { setPlayerTargets(old => old.slice(1)); setTargets([lane]); }
    } else setTargets(old => [...old, lane]);
  }
  function lockIn() {
    if (!ready) return;
    setFx(targets);
    const next = playRound(state, { weapon, targets, playerTargets });
    window.setTimeout(() => setFx([]), 600);
    setState(next);
    setTargets([]); setPlayerTargets([]); setAdvice(null);
    const hand = next.hands[0];
    if (weapon !== 'dagger' && !hand.includes(weapon)) setWeapon('dagger');
  }
  function askAdvice() {
    if (adviceLeft <= 0 || over) return;
    const a = suggestAction(state);
    setAdviceLeft(n => n - 1); setAdvice(a); setWeapon(a.weapon); setTargets(a.targets); setPlayerTargets(a.playerTargets ?? []);
  }

  return <>
    <div className="hw-bar">
      <span>ROUND <b>{state.round}</b></span>
      <span><b>{monstersLeft(state)}</b> MONSTERS LEFT</span>
      <span className={state.round >= ALLIANCE_ROUND ? 'hw-hot' : ''}>{state.round >= ALLIANCE_ROUND ? 'ALLIANCE OVER' : `ALLIANCE ENDS R${ALLIANCE_ROUND}`}</span>
    </div>

    <div className="hw-scores">
      {PLAYER_NAMES.map((n, i) => <button type="button" key={n} disabled={i === 0 || over || (weapon !== 'dagger' && weapon !== 'dual') || state.vp[i] <= 0} onClick={() => { setAdvice(null); if (playerTargets.includes(i)) { setPlayerTargets(old => old.filter(x => x !== i)); return; } if (targets.length + playerTargets.length >= need) { if (playerTargets.length) setPlayerTargets(old => [...old.slice(1), i]); else setTargets(old => old.slice(1)); } else setPlayerTargets(old => [...old, i]); }} className={`hw-score${i === 0 ? ' me' : ''}${i === leader && state.vp[i] > 0 ? ' lead' : ''}${playerTargets.includes(i) ? ' picked' : ''}`} aria-pressed={playerTargets.includes(i)} style={{font: 'inherit', cursor: i === 0 || (weapon !== 'dagger' && weapon !== 'dual') ? 'default' : 'pointer', outline: playerTargets.includes(i) ? '2px solid #d7b86d' : undefined}}><small>{i === leader ? '♛ ' : ''}{n.toUpperCase()}</small><strong>{state.vp[i]}</strong></button>)}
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
      <p className="hw-step">2 · CHOOSE {need === 2 ? 'TWO TARGETS' : 'A TARGET'} {targets.length + playerTargets.length}/{need}</p>
      {(weapon === 'dagger' || weapon === 'dual') && <p className="instruction">You can target rival player cards as well as monsters. Dual Swords can split the two hits between any combination of rivals and monsters.</p>}
      <button className="primary-button full" disabled={!ready} onClick={lockIn}>{ready ? `ATTACK WITH ${WEAPON_INFO[weapon].name.toUpperCase()}` : 'CHOOSE A TARGET'}</button>
      <button className="subtle-button hw-advice" disabled={adviceLeft <= 0} onClick={askAdvice}>SUGGEST A MOVE · {adviceLeft} LEFT</button>
    </>}

    {over && <div className={`hw-result ${state.phase}`}><strong>{state.phase === 'won' ? 'YOU WIN THE MATCH' : 'YOU LOSE THE MATCH'}</strong><span>Final points: you {state.vp[0]}, best rival {Math.max(...state.vp.slice(1))}.</span></div>}

    <div className="hw-log"><b>LAST ROUND</b>{state.log.map((l, i) => <p key={i}>{l}</p>)}</div>

    <details className="hw-rules"><summary>HOW THIS WORKS</summary>
      <p>You and three rivals each pick one attack per round, and all four resolve together. The player with the fewest points strikes first.</p>
      <p>Whoever lands the final blow on a monster wins its full HP as victory points. Finish the monsters with more points than every rival.</p>
      <p>Dagger never runs out. Dagger deals 3 damage to one monster or rival. Dual Swords deal 2 damage to each of two targets, and can hit rivals, monsters, or one of each. Every other weapon is one use, but killing a monster gives you the weapon it carries back. From round {ALLIANCE_ROUND}, the leader loses {LEADER_TAX} VP a round.</p>
      <p>Dynamite explodes at the start of the next round, before anyone attacks, so it is a sure kill on a monster of 7–10 HP.</p>
    </details>

    {showWarning && <div className="hw-modal" role="dialog" aria-modal="true"><div><h2>THE ALLIANCE IS OVER</h2><p>From now on, whoever leads on points loses {LEADER_TAX} VP every round. Stay close behind the leader and take the last kills.</p><button className="primary-button full" onClick={() => setWarned(true)}>UNDERSTOOD</button></div></div>}
  </>;
}
