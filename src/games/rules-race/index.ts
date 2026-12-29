import type{GameModule,HintPayload}from'../../engine/GameModule';
import{mulberry32}from'../../engine/rng';
export interface RulesConfig{length:number}
export type RulesKind='alternating'|'doubling'|'fibonacci'|'squares'|'growing';
export interface RulesState{sequence:number[];answer:number;rule:RulesKind;guess:number|null;attempts:number;phase:'play'|'won'|'lost'}
export const MAX_ATTEMPTS=3;
export type RulesAction={type:'GUESS';value:number};
export const rulesRace:GameModule<RulesState,RulesConfig,RulesAction>={
 id:'rules-race',meta:{name:'Secret Sequence',chapter:2,difficulty:6,skills:['induction','logic'],origin:'S1'},
 generate(seed,cfg){
  const rng=mulberry32(seed);
  // Kept deliberately approachable: five small patterns, small numbers, and always five terms shown.
  const kinds:RulesKind[]=['alternating','doubling','fibonacci','squares','growing'];
  const rule=kinds[Math.floor(rng()*kinds.length)];
  const pick=(n:number)=>1+Math.floor(rng()*n);
  const length=Math.max(5,cfg.length);
  let next:(terms:number[])=>number;
  const sequence:number[]=[];
  if(rule==='alternating'){
   const x=1+pick(3),y=x+1+pick(2);
   sequence.push(pick(5));next=t=>t[t.length-1]+(t.length%2===1?x:y);
  }else if(rule==='doubling'){
   const add=pick(3)-1;
   sequence.push(pick(4));next=t=>t[t.length-1]*2+add;
  }else if(rule==='fibonacci'){
   const first=pick(3);
   sequence.push(first,first+pick(3));next=t=>t[t.length-1]+t[t.length-2];
  }else if(rule==='squares'){
   const extra=pick(4)-1;
   sequence.push(1+extra);next=t=>(t.length+1)**2+extra;
  }else{
   const gap=1+pick(3),grow=pick(2);
   sequence.push(pick(5));next=t=>t[t.length-1]+gap+(t.length-1)*grow;
  }
  while(sequence.length<length)sequence.push(next(sequence));
  const answer=next(sequence);
  return{sequence,answer,rule,guess:null,attempts:0,phase:'play'};
 },
 reduce(s,a){if(s.phase!=='play'||!Number.isInteger(a.value))return s;const attempts=a.value===s.answer?s.attempts:s.attempts+1;return{...s,guess:a.value,attempts,phase:a.value===s.answer?'won':attempts>=MAX_ATTEMPTS?'lost':'play'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{return tier===1?{tier,type:'nudge',text:`The first gap is ${s.sequence[1]-s.sequence[0]}. Compare it with the next gap before deciding whether the sequence uses constant or changing steps.`}:tier===2?{tier,type:'reveal',cell:[0,s.sequence.length-1],text:'The gaps between the terms are: '+s.sequence.slice(1).map((n,i)=>n-s.sequence[i]).join(', ')+'. Look for a pattern in those gaps or how each term is produced from the previous one.'}:{tier,type:'solveStep',text:`The gaps begin ${s.sequence.slice(1,3).map((n,i)=>n-s.sequence[i]).join(' and ')}. Use the same relationship to work out the next gap.`};},
 progress:s=>s.phase==='won'?1:0
};