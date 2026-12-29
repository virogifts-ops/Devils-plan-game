import type{GameModule,HintPayload}from'../../engine/GameModule';
import{mulberry32}from'../../engine/rng';
export interface RulesConfig{length:number}
export type RulesKind='growing-gaps'|'alternating';
export interface RulesState{sequence:number[];answer:number;rule:RulesKind;guess:number|null;attempts:number;phase:'play'|'won'|'lost';parameters?:number[]}
export const MAX_ATTEMPTS=3;
export type RulesAction={type:'GUESS';value:number};
export const rulesRace:GameModule<RulesState,RulesConfig,RulesAction>={
 id:'rules-race',meta:{name:'Secret Sequence',chapter:2,difficulty:7,skills:['induction','logic'],origin:'S1'},
 generate(seed,cfg){
  const rng=mulberry32(seed);
  // Secret Sequence alternates addition and subtraction, or uses increasing gaps.
  // Keep every term and answer positive and at or below 100.
  const length=Math.max(5,cfg.length);
  const growingCandidates:{start:number;growth:number;first:number;terms:number[];answer:number}[]=[];
  for(let first=1;first<=8;first++)for(let gap=1;gap<=3;gap++)for(let growth=1;growth<=2;growth++){
   const terms=[first];
   while(terms.length<length)terms.push(terms[terms.length-1]+gap+growth*(terms.length-1));
   const answer=terms[terms.length-1]+gap+growth*(terms.length-1);
   if(answer<=100)growingCandidates.push({start:gap,growth,first,terms,answer});
  }
  const alternatingCandidates:{first:number;add:number;subtract:number;terms:number[];answer:number}[]=[];
  for(let first=5;first<=20;first++)for(let add=2;add<=7;add++)for(let subtract=1;subtract<=6;subtract++){
   if(add===subtract)continue;
   const terms=[first];
   for(let i=1;i<length;i++)terms.push(terms[i-1]+(i%2===1?add:-subtract));
   const answer=terms[terms.length-1]+(length%2===1?add:-subtract);
   if(terms.every(n=>n>0&&n<=100)&&answer>0&&answer<=100)alternatingCandidates.push({first,add,subtract,terms,answer});
  }
  // Three out of every five seeds use increasing gaps; two use alternating +/−.
  const useAlternating=alternatingCandidates.length>0&&[0,1].includes(Math.abs(seed)%5);
  const rule:RulesKind=useAlternating?'alternating':'growing-gaps';
  const chosen=useAlternating
   ?alternatingCandidates[Math.floor(rng()*alternatingCandidates.length)]
   :growingCandidates[Math.floor(rng()*growingCandidates.length)];
  const sequence=chosen.terms;
  const answer=chosen.answer;
  const parameters=useAlternating
   ?[(chosen as typeof alternatingCandidates[number]).add,(chosen as typeof alternatingCandidates[number]).subtract]
   :[(chosen as typeof growingCandidates[number]).start,(chosen as typeof growingCandidates[number]).growth];
  return{sequence,answer,rule,guess:null,attempts:0,phase:'play',parameters};
 },
 reduce(s,a){if(s.phase!=='play'||!Number.isInteger(a.value))return s;const attempts=a.value===s.answer?s.attempts:s.attempts+1;return{...s,guess:a.value,attempts,phase:a.value===s.answer?'won':attempts>=MAX_ATTEMPTS?'lost':'play'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{
  const gaps=s.sequence.slice(1).map((n,i)=>n-s.sequence[i]);
  const p=s.parameters||[];
  const description=s.rule==='alternating'?'The sequence alternates between +'+p[0]+' and -'+p[1]+'.':'The gaps increase by '+p[1]+' each time, starting at +'+p[0]+'.';
  const nextChange=s.sequence.length%2===1?p[0]:-p[1];
  const answerStep=s.rule==='alternating'?'The next operation is '+(nextChange>0?'+':'')+nextChange+'. Apply it to '+s.sequence[s.sequence.length-1]+'.':'The next gap is +'+(p[0]+p[1]*(s.sequence.length-1))+'. Add it to '+s.sequence[s.sequence.length-1]+'.';
  return tier===1?{tier,type:'nudge',text:'Check whether the gaps alternate between adding one amount and subtracting another, or steadily increase.'}:tier===2?{tier,type:'reveal',cell:[0,s.sequence.length-1],text:s.rule==='alternating'?'The differences are: '+gaps.map(n=>(n>0?'+':'')+n).join(', ')+'. Look for the repeating + then - operations.':'The gaps are: '+gaps.join(', ')+'. Look for the steady increase in the gaps.'}:{tier,type:'solveStep',text:description+' '+answerStep};
 },
 progress:s=>s.phase==='won'?1:0
};
