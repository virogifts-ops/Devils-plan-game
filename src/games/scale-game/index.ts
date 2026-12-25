import type{GameModule,HintPayload}from'../../engine/GameModule';import{mulberry32}from'../../engine/rng';
export interface ScaleConfig{coinCount:number;maxWeighings:number}
export interface Weighing{left:number[];right:number[];result:'left'|'right'|'balance'}
export interface ScaleState{coinCount:number;oddCoin:number;weights:number[];maxWeighings:number;weighings:Weighing[];phase:'play'|'won'|'lost'}
export type ScaleAction={type:'WEIGH';left:number[];right:number[]}|{type:'IDENTIFY';coin:number};
export const scaleGame:GameModule<ScaleState,ScaleConfig,ScaleAction>={
 id:'scale-game',meta:{name:'Scales of Truth',chapter:2,difficulty:4,skills:['logic','deduction'],origin:'S1'},
 generate(seed,cfg){const rng=mulberry32(seed);const oddCoin=Math.floor(rng()*cfg.coinCount);const weights=Array(cfg.coinCount).fill(1);weights[oddCoin]=2;return{coinCount:cfg.coinCount,oddCoin,weights,maxWeighings:cfg.maxWeighings,weighings:[],phase:'play'};},
 reduce(s,a){if(s.phase!=='play')return s;if(a.type==='WEIGH'){if(s.weighings.length>=s.maxWeighings||a.left.length===0||a.left.length!==a.right.length)return s;const all=[...a.left,...a.right];if(new Set(all).size!==all.length||all.some(i=>i<0||i>=s.coinCount))return s;const left=a.left.reduce((sum,i)=>sum+s.weights[i],0),right=a.right.reduce((sum,i)=>sum+s.weights[i],0);const result=left>right?'left':right>left?'right':'balance';return{...s,weighings:[...s.weighings,{left:[...a.left],right:[...a.right],result}]};}return{...s,phase:a.coin===s.oddCoin?'won':'lost'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{const k=Math.max(1,Math.floor(s.coinCount/3));const group=Math.floor(s.oddCoin/k);const lo=Math.min(group,2)*k+1,hi=group>=2?s.coinCount:(group+1)*k;return tier===1?{tier,type:'nudge',text:`Weigh coins 1–${k} against coins ${k+1}–${2*k}. If the pans balance, the odd coin is in ${2*k+1}–${s.coinCount}; otherwise it is in the heavier pan. The odd coin is heavier.`}:tier===2?{tier,type:'reveal',cell:[0,s.oddCoin],text:`The odd coin is one of coins ${lo}–${hi}. Weigh two equal groups from inside that range to narrow it down.`}:{tier,type:'solveStep',text:'The odd coin is heavier, never lighter. Use the result of your last weighing to choose two remaining candidates for your final comparison.'};},
 progress:s=>Math.min(1,s.weighings.length/s.maxWeighings)
};