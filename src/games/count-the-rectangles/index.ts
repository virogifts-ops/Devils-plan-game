import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';

export interface Rect { r1:number; c1:number; r2:number; c2:number; }
export interface Config { rows:number; cols:number; target:number; valueMin:number; valueMax:number; minSolutions:number; maxSolutions:number; mode:'count'|'find'; shape?:string[]; maxTotalValue?:number; }
export interface State { rows:number; cols:number; grid:number[][]; target:number; mode:'count'|'find'; found:Rect[]; totalCount:number; submitted?:number; wrongSubmits:number; phase:'playing'|'won'|'lost'; }
export type Action = {type:'SUBMIT_COUNT';count:number}|{type:'TIMEOUT'};
function rectSum(grid:number[][],r:Rect){let sum=0;for(let i=r.r1;i<=r.r2;i++)for(let j=r.c1;j<=r.c2;j++)sum+=grid[i][j];return sum;}
export function countAllRectangles(grid:number[][],target:number):Rect[]{const out:Rect[]=[];for(let r1=0;r1<grid.length;r1++)for(let r2=r1;r2<grid.length;r2++)for(let c1=0;c1<grid[0].length;c1++)for(let c2=c1;c2<grid[0].length;c2++){const rect={r1,c1,r2,c2};if(grid.slice(r1,r2+1).every(row=>row.slice(c1,c2+1).every(value=>value>=0))&&rectSum(grid,rect)===target)out.push(rect);}return out;}
export const countTheRectangles:GameModule<State,Config,Action>={
 id:'count-the-rectangles',meta:{name:'Count the Rectangles',chapter:3,difficulty:7,skills:['logic','spatial','arithmetic'],origin:'S3'},
 generate(seed,cfg){for(let attempt=0;attempt<2000;attempt++){const rng=mulberry32((seed+Math.imul(attempt,0x9e3779b9))>>>0);const grid=Array.from({length:cfg.rows},(_,r)=>Array.from({length:cfg.cols},(_,c)=>cfg.shape&&cfg.shape[r]?.[c]!=='1'?-1:cfg.valueMin+Math.floor(rng()*(cfg.valueMax-cfg.valueMin+1))));const totalValue=grid.flat().reduce((sum,value)=>sum+Math.max(0,value),0);const totalCount=countAllRectangles(grid,cfg.target).length;if((cfg.maxTotalValue===undefined||totalValue<cfg.maxTotalValue)&&totalCount>=cfg.minSolutions&&totalCount<=cfg.maxSolutions)return{rows:cfg.rows,cols:cfg.cols,grid,target:cfg.target,mode:cfg.mode,found:[],totalCount,wrongSubmits:0,phase:'playing'};}throw new Error(`Count the Rectangles: could not generate a valid grid for seed ${seed}`);},
 reduce(state,action){if(state.phase!=='playing')return state;if(action.type==='TIMEOUT')return{...state,phase:'lost'};if(state.mode!=='count'||!Number.isInteger(action.count)||action.count<0)return state;if(action.count===state.totalCount)return{...state,submitted:action.count,phase:'won'};const wrongSubmits=state.wrongSubmits+1;return{...state,submitted:action.count,wrongSubmits,phase:wrongSubmits>=3?'lost':'playing'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(state,tier):HintPayload{const examples=countAllRectangles(state.grid,state.target);const revealCount=Math.min(tier,Math.max(0,examples.length-1));const shown=examples.slice(0,revealCount);return shown.length?{tier,type:'reveal',cell:[shown[shown.length-1].r1,shown[shown.length-1].c1],text:`${shown.map((rect,i)=>`Example ${i+1}: rows ${rect.r1+1}–${rect.r2+1}, columns ${rect.c1+1}–${rect.c2+1}`).join('; ')}. At least one other rectangle remains for you to find.`}:{tier,type:'nudge',text:`The grid contains ${state.grid.filter(value=>value===0).length} zero-valued cells. They still count as part of the rectangle grid, so include them when checking possible shapes.`};},
 progress:s=>s.phase==='won'?1:0
};
