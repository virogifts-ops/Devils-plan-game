import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';
export interface HigherLowerConfig { rounds:number; }
export interface HigherLowerState { values:number[]; targetRounds:number; round:number; correct:number; wrong:number; last:{right:boolean;direction:'higher'|'lower';above:number;below:number}|null; phase:'play'|'won'|'lost'; }
export type HigherLowerAction={type:'GUESS';direction:'higher'|'lower'};
function odds(s:HigherLowerState){const current=s.values[Math.min(s.round,s.values.length-1)];const remaining=s.values.slice(s.round+1);return{current,above:remaining.filter(n=>n>current).length,below:remaining.filter(n=>n<current).length};}
export const higherOrLower:GameModule<HigherLowerState,HigherLowerConfig,HigherLowerAction>={
 id:'higher-or-lower',meta:{name:'Higher or Lower',chapter:1,difficulty:2,skills:['probability','logic'],origin:'New'},
 generate(seed,cfg){const rng=mulberry32(seed);const values=Array.from({length:13},(_,i)=>i+1);for(let i=values.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[values[i],values[j]]=[values[j],values[i]];}return{values,targetRounds:cfg.rounds,round:0,correct:0,wrong:0,last:null,phase:'play'};},
 reduce(s,a){if(s.phase!=='play'||s.round>=s.targetRounds)return s;const {above,below}=odds(s);const right=above===below||(a.direction==='higher'?above>below:below>above);const round=s.round+1;const correct=s.correct+(right?1:0);const wrong=s.wrong+(right?0:1);return{...s,round,correct,wrong,last:{right,direction:a.direction,above,below},phase:wrong>=3?'lost':round===s.targetRounds?(correct>=s.targetRounds-2?'won':'lost'):'play'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{const {above,below}=odds(s);return tier===1?{tier,type:'nudge',text:`Count the unseen numbers above and below the current number. Higher: ${above}; lower: ${below}.`}:tier===2?{tier,type:'reveal',cell:[0,0],text:above===below?'The odds are equal, so either direction is mathematically valid.':`The more likely direction is ${above>below?'HIGHER':'LOWER'} (${Math.max(above,below)} possibilities versus ${Math.min(above,below)}).`}:{tier,type:'solveStep',text:above===below?'Choose either direction — the odds are equal.':`Choose ${above>below?'HIGHER':'LOWER'}; it has more remaining possibilities.`};},
 progress:s=>s.round/s.targetRounds
};
