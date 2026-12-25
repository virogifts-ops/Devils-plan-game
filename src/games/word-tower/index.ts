import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';
export interface WordTowerConfig { word: string; }
export interface WordTowerState { answer: string; letters: string[]; chosen: number[]; wrongTries: number; phase:'play'|'won'|'lost'; }
export type WordTowerAction = {type:'PICK';index:number}|{type:'UNDO'}|{type:'CLEAR'}|{type:'SUBMIT'};
export const wordTower:GameModule<WordTowerState,WordTowerConfig,WordTowerAction>={
 id:'word-tower',meta:{name:'Word Tower',chapter:1,difficulty:2,skills:['language','logic'],origin:'S1'},
 generate(seed,cfg){const rng=mulberry32(seed);const letters=cfg.word.toUpperCase().split('');for(let i=letters.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[letters[i],letters[j]]=[letters[j],letters[i]];}if(letters.join('')===cfg.word.toUpperCase())letters.push(letters.shift()!);return {answer:cfg.word.toUpperCase(),letters,chosen:[],wrongTries:0,phase:'play'};},
 reduce(s,a){if(s.phase==='won'||s.phase==='lost')return s;if(a.type==='PICK'&&a.index>=0&&a.index<s.letters.length&&!s.chosen.includes(a.index))return {...s,chosen:[...s.chosen,a.index]};if(a.type==='UNDO')return {...s,chosen:s.chosen.slice(0,-1)};if(a.type==='CLEAR')return {...s,chosen:[]};if(a.type==='SUBMIT'&&s.chosen.length===s.answer.length){if(s.chosen.map(i=>s.letters[i]).join('')===s.answer)return {...s,phase:'won'};return {...s,chosen:[],wrongTries:s.wrongTries+1,phase:'lost'};}return s;},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{
  return tier===1?{tier,type:'nudge',text:`The word has ${s.answer.length} letters. Its first letter is ${s.answer[0]}. Use the remaining letters to test possible words.`}:tier===2?{tier,type:'reveal',cell:[0,0],text:s.answer.length>3?`The final letter is ${s.answer[s.answer.length-1]}. Check which remaining letters can occupy the middle positions.`:`The final letter is ${/[aeiou]/i.test(s.answer[s.answer.length-1])?'a vowel':'a consonant'}. Use the remaining letters to test the middle position.`}:{tier,type:'solveStep',text:s.answer.length>3?`The letter in position ${Math.floor(s.answer.length/2)+1} is ${s.answer[Math.floor(s.answer.length/2)]}. Keep at least one position for your own deduction.`:`The middle letter is ${/[aeiou]/i.test(s.answer[Math.floor(s.answer.length/2)])?'a vowel':'a consonant'}. Keep one position for your own deduction.`};
 },
 progress:s=>s.chosen.length/s.answer.length
};