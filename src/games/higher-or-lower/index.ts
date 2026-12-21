import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';
export interface HigherLowerConfig { rounds:number; }
export interface HigherLowerState {
 values:number[]; targetRounds:number; round:number; correct:number;
 last:{right:boolean;direction:'higher'|'lower';current:number;drawn:number;result:'higher'|'lower'|'same'}|null;
 phase:'play'|'won'|'lost';
}
export type HigherLowerAction={type:'GUESS';direction:'higher'|'lower'};
export const higherOrLower:GameModule<HigherLowerState,HigherLowerConfig,HigherLowerAction>={
 id:'higher-or-lower',meta:{name:'Higher or Lower',chapter:1,difficulty:2,skills:['probability','logic'],origin:'New'},
 generate(seed,cfg){const rng=mulberry32(seed);const values=Array.from({length:13},(_,i)=>i+1);for(let i=values.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[values[i],values[j]]=[values[j],values[i]];}return{values,targetRounds:cfg.rounds,round:0,correct:0,last:null,phase:'play'};},
 reduce(s,a){if(s.phase!=='play'||s.round>=s.targetRounds)return s;const current=s.values[s.round],drawn=s.values[s.round+1],result=drawn>current?'higher':drawn<current?'lower':'same',right=result===a.direction;const round=s.round+1,correct=s.correct+(right?1:0);return{...s,round,correct,last:{right,direction:a.direction,current,drawn,result},phase:round===s.targetRounds?(correct>=s.targetRounds-1?'won':'lost'):'play'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{const current=s.values[s.round];const remaining=s.values.slice(s.round+1);const above=remaining.filter(n=>n>current).length,below=remaining.filter(n=>n<current).length;return tier===1?{tier,type:'nudge',text:'Look at the current card. Higher means the next card is a larger number; lower means it is a smaller number. The deck has no duplicate numbers.'}:tier===2?{tier,type:'reveal',cell:[0,0],text:`There are ${above} possible higher cards and ${below} possible lower cards among the unseen cards.`}:{tier,type:'solveStep',text:above===below?'The unseen cards are evenly split above and below.':`The more likely direction before the reveal is ${above>below?'HIGHER':'LOWER'}.`};},
 progress:s=>s.round/s.targetRounds
};
