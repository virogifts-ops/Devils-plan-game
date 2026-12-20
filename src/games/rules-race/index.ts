import type{GameModule,HintPayload}from'../../engine/GameModule';
import{mulberry32}from'../../engine/rng';
export interface RulesConfig{length:number}
export type RulesKind='add'|'multiply'|'squares'|'alternating'|'fibonacci';
export interface RulesState{sequence:number[];answer:number;rule:RulesKind;guess:number|null;attempts:number;phase:'play'|'won'|'lost'}
export const MAX_ATTEMPTS=3;
export type RulesAction={type:'GUESS';value:number};
export const rulesRace:GameModule<RulesState,RulesConfig,RulesAction>={
 id:'rules-race',meta:{name:'Rules Race',chapter:2,difficulty:5,skills:['induction','logic'],origin:'S1'},
 generate(seed,cfg){const rng=mulberry32(seed);const kinds:RulesKind[]=['add','multiply','squares','alternating','fibonacci'];const rule=kinds[Math.floor(rng()*kinds.length)];const start=Math.floor(rng()*4)+2;const sequence:number[]=[];
 for(let i=0;i<cfg.length;i++){if(rule==='fibonacci')sequence.push(i<2?(i===0?start:start+1):sequence[i-1]+sequence[i-2]);else if(rule==='alternating')sequence.push(i===0?start:sequence[i-1]+(i%2===1?2:5));else if(rule==='add')sequence.push(start+i*3);else if(rule==='multiply')sequence.push(start*Math.pow(2,i));else sequence.push((start+i)*(start+i));}
 const answer=rule==='fibonacci'?sequence[sequence.length-1]+sequence[sequence.length-2]:rule==='alternating'?sequence[sequence.length-1]+(cfg.length%2===1?2:5):rule==='add'?start+cfg.length*3:rule==='multiply'?start*Math.pow(2,cfg.length):(start+cfg.length)*(start+cfg.length);
 return{sequence,answer,rule,guess:null,attempts:0,phase:'play'};},
 reduce(s,a){if(s.phase!=='play'||!Number.isInteger(a.value))return s;const attempts=a.value===s.answer?s.attempts:s.attempts+1;return{...s,guess:a.value,attempts,phase:a.value===s.answer?'won':attempts>=MAX_ATTEMPTS?'lost':'play'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{return tier===1?{tier,type:'nudge',text:'Do not assume the gaps stay constant. Check first differences, then second differences, and test whether the sequence uses two interleaved rules.'}:tier===2?{tier,type:'reveal',cell:[0,s.sequence.length-1],text:'Compare the last two terms: '+s.sequence.slice(-2).join(' and ')+'. Check whether the next term depends on both, or on an alternating step.'}:{tier,type:'solveStep',text:'The next term is '+s.answer+'.'};},
 progress:s=>s.phase==='won'?1:0
};