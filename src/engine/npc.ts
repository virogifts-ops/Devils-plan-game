import {mulberry32} from './rng';
export type NpcRole='virus'|'survivor';
export type NpcTruthfulness='always'|'never'|'alternating';
export interface Statement {id:string;subjectId:string;claim:NpcRole;text:string;isTrue:boolean;}
export interface Npc {id:string;name:string;role:NpcRole;truthfulness:NpcTruthfulness;statements:Statement[];}
const names=['Aster','Briar','Cedar','Dahlia','Ember','Flint','Hollis','Indigo','Juniper','Kestrel'];
export function generateNpcTable(seed:number,count:number,virusCount:number,statementsPerNpc=2):Npc[]{
 const rng=mulberry32(seed);const roles:NpcRole[]=Array.from({length:count},(_,i)=>i<virusCount?'virus':'survivor');
 for(let i=roles.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[roles[i],roles[j]]=[roles[j],roles[i]];}
 const truthTypes:NpcTruthfulness[]=['always','never','alternating'];
 return roles.map((role,index)=>{
  const truthfulness=truthTypes[Math.floor(rng()*truthTypes.length)];
  const statements=Array.from({length:statementsPerNpc},(_,n)=>{
   let subject=Math.floor(rng()*count);while(subject===index)subject=Math.floor(rng()*count);
   const isTrue=roles[subject]==='virus';const tellsTruth=truthfulness==='always'||(truthfulness==='alternating'&&n%2===0);const claim:NpcRole=tellsTruth?(isTrue?'virus':'survivor'):(isTrue?'survivor':'virus');
   return{id:`npc-${index}-statement-${n}`,subjectId:`npc-${subject}`,claim,text:`${names[subject%names.length]} is ${claim==='virus'?'infected':'clear'}.`,isTrue:claim===(roles[subject])};
  });
  return{id:`npc-${index}`,name:names[index%names.length],role,truthfulness,statements};
 });
}
