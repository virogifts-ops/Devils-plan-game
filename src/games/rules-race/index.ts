import type{GameModule,HintPayload}from'../../engine/GameModule';
import{mulberry32}from'../../engine/rng';
export interface RulesConfig{length:number}
export type RulesKind='quadratic'|'alternating'|'multiplyAdd'|'fibonacci'|'squares'|'cubes'|'differences'|'primeGaps';
export interface RulesState{sequence:number[];answer:number;rule:RulesKind;guess:number|null;attempts:number;phase:'play'|'won'|'lost'}
export const MAX_ATTEMPTS=3;
export type RulesAction={type:'GUESS';value:number};
const isPrime=(n:number)=>{if(n<2)return false;for(let i=2;i*i<=n;i++)if(n%i===0)return false;return true;};
export const rulesRace:GameModule<RulesState,RulesConfig,RulesAction>={
 id:'rules-race',meta:{name:'Secret Sequence',chapter:2,difficulty:6,skills:['induction','logic'],origin:'S1'},
 generate(seed,cfg){
  const rng=mulberry32(seed);
  const kinds:RulesKind[]=['quadratic','alternating','multiplyAdd','fibonacci','squares','cubes','differences','primeGaps'];
  const rule=kinds[Math.floor(rng()*kinds.length)];
  const start=Math.floor(rng()*5)+2;
  const a=Math.floor(rng()*4)+2;
  const b=Math.floor(rng()*4)+2;
  const length=Math.max(4,cfg.length);
  const sequence:number[]=[];
  let answer=0;
  if(rule==='quadratic'){
   const firstGap=a+b;
   for(let i=0;i<length;i++)sequence.push(i===0?start:sequence[i-1]+firstGap+(i-1)*a);
   answer=sequence[length-1]+firstGap+(length-1)*a;
  }else if(rule==='alternating'){
   const x=a,y=b+4;
   for(let i=0;i<length;i++)sequence.push(i===0?start:sequence[i-1]+(i%2===1?x:y));
   answer=sequence[length-1]+(length%2===0?y:x);
  }else if(rule==='multiplyAdd'){
   const multiplier=2+(Math.floor(rng()*2));
   const add=b;
   for(let i=0;i<length;i++)sequence.push(i===0?start:sequence[i-1]*multiplier+add);
   answer=sequence[length-1]*multiplier+add;
  }else if(rule==='fibonacci'){
   sequence.push(start,start+b);
   while(sequence.length<length)sequence.push(sequence[sequence.length-1]+sequence[sequence.length-2]);
   answer=sequence[length-1]+sequence[length-2];
  }else if(rule==='squares'){
   const offset=Math.floor(rng()*5)+1;
   for(let i=0;i<length;i++)sequence.push((i+offset)*(i+offset)+start);
   const n=length+offset;
   answer=n*n+start;
  }else if(rule==='cubes'){
   const offset=Math.floor(rng()*3)+1;
   for(let i=0;i<length;i++)sequence.push(Math.pow(i+offset,3)+start);
   answer=Math.pow(length+offset,3)+start;
  }else if(rule==='differences'){
   let value=start,gap=a;
   for(let i=0;i<length;i++){sequence.push(value);value+=gap;gap+=b+(i%2);}
   answer=value;
  }else{
   const primes:number[]=[];let n=start;
   while(primes.length<length+1){if(isPrime(n))primes.push(n);n++;}
   for(let i=0;i<length;i++)sequence.push(primes[i]*b);
   answer=primes[length]*b;
  }
  return{sequence,answer,rule,guess:null,attempts:0,phase:'play'};
 },
 reduce(s,a){if(s.phase!=='play'||!Number.isInteger(a.value))return s;const attempts=a.value===s.answer?s.attempts:s.attempts+1;return{...s,guess:a.value,attempts,phase:a.value===s.answer?'won':attempts>=MAX_ATTEMPTS?'lost':'play'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{return tier===1?{tier,type:'nudge',text:'Start by writing down the gaps between each pair of numbers. If they are not constant, inspect how the gaps change. Also check for alternating steps or a relationship between consecutive terms.'}:tier===2?{tier,type:'reveal',cell:[0,s.sequence.length-1],text:'The gaps between the terms are: '+s.sequence.slice(1).map((n,i)=>n-s.sequence[i]).join(', ')+'. Look for a pattern in those gaps or how each term is produced from the previous one.'}:{tier,type:'solveStep',text:`The gaps begin ${s.sequence.slice(1,3).map((n,i)=>n-s.sequence[i]).join(' and ')}. Use the same relationship to work out the next gap.`};},
 progress:s=>s.phase==='won'?1:0
};