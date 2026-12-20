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
 const npcs=roles.map((role,index)=>{
  const truthfulness=truthTypes[Math.floor(rng()*truthTypes.length)];
  const statements=Array.from({length:statementsPerNpc},(_,n)=>{
   let subject=Math.floor(rng()*count);while(subject===index)subject=Math.floor(rng()*count);
   const isTrue=roles[subject]==='virus';const tellsTruth=truthfulness==='always'||(truthfulness==='alternating'&&n%2===0);const claim:NpcRole=tellsTruth?(isTrue?'virus':'survivor'):(isTrue?'survivor':'virus');
   return{id:`npc-${index}-statement-${n}`,subjectId:`npc-${subject}`,claim,text:`${names[subject%names.length]} is ${claim==='virus'?'infected':'clear'}.`,isTrue:claim===(roles[subject])};
  });
  return{id:`npc-${index}`,name:names[index%names.length],role,truthfulness,statements};
 });
 return coverEveryone(seed,npcs,roles);
}
function coverEveryone(seed:number,npcs:Npc[],roles:NpcRole[]):Npc[]{
 // Each statement's truthfulness is public, so it pins down its subject. Make sure nobody is left unmentioned,
 // otherwise that player's role could only be guessed.
 const rng=mulberry32(seed^0x9e3779b9);const count=npcs.length;
 const subjectOf=(st:Statement)=>Number(st.subjectId.slice(4));
 const tally=()=>{const t=Array(count).fill(0);npcs.forEach(n=>n.statements.forEach(st=>{t[subjectOf(st)]++;}));return t;};
 for(let guard=0;guard<count*4;guard++){
  const t=tally();const missing=t.findIndex(v=>v===0);if(missing<0)break;
  const slots:{npc:number;n:number}[]=[];
  npcs.forEach((npc,i)=>{if(i!==missing)npc.statements.forEach((st,n)=>{if(t[subjectOf(st)]>1)slots.push({npc:i,n});});});
  if(!slots.length)break;
  const {npc,n}=slots[Math.floor(rng()*slots.length)];
  const speaker=npcs[npc];const old=speaker.statements[n];
  const tellsTruth=speaker.truthfulness==='always'||(speaker.truthfulness==='alternating'&&n%2===0);
  const isTrue=roles[missing]==='virus';const claim:NpcRole=tellsTruth?(isTrue?'virus':'survivor'):(isTrue?'survivor':'virus');
  speaker.statements[n]={id:old.id,subjectId:`npc-${missing}`,claim,text:`${names[missing%names.length]} is ${claim==='virus'?'infected':'clear'}.`,isTrue:claim===roles[missing]};
 }
 return npcs;
}
