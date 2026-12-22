import { mulberry32 } from '../../engine/rng';

export type Weapon = 'dagger' | 'dual' | 'poison' | 'ice' | 'grenade' | 'dynamite';
export const ALL_WEAPONS: Weapon[] = ['dagger', 'dual', 'poison', 'ice', 'grenade', 'dynamite'];
export const WEAPON_INFO: Record<Weapon, { name: string; icon: string; short: string }> = {
  dagger: { name: 'Dagger', icon: '🗡️', short: '3 damage · never runs out' },
  dual: { name: 'Dual Swords', icon: '⚔️', short: '2 damage to any two targets' },
  poison: { name: 'Poison', icon: '☠️', short: '1 now, then 1 a round for 2 rounds' },
  ice: { name: 'Ice', icon: '❄️', short: '3 damage, blocks later hits on that monster this round' },
  grenade: { name: 'Grenade', icon: '💣', short: '6 damage' },
  dynamite: { name: 'Dynamite', icon: '🧨', short: '10 damage at the start of next round' }
};
const POWER: Record<Weapon, number> = { dagger: 3, dual: 2, poison: 1, ice: 3, grenade: 6, dynamite: 10 };

export interface Monster { id: number; name: string; hp: number; max: number; loot: Weapon }
export interface HalloweenState {
  seed: number; difficulty: number; round: number;
  lanes: (Monster | null)[]; reserve: Monster[];
  /** Index 0 is the player; 1 to 3 are the rivals. */
  vp: number[]; hands: Weapon[][];
  poison: { owner: number; monsterId: number; turns: number }[];
  dynamite: { owner: number; monsterId: number }[];
  phase: 'play' | 'won' | 'lost';
  /** Lines describing the round that just resolved, in order. */
  log: string[];
  /** Set the round the alliance ends so the screen can warn once. */
  allianceBroken: boolean;
}
export interface HalloweenAction { weapon: Weapon; targets: number[]; playerTargets?: number[] }

export const PLAYER_NAMES = ['You', 'Rival A', 'Rival B', 'Rival C'];
export const ALLIANCE_ROUND = 4;
/** Victory points the leader loses every round once the alliance has ended. */
export const LEADER_TAX = 1;
const ROSTER: Omit<Monster, 'id' | 'max'>[] = [
  { name: 'The Witch', hp: 5, loot: 'poison' }, { name: 'The Scarecrow', hp: 7, loot: 'ice' },
  { name: 'The Pumpkin King', hp: 9, loot: 'dual' }, { name: 'The Gravekeeper', hp: 6, loot: 'grenade' },
  { name: 'The Headless Rider', hp: 10, loot: 'dynamite' }, { name: 'The Werewolf', hp: 8, loot: 'poison' },
  { name: 'The Wraith', hp: 4, loot: 'ice' }, { name: 'The Demon', hp: 12, loot: 'grenade' },
  { name: 'The Last Monster', hp: 11, loot: 'dynamite' }, { name: 'The Bone Colossus', hp: 13, loot: 'dual' },
  { name: 'The Nightmare', hp: 9, loot: 'poison' }, { name: 'The Hollow King', hp: 14, loot: 'grenade' }
];
const MONSTER_COUNT = 9;

export function generateHalloween(seed: number, difficulty: number): HalloweenState {
  const rng = mulberry32(seed + 1801);
  const order = ROSTER.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const scale = difficulty >= 10 ? 1.2 : difficulty >= 9 ? 1.1 : 1;
  const monsters: Monster[] = order.slice(0, MONSTER_COUNT).map((r, id) => { const hp = Math.ceil(ROSTER[r].hp * scale); return { id, name: ROSTER[r].name, hp, max: hp, loot: ROSTER[r].loot }; });
  return {
    seed, difficulty, round: 1,
    lanes: monsters.slice(0, 3), reserve: monsters.slice(3),
    vp: [8, 8, 8, 8], hands: [0, 1, 2, 3].map(() => ALL_WEAPONS.slice()),
    poison: [], dynamite: [], phase: 'play',
    log: ['Four contestants, nine monsters. Land the final blow to claim a monster\u2019s full HP as victory points.'],
    allianceBroken: false
  };
}

export const aliveLanes = (s: HalloweenState): number[] => s.lanes.map((m, i) => (m ? i : -1)).filter(i => i >= 0);
export const monstersLeft = (s: HalloweenState) => aliveLanes(s).length + s.reserve.length;
export const leaderIndex = (vp: number[]): number => vp.reduce((best, v, i) => (v > vp[best] ? i : best), 0);

/** Dual Swords always require two targets, which may be monsters, rivals, or a mixture. */
export function targetsNeeded(_s: HalloweenState, weapon: Weapon): number {
  return weapon === 'dual' ? 2 : 1;
}
export function validAction(s: HalloweenState, a: HalloweenAction, player = 0): boolean {
  if (s.phase !== 'play') return false;
  if (a.weapon !== 'dagger' && !s.hands[player].includes(a.weapon)) return false;
  const playerTargets = a.playerTargets ?? [];
  const allTargets = [...a.targets.map(t => `m${t}`), ...playerTargets.map(t => `p${t}`)];
  if (allTargets.length !== targetsNeeded(s, a.weapon) || new Set(allTargets).size !== allTargets.length) return false;
  if (playerTargets.length && a.weapon !== 'dagger' && a.weapon !== 'dual') return false;
  return a.targets.every(t => !!s.lanes[t]) && playerTargets.every(t => Number.isInteger(t) && t > 0 && t < PLAYER_NAMES.length && s.vp[t] > 0);
}

/** Rival decision: finish a monster with the cheapest weapon that does it, otherwise chip at the weakest one. */
export function rivalSkill(difficulty: number): number { return difficulty >= 10 ? 0.45 : difficulty >= 9 ? 0.3 : difficulty >= 8 ? 0.15 : 0.1; }
export function rivalChoice(s: HalloweenState, player: number, rng: () => number, skillOverride?: number): HalloweenAction {
  const alive = aliveLanes(s);
  const hand = s.hands[player];
  const skill = skillOverride ?? rivalSkill(s.difficulty);
  const byHp = alive.slice().sort((a, b) => s.lanes[a]!.hp - s.lanes[b]!.hp);
  const usable = (w: Weapon) => w === 'dagger' || hand.includes(w);
  const rivals = [0, 1, 2, 3].filter(i => i !== player && s.vp[i] > 0).sort((a, b) => s.vp[a] - s.vp[b]);
  const playerAttackRoll = rng();
  if (player !== 0 && playerAttackRoll < 0.12 && rivals.length) {
    if (usable('dual') && playerAttackRoll < 0.06) {
      if (rivals.length >= 2) return { weapon: 'dual', targets: [], playerTargets: rivals.slice(0, 2) };
      if (alive.length) return { weapon: 'dual', targets: [byHp[0]], playerTargets: [rivals[0]] };
    }
    return { weapon: 'dagger', targets: [], playerTargets: [rivals[0]] };
  }
  if (rng() < skill) {
    // Best kill: highest-value monster that some single weapon can finish, using the weakest weapon that works.
    const singles = (['dagger', 'ice', 'grenade'] as Weapon[]).filter(usable);
    // Dynamite always goes off before anyone attacks next round, so it is a sure kill on a monster of 7 to 10 HP.
    if (usable('dynamite') && skill > 0.5) {
      const target = byHp.filter(l => s.lanes[l]!.hp >= 7 && s.lanes[l]!.hp <= 10 && !s.dynamite.some(d => d.monsterId === s.lanes[l]!.id)).sort((a, b) => s.lanes[b]!.max - s.lanes[a]!.max)[0];
      if (target !== undefined) return { weapon: 'dynamite', targets: [target] };
    }
    for (const lane of byHp.slice().sort((a, b) => s.lanes[b]!.max - s.lanes[a]!.max)) {
      const need = s.lanes[lane]!.hp;
      const weapon = singles.filter(w => POWER[w] >= need).sort((a, b) => POWER[a] - POWER[b])[0];
      if (weapon) return { weapon, targets: [lane] };
    }
  }
  const roll = rng();
  if (usable('dynamite') && roll < 0.2 && s.dynamite.length < 2) return { weapon: 'dynamite', targets: [byHp[byHp.length - 1]] };
  if (usable('poison') && roll < 0.35) return { weapon: 'poison', targets: [byHp[byHp.length - 1]] };
  if (usable('dual') && alive.length >= 2 && roll < 0.5) return { weapon: 'dual', targets: byHp.slice(0, 2) };
  if (usable('dual') && alive.length === 1 && roll < 0.5) return { weapon: 'dual', targets: [alive[0]] };
  return { weapon: 'dagger', targets: [byHp[0]] };
}

/** Plays one full round: the player's action, three rival actions, then end-of-round effects. */
export function playRound(state: HalloweenState, action: HalloweenAction): HalloweenState {
  if (!validAction(state, action)) return state;
  const s: HalloweenState = {
    ...state, lanes: state.lanes.map(m => (m ? { ...m } : null)), reserve: state.reserve.map(m => ({ ...m })),
    vp: state.vp.slice(), hands: state.hands.map(h => h.slice()), poison: state.poison.map(p => ({ ...p })), dynamite: state.dynamite.map(d => ({ ...d })), log: []
  };
  const rng = mulberry32(state.seed + state.round * 997 + state.vp.reduce((a, b) => a + b, 0) * 31);
  const log = s.log;
  const choices: { player: number; action: HalloweenAction }[] = [{ player: 0, action }];
  for (let p = 1; p < 4; p++) if (aliveLanes(s).length) choices.push({ player: p, action: rivalChoice(s, p, rng) });
  const startVp = s.vp.slice();

  const findLane = (monsterId: number) => s.lanes.findIndex(m => m?.id === monsterId);
  const kill = (lane: number, killer: number, how: string) => {
    const m = s.lanes[lane]!;
    s.vp[killer] += m.max;
    log.push(`${PLAYER_NAMES[killer]} ${how} ${m.name} and wins ${m.max} VP.`);
    if (!s.hands[killer].includes(m.loot) && m.loot !== 'dagger') { s.hands[killer].push(m.loot); log.push(`${PLAYER_NAMES[killer]} takes the ${WEAPON_INFO[m.loot].name} the monster dropped.`); }
    s.poison = s.poison.filter(p => p.monsterId !== m.id);
    s.dynamite = s.dynamite.filter(d => d.monsterId !== m.id);
    s.lanes[lane] = s.reserve.shift() ?? null;
    if (s.lanes[lane]) log.push(`${s.lanes[lane]!.name} enters battlefield ${lane + 1}.`);
  };
  const hit = (lane: number, damage: number, owner: number, how: string) => {
    const m = s.lanes[lane]; if (!m) return;
    const dealt = Math.min(m.hp, damage);
    m.hp -= damage;
    if (m.hp <= 0) kill(lane, owner, how); else log.push(`${PLAYER_NAMES[owner]} ${how} ${m.name} for ${dealt} (${m.hp} HP left).`);
  };

  // Start of round: dynamite planted last round detonates, then poison ticks.
  for (const d of s.dynamite.splice(0)) { const lane = findLane(d.monsterId); if (lane >= 0) hit(lane, 10, d.owner, 'blows up'); }
  for (const p of s.poison.slice()) {
    const lane = findLane(p.monsterId);
    if (lane >= 0) hit(lane, 1, p.owner, 'poisons');
    p.turns--;
  }
  s.poison = s.poison.filter(p => p.turns > 0 && findLane(p.monsterId) >= 0);

  // Weakest players act first, so a trailing player can steal a kill from the leader.
  const frozen = new Set<number>();
  choices.sort((a, b) => startVp[a.player] - startVp[b.player] || a.player - b.player);
  for (const { player, action: act } of choices) {
    if (act.weapon !== 'dagger') s.hands[player].splice(s.hands[player].indexOf(act.weapon), 1);
    const icon = WEAPON_INFO[act.weapon].name;
    for (let t of act.targets) {
      if (!s.lanes[t]) { t = s.lanes.findIndex(Boolean); if (t < 0) break; log.push(`${PLAYER_NAMES[player]}'s target was already gone and the ${icon} lands on another monster.`); }
      if (frozen.has(t)) { log.push(`${PLAYER_NAMES[player]}'s ${icon} bounces off the frozen ${s.lanes[t]!.name}.`); continue; }
      const m = s.lanes[t]!;
      if (act.weapon === 'dynamite') { s.dynamite.push({ owner: player, monsterId: m.id }); log.push(`${PLAYER_NAMES[player]} plants dynamite on ${m.name}.`); continue; }
      if (act.weapon === 'poison') s.poison.push({ owner: player, monsterId: m.id, turns: 2 });
      if (act.weapon === 'ice') frozen.add(t);
      hit(t, POWER[act.weapon], player, act.weapon === 'poison' ? 'poisons' : `hits with the ${icon}`);
    }
    for (const targetPlayer of act.playerTargets ?? []) {
      if (targetPlayer === player || s.vp[targetPlayer] <= 0) continue;
      const damage = POWER[act.weapon];
      s.vp[targetPlayer] = Math.max(0, s.vp[targetPlayer] - damage);
      log.push(`${PLAYER_NAMES[player]} strikes ${PLAYER_NAMES[targetPlayer]} with ${icon} for ${damage} damage (${s.vp[targetPlayer]} VP left).`);
    }
  }

  if (s.round >= ALLIANCE_ROUND) {
    const leader = leaderIndex(s.vp);
    const lost = Math.min(s.vp[leader], LEADER_TAX);
    s.vp[leader] -= lost;
    log.push(`The alliance is over: ${PLAYER_NAMES[leader]} leads, so the others strike for ${lost} VP.`);
  }
  s.allianceBroken = state.allianceBroken || s.round >= ALLIANCE_ROUND;
  s.round = state.round + 1;
  if (s.vp[0] <= 0) { s.phase = 'lost'; log.push('You are out of victory points.'); }
  else if (monstersLeft(s) === 0) {
    s.phase = s.vp[0] > Math.max(...s.vp.slice(1)) ? 'won' : 'lost';
    log.push(s.phase === 'won' ? 'The last monster falls. You finish with the most victory points.' : 'The last monster falls, but a rival has as many points or more.');
  }
  return s;
}

/** A sensible hint: the best finishing weapon if one exists, otherwise chip the weakest monster. */
export function suggestAction(s: HalloweenState): HalloweenAction {
  const rng = mulberry32(s.seed + 5);
  let pick: HalloweenAction = rivalChoice(s, 0, () => 0, 1);
  if (!validAction(s, pick)) pick = rivalChoice(s, 0, rng, 1);
  return validAction(s, pick) ? pick : { weapon: 'dagger', targets: [aliveLanes(s)[0]] };
}
