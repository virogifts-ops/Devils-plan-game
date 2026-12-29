import type{GameModule,HintPayload}from'../../engine/GameModule';
import{mulberry32}from'../../engine/rng';
export interface RulesConfig{length:number}
export type RulesKind='adding'|'subtracting'|'doubling';
export interface RulesState{sequence:number[];answer:number;rule:RulesKind;guess:number|null;attempts:number;phase:'play'|'won'|'lost'}
export const MAX_ATTEMPTS=3;
export type RulesAction={type:'GUESS';value:number};
export const rulesRace:GameModule<RulesState,RulesConfig,RulesAction>={
 id:'rules-race',meta:{name:'Secret Sequence',chapter:2,difficulty:6,skills:['induction','logic'],origin:'S1'},
 generate(seed,cfg){
  const rng=mulberry32(seed);
  // Level 13 uses one clear rule at a time: a fixed step up/down, or doubling.
  // No alternating, Fibonacci, square-number, or changing-gap patterns.
  const kinds:RulesKind[]=['adding','subtracting','doubling'];
  const rule=kinds[Math.floor(rng()*kinds.length)];
  const pick=(n:number)=>1+Math.floor(rng()*n);
  const length=Math.max(5,cfg.length);
  const sequence:number[]=[];
  let next:(terms:number[])=>number;
  if(rule==='adding'){
   const step=pick(6)+1;
   sequence.push(pick(8));
   next=t=>t[t.length-1]+step;
  }else if(rule==='subtracting'){
   const step=pick(4)+1;
   sequence.push(30+pick(15)+step*(length+1));
   next=t=>t[t.length-1]-step;
  }else{
   sequence.push(pick(4));
   next=t=>t[t.length-1]*2;
  }
  while(sequence.length<length)sequence.push(next(sequence));
  const answer=next(sequence);
  return{sequence,answer,rule,guess:null,attempts:0,phase:'play'};
 },
 reduce(s,a){if(s.phase!=='play'||!Number.isInteger(a.value))return s;const attempts=a.value===s.answer?s.attempts:s.attempts+1;return{...s,guess:a.value,attempts,phase:a.value===s.answer?'won':attempts>=MAX_ATTEMPTS?'lost':'play'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{
  const gaps=s.sequence.slice(1).map((n,i)=>n-s.sequence[i]);
  return tier===1?{tier,type:'nudge',text:'Check the gap between each pair of neighbouring numbers. Is the same amount being added or taken away each time, or is each number being doubled?'}:tier===2?{tier,type:'reveal',cell:[0,s.sequence.length-1],text:'The gaps between the shown numbers are: '+gaps.join(', ')+'. If they are equal, repeat that step. If each number doubles, multiply the last number by 2.'}:{tier,type:'solveStep',text:s.rule==='adding'?'The same amount is added each time: '+gaps[0]+'. Add '+gaps[0]+' to the final number.':s.rule==='subtracting'?'The same amount is taken away each time: '+Math.abs(gaps[0])+'. Subtract '+Math.abs(gaps[0])+' from the final number.':'Each number is double the one before it. Multiply '+s.sequence[s.sequence.length-1]+' by 2.'};
 },
 progress:s=>s.phase==='won'?1:0
};
