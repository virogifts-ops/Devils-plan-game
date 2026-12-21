import type{GameModule,HintPayload}from'../../engine/GameModule';
import{mulberry32}from'../../engine/rng';
export type Habitat='forest'|'water'|'savannah';
export interface ZooAnimal{id:string;name:string}
export interface ZooClue{kind:'in'|'not'|'same'|'different';a:string;b?:string;habitat?:Habitat;text:string}
export interface ZooConfig{count:number}
export interface ZooState{animals:ZooAnimal[];clues:ZooClue[];solution:Record<string,Habitat>;assignments:Record<string,Habitat>;phase:'play'|'won'}
export type ZooAction={type:'ASSIGN';animalId:string;habitat:Habitat};
const habitats:Habitat[]=['forest','water','savannah'];
const zoneName:Record<Habitat,string>={forest:'Zone 1',water:'Zone 2',savannah:'Zone 3'};
const bank:ZooAnimal[]=[{id:'fox',name:'Fox'},{id:'owl',name:'Owl'},{id:'bear',name:'Bear'},{id:'otter',name:'Otter'},{id:'dolphin',name:'Dolphin'},{id:'turtle',name:'Turtle'},{id:'lion',name:'Lion'},{id:'zebra',name:'Zebra'},{id:'giraffe',name:'Giraffe'}];
function matches(clue:ZooClue,assignment:Record<string,Habitat>):boolean{
 if(clue.kind==='in')return assignment[clue.a]===clue.habitat;
 if(clue.kind==='not')return assignment[clue.a]!==clue.habitat;
 if(clue.kind==='same')return assignment[clue.a]===assignment[clue.b!];
 return assignment[clue.a]!==assignment[clue.b!];
}
function candidates(ids:string[]):Record<string,Habitat>[] {
 const out:Record<string,Habitat>[]=[];const total=Math.pow(3,ids.length);
 for(let mask=0;mask<total;mask++){let n=mask;const a:Record<string,Habitat>={};const counts:Record<Habitat,number>={forest:0,water:0,savannah:0};for(const id of ids){const h=habitats[n%3];n=Math.floor(n/3);a[id]=h;counts[h]++;}if(habitats.every(h=>counts[h]===Math.floor(ids.length/3)))out.push(a);}
 return out;
}
export const zoo:GameModule<ZooState,ZooConfig,ZooAction>={
 id:'zoo',meta:{name:'Zoo',chapter:2,difficulty:5,skills:['logic','planning'],origin:'S1'},
 generate(seed,cfg){const rng=mulberry32(seed);const animals=bank.slice(0,Math.min(9,Math.max(6,cfg.count)));const ids=animals.map(a=>a.id);const solution:Record<string,Habitat>={};const deck=[...habitats,...habitats,...(ids.length>6?habitats:[])];for(let i=deck.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}ids.forEach((id,i)=>solution[id]=deck[i]);
 const names=Object.fromEntries(animals.map(a=>[a.id,a.name]));const pool:ZooClue[]=[];
 for(const id of ids)for(const h of habitats){const kind=solution[id]===h?'in':'not';pool.push({kind,a:id,habitat:h,text:kind==='in'?names[id]+' is in '+zoneName[h]+'.':names[id]+' is not in '+zoneName[h]+'.'});}
 for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++){const same=solution[ids[i]]===solution[ids[j]];pool.push({kind:same?'same':'different',a:ids[i],b:ids[j],text:same?names[ids[i]]+' shares a habitat with '+names[ids[j]]+'.':names[ids[i]]+' and '+names[ids[j]]+' are in different habitats.'});}
 for(let i=pool.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
 let possible=candidates(ids);const clues:ZooClue[]=[];for(const clue of pool){const next=possible.filter(a=>matches(clue,a));if(next.length>0&&next.length<possible.length){clues.push(clue);possible=next;}if(possible.length===1)break;}
 return{animals,clues,solution,assignments:{},phase:'play'};},
 reduce(s,a){if(s.phase==='won'||!s.animals.some(v=>v.id===a.animalId)||!habitats.includes(a.habitat))return s;const assignments={...s.assignments,[a.animalId]:a.habitat};const phase=s.animals.every(v=>assignments[v.id]===s.solution[v.id])?'won':'play';return{...s,assignments,phase};},
 isWon:s=>s.phase==='won',isLost:()=>false,
 hint(s,tier):HintPayload{const missing=s.animals.find(v=>!s.assignments[v.id]);const clue=s.clues.find(c=>!s.assignments[c.a]||(c.b&&!s.assignments[c.b]));return tier===1?{tier,type:'nudge',text:'Use the clues together. A clue that two animals share a habitat is not enough on its own: combine it with the clues that rule out habitats and remember each enclosure has exactly '+Math.floor(s.animals.length/3)+' animals.'}:tier===2?{tier,type:'reveal',cell:[0,0],text:clue?clue.text:'Check the remaining animal against the habitat counts.'}:{tier,type:'solveStep',text:missing?missing.name+' belongs in '+zoneName[s.solution[missing.id]]+'.':'All placements are correct.'};},
 progress:s=>s.animals.filter(v=>s.assignments[v.id]===s.solution[v.id]).length/s.animals.length
};