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
  const clues:Record<string,{first:string;second:string}>={
   MIND:{first:'The part of you that thinks, remembers and makes decisions.',second:'It is often described as the place where thoughts happen.'},
   LOGIC:{first:'A way of reasoning that follows clear rules and avoids contradictions.',second:'You use it to work out whether an argument or conclusion makes sense.'},
   BRAIN:{first:'The organ inside your head that controls thought and much of your body.',second:'It has two hemispheres and is central to memory and reasoning.'},
   CLUE:{first:'A piece of information that helps you solve a mystery.',second:'Detectives gather these to work out what happened.'},
   PLAN:{first:'A set of decisions about how you intend to achieve something.',second:'You make one before putting a strategy into action.'},
   TRUST:{first:'Belief that someone is honest, reliable or will do what they promise.',second:'It is the confidence you place in another person.'},
   THINK:{first:'To use your mind to consider an idea or reach a conclusion.',second:'You do this when you reason about a difficult problem.'},
   RIDDLE:{first:'A puzzling question or statement that needs clever thinking to answer.',second:'It often describes something indirectly and asks you to guess what it is.'},
   PUZZLE:{first:'A problem or game that tests your ability to find an answer.',second:'It may involve fitting pieces together or solving a tricky question.'},
   FOCUS:{first:'To give all your attention to one particular thing.',second:'A camera lens does this to make an image sharp; your mind can do it too.'},
   GAMBIT:{first:'A calculated move or opening strategy, often involving a sacrifice to gain an advantage.',second:'In chess, it is an opening in which a player offers material for a better position.'},
   CIPHER:{first:'A secret way of writing a message by replacing or rearranging letters.',second:'You may need a key to decode one.'}
  };
  const clue=clues[s.answer]??{first:'A word connected with thinking, puzzles or strategy.',second:'Think about how this word is used in everyday language.'};
  return tier===1?{tier,type:'nudge',text:`The word has ${s.answer.length} letters. Its first letter is ${s.answer[0]}. Use the remaining letters to test possible words.`}:tier===2?{tier,type:'reveal',cell:[0,0],text:s.answer.length>3?`The final letter is ${s.answer[s.answer.length-1]}. Check which remaining letters can occupy the middle positions.`:`The final letter is ${/[aeiou]/i.test(s.answer[s.answer.length-1])?'a vowel':'a consonant'}. Use the remaining letters to test the middle position.`}:{tier,type:'solveStep',text:s.answer.length>3?`The letter in position ${Math.floor(s.answer.length/2)+1} is ${s.answer[Math.floor(s.answer.length/2)]}. Keep at least one position for your own deduction.`:`The middle letter is ${/[aeiou]/i.test(s.answer[Math.floor(s.answer.length/2)])?'a vowel':'a consonant'}. Keep one position for your own deduction.`};
 },
 progress:s=>s.chosen.length/s.answer.length
};