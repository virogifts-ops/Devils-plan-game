export interface ScoreInput{completed:boolean;elapsedMs:number;timeLimitMs:number;hintsUsed:number;}
export interface ScoreResult{stars:0|1|2|3;withinTime:boolean;perfect:boolean;}
export function scoreRun(input:ScoreInput):ScoreResult{if(!input.completed)return{stars:0,withinTime:input.elapsedMs<=input.timeLimitMs,perfect:false};const withinTime=input.elapsedMs<=input.timeLimitMs;const perfect=withinTime&&input.hintsUsed===0;const stars:0|1|2|3=perfect?3:withinTime||input.hintsUsed<=1?2:1;return{stars,withinTime,perfect};}
