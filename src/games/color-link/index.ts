import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';

export interface LinkConfig { size: number; }
export interface LinkState { size: number; pairs: [number, number][]; paths: number[][]; phase: 'play' | 'won'; }
export type LinkAction = { type: 'SET_PATH'; pair: number; cells: number[] } | { type: 'CLEAR_PATH'; pair: number };

const adjacent=(a:number,b:number,size:number)=>Math.abs(Math.floor(a/size)-Math.floor(b/size))+Math.abs(a%size-b%size)===1;

export const colorLink:GameModule<LinkState,LinkConfig,LinkAction>={
 id:'color-link',
 meta:{name:'Color Link',chapter:1,difficulty:6,skills:['spatial','planning'],origin:'S3'},
 generate(seed,cfg){
  const rng=mulberry32(seed);
  const size=cfg.size;
  const coords:number[][]=[];
  for(let row=0;row<size;row++){
   const cols=row%2===0?Array.from({length:size},(_,i)=>i):Array.from({length:size},(_,i)=>size-1-i);
   for(const col of cols)coords.push([row,col]);
  }
  const rotations=Math.floor(rng()*4);
  const flip=rng()<0.5;
  const cellAt=(index:number)=>{
   let [row,col]=coords[index];
   if(flip)col=size-1-col;
   for(let r=0;r<rotations;r++)[row,col]=[col,size-1-row];
   return row*size+col;
  };
  const cuts=[0,8,16,size*size];
  const routes=[Array.from({length:cuts[1]-cuts[0]},(_,i)=>cellAt(cuts[0]+i)),Array.from({length:cuts[2]-cuts[1]},(_,i)=>cellAt(cuts[1]+i)),Array.from({length:cuts[3]-cuts[2]},(_,i)=>cellAt(cuts[2]+i))];
  const pairs=routes.map(route=>[route[0],route[route.length-1]] as [number,number]);
  return{size,pairs,paths:[],phase:'play'};
 },
 reduce(state,action){
  if(state.phase!=='play'||action.pair<0||action.pair>=state.pairs.length)return state;
  if(action.type==='CLEAR_PATH'){if(!state.paths[action.pair])return state;const paths=Array.from({length:state.pairs.length},(_,i)=>i===action.pair?[]:(state.paths[i]||[]));return{...state,paths};}
  const path=action.cells;
  const endpoints=state.pairs[action.pair];
  if(path.length<2||!endpoints.includes(path[0])||!endpoints.includes(path[path.length-1])||path[0]===path[path.length-1]||!endpoints.includes(path[0])||!endpoints.includes(path[path.length-1]))return state;
  if(path.some((cell,i)=>!Number.isInteger(cell)||cell<0||cell>=state.size*state.size||(i>0&&!adjacent(path[i-1],cell,state.size))))return state;
  if(new Set(path).size!==path.length)return state;
  const otherCells=state.paths.filter((_,i)=>i!==action.pair).flat();
  if(path.some(cell=>otherCells.includes(cell)))return state;
  const paths=[...state.paths];paths[action.pair]=[...path];
  const allRoutesPresent=state.pairs.every((_,i)=>(paths[i]?.length||0)>1);
  const covered=new Set(paths.flat());
  return{...state,paths,phase:allRoutesPresent&&covered.size===state.size*state.size?'won':'play'};
 },
 isWon:s=>s.phase==='won',
 isLost:()=>false,
 hint(s,tier):HintPayload{
  return tier===1?{tier,type:'nudge',text:'The matching endpoints are deliberately far apart. Plan a winding route through the open cells; routes cannot cross or share squares.'}:tier===2?{tier,type:'reveal',cell:[Math.floor(s.pairs[0][0]/s.size),s.pairs[0][0]%s.size]}:{tier,type:'solveStep',text:'Trace the longest route first, then fit the other two into the remaining corridors. Every square must belong to exactly one route.'};
 },
 progress:s=>s.pairs.filter((_,i)=>Array.isArray(s.paths[i])).length/s.pairs.length
};
