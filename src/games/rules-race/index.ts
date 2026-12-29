import type{GameModule,HintPayload}from'../../engine/GameModule';
import{mulberry32}from'../../engine/rng';
export interface RulesConfig{length:number}
export type RulesKind='growing-gaps'|'linear';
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
  const linearCandidates:{coefficient:number;offset:number;terms:number[];answer:number}[]=[];
  for(let coefficient=2;coefficient<=5;coefficient++)for(let offset=1;offset<=2;offset++){
   const terms=Array.from({length},(_,i)=>coefficient*(i+1)+offset);
   const answer=coefficient*(length+1)+offset;
   if(terms.every(n=>n<=100)&&answer<=100)linearCandidates.push({coefficient,offset,terms,answer});
  }
  // Rotate families by seed rather than flipping a coin: four out of every five
  // generated puzzles are linear a*n+x, with one increasing-gap puzzle.
  // Restart seeds advance by a fixed odd stride, so this rotation cannot stick
  // on one family across consecutive replays.
  const useLinear=linearCandidates.length>0&&(Math.abs(seed)%5)!==0;
  const rule:RulesKind=useLinear?'linear':'growing-gaps';
  const chosen=useLinear
   ?linearCandidates[Math.floor(rng()*linearCandidates.length)]
   :growingCandidates[Math.floor(rng()*growingCandidates.length)];
  const sequence=chosen.terms;
  const answer=chosen.answer;
  const parameters=useLinear
   ?[(chosen as typeof linearCandidates[number]).coefficient,(chosen as typeof linearCandidates[number]).offset]
   :[(chosen as typeof growingCandidates[number]).start,(chosen as typeof growingCandidates[number]).growth];
  return{sequence,answer,rule,guess:null,attempts:0,phase:'play',parameters};
 },
 reduce(s,a){if(s.phase!=='play'||!Number.isInteger(a.value))return s;const attempts=a.value===s.answer?s.attempts:s.attempts+1;return{...s,guess:a.value,attempts,phase:a.value===s.answer?'won':attempts>=MAX_ATTEMPTS?'lost':'play'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{
  const gaps=s.sequence.slice(1).map((n,i)=>n-s.sequence[i]);
  const p=s.parameters||[];
  const description=s.rule==='linear'?'The term formula is '+p[0]+'n + '+p[1]+', where n is the term position.':'The gaps increase by '+p[1]+' each time, starting at +'+p[0]+'.';
  const answerStep=s.rule==='linear'?'Use the next term position, n = '+(s.sequence.length+1)+', in the formula.':'The next gap is +'+(p[0]+p[1]*(s.sequence.length-1))+'. Add it to '+s.sequence[s.sequence.length-1]+'.';
  return tier===1?{tier,type:'nudge',text:'Check whether the terms follow a formula using the term position n, or whether the gaps themselves increase.'}:tier===2?{tier,type:'reveal',cell:[0,s.sequence.length-1],text:s.rule==='linear'?'The gaps are constant: '+gaps.join(', ')+'. Find the formula a*n+x.':'The gaps are: '+gaps.join(', ')+'. Look for the steady increase in the gaps.'}:{tier,type:'solveStep',text:description+' '+answerStep};
 },
 progress:s=>s.phase==='won'?1:0
};
