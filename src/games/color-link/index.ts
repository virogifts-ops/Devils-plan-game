import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';

export interface LinkConfig { size: number; }
export interface LinkState { size: number; pairs: [number, number][]; obstacles: number[]; paths: number[][]; phase: 'play' | 'won'; }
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
   for(const col of cols){if(row===0&&col===0)continue;coords.push([row,col]);}
  }
  const rotations=Math.floor(rng()*4);
  const flip=rng()<0.5;
  const transform=(row:number,col:number)=>{
   if(flip)col=size-1-col;
   for(let r=0;r<rotations;r++)[row,col]=[col,size-1-row];
   return row*size+col;
  };
  const cellAt=(index:number)=>transform(coords[index][0],coords[index][1]);
  const obstacles=[transform(0,0)];
  // Cut the snake route into three segments of varying length so replays do not repeat the same layout.
  // Re-cut until no pair's endpoints touch, so every pair needs a real route.
  const total=coords.length;
  const touching=(a:number,b:number)=>Math.abs(Math.floor(a/size)-Math.floor(b/size))+Math.abs(a%size-b%size)<=1;
  let routes:number[][]=[];
  for(let attempt=0;attempt<200;attempt++){
    const first=5+Math.floor(rng()*Math.max(1,Math.floor(total/2)-8));
    const second=first+5+Math.floor(rng()*Math.max(1,total-5-(first+5)+1));
    const cuts=[0,first,second,total];
    routes=[0,1,2].map(k=>Array.from({length:cuts[k+1]-cuts[k]},(_,i)=>cellAt(cuts[k]+i)));
    if(routes.every(route=>!touching(route[0],route[route.length-1])))break;
  }
  const pairs=routes.map(route=>[route[0],route[route.length-1]] as [number,number]);
  return{size,pairs,obstacles,paths:[],phase:'play'};
 },
 reduce(state,action){
  if(state.phase!=='play'||action.pair<0||action.pair>=state.pairs.length)return state;
  if(action.type==='CLEAR_PATH'){if(!state.paths[action.pair])return state;const paths=Array.from({length:state.pairs.length},(_,i)=>i===action.pair?[]:(state.paths[i]||[]));return{...state,paths};}
  const path=action.cells;
  const endpoints=state.pairs[action.pair];
  if(path.length<2||!endpoints.includes(path[0])||!endpoints.includes(path[path.length-1])||path[0]===path[path.length-1]||!endpoints.includes(path[0])||!endpoints.includes(path[path.length-1]))return state;
  const obstacles=state.obstacles||[];
  if(path.some((cell,i)=>!Number.isInteger(cell)||cell<0||cell>=state.size*state.size||obstacles.includes(cell)||(i>0&&!adjacent(path[i-1],cell,state.size))))return state;
  if(new Set(path).size!==path.length)return state;
  const otherCells=state.paths.filter((_,i)=>i!==action.pair).flat();
  if(path.some(cell=>otherCells.includes(cell)))return state;
  const paths=[...state.paths];paths[action.pair]=[...path];
  const allRoutesPresent=state.pairs.every((_,i)=>(paths[i]?.length||0)>1);
  const covered=new Set(paths.flat());
  return{...state,paths,phase:allRoutesPresent&&covered.size===state.size*state.size-(state.obstacles||[]).length?'won':'play'};
 },
 isWon:s=>s.phase==='won',
 isLost:()=>false,
 hint(s,tier):HintPayload{
  return tier===1?{tier,type:'nudge',text:'The matching endpoints are deliberately far apart. Plan a winding route around the blocked square; routes cannot cross, share squares or pass through the obstacle.'}:tier===2?{tier,type:'reveal',cell:[Math.floor(s.pairs[0][0]/s.size),s.pairs[0][0]%s.size]}:{tier,type:'solveStep',text:'Trace the longest route first, then fit the other two into the remaining corridors. Every open square must belong to exactly one route. The obstacle is blocked.'};
 },
 progress:s=>s.pairs.filter((_,i)=>(s.paths[i]?.length||0)>1).length/s.pairs.length
};
