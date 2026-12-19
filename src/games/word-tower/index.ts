import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';
export interface WordTowerConfig { word: string; }
export interface WordTowerState { answer: string; letters: string[]; chosen: number[]; wrongTries: number; phase:'play'|'won'; }
export type WordTowerAction = {type:'PICK';index:number}|{type:'UNDO'}|{type:'CLEAR'}|{type:'SUBMIT'};
export const wordTower:GameModule<WordTowerState,WordTowerConfig,WordTowerAction>={
 id:'word-tower',meta:{name:'Word Tower',chapter:1,difficulty:2,skills:['language','logic'],origin:'S1'},
 generate(seed,cfg){const rng=mulberry32(seed);const letters=cfg.word.toUpperCase().split('');for(let i=letters.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[letters[i],letters[j]]=[letters[j],letters[i]];}if(letters.join('')===cfg.word.toUpperCase())letters.push(letters.shift()!);return {answer:cfg.word.toUpperCase(),letters,chosen:[],wrongTries:0,phase:'play'};},
 reduce(s,a){if(s.phase==='won')return s;if(a.type==='PICK'&&a.index>=0&&a.index<s.letters.length&&!s.chosen.includes(a.index))return {...s,chosen:[...s.chosen,a.index]};if(a.type==='UNDO')return {...s,chosen:s.chosen.slice(0,-1)};if(a.type==='CLEAR')return {...s,chosen:[]};if(a.type==='SUBMIT'&&s.chosen.length===s.answer.length){if(s.chosen.map(i=>s.letters[i]).join('')===s.answer)return {...s,phase:'won'};return {...s,chosen:[],wrongTries:s.wrongTries+1};}return s;},
 isWon:s=>s.phase==='won',isLost:()=>false,
 hint(s,tier):HintPayload{return tier===1?{tier,type:'nudge',text:'Look for common letter pairings and build the word from its first letter.'}:tier===2?{tier,type:'reveal',cell:[0,0],text:`The word begins with “${s.answer[0]}”.`}:{tier,type:'solveStep',text:`The answer is ${s.answer}.`};},
 progress:s=>s.chosen.length/s.answer.length
};