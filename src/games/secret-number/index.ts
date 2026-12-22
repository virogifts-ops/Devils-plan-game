import type{GameModule,HintPayload}from'../../engine/GameModule';import{mulberry32}from'../../engine/rng';
export interface SecretNumberConfig{min:number;max:number;maxGuesses:number}
export interface NumberGuess{value:number;feedback:'higher'|'lower'|'correct';wasLie:boolean}
export interface SecretNumberState{target:number;min:number;max:number;maxGuesses:number;guesses:NumberGuess[];lieAt:number;extraGuessesUsed:boolean;phase:'play'|'won'|'lost'}
export type SecretNumberAction={type:'GUESS';value:number}|{type:'ADD_GUESSES';amount:10};
export const secretNumber:GameModule<SecretNumberState,SecretNumberConfig,SecretNumberAction>={
 id:'secret-number',meta:{name:'Secret Number',chapter:2,difficulty:5,skills:['deduction','probability'],origin:'S1'},
 generate(seed,cfg){const rng=mulberry32(seed);const eligible=Array.from({length:cfg.max-cfg.min+1},(_,i)=>cfg.min+i).filter(n=>n%10!==0);const target=eligible[Math.floor(rng()*eligible.length)];return{target,min:cfg.min,max:cfg.max,maxGuesses:cfg.maxGuesses,guesses:[],lieAt:Math.floor(rng()*Math.min(4,cfg.maxGuesses)),extraGuessesUsed:false,phase:'play'};},
 reduce(s,a){if(s.phase!=='play')return s;if(a.type==='ADD_GUESSES')return s.extraGuessesUsed?s:{...s,maxGuesses:s.maxGuesses+a.amount,extraGuessesUsed:true};if(!Number.isInteger(a.value)||a.value<s.min||a.value>s.max)return s;const actual=a.value===s.target?'correct':a.value<s.target?'higher':'lower';const index=s.guesses.length;const wasLie=index===s.lieAt&&actual!=='correct';const feedback:'higher'|'lower'|'correct'=wasLie?(actual==='higher'?'lower':'higher'):actual;const guesses=[...s.guesses,{value:a.value,feedback,wasLie}];return{...s,guesses,phase:actual==='correct'?'won':guesses.length>=s.maxGuesses?'lost':'play'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{const mid=Math.floor((s.min+s.max)/2);const half=s.target<=mid?'lower':'upper';return tier===1?{tier,type:'nudge',text:`The secret number is in the ${half} half of ${s.min}–${s.max}. Remember one answer so far may have been a lie.`}:tier===2?{tier,type:'reveal',cell:[0,0],text:`The secret number is between ${Math.max(s.min,s.target-4)} and ${Math.min(s.max,s.target+4)}.`}:{tier,type:'solveStep',text:`The secret number is ${s.target}.`};},
 progress:s=>s.guesses.length/s.maxGuesses
};