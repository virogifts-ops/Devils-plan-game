import type{GameModule,HintPayload}from'../../engine/GameModule';
import{mulberry32}from'../../engine/rng';
export interface RulesConfig{length:number}
export type RulesKind='adding'|'subtracting'|'doubling'|'alternating'|'growing-gaps';
export interface RulesState{sequence:number[];answer:number;rule:RulesKind;guess:number|null;attempts:number;phase:'play'|'won'|'lost';parameters?:number[]}
export const MAX_ATTEMPTS=3;
export type RulesAction={type:'GUESS';value:number};
export const rulesRace:GameModule<RulesState,RulesConfig,RulesAction>={
 id:'rules-race',meta:{name:'Secret Sequence',chapter:2,difficulty:7,skills:['induction','logic'],origin:'S1'},
 generate(seed,cfg){
  const rng=mulberry32(seed);
  // A fair level-13 challenge: several recognisable rule families, including
  // changing gaps, without relying on Fibonacci or square-number knowledge.
  // Keep straightforward constant-step puzzles in the mix, but make them less common.
  // Most rounds now use a small repeating or gradually changing pattern instead.
  const kinds:RulesKind[]=['adding','subtracting','doubling','alternating','alternating','growing-gaps','growing-gaps'];
  const rule=kinds[Math.floor(rng()*kinds.length)];
  const pick=(n:number)=>1+Math.floor(rng()*n);
  const length=Math.max(5,cfg.length);
  const sequence:number[]=[];
  const parameters:number[]=[];
  let next:(terms:number[])=>number;
  if(rule==='adding'){
   const step=pick(8)+1;parameters.push(step);
   sequence.push(pick(12));
   next=t=>t[t.length-1]+step;
  }else if(rule==='subtracting'){
   const step=pick(5)+2;parameters.push(step);
   sequence.push(45+pick(20)+step*(length+1));
   next=t=>t[t.length-1]-step;
  }else if(rule==='doubling'){
   const factor=2;parameters.push(factor);
   sequence.push(pick(5));
   next=t=>t[t.length-1]*factor;
  }else if(rule==='alternating'){
   const first=pick(8)+1,second=pick(8)+1;
   parameters.push(first,second);
   sequence.push(8+pick(12));
   next=t=>t[t.length-1]+(t.length%2===1?first:second);
  }else{
   const start=pick(4)+1,growth=pick(3)+1;
   parameters.push(start,growth);
   sequence.push(pick(10));
   next=t=>t[t.length-1]+start+growth*(t.length-1);
  }
  while(sequence.length<length)sequence.push(next(sequence));
  const answer=next(sequence);
  return{sequence,answer,rule,guess:null,attempts:0,phase:'play',parameters};
 },
 reduce(s,a){if(s.phase!=='play'||!Number.isInteger(a.value))return s;const attempts=a.value===s.answer?s.attempts:s.attempts+1;return{...s,guess:a.value,attempts,phase:a.value===s.answer?'won':attempts>=MAX_ATTEMPTS?'lost':'play'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{
  const gaps=s.sequence.slice(1).map((n,i)=>n-s.sequence[i]);
  const p=s.parameters||[];
  const description=s.rule==='adding'?'The same amount is added each time: '+p[0]+'.':s.rule==='subtracting'?'The same amount is subtracted each time: '+p[0]+'.':s.rule==='doubling'?'Each number is double the one before it.':s.rule==='alternating'?'The gaps alternate between +'+p[0]+' and +'+p[1]+'.':'The gaps increase by '+p[1]+' each time, starting at +'+p[0]+'.';
  const answerStep=s.rule==='doubling'?'Multiply '+s.sequence[s.sequence.length-1]+' by 2.':s.rule==='alternating'?'The next gap is +'+p[s.sequence.length%2===1?0:1]+'. Add it to '+s.sequence[s.sequence.length-1]+'.':s.rule==='growing-gaps'?'The next gap is +'+(p[0]+p[1]*(s.sequence.length-1))+'. Add it to '+s.sequence[s.sequence.length-1]+'.':s.rule==='adding'?'Add '+p[0]+' to '+s.sequence[s.sequence.length-1]+'.':'Subtract '+p[0]+' from '+s.sequence[s.sequence.length-1]+'.';
  return tier===1?{tier,type:'nudge',text:'Compare the gaps between neighbouring numbers. Are they staying the same, alternating, steadily increasing, or multiplying?'}:tier===2?{tier,type:'reveal',cell:[0,s.sequence.length-1],text:'The gaps are: '+gaps.join(', ')+'. Look for a repeating pair or a steady change in the gaps.'}:{tier,type:'solveStep',text:description+' '+answerStep};
 },
 progress:s=>s.phase==='won'?1:0
};
