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
  // The snake must stay one connected path. On an even board both corners on one diagonal break it, so the second blocked square is the opposite end of the last row.
  const lastCol=size%2===0?0:size-1;
  const coords:number[][]=[];
  for(let row=0;row<size;row++){
   const cols=row%2===0?Array.from({length:size},(_,i)=>i):Array.from({length:size},(_,i)=>size-1-i);
   for(const col of cols){if((row===0&&col===0)||(row===size-1&&col===lastCol))continue;coords.push([row,col]);}
  }
  const rotations=Math.floor(rng()*4);
  const flip=rng()<0.5;
  const transform=(row:number,col:number)=>{
   if(flip)col=size-1-col;
   for(let r=0;r<rotations;r++)[row,col]=[col,size-1-row];
   return row*size+col;
  };
  const cellAt=(index:number)=>transform(coords[index][0],coords[index][1]);
  const obstacles=[transform(0,0),transform(size-1,lastCol)];
  const total=coords.length;
  const touching=(a:number,b:number)=>Math.abs(Math.floor(a/size)-Math.floor(b/size))+Math.abs(a%size-b%size)<=1;
  let routes:number[][]=[];
  for(let attempt=0;attempt<300;attempt++){
   const cuts=[0];
   for(let k=1;k<4;k++){
    const ideal=Math.round(total*k/4);
    const low=Math.max(cuts[k-1]+5,ideal-2);
    const high=Math.min(total-(4-k)*5,ideal+2);
    cuts.push(low+Math.floor(rng()*Math.max(1,high-low+1)));
   }
   cuts.push(total);
   routes=[0,1,2,3].map(k=>Array.from({length:cuts[k+1]-cuts[k]},(_,i)=>cellAt(cuts[k]+i)));
   if(routes.every(route=>route.length>=5&&!touching(route[0],route[route.length-1])))break;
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
  const n=s.size,owner=Array<number>(n*s.size).fill(-1);s.obstacles.forEach(o=>{owner[o]=9;});s.pairs.forEach((p,i)=>{owner[p[0]]=i;owner[p[1]]=i;});
  const routes:number[][]=s.pairs.map(p=>[p[0]]);let steps=0;
  const near=(c:number)=>{const r=Math.floor(c/n),k=c%n,o:number[]=[];if(r>0)o.push(c-n);if(r<n-1)o.push(c+n);if(k>0)o.push(c-1);if(k<n-1)o.push(c+1);return o;};
  const go=(i:number,cur:number):boolean=>{if(++steps>3000000)return false;if(i===s.pairs.length)return owner.every(v=>v!==-1);for(const nx of near(cur)){if(nx===s.pairs[i][1]){routes[i].push(nx);const next=i+1<s.pairs.length?s.pairs[i+1][0]:0;if(go(i+1,next))return true;routes[i].pop();continue;}if(owner[nx]!==-1)continue;owner[nx]=i;routes[i].push(nx);if(go(i,nx))return true;routes[i].pop();owner[nx]=-1;}return false;};
  const solved=go(0,s.pairs[0][0]);
  const label=(c:number)=>`${c+1}`;
  const pick=Math.max(0,s.pairs.findIndex((_,i)=>(s.paths[i]?.length||0)<2));
  if(!solved)return tier===1?{tier,type:'nudge',text:'Start with the squares that have only two open neighbours: the route has to pass straight through them.'}:{tier,type:'nudge',text:'Erase a route and redraw it, keeping every square used.'};
  const r=routes[pick];
  const partial=(count:number)=>r.slice(0,Math.min(count,Math.max(1,r.length-1)));
  return tier===1?{tier,type:'nudge',text:`Pair ${pick+1} uses ${r.length} squares and begins ${partial(3).map(label).join(' → ')}. Every other square must belong to one of the other pairs.`}:tier===2?{tier,type:'reveal',cell:[Math.floor(r[0]/n),r[0]%n],text:`Pair ${pick+1} begins ${partial(Math.ceil(r.length/2)).map(label).join(' → ')}.`}:{tier,type:'solveStep',text:`Pair ${pick+1} continues ${partial(3).map(label).join(' → ')}. Work out the remaining turns without crossing another path.`};
 },
 progress:s=>s.pairs.filter((_,i)=>(s.paths[i]?.length||0)>1).length/s.pairs.length
};
