import type {GameModule,HintPayload} from '../../engine/GameModule';
export interface FenceConfig{size:number}
export interface FenceState{size:number;target:number[];selected:number[];phase:'play'|'won'}
export type FenceAction={type:'TOGGLE';edge:number};
export const loopFence:GameModule<FenceState,FenceConfig,FenceAction>={
 id:'loop-fence',meta:{name:'Loop Fence',chapter:1,difficulty:3,skills:['logic','spatial'],origin:'S3'},
 generate(_seed,cfg){const n=cfg.size;const target:number[]=[];for(let c=0;c<n;c++)target.push(c);for(let c=0;c<n;c++)target.push(n*n+c);for(let r=0;r<n;r++)target.push(n*(n+1)+r*(n+1));for(let r=0;r<n;r++)target.push(n*(n+1)+r*(n+1)+n);return{size:n,target,selected:[],phase:'play'};},
 reduce(s,a){const total=2*s.size*(s.size+1);if(s.phase==='won'||a.edge<0||a.edge>=total)return s;const selected=s.selected.includes(a.edge)?s.selected.filter(v=>v!==a.edge):[...s.selected,a.edge];return{...s,selected,phase:selected.length===s.target.length&&s.target.every(v=>selected.includes(v))?'won':'play'};},
 isWon:s=>s.phase==='won',isLost:()=>false,
 hint(_s,tier):HintPayload{return tier===1?{tier,type:'nudge',text:'A closed loop follows the outside boundary. Look for edges with no cell beyond them.'}:tier===2?{tier,type:'reveal',cell:[0,0],text:'Begin with the four top horizontal edges.'}:{tier,type:'solveStep',text:'The loop is the complete outside perimeter: top, bottom, left and right.'};},
 progress:s=>s.selected.filter(v=>s.target.includes(v)).length/s.target.length
};