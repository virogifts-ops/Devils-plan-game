import type{GameModule,HintPayload}from'../../engine/GameModule';
import{mulberry32}from'../../engine/rng';

export type Habitat='forest'|'water'|'savannah';
export interface ZooAnimal{id:string;name:string;allowed:Habitat[]}
export interface ZooClue{kind:'in'|'not'|'same'|'different';a:string;b?:string;habitat?:Habitat;text:string}
export interface ZooConfig{count?:number}
export interface ZooState{animals:ZooAnimal[];clues:ZooClue[];solution:Record<string,Habitat>;assignments:Record<string,Habitat>;phase:'play'|'won'}
export type ZooAction={type:'ASSIGN';animalId:string;habitat:Habitat};

const habitats:Habitat[]=['forest','water','savannah'];
const zoneName:Record<Habitat,string>={forest:'Forest',water:'Water',savannah:'Savannah'};

// Each animal is only offered habitats that are ecologically plausible.
// Flexible species make the enclosure puzzle a deduction challenge rather
// than a random assignment exercise.
const bank:ZooAnimal[]=[
 {id:'fox',name:'Fox',allowed:['forest','savannah']},
 {id:'owl',name:'Owl',allowed:['forest','savannah']},
 {id:'bear',name:'Bear',allowed:['forest','water']},
 {id:'otter',name:'Otter',allowed:['water','forest']},
 {id:'dolphin',name:'Dolphin',allowed:['water']},
 {id:'turtle',name:'Turtle',allowed:['water','forest']},
 {id:'lion',name:'Lion',allowed:['savannah','forest']},
 {id:'zebra',name:'Zebra',allowed:['savannah','forest']},
 {id:'giraffe',name:'Giraffe',allowed:['savannah','forest']}
];

function matches(clue:ZooClue,assignment:Record<string,Habitat>):boolean{
 if(clue.kind==='in')return assignment[clue.a]===clue.habitat;
 if(clue.kind==='not')return assignment[clue.a]!==clue.habitat;
 if(clue.kind==='same')return assignment[clue.a]===assignment[clue.b!];
 return assignment[clue.a]!==assignment[clue.b!];
}

function candidates(animals:ZooAnimal[]):Record<string,Habitat>[] {
 const out:Record<string,Habitat>[]=[];
 const counts:Record<Habitat,number>={forest:0,water:0,savannah:0};
 const assignment:Record<string,Habitat>={};
 function visit(index:number){
  if(index===animals.length){
   if(habitats.every(h=>counts[h]===3))out.push({...assignment});
   return;
  }
  const animal=animals[index];
  for(const habitat of animal.allowed){
   if(counts[habitat]>=3)continue;
   assignment[animal.id]=habitat;counts[habitat]++;
   visit(index+1);
   counts[habitat]--;delete assignment[animal.id];
  }
 }
 visit(0);
 return out;
}

export const zoo:GameModule<ZooState,ZooConfig,ZooAction>={
 id:'zoo',meta:{name:'Zoo',chapter:2,difficulty:6,skills:['logic','planning'],origin:'S1'},
 generate(seed,_cfg){
  const rng=mulberry32(seed);
  const animals=bank.map(animal=>({...animal,allowed:[...animal.allowed]}));
  let possible=candidates(animals);
  const solution=possible[Math.floor(rng()*possible.length)];
  const names=Object.fromEntries(animals.map(animal=>[animal.id,animal.name]));
  const pool:ZooClue[]=[];
  for(const animal of animals)for(const habitat of animal.allowed){
   const kind=solution[animal.id]===habitat?'in':'not';
   pool.push({kind,a:animal.id,habitat,text:kind==='in'?names[animal.id]+' is in the '+zoneName[habitat]+' enclosure.':names[animal.id]+' is not in the '+zoneName[habitat]+' enclosure.'});
  }
  for(let i=0;i<animals.length;i++)for(let j=i+1;j<animals.length;j++){
   const same=solution[animals[i].id]===solution[animals[j].id];
   pool.push({kind:same?'same':'different',a:animals[i].id,b:animals[j].id,text:same?names[animals[i].id]+' shares an enclosure with '+names[animals[j].id]+'.':names[animals[i].id]+' and '+names[animals[j].id]+' are in different enclosures.'});
  }
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  for(const clue of pool){const next=possible.filter(assignment=>matches(clue,assignment));if(next.length>0&&next.length<possible.length){possible=next;if(possible.length===1)break;}}
  return{animals,clues:pool.filter(clue=>{let before=possible;return before.length===1&&matches(clue,solution);}).slice(0,0),solution,assignments:{},phase:'play'};
 },
 reduce(state,action){
  if(state.phase==='won')return state;
  const animal=state.animals.find(value=>value.id===action.animalId);
  if(!animal||!animal.allowed.includes(action.habitat))return state;
  const assignments={...state.assignments,[action.animalId]:action.habitat};
  const phase=state.animals.every(value=>assignments[value.id]===state.solution[value.id])?'won':'play';
  return{...state,assignments,phase};
 },
 isWon:state=>state.phase==='won',isLost:()=>false,
 hint(state,tier):HintPayload{
  const missing=state.animals.find(animal=>!state.assignments[animal.id]);
  const clue=state.clues.find(value=>!state.assignments[value.a]||(value.b&&!state.assignments[value.b]));
  return tier===1?{tier,type:'nudge',text:'Only use habitats listed as suitable for each species. Each enclosure must hold exactly three animals, so combine the habitat limits with the relationship clues.'}:tier===2?{tier,type:'reveal',cell:[0,0],text:clue?clue.text:'Check the remaining animal against the enclosure capacities.'}:{tier,type:'solveStep',text:missing?missing.name+' belongs in the '+zoneName[state.solution[missing.id]]+' enclosure.':'All placements are correct.'};
 },
 progress:state=>state.animals.filter(animal=>state.assignments[animal.id]===state.solution[animal.id]).length/state.animals.length
};
