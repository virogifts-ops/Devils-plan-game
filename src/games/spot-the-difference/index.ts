import type { GameModule, HintPayload } from '../../engine/GameModule';
import { mulberry32 } from '../../engine/rng';
export interface DifferenceConfig { size: number; }
export interface DifferenceState { size: number; board: number[]; changedCell: number; selected: number | null; wrong: number[]; phase: 'play' | 'won'; }
export type DifferenceAction = { type: 'SELECT'; cell: number };
export const spotTheDifference: GameModule<DifferenceState, DifferenceConfig, DifferenceAction> = {
 id:'spot-the-difference', meta:{name:'Spot the Difference',chapter:1,difficulty:1,skills:['memory','deduction'],origin:'S3'},
 generate(seed,cfg){const rng=mulberry32(seed);const count=cfg.size*cfg.size;const board=Array.from({length:count},()=>Math.floor(rng()*5));const changedCell=Math.floor(rng()*count);return {size:cfg.size,board,changedCell,selected:null,wrong:[],phase:'play'};},
 reduce(state,action){if(state.phase==='won'||action.type!=='SELECT'||action.cell<0||action.cell>=state.board.length)return state;if(action.cell===state.changedCell)return {...state,selected:action.cell,phase:'won'};return {...state,selected:action.cell,wrong:state.wrong.includes(action.cell)?state.wrong:[...state.wrong,action.cell],phase:'play'};},
 isWon:s=>s.phase==='won',isLost:()=>false,
 hint(s,tier):HintPayload{return tier===1?{tier,type:'nudge',text:'Compare the two panels row by row; one position has changed.'}:tier===2?{tier,type:'reveal',cell:[Math.floor(s.changedCell/s.size),s.changedCell%s.size]}:{tier,type:'solveStep',text:'The changed position is the highlighted cell.',action:{type:'SELECT',cell:s.changedCell}};},
 progress:s=>s.phase==='won'?1:0
};