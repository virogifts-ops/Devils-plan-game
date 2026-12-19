import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';
export interface HigherLowerConfig { rounds:number; }
export interface HigherLowerState { values:number[]; targetRounds:number; round:number; correct:number; last:{right:boolean;next:number}|null; phase:'play'|'won'|'lost'; }
export type HigherLowerAction={type:'GUESS';direction:'higher'|'lower'};
export const higherOrLower:GameModule<HigherLowerState,HigherLowerConfig,HigherLowerAction>={
 id:'higher-or-lower',meta:{name:'Higher or Lower',chapter:1,difficulty:2,skills:['probability','logic'],origin:'New'},
 generate(seed,cfg){const rng=mulberry32(seed);const values=Array.from({length:13},(_,i)=>i+1);for(let i=values.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[values[i],values[j]]=[values[j],values[i]];}return{values,targetRounds:cfg.rounds,round:0,correct:0,last:null,phase:'play'};},
 reduce(s,a){if(s.phase!=='play'||s.round>=s.targetRounds)return s;const current=s.values[s.round],next=s.values[s.round+1];const right=a.direction==='higher'?next>current:next<current;const round=s.round+1;const correct=s.correct+(right?1:0);return{...s,round,correct,last:{right,next},phase:!right?'lost':round===s.targetRounds?'won':'play'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{const a=s.values[s.round],b=s.values[s.round+1];return tier===1?{tier,type:'nudge',text:'Consider the number range still available above and below the current value.'}:tier===2?{tier,type:'reveal',cell:[0,0],text:`The next value is ${b}.`}:{tier,type:'solveStep',text:`Choose ${b>a?'higher':'lower'} for this round.`};},
 progress:s=>s.round/s.targetRounds
};