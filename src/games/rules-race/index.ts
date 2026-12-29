import type{GameModule,HintPayload}from'../../engine/GameModule';
import{mulberry32}from'../../engine/rng';
export interface RulesConfig{length:number}
export type RulesKind='adding'|'subtracting'|'doubling'|'alternating'|'growing-gaps'|'multiply-add';
export interface RulesState{sequence:number[];answer:number;rule:RulesKind;guess:number|null;attempts:number;phase:'play'|'won'|'lost';parameters?:number[]}
export const MAX_ATTEMPTS=3;
export type RulesAction={type:'GUESS';value:number};
export const rulesRace:GameModule<RulesState,RulesConfig,RulesAction>={
 id:'rules-race',meta:{name:'Secret Sequence',chapter:2,difficulty:7,skills:['induction','logic'],origin:'S1'},
 generate(seed,cfg){
  const rng=mulberry32(seed);
  // Secret Sequence must always increase, and every displayed term and answer
  // must stay at or below 100. Multiplication patterns are deliberately short
  // so they cannot grow into oversized numbers.
  const length=Math.max(5,cfg.length);
  const growingCandidates:{start:number;growth:number;first:number;terms:number[];answer:number}[]=[];
  for(let first=1;first<=8;first++)for(let gap=1;gap<=3;gap++)for(let growth=1;growth<=2;growth++){
   const terms=[first];
   while(terms.length<length)terms.push(terms[terms.length-1]+gap+growth*(terms.length-1));
   const answer=terms[terms.length-1]+gap+growth*(terms.length-1);
   if(answer<=100)growingCandidates.push({start:gap,growth,first,terms,answer});
  }
  const multiplyCandidates:{multiplier:number;offset:number;first:number;terms:number[];answer:number}[]=[];
  for(let multiplier=2;multiplier<=5;multiplier++)for(let offset=1;offset<=2;offset++)for(let first=1;first<=5;first++){
   const termCount=Math.min(length,5);
   const terms=[first];
   while(terms.length<termCount)terms.push(multiplier*terms[terms.length-1]+offset);
   const answer=multiplier*terms[terms.length-1]+offset;
   if(answer<=100)multiplyCandidates.push({multiplier,offset,first,terms,answer});
  }
  const useMultiply=multiplyCandidates.length>0&&rng()<0.5;
  const chosen=useMultiply
   ?multiplyCandidates[Math.floor(rng()*multiplyCandidates.length)]
   :growingCandidates[Math.floor(rng()*growingCandidates.length)];
  const rule:RulesKind=useMultiply?'multiply-add':'growing-gaps';
  const sequence=chosen.terms;
  const answer=chosen.answer;
  const parameters=useMultiply
   ?[(chosen as typeof multiplyCandidates[number]).multiplier,(chosen as typeof multiplyCandidates[number]).offset]
   :[(chosen as typeof growingCandidates[number]).start,(chosen as typeof growingCandidates[number]).growth];
  return{sequence,answer,rule,guess:null,attempts:0,phase:'play',parameters};
 },
 reduce(s,a){if(s.phase!=='play'||!Number.isInteger(a.value))return s;const attempts=a.value===s.answer?s.attempts:s.attempts+1;return{...s,guess:a.value,attempts,phase:a.value===s.answer?'won':attempts>=MAX_ATTEMPTS?'lost':'play'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{
  const gaps=s.sequence.slice(1).map((n,i)=>n-s.sequence[i]);
  const p=s.parameters||[];
  const description=s.rule==='adding'?'The same amount is added each time: '+p[0]+'.':s.rule==='subtracting'?'The same amount is subtracted each time: '+p[0]+'.':s.rule==='doubling'?'Each number is double the one before it.':s.rule==='alternating'?'The gaps alternate between +'+p[0]+' and +'+p[1]+'.':s.rule==='multiply-add'?'Multiply each number by '+p[0]+' and add '+p[1]+'.':'The gaps increase by '+p[1]+' each time, starting at +'+p[0]+'.';
  const answerStep=s.rule==='multiply-add'?'Calculate ('+p[0]+' × '+s.sequence[s.sequence.length-1]+') + '+p[1]+'.':s.rule==='doubling'?'Multiply '+s.sequence[s.sequence.length-1]+' by 2.':s.rule==='alternating'?'The next gap is +'+p[s.sequence.length%2===1?0:1]+'. Add it to '+s.sequence[s.sequence.length-1]+'.':s.rule==='growing-gaps'?'The next gap is +'+(p[0]+p[1]*(s.sequence.length-1))+'. Add it to '+s.sequence[s.sequence.length-1]+'.':s.rule==='adding'?'Add '+p[0]+' to '+s.sequence[s.sequence.length-1]+'.':'Subtract '+p[0]+' from '+s.sequence[s.sequence.length-1]+'.';
  return tier===1?{tier,type:'nudge',text:'Compare the gaps between neighbouring numbers. Are they staying the same, alternating, steadily increasing, or multiplying?'}:tier===2?{tier,type:'reveal',cell:[0,s.sequence.length-1],text:'The gaps are: '+gaps.join(', ')+'. Look for a repeating pair or a steady change in the gaps.'}:{tier,type:'solveStep',text:description+' '+answerStep};
 },
 progress:s=>s.phase==='won'?1:0
};
