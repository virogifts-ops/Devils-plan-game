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
 hint(s,tier):HintPayload{const {above,below,current}=odds(s);if(above===0||below===0)return{tier,type:'nudge',text:'The current card is at one edge of the unseen range. Check the remaining values before choosing a direction; the hint will not decide it for you.'};return tier===1?{tier,type:'nudge',text:`There are ${above} unseen numbers above the current card. Count the ones below it separately before comparing.`}:tier===2?{tier,type:'reveal',cell:[0,0],text:`The nearest unseen number below the current card is ${s.values.slice(s.round+1).filter(n=>n<current).sort((a,b)=>b-a)[0]??'not present'}. Compare its distance with the nearest number above.`}:{tier,type:'solveStep',text:`The nearest unseen number above the current card is ${s.values.slice(s.round+1).filter(n=>n>current).sort((a,b)=>a-b)[0]??'not present'}. Compare its distance with the nearest number below.`};},
 progress:s=>s.round/s.targetRounds
};
