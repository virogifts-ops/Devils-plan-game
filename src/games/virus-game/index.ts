import type{GameModule,HintPayload}from'../../engine/GameModule';
import{generateNpcTable}from'../../engine/npc';
export interface VirusConfig{npcCount:number;virusCount:number;statementsPerNpc:number}
export interface VirusState{npcs:ReturnType<typeof generateNpcTable>;selected:string[];phase:'play'|'won'|'lost'}
export type VirusAction={type:'TOGGLE';npcId:string}|{type:'SUBMIT'};
export const virusGame:GameModule<VirusState,VirusConfig,VirusAction>={
 id:'virus-game',meta:{name:'The Virus Game',chapter:2,difficulty:4,skills:['deduction','logic'],origin:'S1'},
 generate(seed,cfg){return{npcs:generateNpcTable(seed,cfg.npcCount,cfg.virusCount,cfg.statementsPerNpc),selected:[],phase:'play'};},
 reduce(s,a){if(s.phase!=='play')return s;if(a.type==='TOGGLE'){return{...s,selected:s.selected.includes(a.npcId)?s.selected.filter(id=>id!==a.npcId):[...s.selected,a.npcId]};}const actual=s.npcs.filter(n=>n.role==='virus').map(n=>n.id);return{...s,phase:actual.length===s.selected.length&&actual.every(id=>s.selected.includes(id))?'won':'lost'};},
 isWon:s=>s.phase==='won',isLost:s=>s.phase==='lost',
 hint(s,tier):HintPayload{const virus=s.npcs.find(n=>n.role==='virus'&&!s.selected.includes(n.id));const safe=s.npcs.find(n=>n.role!=='virus'&&!s.selected.includes(n.id));return tier===1?{tier,type:'nudge',text:safe?`${safe.name} is NOT infected. Use what ${safe.name} says as reliable evidence about the others.`:'You have already ruled out the safe players.'}:tier===2?{tier,type:'reveal',cell:[0,0],text:'One of the statements from a reliable contestant rules out a specific person. Compare their claim with the others.'}:{tier,type:'solveStep',text:virus?`${virus.name} is one infected contestant. Use the statements to work out the other one.`:'Compare the remaining unselected contestants against the reliable statements.'};},
 progress:s=>s.selected.filter(id=>s.npcs.some(n=>n.id===id&&n.role==='virus')).length/Math.max(1,s.npcs.filter(n=>n.role==='virus').length)
};
