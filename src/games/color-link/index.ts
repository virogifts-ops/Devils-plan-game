import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';

export interface LinkConfig { size: number; }
export interface LinkState { size: number; pairs: [number, number][]; paths: number[][]; phase: 'play' | 'won'; }
export type LinkAction = { type: 'SET_PATH'; pair: number; cells: number[] } | { type: 'CLEAR_PATH'; pair: number };

const adjacent=(a:number,b:number,size:number)=>Math.abs(Math.floor(a/size)-Math.floor(b/size))+Math.abs(a%size-b%size)===1;
const distance=(a:number,b:number,size:number)=>Math.abs(Math.floor(a/size)-Math.floor(b/size))+Math.abs(a%size-b%size);

export const colorLink:GameModule<LinkState,LinkConfig,LinkAction>={
 id:'color-link',
 meta:{name:'Color Link',chapter:1,difficulty:6,skills:['spatial','planning'],origin:'S3'},
 generate(seed,cfg){
  const rng=mulberry32(seed);
  const size=cfg.size;
  const candidates:[number,number][]=[];
  for(let a=0;a<size*size;a++)for(let b=a+1;b<size*size;b++)if(distance(a,b,size)>=Math.max(3,Math.floor(size*0.7)))candidates.push([a,b]);
  for(let i=candidates.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[candidates[i],candidates[j]]=[candidates[j],candidates[i]];}
  const pairs:[number,number][]=[];
  const used=new Set<number>();
  for(const pair of candidates){
   if(!used.has(pair[0])&&!used.has(pair[1])){
    pairs.push(pair);used.add(pair[0]);used.add(pair[1]);
    if(pairs.length===3)break;
   }
  }
  return{size,pairs,paths:[],phase:'play'};
 },
 reduce(state,action){
  if(state.phase!=='play'||action.pair<0||action.pair>=state.pairs.length)return state;
  if(action.type==='CLEAR_PATH'){if(!state.paths[action.pair])return state;const paths=[...state.paths];delete paths[action.pair];return{...state,paths};}
  const path=action.cells;
  if(path.length<2||path[0]!==state.pairs[action.pair][0]||path[path.length-1]!==state.pairs[action.pair][1])return state;
  if(path.some((cell,i)=>!Number.isInteger(cell)||cell<0||cell>=state.size*state.size||(i>0&&!adjacent(path[i-1],cell,state.size))))return state;
  if(new Set(path).size!==path.length)return state;
  const otherCells=state.paths.filter((_,i)=>i!==action.pair).flat();
  if(path.some(cell=>otherCells.includes(cell)))return state;
  const paths=[...state.paths];paths[action.pair]=[...path];
  return{...state,paths,phase:state.pairs.every((_,i)=>Array.isArray(paths[i]))?'won':'play'};
 },
 isWon:s=>s.phase==='won',
 isLost:()=>false,
 hint(s,tier):HintPayload{
  return tier===1?{tier,type:'nudge',text:'The matching endpoints are deliberately far apart. Plan a winding route through the open cells; routes cannot cross or share squares.'}:tier===2?{tier,type:'reveal',cell:[Math.floor(s.pairs[0][0]/s.size),s.pairs[0][0]%s.size]}:{tier,type:'solveStep',text:'Try routing the outside pairs around the board edges before connecting the remaining pair.'};
 },
 progress:s=>s.pairs.filter((_,i)=>Array.isArray(s.paths[i])).length/s.pairs.length
};
