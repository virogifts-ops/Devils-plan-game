import {describe,expect,it} from 'vitest';
import {fragmentsOfMemory} from '../../src/games/fragments-of-memory';
import {secretCode} from '../../src/games/secret-code';
import {colorLink} from '../../src/games/color-link';
import {spotTheDifference} from '../../src/games/spot-the-difference';
import {wordTower} from '../../src/games/word-tower';
import {higherOrLower} from '../../src/games/higher-or-lower';
import {symmetricalPuzzle} from '../../src/games/symmetrical-puzzle';
import {piecePuzzle} from '../../src/games/piece-puzzle';
import {loopFence} from '../../src/games/loop-fence';
import {virusGame} from '../../src/games/virus-game';
import {scaleGame} from '../../src/games/scale-game';
import {secretNumber} from '../../src/games/secret-number';
import {zoo as zooGame} from '../../src/games/zoo';
import {rulesRace} from '../../src/games/rules-race';
import {numberWall} from '../../src/games/number-wall';
import {balanceMancala} from '../../src/games/balance-mancala';
import {divineTest} from '../../src/games/divine-test';
import {levels} from '../../src/data/levels';
import {createTimer,pauseTimer,resumeTimer,addTimerPenalty,remainingTimerMs,isTimerExpired} from '../../src/engine/timer';
import {scoreRun} from '../../src/engine/scoring';

describe('shared timer and scoring',()=>{
 it('excludes paused time and includes penalties',()=>{let timer=createTimer(10000,1000);timer=pauseTimer(timer,4000);expect(remainingTimerMs(timer,9000)).toBe(7000);timer=resumeTimer(timer,9000);timer=addTimerPenalty(timer,2000);expect(remainingTimerMs(timer,10000)).toBe(4000);expect(isTimerExpired(timer,15000)).toBe(true);});
 it('awards three, two, one or zero stars by the campaign rules',()=>{expect(scoreRun({completed:true,elapsedMs:5000,timeLimitMs:10000,hintsUsed:0}).stars).toBe(3);expect(scoreRun({completed:true,elapsedMs:5000,timeLimitMs:10000,hintsUsed:2}).stars).toBe(2);expect(scoreRun({completed:true,elapsedMs:15000,timeLimitMs:10000,hintsUsed:2}).stars).toBe(1);expect(scoreRun({completed:false,elapsedMs:0,timeLimitMs:10000,hintsUsed:0}).stars).toBe(0);});
});

describe('campaign catalogue',()=>{
 it('contains 50 sequentially numbered levels and the current playable slice',()=>{expect(levels).toHaveLength(50);expect(levels.map(level=>level.id)).toEqual(Array.from({length:50},(_,i)=>i+1));expect(levels.filter(level=>level.status==='playable')).toHaveLength(18);});
});

describe('seeded puzzle generation',()=>{
 it('is deterministic across all Chapter 1 modules',()=>{
  expect(fragmentsOfMemory.generate(4101,{size:4,previewMs:5000})).toEqual(fragmentsOfMemory.generate(4101,{size:4,previewMs:5000}));
  expect(secretCode.generate(4104,{length:3,maxGuesses:8})).toEqual(secretCode.generate(4104,{length:3,maxGuesses:8}));
  expect(colorLink.generate(4107,{size:4})).toEqual(colorLink.generate(4107,{size:4}));
  expect(spotTheDifference.generate(4102,{size:4})).toEqual(spotTheDifference.generate(4102,{size:4}));
  expect(wordTower.generate(4103,{word:'TRIAL'})).toEqual(wordTower.generate(4103,{word:'TRIAL'}));
  expect(higherOrLower.generate(4106,{rounds:5})).toEqual(higherOrLower.generate(4106,{rounds:5}));
  expect(symmetricalPuzzle.generate(4105,{size:5})).toEqual(symmetricalPuzzle.generate(4105,{size:5}));
  expect(piecePuzzle.generate(4108,{size:3})).toEqual(piecePuzzle.generate(4108,{size:3}));
  expect(loopFence.generate(4109,{size:4})).toEqual(loopFence.generate(4109,{size:4}));
  expect(virusGame.generate(4211,{npcCount:6,virusCount:2,statementsPerNpc:2})).toEqual(virusGame.generate(4211,{npcCount:6,virusCount:2,statementsPerNpc:2}));
  expect(scaleGame.generate(4212,{coinCount:9,maxWeighings:3})).toEqual(scaleGame.generate(4212,{coinCount:9,maxWeighings:3}));
  expect(secretNumber.generate(4213,{min:1,max:100,maxGuesses:10})).toEqual(secretNumber.generate(4213,{min:1,max:100,maxGuesses:10}));
  expect(zooGame.generate(4214,{count:6})).toEqual(zooGame.generate(4214,{count:6}));
  expect(rulesRace.generate(4215,{length:4})).toEqual(rulesRace.generate(4215,{length:4}));
  expect(numberWall.generate(4216,{width:4})).toEqual(numberWall.generate(4216,{width:4}));
  expect(balanceMancala.generate(4218,{stonesPerPit:4,aiDepth:4})).toEqual(balanceMancala.generate(4218,{stonesPerPit:4,aiDepth:4}));
  expect(divineTest.generate(4217,{})).toEqual(divineTest.generate(4217,{}));
 });
 it('always creates adjacent, disjoint Color Link pairs',()=>{for(let seed=0;seed<100;seed++){const s=colorLink.generate(seed,{size:4});const cells=s.pairs.flat();expect(new Set(cells).size).toBe(cells.length);for(const [a,b] of s.pairs)expect(Math.abs(Math.floor(a/4)-Math.floor(b/4))+Math.abs(a%4-b%4)).toBe(1);}});
 it('never creates equal adjacent Higher or Lower values',()=>{for(let seed=0;seed<100;seed++){const s=higherOrLower.generate(seed,{rounds:8});for(let i=1;i<s.values.length;i++)expect(s.values[i]).not.toBe(s.values[i-1]);}});
});

describe('reducer integrity',()=>{
 it('does not mutate memory state',()=>{const state=fragmentsOfMemory.generate(4101,{size:4,previewMs:5000});const playing=fragmentsOfMemory.reduce(state,{type:'START',now:1000});const next=fragmentsOfMemory.reduce(playing,{type:'PLACE',cell:0,fragment:2});expect(playing.placements[0]).toBeNull();expect(next.placements[0]).toBe(2);});
 it('wins Secret Code only for the exact sequence',()=>{const state=secretCode.generate(4104,{length:3,maxGuesses:8});const won=secretCode.reduce(state,{type:'GUESS',digits:state.secret});expect(secretCode.isWon(won)).toBe(true);expect(secretCode.isLost(won)).toBe(false);});
 it('rejects a non-adjacent Color Link path',()=>{const state=colorLink.generate(4107,{size:4});const [start,end]=state.pairs[0];expect(colorLink.reduce(state,{type:'SET_PATH',pair:0,cells:[start,start,end]}).paths).toHaveLength(0);});
 it('accepts the correct Spot the Difference cell',()=>{const state=spotTheDifference.generate(4102,{size:4});expect(spotTheDifference.isWon(spotTheDifference.reduce(state,{type:'SELECT',cell:state.changedCell}))).toBe(true);});
 it('accepts a correctly ordered word',()=>{const state=wordTower.generate(1,{word:'MIND'});const chosen=state.answer.split('').map(letter=>state.letters.indexOf(letter));const picked=chosen.reduce((s,index)=>wordTower.reduce(s,{type:'PICK',index}),state);expect(wordTower.isWon(wordTower.reduce(picked,{type:'SUBMIT'}))).toBe(true);});
 it('allows a complete higher/lower perfect run',()=>{const state=higherOrLower.generate(5,{rounds:3});const won=state.values.slice(0,-1).reduce((s,value,i)=>higherOrLower.reduce(s,{type:'GUESS',direction:state.values[i+1]>value?'higher':'lower'}),state);expect(higherOrLower.isWon(won)).toBe(true);});
 it('selects the one true Divine Test statement',()=>{const state=divineTest.generate(4217,{});expect(divineTest.isWon(divineTest.reduce(state,{type:'SELECT',statementId:state.correctId}))).toBe(true);});
 it('keeps Mancala moves pure and returns a legal AI move',()=>{const state=balanceMancala.generate(4218,{stonesPerPit:4,aiDepth:4});const next=balanceMancala.reduce(state,{type:'MOVE',pit:0});expect(state.pits[0]).toBe(4);expect(next.pits).not.toEqual(state.pits);const ai=balanceMancala.aiMove?.({...next,currentPlayer:1},4);expect(ai?.type).toBe('MOVE');});
 it('solves Zoo with all correct habitats',()=>{const state=zooGame.generate(4214,{count:6});const solved=state.animals.reduce((s,a)=>zooGame.reduce(s,{type:'ASSIGN',animalId:a.id,habitat:a.habitat}),state);expect(zooGame.isWon(solved)).toBe(true);});
 it('solves Rules Race with its generated next term',()=>{const state=rulesRace.generate(4215,{length:4});expect(rulesRace.isWon(rulesRace.reduce(state,{type:'GUESS',value:state.answer}))).toBe(true);});
 it('solves Number Wall with its generated apex',()=>{const state=numberWall.generate(4216,{width:4});expect(numberWall.isWon(numberWall.reduce(state,{type:'GUESS',value:state.answer}))).toBe(true);});
 it('identifies the counterfeit coin correctly',()=>{const state=scaleGame.generate(4212,{coinCount:9,maxWeighings:3});expect(scaleGame.isWon(scaleGame.reduce(state,{type:'IDENTIFY',coin:state.oddCoin}))).toBe(true);});
 it('solves Secret Number with the correct target',()=>{const state=secretNumber.generate(4213,{min:1,max:100,maxGuesses:10});expect(secretNumber.isWon(secretNumber.reduce(state,{type:'GUESS',value:state.target}))).toBe(true);});
 it('solves the Virus Game when the correct infected players are selected',()=>{const state=virusGame.generate(4211,{npcCount:6,virusCount:2,statementsPerNpc:2});const selected=state.npcs.filter(n=>n.role==='virus').reduce((s,n)=>virusGame.reduce(s,{type:'TOGGLE',npcId:n.id}),state);expect(virusGame.isWon(virusGame.reduce(selected,{type:'SUBMIT'}))).toBe(true);});
 it('solves Loop Fence only after selecting the full outer loop',()=>{const state=loopFence.generate(9,{size:4});expect(state.target).toHaveLength(16);const won=state.target.reduce((s,edge)=>loopFence.reduce(s,{type:'TOGGLE',edge}),state);expect(loopFence.isWon(won)).toBe(true);});
});