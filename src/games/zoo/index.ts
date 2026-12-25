import type{GameModule,HintPayload}from'../../engine/GameModule';
import{mulberry32}from'../../engine/rng';

export type Habitat='forest'|'water'|'savannah';
export interface ZooAnimal{id:string;name:string;allowed:Habitat[]}
export interface ZooClue{kind:'in'|'not'|'same'|'different'|'one'|'neither';a:string;b?:string;habitat?:Habitat;text:string}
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
 if(clue.kind==='different')return assignment[clue.a]!==assignment[clue.b!];
 const a=assignment[clue.a]===clue.habitat;
 const b=assignment[clue.b!]===clue.habitat;
 return clue.kind==='one'?(a!==b):(!a&&!b);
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
 id:'zoo',meta:{name:'Habitat Logic',chapter:2,difficulty:7,skills:['logic','planning'],origin:'S1'},
 generate(seed,_cfg){
  const rng=mulberry32(seed);
  const animals=bank.map(animal=>({...animal,allowed:[...animal.allowed]}));
  let possible=candidates(animals);
  const solution=possible[Math.floor(rng()*possible.length)];
  const names=Object.fromEntries(animals.map(animal=>[animal.id,animal.name]));
  const pool:ZooClue[]=[];
  // Prefer compound, deduction-style clues over direct animal-to-enclosure statements.
  for(let i=0;i<animals.length;i++)for(let j=i+1;j<animals.length;j++){
   const a=animals[i],b=animals[j];
   const same=solution[a.id]===solution[b.id];
   pool.push({kind:same?'same':'different',a:a.id,b:b.id,text:same
    ?'The '+names[a.id]+' and '+names[b.id]+' occupy the same enclosure; they are never separated.'
    :'The '+names[a.id]+' and '+names[b.id]+' must be housed apart.'});
   for(const habitat of habitats){
    const inA=solution[a.id]===habitat,inB=solution[b.id]===habitat;
    if(inA!==inB)pool.push({kind:'one',a:a.id,b:b.id,habitat,text:'Of the '+names[a.id]+' and '+names[b.id]+', exactly one belongs in the '+zoneName[habitat]+' enclosure.'});
    if(!inA&&!inB)pool.push({kind:'neither',a:a.id,b:b.id,habitat,text:'Neither the '+names[a.id]+' nor the '+names[b.id]+' can be placed in the '+zoneName[habitat]+' enclosure.'});
   }
  }
  // Direct clues remain available as a fallback, but compound clues are considered first.
  const direct:ZooClue[]=[];
  for(const animal of animals)for(const habitat of animal.allowed){
   const kind=solution[animal.id]===habitat?'in':'not';
   direct.push({kind,a:animal.id,habitat,text:kind==='in'
    ?'The '+names[animal.id]+' has its home in the '+zoneName[habitat]+' enclosure.'
    :'The '+names[animal.id]+' cannot be housed in the '+zoneName[habitat]+' enclosure.'});
  }
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  for(let i=direct.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[direct[i],direct[j]]=[direct[j],direct[i]];}
  pool.push(...direct);
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
  const clues:ZooClue[]=[];
  for(const clue of pool){const next=possible.filter(assignment=>matches(clue,assignment));if(next.length>0&&next.length<possible.length){clues.push(clue);possible=next;if(possible.length===1)break;}}
  return{animals,clues,solution,assignments:{},phase:'play'};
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
  const remaining=state.animals.filter(animal=>!state.assignments[animal.id]).length;
  return tier===1?{tier,type:'nudge',text:'Only use habitats listed as suitable for each species. Each enclosure must hold exactly three animals, so combine the habitat limits with the relationship clues.'}:tier===2?{tier,type:'reveal',cell:[0,0],text:clue?clue.text:'Check the remaining animal against the enclosure capacities.'}:{tier,type:'solveStep',text:missing&&remaining>1?`Check ${missing.name} against the habitat limits and the relationship clues before assigning its enclosure.`:'Review the capacity and relationship clues once more; do not guess the final enclosure from a single remaining space.'};
 },
 progress:state=>state.animals.filter(animal=>state.assignments[animal.id]===state.solution[animal.id]).length/state.animals.length
};
