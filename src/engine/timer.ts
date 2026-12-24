export type TimerStatus='running'|'paused'|'finished';
export interface TimerState{durationMs:number;startedAt:number;pausedAt:number|null;pausedDurationMs:number;penaltyMs:number;status:TimerStatus;}
export function createTimer(durationMs:number,now:number):TimerState{return{durationMs:Math.max(0,durationMs),startedAt:now,pausedAt:null,pausedDurationMs:0,penaltyMs:0,status:'running'};}
export function pauseTimer(state:TimerState,now:number):TimerState{return state.status!=='running'?state:{...state,pausedAt:now,status:'paused'};}
export function resumeTimer(state:TimerState,now:number):TimerState{return state.status!=='paused'||state.pausedAt===null?state:{...state,pausedDurationMs:state.pausedDurationMs+Math.max(0,now-state.pausedAt),pausedAt:null,status:'running'};}
export function addTimerPenalty(state:TimerState,penaltyMs:number):TimerState{return state.status==='finished'?state:{...state,penaltyMs:state.penaltyMs+Math.max(0,penaltyMs)};}
export function elapsedTimerMs(state:TimerState,now:number):number{const end=state.pausedAt??now;return Math.max(0,end-state.startedAt-state.pausedDurationMs+state.penaltyMs);}
export function remainingTimerMs(state:TimerState,now:number):number{return Math.max(0,state.durationMs-elapsedTimerMs(state,now));}
export function isTimerExpired(state:TimerState,now:number):boolean{return remainingTimerMs(state,now)===0;}
export function finishTimer(state:TimerState):TimerState{return{...state,status:'finished'};}

/** Calculate elapsed whole seconds from a wall-clock segment, avoiding interval drift. */
export function elapsedSecondsForSegment(baseElapsedSeconds: number, segmentStartedAtMs: number, nowMs: number, limitSeconds: number): number {
  const elapsedInSegment = Math.floor(Math.max(0, nowMs - segmentStartedAtMs) / 1000);
  return Math.min(Math.max(0, limitSeconds), Math.max(0, baseElapsedSeconds) + elapsedInSegment);
}
