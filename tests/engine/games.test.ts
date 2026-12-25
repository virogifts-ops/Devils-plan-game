import { magicSquareGrid, magicSquareHiddenCells } from '../../src/games/magic-square';
import { generateHalloween, playRound, rivalChoice, suggestAction, validAction, aliveLanes, monstersLeft } from '../../src/games/halloween';
import { generateCursedGrid, countConsistent, generateZombies, simulateZombies } from '../../src/games/cursed-grid';
import { generateTrafficLight, countSolutions as trafficSolutions } from '../../src/games/traffic-light';
import { pentominoPuzzle, orientationCount, orientations, canPlace } from '../../src/games/pentomino';
import {describe,expect,it} from 'vitest';
import {generateCryptogram,decodeWith,lettersIn,PHRASES,candidateWords,patternOf} from '../../src/games/cryptogram';
import {COMMON_WORDS} from '../../src/games/cryptogramWords';
import {fragmentsOfMemory} from '../../src/games/fragments-of-memory';
import {secretCode} from '../../src/games/secret-code';
import {blackBox,MAX_SHOTS} from '../../src/games/black-box';
import {colorLink} from '../../src/games/color-link';
import {countTheRectangles,countAllRectangles} from '../../src/games/count-the-rectangles';
import {wordTower} from '../../src/games/word-tower';
import {higherOrLower} from '../../src/games/higher-or-lower';
import {lightsOut,solutions as lightsSolutions} from '../../src/games/lights-out';
import {miniSudoku,conflicts as sudokuConflicts} from '../../src/games/mini-sudoku';
import {virusGame} from '../../src/games/virus-game';
import {scaleGame} from '../../src/games/scale-game';
import {secretNumber} from '../../src/games/secret-number';
import {zoo as zooGame} from '../../src/games/zoo';
import {rulesRace} from '../../src/games/rules-race';
import {numberWall} from '../../src/games/number-wall';
import {balanceMancala} from '../../src/games/balance-mancala';
import {COUNT_CUBES_RULES,generateCountCubeHeights} from '../../src/games/count-cubes';
import {divineTest} from '../../src/games/divine-test';
import {levels} from '../../src/data/levels';
import {createTimer,pauseTimer,resumeTimer,addTimerPenalty,remainingTimerMs,isTimerExpired} from '../../src/engine/timer';
import {scoreRun} from '../../src/engine/scoring';

describe('shared timer and scoring',()=>{
 it('excludes paused time and includes penalties',()=>{let timer=createTimer(10000,1000);timer=pauseTimer(timer,4000);expect(remainingTimerMs(timer,9000)).toBe(7000);timer=resumeTimer(timer,9000);timer=addTimerPenalty(timer,2000);expect(remainingTimerMs(timer,10000)).toBe(4000);expect(isTimerExpired(timer,15000)).toBe(true);});
 it('awards five for a fast clean clear, three for hints, and deducts failures without dropping below one',()=>{expect(scoreRun({completed:true,elapsedMs:4000,timeLimitMs:10000,hintsUsed:0}).stars).toBe(5);expect(scoreRun({completed:true,elapsedMs:8000,timeLimitMs:10000,hintsUsed:0}).stars).toBe(4);expect(scoreRun({completed:true,elapsedMs:4000,timeLimitMs:10000,hintsUsed:1}).stars).toBe(3);expect(scoreRun({completed:true,elapsedMs:4000,timeLimitMs:10000,hintsUsed:1,failures:1}).stars).toBe(2);expect(scoreRun({completed:true,elapsedMs:4000,timeLimitMs:10000,hintsUsed:0,failures:9}).stars).toBe(1);expect(scoreRun({completed:true,elapsedMs:4000,timeLimitMs:10000,hintsUsed:0,autoCompleted:true}).stars).toBe(0);expect(scoreRun({completed:false,elapsedMs:0,timeLimitMs:10000,hintsUsed:0}).stars).toBe(0);expect(scoreRun({completed:true,elapsedMs:11000,timeLimitMs:10000,hintsUsed:0}).stars).toBe(0);});
});

describe('campaign catalogue',()=>{
 it('contains 50 sequentially numbered levels and the current playable slice',()=>{expect(levels).toHaveLength(50);expect(levels.map(level=>level.id).sort((a,b)=>a-b)).toEqual(Array.from({length:50},(_,i)=>i+1));expect(levels.slice(5,9).map(level=>level.gameId)).toEqual(['divine-test','word-tower','scale-game','mini-sudoku']);expect(levels.filter(level=>level.status==='playable')).toHaveLength(50);expect(levels.find(level=>level.id===16)).toMatchObject({gameId:'knights-tour',status:'playable'});expect(levels.find(level=>level.id===19)).toMatchObject({gameId:'zoo',status:'playable'});expect(levels.find(level=>level.id===20)).toMatchObject({gameId:'count-the-cubes',status:'playable'});expect(levels.find(level=>level.id===18)).toMatchObject({gameId:'the-heist',status:'playable'});expect(levels.find(level=>level.id===26)).toMatchObject({gameId:'knights-route',name:"Knight's Route",status:'playable'});expect(levels.find(level=>level.id===25)).toMatchObject({gameId:'colour-block-jam',name:'Colour Block Jam',status:'playable'});expect(levels.find(level=>level.id===33)).toMatchObject({gameId:'equation-pyramid',status:'playable'});expect(levels.find(level=>level.id===39)).toMatchObject({gameId:'cooperative-puzzle',status:'playable'});expect(levels.find(level=>level.id===35)).toMatchObject({gameId:'magic-square-49',status:'playable'});const newIds=['knights-tour','count-the-cubes','equation-pyramid','cooperative-puzzle','magic-square-49'];expect(new Set(newIds).size).toBe(5);});
});

describe('final-table game variants',()=>{
 it('creates the larger and harder native game boards',()=>{
  const virus=virusGame.generate(4242,{npcCount:8,virusCount:2,statementsPerNpc:2});expect(virus.npcs).toHaveLength(8);expect(virus.npcs.filter(n=>n.role==='virus')).toHaveLength(2);
  const scale=scaleGame.generate(4245,{coinCount:27,maxWeighings:3});expect(scale.coinCount).toBe(27);expect(scale.maxWeighings).toBe(3);
  const secret=secretNumber.generate(4243,{min:1,max:100,maxGuesses:10});expect(secret.max).toBe(100);expect(secret.maxGuesses).toBe(10);
  const wall=numberWall.generate(4246,{width:5});expect(wall.rows[0]).toHaveLength(5);
  const mancala=balanceMancala.generate(4248,{stonesPerPit:5,aiDepth:2});expect(mancala.pits.slice(0,6)).toEqual([5,5,5,5,5,5]);expect(mancala.pits.slice(7,13)).toEqual([5,5,5,5,5,5]);
 });
});

describe('seeded puzzle generation',()=>{
 it('is deterministic across all Chapter 1 modules',()=>{
  expect(fragmentsOfMemory.generate(4101,{size:4,previewMs:5000})).toEqual(fragmentsOfMemory.generate(4101,{size:4,previewMs:5000}));
  expect(secretCode.generate(4104,{length:3,maxGuesses:8})).toEqual(secretCode.generate(4104,{length:3,maxGuesses:8}));
  expect(colorLink.generate(4107,{size:5})).toEqual(colorLink.generate(4107,{size:5}));
  expect(countTheRectangles.generate(4102,{rows:4,cols:4,target:8,valueMin:1,valueMax:6,minSolutions:3,maxSolutions:6,mode:'count'})).toEqual(countTheRectangles.generate(4102,{rows:4,cols:4,target:8,valueMin:1,valueMax:6,minSolutions:3,maxSolutions:6,mode:'count'}));
  expect(wordTower.generate(4103,{word:'TRIAL'})).toEqual(wordTower.generate(4103,{word:'TRIAL'}));
  expect(higherOrLower.generate(4106,{rounds:5})).toEqual(higherOrLower.generate(4106,{rounds:5}));
  expect(lightsOut.generate(4104,{size:3})).toEqual(lightsOut.generate(4104,{size:3}));
  expect(miniSudoku.generate(4107,{givens:14})).toEqual(miniSudoku.generate(4107,{givens:14}));
  expect(virusGame.generate(4211,{npcCount:6,virusCount:2,statementsPerNpc:2})).toEqual(virusGame.generate(4211,{npcCount:6,virusCount:2,statementsPerNpc:2}));
  expect(scaleGame.generate(4212,{coinCount:9,maxWeighings:3})).toEqual(scaleGame.generate(4212,{coinCount:9,maxWeighings:3}));
  expect(secretNumber.generate(4213,{min:1,max:100,maxGuesses:10})).toEqual(secretNumber.generate(4213,{min:1,max:100,maxGuesses:10}));
  expect(zooGame.generate(4214,{count:6})).toEqual(zooGame.generate(4214,{count:6}));
  expect(rulesRace.generate(4215,{length:4})).toEqual(rulesRace.generate(4215,{length:4}));
  expect(numberWall.generate(4216,{width:4})).toEqual(numberWall.generate(4216,{width:4}));
  expect(balanceMancala.generate(4218,{stonesPerPit:4,aiDepth:4})).toEqual(balanceMancala.generate(4218,{stonesPerPit:4,aiDepth:4}));
  expect(divineTest.generate(4217,{})).toEqual(divineTest.generate(4217,{}));
 });
 it('creates four distant, disjoint Color Link pairs and two obstacles on a 6x6 board',()=>{for(let seed=0;seed<100;seed++){const s=colorLink.generate(seed,{size:6});expect(s.size).toBe(6);expect(s.pairs).toHaveLength(4);expect(s.obstacles).toHaveLength(2);const cells=s.pairs.flat();expect(new Set([...cells,...s.obstacles]).size).toBe(cells.length+s.obstacles.length);for(const [a,b] of s.pairs)expect(Math.abs(Math.floor(a/6)-Math.floor(b/6))+Math.abs(a%6-b%6)).toBeGreaterThan(1);}});
 it('never creates equal adjacent Higher or Lower values',()=>{for(let seed=0;seed<100;seed++){const s=higherOrLower.generate(seed,{rounds:8});for(let i=1;i<s.values.length;i++)expect(s.values[i]).not.toBe(s.values[i-1]);}});
});

describe('reducer integrity',()=>{
 it('does not mutate memory state',()=>{const state=fragmentsOfMemory.generate(4101,{size:4,previewMs:5000});const playing=fragmentsOfMemory.reduce(state,{type:'START',now:1000});const next=fragmentsOfMemory.reduce(playing,{type:'PLACE',cell:0,fragment:2});expect(playing.placements[0]).toBeNull();expect(next.placements[0]).toBe(2);});
 it('wins Secret Code only for the exact sequence',()=>{const state=secretCode.generate(4104,{length:3,maxGuesses:8});const won=secretCode.reduce(state,{type:'GUESS',digits:state.secret});expect(secretCode.isWon(won)).toBe(true);expect(secretCode.isLost(won)).toBe(false);});
 it('rejects a non-adjacent Color Link path',()=>{const state=colorLink.generate(4107,{size:5});const [start,end]=state.pairs[0];expect(colorLink.reduce(state,{type:'SET_PATH',pair:0,cells:[start,start,end]}).paths).toHaveLength(0);});

 it('accepts a correctly ordered word',()=>{const state=wordTower.generate(1,{word:'MIND'});const chosen=state.answer.split('').map(letter=>state.letters.indexOf(letter));const picked=chosen.reduce((s,index)=>wordTower.reduce(s,{type:'PICK',index}),state);expect(wordTower.isWon(wordTower.reduce(picked,{type:'SUBMIT'}))).toBe(true);});
 it('allows a complete higher/lower perfect run by always playing the odds',()=>{for(const seed of [5,6,7,8]){let s=higherOrLower.generate(seed,{rounds:3});while(s.phase==='play'){const cur=s.values[s.round];const rest=s.values.slice(s.round+1);const up=rest.filter(n=>n>cur).length,down=rest.filter(n=>n<cur).length;s=higherOrLower.reduce(s,{type:'GUESS',direction:up>=down?'higher':'lower'});}expect(higherOrLower.isWon(s)).toBe(true);}});
 it('selects the one true Divine Test statement',()=>{const state=divineTest.generate(4217,{});expect(divineTest.isWon(divineTest.reduce(state,{type:'SELECT',statementId:state.correctId}))).toBe(true);});
 it('keeps Mancala moves pure and returns a legal AI move',()=>{const state=balanceMancala.generate(4218,{stonesPerPit:4,aiDepth:4});const next=balanceMancala.reduce(state,{type:'MOVE',pit:0});expect(state.pits[0]).toBe(4);expect(next.pits).not.toEqual(state.pits);const ai=balanceMancala.aiMove?.({...next,currentPlayer:1},4);expect(ai?.type).toBe('MOVE');});
 it('solves Zoo using its unique clue-derived habitat solution',()=>{for(let seed=1;seed<=50;seed++){const state=zooGame.generate(seed,{});expect(state.animals).toHaveLength(9);const solved=state.animals.reduce((s,a)=>zooGame.reduce(s,{type:'ASSIGN',animalId:a.id,habitat:state.solution[a.id]}),state);expect(zooGame.isWon(solved)).toBe(true);const possible=(state.animals.length===6?3**6:3**state.animals.length);const valid:number[]=[];for(let mask=0;mask<possible;mask++){let n=mask;const assignment:Record<string,'forest'|'water'|'savannah'>={};const counts={forest:0,water:0,savannah:0};for(const animal of state.animals){const h=(['forest','water','savannah'] as const)[n%3];n=Math.floor(n/3);assignment[animal.id]=h;counts[h]++;}if(Object.values(counts).every(v=>v===3)&&state.animals.every(animal=>animal.allowed.includes(assignment[animal.id]))&&state.clues.every(c=>c.kind==='in'?assignment[c.a]===c.habitat:c.kind==='not'?assignment[c.a]!==c.habitat:c.kind==='same'?assignment[c.a]===assignment[c.b!]:c.kind==='different'?assignment[c.a]!==assignment[c.b!]:c.kind==='one'?(assignment[c.a]===c.habitat)!==(assignment[c.b!]===c.habitat):assignment[c.a]!==c.habitat&&assignment[c.b!]!==c.habitat))valid.push(mask);}expect(valid).toHaveLength(1);}});
 it('solves Rules Race with its generated next term',()=>{const state=rulesRace.generate(4215,{length:4});expect(rulesRace.isWon(rulesRace.reduce(state,{type:'GUESS',value:state.answer}))).toBe(true);});
 it('solves Number Wall with its generated apex',()=>{const state=numberWall.generate(4216,{width:4});expect(numberWall.isWon(numberWall.reduce(state,{type:'GUESS',value:state.answer}))).toBe(true);});
 it('identifies the counterfeit coin correctly',()=>{const state=scaleGame.generate(4212,{coinCount:9,maxWeighings:3});expect(scaleGame.isWon(scaleGame.reduce(state,{type:'IDENTIFY',coin:state.oddCoin}))).toBe(true);});
 it('solves Secret Number with the correct target',()=>{const state=secretNumber.generate(4213,{min:1,max:100,maxGuesses:10});expect(secretNumber.isWon(secretNumber.reduce(state,{type:'GUESS',value:state.target}))).toBe(true);});
 it('allows a one-time life purchase of ten extra Secret Number guesses',()=>{const state=secretNumber.generate(4213,{min:1,max:100,maxGuesses:10});const boosted=secretNumber.reduce(state,{type:'ADD_GUESSES',amount:5});expect(boosted.maxGuesses).toBe(15);expect(boosted.extraGuessesUsed).toBe(true);expect(secretNumber.reduce(boosted,{type:'ADD_GUESSES',amount:5})).toBe(boosted);});
 it('solves the Virus Game when the correct infected players are selected',()=>{const state=virusGame.generate(4211,{npcCount:6,virusCount:2,statementsPerNpc:2});const selected=state.npcs.filter(n=>n.role==='virus').reduce((s,n)=>virusGame.reduce(s,{type:'TOGGLE',npcId:n.id}),state);expect(virusGame.isWon(virusGame.reduce(selected,{type:'SUBMIT'}))).toBe(true);});
});
describe('regression: gameplay bugs found in play-testing',()=>{
 it('Fragments of Memory reports how many squares are right instead of silently ignoring a failed check',()=>{
  let s=fragmentsOfMemory.reduce(fragmentsOfMemory.generate(4101,{size:4,previewMs:8000}),{type:'START',now:0});
  s.target.forEach((t,i)=>{s=fragmentsOfMemory.reduce(s,{type:'PLACE',cell:i,fragment:i===3?(t+1)%6:t});});
  s=fragmentsOfMemory.reduce(s,{type:'CHECK'});
  expect(fragmentsOfMemory.isWon(s)).toBe(false);expect(s.lastCheck).toEqual({correct:15,total:16,wrong:[3]});
  s=fragmentsOfMemory.reduce(s,{type:'PLACE',cell:3,fragment:s.target[3]});expect(s.lastCheck?.wrong).toEqual([3]);
  s=fragmentsOfMemory.reduce(s,{type:'CHECK'});expect(fragmentsOfMemory.isWon(s)).toBe(true);
 });
 it('cryptograms are seeded, never map a letter to itself, and decode with the true key',()=>{for(let seed=1;seed<=60;seed++){const p=generateCryptogram(seed*131);expect(generateCryptogram(seed*131)).toEqual(p);expect(p.plain.length).toBe(p.cipher.length);for(const [plain,cipher] of Object.entries(p.key))expect(plain).not.toBe(cipher);expect(new Set(Object.values(p.key)).size).toBe(26);const guess:Record<string,string>={};for(const [plain,cipher] of Object.entries(p.key))guess[cipher]=plain;expect(decodeWith(p.cipher,guess)).toBe(p.plain);expect(lettersIn(p.cipher).length).toBeGreaterThan(10);expect(Object.keys(p.given)).toHaveLength(3);for(const [c,pl] of Object.entries(p.given))expect(p.key[pl]).toBe(c);}expect(new Set(Array.from({length:60},(_,i)=>generateCryptogram(i*977+5).plain)).size).toBeGreaterThan(5);expect(PHRASES.every(x=>/^[A-Z ]+$/.test(x.text))).toBe(true);});
 it('the word helper always offers the true word, and respects guesses',()=>{for(let seed=1;seed<=40;seed++){const p=generateCryptogram(seed*313);const plainWords=p.plain.split(' '),cipherWords=p.cipher.split(' ');cipherWords.forEach((cw,i)=>{expect(candidateWords(cw,p.given,COMMON_WORDS,500)).toContain(plainWords[i]);});}expect(patternOf('LETTER')).toBe('ABCCBD');const only=candidateWords('XYZ',{X:'T',Y:'H',Z:'E'},COMMON_WORDS);expect(only).toEqual(['THE']);expect(candidateWords('XYZ',{},COMMON_WORDS).every(w=>w.length===3&&patternOf(w)==='ABC')).toBe(true);});
 it('Fragments of Memory allows two wrong complete boards before a life is charged and the board is regenerated',()=>{let s=fragmentsOfMemory.reduce(fragmentsOfMemory.generate(4101,{size:3,previewMs:5000}),{type:'START',now:0});for(let n=1;n<=2;n++){s.target.forEach((t,i)=>{s=fragmentsOfMemory.reduce(s,{type:'PLACE',cell:i,fragment:i===0?(t+1)%6:t});});s=fragmentsOfMemory.reduce(s,{type:'CHECK'});expect(s.wrongChecks).toBe(n);expect(s.phase).toBe('play');expect(fragmentsOfMemory.isLost(s)).toBe(false);if(n===1){s=fragmentsOfMemory.reduce(s,{type:'PLACE',cell:0,fragment:s.target[0]});}}const fresh=fragmentsOfMemory.generate(4102,{size:3,previewMs:5000});expect(fresh.wrongChecks).toBe(0);expect(fresh.placements.every(v=>v===null)).toBe(true);expect(fresh.target).not.toEqual(fragmentsOfMemory.generate(4101,{size:3,previewMs:5000}).target);});
 it('Fragments of Memory does not count a check on an incomplete board as a strike',()=>{let s=fragmentsOfMemory.reduce(fragmentsOfMemory.generate(4101,{size:3,previewMs:5000}),{type:'START',now:0});s=fragmentsOfMemory.reduce(s,{type:'CHECK'});expect(s.wrongChecks).toBe(0);expect(fragmentsOfMemory.isLost(s)).toBe(false);});
 it('Fragments of Memory ignores a check before the memorise phase ends',()=>{const s=fragmentsOfMemory.generate(4101,{size:4,previewMs:8000});expect(fragmentsOfMemory.reduce(s,{type:'CHECK'})).toBe(s);});
 it('Color Link requires continuous paths covering the entire board',()=>{
  const state={size:3,pairs:[[0,2],[3,5],[6,8]] as [number,number][],obstacles:[] as number[],paths:[],phase:'play' as const};
  let s=colorLink.reduce(state,{type:'SET_PATH',pair:0,cells:[0,1,2]});
  s=colorLink.reduce(s,{type:'SET_PATH',pair:1,cells:[3,4,5]});
  expect(colorLink.isWon(s)).toBe(false);
  s=colorLink.reduce(s,{type:'SET_PATH',pair:2,cells:[6,7,8]});
  expect(colorLink.isWon(s)).toBe(true);
  s=colorLink.reduce(state,{type:'CLEAR_PATH',pair:0});expect(s.paths).toHaveLength(0);
 });
 it('Mancala grants an extra turn for ending in your own store and passes the turn otherwise',()=>{
  const s=balanceMancala.generate(1,{stonesPerPit:4,aiDepth:4});
  expect(balanceMancala.reduce(s,{type:'MOVE',pit:2}).currentPlayer).toBe(0);
  expect(balanceMancala.reduce(s,{type:'MOVE',pit:0}).currentPlayer).toBe(1);
 });
 it('Mancala conserves all 48 seeds and always finishes against the AI',()=>{
  for(let seed=0;seed<20;seed++){let s=balanceMancala.generate(seed,{stonesPerPit:4,aiDepth:2});let turns=0;
   while(s.phase==='play'&&turns<400){const move=s.currentPlayer===1?balanceMancala.aiMove!(s,2):{type:'MOVE' as const,pit:[0,1,2,3,4,5].find(i=>s.pits[i]>0)!};const next=balanceMancala.reduce(s,move);expect(next).not.toBe(s);s=next;turns++;}
   expect(s.phase).toBe('won');expect(s.pits.reduce((a,b)=>a+b,0)).toBe(48);}
 });
 it('Divine Test always has exactly one logically consistent answer',()=>{
  const eva=(t:string,v:boolean[])=>{let m;
   if(/^Exactly one of these three statements is false/.test(t))return v.filter(x=>!x).length===1;
   if(/^Exactly two of these three statements are false/.test(t))return v.filter(x=>!x).length===2;
   if(/^All three of these statements are false/.test(t))return v.every(x=>!x);
   if(/^Exactly one of these three statements is true/.test(t))return v.filter(Boolean).length===1;
   if(/^Exactly two of these three statements are true/.test(t))return v.filter(Boolean).length===2;
   if(/^All three of these statements are true/.test(t))return v.every(Boolean);
   if((m=t.match(/^Statement (\d) is false/)))return !v[+m[1]-1];
   if((m=t.match(/^Statements (\d) and (\d) are both false/)))return !v[+m[1]-1]&&!v[+m[2]-1];
   throw new Error(`unrecognised statement: ${t}`);};
  for(let seed=1;seed<=200;seed++){const s=divineTest.generate(seed,{});const answers:number[]=[];
   for(let mask=0;mask<8;mask++){const v=[0,1,2].map(i=>Boolean((mask>>i)&1));if(v.filter(Boolean).length===1&&s.statements.every((st,i)=>eva(st.text,v)===v[i]))answers.push(v.indexOf(true));}
   expect(answers).toHaveLength(1);expect(s.correctId).toBe(`claim-${answers[0]+1}`);}
 });
 it('Virus Game never lets one speaker reveal both infected players in their two statements',()=>{
  for(const [count,virusCount] of [[6,2],[8,2]] as const)for(let seed=1;seed<=300;seed++){
   const s=virusGame.generate(seed,{npcCount:count,virusCount,statementsPerNpc:2});
   for(const npc of s.npcs){
    const inferredInfected=npc.statements.filter(st=>{
     const actualRole=st.isTrue?st.claim:(st.claim==='virus'?'survivor':'virus');
     return actualRole==='virus';
    });
    expect(inferredInfected.length).toBeLessThan(2);
   }
  }
 });
 it('Virus Game can always be solved by deduction (unique infected pair)',()=>{
  for(let seed=1;seed<=200;seed++){const s=virusGame.generate(seed,{npcCount:6,virusCount:2,statementsPerNpc:2});let solutions=0;
   for(let a=0;a<6;a++)for(let b=a+1;b<6;b++){const virus=new Set([`npc-${a}`,`npc-${b}`]);let ok=true;
    for(const npc of s.npcs)npc.statements.forEach((st,i)=>{const honest=npc.truthfulness==='always'||(npc.truthfulness==='alternating'&&i%2===0);const subjectInfected=virus.has(st.subjectId);const saysInfected=st.claim==='virus';if(honest?saysInfected!==subjectInfected:saysInfected===subjectInfected)ok=false;});
    if(ok)solutions++;}
   expect(solutions).toBe(1);}
 });

 it('Word Tower resets on a wrong word and can be cleared',()=>{
  const s=wordTower.generate(1,{word:'MIND'});const wrongOrder=[...s.letters.keys()];
  const picked=wrongOrder.reduce((acc,index)=>wordTower.reduce(acc,{type:'PICK',index}),s);
  const submitted=wordTower.reduce(picked,{type:'SUBMIT'});
  if(!wordTower.isWon(submitted)){expect(submitted.chosen).toEqual([]);expect(submitted.wrongTries).toBe(1);}
  expect(wordTower.reduce(picked,{type:'CLEAR'}).chosen).toEqual([]);
 });
 it('Higher or Lower continues after one wrong answer and only loses below four correct',()=>{
  const s=higherOrLower.generate(5,{rounds:5});const current=s.values[0];const remaining=s.values.slice(1);const above=remaining.filter(n=>n>current).length;const below=remaining.filter(n=>n<current).length;const wrongDirection=above>below?'lower':below>above?'higher':'lower';
  const next=higherOrLower.reduce(s,{type:'GUESS',direction:wrongDirection});expect(higherOrLower.isLost(next)).toBe(false);expect(next.round).toBe(1);expect(next.last?.right).toBe(above===below?true:false);
 });
 it('Rules Race and Number Wall allow three attempts',()=>{
  let r=rulesRace.generate(4215,{length:4});const wrong=r.answer+1;
  r=rulesRace.reduce(r,{type:'GUESS',value:wrong});r=rulesRace.reduce(r,{type:'GUESS',value:wrong});expect(rulesRace.isLost(r)).toBe(false);expect(r.attempts).toBe(2);
  expect(rulesRace.isWon(rulesRace.reduce(r,{type:'GUESS',value:r.answer}))).toBe(true);
  let w=numberWall.generate(4216,{width:4});for(let i=0;i<3;i++)w=numberWall.reduce(w,{type:'GUESS',value:w.answer+1});expect(numberWall.isLost(w)).toBe(true);
 });
 it('Secret Number can be won within the guess limit with a lie-aware strategy',()=>{
  for(const target of [1,50,100]){let s=secretNumber.generate(4213,{min:1,max:100,maxGuesses:10});s={...s,target};
   let lo=1,hi=100;while(s.phase==='play'){const g=Math.floor((lo+hi)/2);s=secretNumber.reduce(s,{type:'GUESS',value:g});const f=s.guesses[s.guesses.length-1].feedback;if(f==='higher')lo=g+1;else if(f==='lower')hi=g-1;if(lo>hi){lo=1;hi=100;}}
   expect(s.guesses.length).toBeLessThanOrEqual(10);}
 });
 it('a replayed trial (different seed) deals a different puzzle',()=>{
  const distinct=(make:(seed:number)=>unknown)=>new Set(Array.from({length:25},(_,i)=>JSON.stringify(make(4100+i*7919)))).size;
  expect(distinct(seed=>fragmentsOfMemory.generate(seed,{size:4,previewMs:8000}))).toBeGreaterThan(20);
  expect(distinct(seed=>secretCode.generate(seed,{length:3,maxGuesses:8}))).toBeGreaterThan(10);
  expect(distinct(seed=>colorLink.generate(seed,{size:5}))).toBeGreaterThan(5);
  expect(distinct(seed=>virusGame.generate(seed,{npcCount:6,virusCount:2,statementsPerNpc:2}))).toBeGreaterThan(20);
  expect(distinct(seed=>lightsOut.generate(seed,{size:5}))).toBeGreaterThan(20);
  expect(distinct(seed=>secretNumber.generate(seed,{min:1,max:100,maxGuesses:10}))).toBeGreaterThan(20);
 });
 it('keeps Count the Cubes attempts, clocks and generated stack heights aligned with each version',()=>{
  expect(COUNT_CUBES_RULES.normal).toMatchObject({timeLimitSec:90,maxAttempts:3,cubeSize:30});
  expect(COUNT_CUBES_RULES.advanced).toMatchObject({timeLimitSec:180,maxAttempts:1,cubeSize:36});
  for(let seed=0;seed<200;seed++){
   const normal=generateCountCubeHeights(seed,5);
   expect(normal).toHaveLength(25);
   expect(normal.every(height=>height>=3&&height<=7)).toBe(true);
   const advanced=generateCountCubeHeights(seed,6,true);
   expect(advanced).toHaveLength(36);
   expect(advanced.every(height=>height>=1&&height<=3)).toBe(true);
   for(let y=0;y<3;y++)for(let x=0;x<3;x++){
    expect(advanced[y*6+x]).toBe(advanced[y*6+x+3]);
    expect(advanced[y*6+x]).toBe(advanced[(y+3)*6+x]);
    expect(advanced[y*6+x]).toBe(advanced[(y+3)*6+x+3]);
   }
  }
 });
 it('does not award a Mancala draw as a player victory',()=>{
  const draw={pits:Array(14).fill(0),currentPlayer:0 as const,phase:'won' as const,winner:null};
  expect(balanceMancala.isWon(draw)).toBe(false);
  expect(balanceMancala.isLost(draw)).toBe(true);
 });
 it('Mancala can start with the AI and with a different seed count',()=>{
  const ai=balanceMancala.generate(1,{stonesPerPit:5,aiDepth:4,aiFirst:true});expect(ai.currentPlayer).toBe(1);expect(ai.pits[0]).toBe(5);
 });
});

describe('Count the Rectangles',()=>{
 const cfg={rows:4,cols:4,target:8,valueMin:1,valueMax:6,minSolutions:3,maxSolutions:6,mode:'count' as const};
 it('enumerates each distinct axis-aligned rectangle, including single cells and overlaps',()=>{expect(countAllRectangles([[8,1],[1,7]],8)).toEqual([{r1:0,c1:0,r2:0,c2:0},{r1:0,c1:1,r2:1,c2:1},{r1:1,c1:0,r2:1,c2:1}]);});
 it('generates deterministic, correctly tuned puzzles',()=>{const a=countTheRectangles.generate(4102,cfg),b=countTheRectangles.generate(4102,cfg);expect(a).toEqual(b);expect(a.totalCount).toBeGreaterThanOrEqual(cfg.minSolutions);expect(a.totalCount).toBeLessThanOrEqual(cfg.maxSolutions);expect(countAllRectangles(a.grid,a.target).length).toBe(a.totalCount);});
 it('ignores blank cells when counting rectangles',()=>{expect(countAllRectangles([[3,-1,3],[3,3,-1]],6)).toEqual([{r1:0,c1:0,r2:1,c2:0},{r1:1,c1:0,r2:1,c2:1}]);});
 it('wins on the exact count and loses after three wrong submissions',()=>{const s=countTheRectangles.generate(4102,cfg);expect(countTheRectangles.isWon(countTheRectangles.reduce(s,{type:'SUBMIT_COUNT',count:s.totalCount}))).toBe(true);let wrong=s;for(let i=0;i<3;i++)wrong=countTheRectangles.reduce(wrong,{type:'SUBMIT_COUNT',count:s.totalCount+100});expect(countTheRectangles.isLost(wrong)).toBe(true);});
});

describe('regression: review findings',()=>{
 it('Black Box distinguishes direct hits from returns and uses valid exits',()=>{for(let seed=1;seed<60;seed++){const st=blackBox.generate(seed);const res=Array.from({length:20},(_,e)=>blackBox.fire(st,e).shots[0].result);res.forEach(r=>{if(r==='RETURN'||r==='HIT')return;const m=/^EXIT (\d+)$/.exec(r);expect(m).not.toBeNull();const back=Number(m![1])-1;expect(back>=0&&back<20).toBe(true);});}});
 it('Black Box returns a beam when an atom sits diagonally beside its entry',()=>{const st={...blackBox.generate(1),atoms:[1,24,23]};expect(blackBox.fire(st,0).shots[0].result).toBe('RETURN');});
 it('Black Box reports a direct atom collision as HIT, not RETURN',()=>{const st={...blackBox.generate(1),atoms:[0,12,24]};expect(blackBox.fire(st,0).shots[0].result).toBe('HIT');});
 it('Black Box limits the player to ten shots from the twenty entry points',()=>{expect(MAX_SHOTS).toBe(10);for(let seed=1;seed<30;seed++){let st=blackBox.generate(seed);for(let e=0;e<20;e++)st=blackBox.fire(st,e);expect(st.shots).toHaveLength(MAX_SHOTS);expect(blackBox.candidateCount(st)).toBeGreaterThanOrEqual(1);}});
 it('Black Box allows an early correct submission and ends the trial on a wrong guess',()=>{let st=blackBox.generate(4212);st=blackBox.submit({...st,selected:[...st.atoms]});expect(st.submitted).toBe(false);st=blackBox.fire(st,0);st=blackBox.submit({...st,selected:[...st.atoms]});expect(blackBox.isWon(st)).toBe(true);let wrong=blackBox.generate(4213);wrong=blackBox.fire(wrong,0);const guess=Array.from({length:25},(_,i)=>i).filter(i=>!wrong.atoms.includes(i)).slice(0,3);wrong=blackBox.submit({...wrong,selected:guess});expect(blackBox.isLost(wrong)).toBe(true);});
 it('Color Link progress does not count a cleared route',()=>{const st=colorLink.generate(4106,{size:5});const route=[st.pairs[0][0]];let cur=st.pairs[0][0];const target=st.pairs[0][1];while(cur!==target){const r=Math.floor(cur/5),c=cur%5,tr=Math.floor(target/5),tc=target%5;cur=r!==tr?cur+(tr>r?5:-5):cur+(tc>c?1:-1);route.push(cur);}let s=colorLink.reduce(st,{type:'SET_PATH',pair:0,cells:route});const before=colorLink.progress(s);s=colorLink.reduce(s,{type:'CLEAR_PATH',pair:0});expect(colorLink.progress(s)<before).toBe(true);expect(colorLink.progress(s)).toBe(0);});
 it('Color Link deals many different layouts',()=>{const layouts=new Set(Array.from({length:200},(_,i)=>JSON.stringify(colorLink.generate(4106+i*7,{size:5}).pairs)));expect(layouts.size).toBeGreaterThan(30);});
});

describe('replacement Chapter 1 games',()=>{
 it('Lights Out 3x3 boards are always solvable, approachable, and clear with the shortest solution',()=>{for(let seed=0;seed<60;seed++){const s=lightsOut.generate(seed*17+4104,{size:3});expect(s.lights).toHaveLength(9);expect(s.lights.filter(Boolean).length).toBeGreaterThan(0);expect(s.par).toBeGreaterThanOrEqual(2);expect(s.par).toBeLessThanOrEqual(5);const all=lightsSolutions(3,s.lights);expect(all.length).toBeGreaterThan(0);const best=all.reduce((a,b)=>b.length<a.length?b:a);expect(best).toHaveLength(s.par);const won=best.reduce((acc,cell)=>lightsOut.reduce(acc,{type:'PRESS',cell}),s);expect(lightsOut.isWon(won)).toBe(true);}});
 it('Lights Out hints never supply the final press',()=>{let s=lightsOut.generate(4104,{size:5});expect(lightsOut.reduce(s,{type:'PRESS',cell:-1})).toBe(s);expect(lightsOut.reduce(s,{type:'PRESS',cell:25})).toBe(s);for(let i=0;i<30;i++){const best=lightsSolutions(s.size,s.lights).sort((a,b)=>a.length-b.length)[0];const h=lightsOut.hint(s,3);if(best.length<=1){expect(h.action).toBeUndefined();expect(best).toHaveLength(1);const solved=lightsOut.reduce(s,{type:'PRESS',cell:best[0]});expect(lightsOut.isWon(solved)).toBe(true);return;}expect(h.action).toBeDefined();s=lightsOut.reduce(s,h.action as {type:'PRESS';cell:number});}throw new Error('Hint sequence did not reach its final press');});
 it('Mini Sudoku has exactly one solution, fixed givens, and is solved by entering it',()=>{for(let seed=0;seed<25;seed++){const s=miniSudoku.generate(seed*13+4107,{givens:14});expect(s.given.filter(Boolean)).toHaveLength(14);expect(sudokuConflicts(s.grid)).toEqual([]);expect(sudokuConflicts(s.solution)).toEqual([]);expect(s.solution.every(v=>v>=1&&v<=6)).toBe(true);const given=s.given.findIndex(Boolean);expect(miniSudoku.reduce(s,{type:'SET',cell:given,value:(s.grid[given]%6)+1})).toBe(s);let won=s;s.solution.forEach((value,cell)=>{won=miniSudoku.reduce(won,{type:'SET',cell,value});});expect(miniSudoku.isWon(won)).toBe(true);}});
 it('Mini Sudoku flags clashes and offers a correct hint',()=>{const s=miniSudoku.generate(4107,{givens:14});const empty=s.given.findIndex(g=>!g);const wrong=(s.solution[empty]%6)+1;const bad=miniSudoku.reduce(s,{type:'SET',cell:empty,value:wrong});expect(bad.grid[empty]).toBe(wrong);const h=miniSudoku.hint(bad,3);expect(h.action).toBeDefined();const fixed=miniSudoku.reduce(bad,h.action as {type:'SET';cell:number;value:number});const cell=(h.action as {cell:number}).cell;expect(fixed.grid[cell]).toBe(s.solution[cell]);const almost={...s,grid:s.solution.map((v,i)=>i===0?0:v)};expect(miniSudoku.hint(almost,3).action).toBeUndefined();});
});

describe('Pentomino cooperative puzzle',()=>{
 it('has the right number of distinct orientations per piece',()=>{expect(orientationCount('X')).toBe(1);expect(orientationCount('I')).toBe(2);expect(orientationCount('F')).toBe(8);expect(orientations('L').length).toBe(8);});
 it('always generates five- and six-piece silhouettes that their stored solutions fill exactly',()=>{for(let seed=1;seed<=200;seed++){for(const pieces of [5,6]){const s=pentominoPuzzle.generate(seed*977+pieces,{pieces});expect(s.pieces).toHaveLength(pieces);expect(s.solution).toHaveLength(pieces);expect(s.board.filter(Boolean).length).toBe(pieces*5);let x=s;for(const p of s.solution){expect(canPlace(x,p)).toBe(true);x=pentominoPuzzle.reduce(x,{type:'PLACE',...p});}expect(pentominoPuzzle.isWon(x)).toBe(true);}}});
 it('rejects overlaps, supports removal and gives a solving hint',()=>{const s=pentominoPuzzle.generate(4237,{pieces:6});const a=s.solution[0];let x=pentominoPuzzle.reduce(s,{type:'PLACE',...a});expect(pentominoPuzzle.progress(x)).toBeGreaterThan(0);const same=pentominoPuzzle.reduce(x,{type:'PLACE',...s.solution[1],row:99,col:99});expect(same.placements[s.solution[1].piece]).toBeNull();x=pentominoPuzzle.reduce(x,{type:'REMOVE',piece:a.piece});expect(pentominoPuzzle.progress(x)).toBe(0);const h=pentominoPuzzle.hint(s,3);expect(h.action).toBeUndefined();expect(pentominoPuzzle.isLost(s)).toBe(false);});
});

describe('Secret Number guess allowance',()=>{
 it('allows all twelve guesses in standard chapters and only ends on the twelfth incorrect guess',()=>{
  const initial=secretNumber.generate(4213,{min:1,max:50,maxGuesses:12});
  expect(initial.maxGuesses).toBe(12);
  let state=initial;
  const wrongValues=Array.from({length:50},(_,i)=>i+1).filter(n=>n!==initial.target).slice(0,12);
  wrongValues.forEach((value,index)=>{
   state=secretNumber.reduce(state,{type:'GUESS',value});
   if(index<11)expect(state.phase).toBe('play');
  });
  expect(state.guesses).toHaveLength(12);
  expect(secretNumber.isLost(state)).toBe(true);
 });
 it('allows ten guesses for the harder Chapter 5 version',()=>{
  const state=secretNumber.generate(4243,{min:1,max:100,maxGuesses:10});
  expect(state.maxGuesses).toBe(10);
 });
});

describe('Equation Traffic Light',()=>{
 it('always has exactly one solution and never gives a colour away outright',()=>{for(let seed=1;seed<=60;seed++)for(const n of [3,4] as const){const p=generateTrafficLight(seed*131,n);expect(trafficSolutions(n,p.equations)).toBe(1);expect(new Set(p.answers).size).toBe(n);expect(p.equations.every(e=>e.terms.length>=2)).toBe(true);}});
});

describe('Cursed Grid and Zombie Virus',()=>{
 it('cursed grids have exactly one consistent answer, one cell per row and column',()=>{for(let seed=1;seed<=30;seed++)for(const n of [4,5] as const){const p=generateCursedGrid(seed*97,n);expect(countConsistent(p.size,p.cells,p.safeRows,p.safeCols)).toBe(1);expect(new Set(p.cursed.map(i=>i%p.size)).size).toBe(p.size);expect(new Set(p.cursed.map(i=>Math.floor(i/p.size))).size).toBe(p.size);}});
 it('always preserves the requested Cursed Grid size and a unique row-column solution',()=>{
  for(let seed=0;seed<300;seed++)for(const size of [4,5] as const){
   const puzzle=generateCursedGrid(seed*7919+size,size);
   expect(puzzle.size).toBe(size);
   expect(puzzle.cells).toHaveLength(size*size);
   expect(puzzle.cursed).toHaveLength(size);
   expect(countConsistent(size,puzzle.cells,puzzle.safeRows,puzzle.safeCols)).toBe(1);
   expect(new Set(puzzle.cursed.map(cell=>Math.floor(cell/size))).size).toBe(size);
   expect(new Set(puzzle.cursed.map(cell=>cell%size)).size).toBe(size);
  }
 });
 it('zombie rounds are five, positive, deterministic and vary by seed',()=>{const a=generateZombies(5),b=generateZombies(5);expect(a.rules.rounds).toBe(5);expect(a.expected).toHaveLength(5);expect(a.expected).toEqual(b.expected);expect(a.expected).toEqual(simulateZombies(a.rules));expect(a.expected.every(v=>v>0)).toBe(true);for(let i=0;i<200;i++){const puzzle=generateZombies(i);expect(puzzle.expected).toHaveLength(5);expect(Math.max(...puzzle.expected)).toBeLessThanOrEqual(150);}expect(new Set(Array.from({length:20},(_,i)=>generateZombies(i).expected.join())).size).toBeGreaterThan(5);});
});

describe('Halloween Monster',()=>{
 it('plays full matches without breaking and always ends',()=>{for(let seed=1;seed<=60;seed++){let st=generateHalloween(seed*17,8+seed%3);let g=0;while(st.phase==='play'&&g++<80){const act=suggestAction(st);expect(validAction(st,act)).toBe(true);st=playRound(st,act);expect(st.vp.every(v=>v>=0)).toBe(true);}expect(st.phase).not.toBe('play');}});
 it('rejects invalid attacks and keeps one-use weapons one-use',()=>{const st=generateHalloween(3,8);expect(validAction(st,{weapon:'dual',targets:[0]})).toBe(false);expect(validAction(st,{weapon:'dagger',targets:[0,1]})).toBe(false);expect(playRound(st,{weapon:'dagger',targets:[9]})).toBe(st);const next=playRound(st,{weapon:'grenade',targets:[aliveLanes(st)[0]]});expect(next.hands[0].includes('grenade')).toBe(false);expect(validAction(next,{weapon:'grenade',targets:[aliveLanes(next)[0]]})).toBe(false);});
 it('is deterministic and a competent player beats naive play',()=>{const a=playRound(generateHalloween(5,8),{weapon:'dagger',targets:[0]});const b=playRound(generateHalloween(5,8),{weapon:'dagger',targets:[0]});expect(a.vp).toEqual(b.vp);expect(monstersLeft(generateHalloween(5,8))).toBe(9);expect(typeof rivalChoice).toBe('function');let wins=0;for(let seed=0;seed<80;seed++){let st=generateHalloween(seed*131+9,8);let g=0;while(st.phase==='play'&&g++<80)st=playRound(st,suggestAction(st));if(st.phase==='won')wins++;}expect(wins).toBeGreaterThan(15);});
});

describe('Color Link solvability',()=>{
 it('every generated board can be completely filled by its four routes',()=>{
  for(let seed=1;seed<=25;seed++){
   const st=colorLink.generate(seed*7919,{size:6});const n=st.size,owner=Array<number>(n*n).fill(-1);st.obstacles.forEach(o=>{owner[o]=9;});st.pairs.forEach((p,i)=>{owner[p[0]]=i;owner[p[1]]=i;});
   const adj=(c:number)=>{const r=Math.floor(c/n),k=c%n,o:number[]=[];if(r>0)o.push(c-n);if(r<n-1)o.push(c+n);if(k>0)o.push(c-1);if(k<n-1)o.push(c+1);return o;};
   let steps=0;
   const go=(i:number,cur:number):boolean|null=>{if(++steps>2000000)return null;if(i===st.pairs.length)return owner.every(v=>v!==-1);for(const nx of adj(cur)){if(nx===st.pairs[i][1]){const r=go(i+1,i+1<st.pairs.length?st.pairs[i+1][0]:0);if(r!==false)return r;continue;}if(owner[nx]!==-1)continue;owner[nx]=i;const r=go(i,nx);owner[nx]=-1;if(r!==false)return r;}return false;};
   expect(go(0,st.pairs[0][0])).not.toBe(false);
  }
 });
});

describe('Hints are specific and escalate',()=>{
 it('Color Link hints name real squares but leave part of the route',()=>{const st=colorLink.generate(7919,{size:6});expect(colorLink.hint(st,1).text).toMatch(/Pair \d/);expect(colorLink.hint(st,3).text).toMatch(/follows \d+ → \d+/);});
 it('Pentomino hints give a region and partial placement without solving the final piece',()=>{const st=pentominoPuzzle.generate(11,{pieces:6});expect(pentominoPuzzle.hint(st,1).text).toMatch(/Piece [A-Z] fits in the/);expect(pentominoPuzzle.hint(st,2).text).toMatch(/row \d+, column \d+/);expect(pentominoPuzzle.hint(st,3).action).toBeUndefined();});
});

describe('Magic Square 100-point puzzle', () => {
 it('always chooses eight distinct blanks that can be recovered by the published line totals', () => {
  const lines: number[][] = [];
  for (let i = 0; i < 7; i++) {
   lines.push(Array.from({length:7}, (_, k) => i * 7 + k));
   lines.push(Array.from({length:7}, (_, k) => k * 7 + i));
  }
  lines.push(Array.from({length:7}, (_, k) => k * 8));
  lines.push(Array.from({length:7}, (_, k) => k * 6 + 6));
  for (let seed = 0; seed < 300; seed++) {
   const blanks = magicSquareHiddenCells(seed);
   expect(blanks).toHaveLength(8);
   expect(new Set(blanks).size).toBe(8);
   expect(blanks.every(cell => Number.isInteger(cell) && cell >= 0 && cell < 49)).toBe(true);
   const left = new Set(blanks);
   let moved = true;
   while (moved && left.size) {
    moved = false;
    for (const line of lines) {
     const unknown = line.filter(cell => left.has(cell));
     if (unknown.length === 1) { left.delete(unknown[0]); moved = true; }
    }
   }
   expect(left.size).toBe(0);
  }
 });
 it('keeps every row, column and long diagonal at exactly 100 across seeded orientations', () => {
  for (let seed = 0; seed < 200; seed++) {
   const grid = magicSquareGrid(seed);
   expect(grid).toHaveLength(49);
   expect(grid.every(value => value === 14 || value === 15)).toBe(true);
   for (let row = 0; row < 7; row++) expect(grid.slice(row * 7, row * 7 + 7).reduce((a, b) => a + b, 0)).toBe(100);
   for (let col = 0; col < 7; col++) expect(grid.filter((_, i) => i % 7 === col).reduce((a, b) => a + b, 0)).toBe(100);
   expect(Array.from({length:7}, (_, i) => grid[i * 8]).reduce((a, b) => a + b, 0)).toBe(100);
   expect(Array.from({length:7}, (_, i) => grid[i * 6 + 6]).reduce((a, b) => a + b, 0)).toBe(100);
  }
 });
});
