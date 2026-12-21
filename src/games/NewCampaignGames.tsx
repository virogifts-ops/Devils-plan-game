import * as React from 'react';
import { SniperHoldem } from './SniperHoldem';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PentominoGame } from './pentomino/PentominoGame';
import { generateTrafficLight } from './traffic-light';
import { generateCursedGrid, generateZombies } from './cursed-grid';
import { miniSudoku, conflicts as sudokuConflicts, SUDOKU_SIZE } from './mini-sudoku';
import { COLOUR_BLOCK_INITIAL_PIECES, slideColourBlockPiece, type ColourBlockPiece, type ColourBlockSide } from './colour-block-jam/engine';

type Props = { gameId: string; seed: number; difficulty?: number; onWin: () => void; onLose?: () => void };
const rngFor = (seed:number) => { let x=seed>>>0; return () => { x+=0x6D2B79F5; let t=x; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; };
function knightTour(_seed:number,target:number) {
 // A complete legal 5×5 open knight tour, beginning at the fixed start square.
 const fullTour=[0,7,4,13,24,17,20,11,2,5,16,23,14,3,6,15,22,19,8,1,10,21,12,9,18];
 return fullTour.slice(0,target);
}
function KnightTour({seed,onWin}:{seed:number;onWin:()=>void}) {
 const target=25;
 const tour=useMemo(()=>knightTour(seed,target),[seed,target]); const [path,setPath]=useState<number[]>([tour[0]]); const [message,setMessage]=useState(`Start is fixed. Visit ${target} different squares using legal knight moves. Visit every square on the board exactly once.`);
 const valid=(a:number,b:number)=>{const dr=Math.abs(Math.floor(a/5)-Math.floor(b/5)),dc=Math.abs(a%5-b%5);return dr*dc===2;};
 const stuck=(visited:number[])=>visited.length<target&&!Array.from({length:25},(_,i)=>i).some(i=>!visited.includes(i)&&valid(visited[visited.length-1],i));
 function undo(){if(path.length<=1||path.length===target)return;const next=path.slice(0,-1);setPath(next);setMessage(`${next.length} of ${target} squares visited. Last move undone.`);}
 function tap(i:number){if(path.length===target)return;if(path.includes(i)){setMessage('That square has already been visited.');return;}if(!valid(path[path.length-1],i)){setMessage('A knight moves two squares one way and one square sideways.');return;}const next=[...path,i];setPath(next);if(next.length===target){setMessage(`Challenge complete! You reached ${target} squares.`);onWin();}else if(stuck(next))setMessage(`${next.length} of ${target} squares visited, and the knight has no legal move left. Press UNDO to step back.`);else setMessage(`${next.length} of ${target} squares visited. Keep going.`);}
 return <><p className="instruction">Move like a chess knight: two squares in one direction, then one at a right angle. Visit all 25 squares exactly once. Each square is labelled A–Y; the small corner number shows the move order.</p><div style={{display:'grid',gridTemplateColumns:'repeat(5,minmax(0,1fr))',gap:5,maxWidth:390,margin:'18px auto'}}>{Array.from({length:25},(_,i)=><button key={i} onClick={()=>tap(i)} disabled={path.includes(i)} style={{aspectRatio:'1',borderRadius:8,border:'1px solid #68736c',background:path.includes(i)?'#829c84':(Math.floor(i/5)+i%5)%2?'#293a34':'#40534a',color:'#fff',fontWeight:700,fontSize:17,position:'relative'}}><span>{String.fromCharCode(65+i)}</span>{path.includes(i)&&<small style={{position:'absolute',top:3,right:5,fontSize:10,lineHeight:1,background:'#17251e',color:'#fff',borderRadius:8,padding:'3px 5px'}}>{path.indexOf(i)+1}</small>}</button>)}</div><p className="instruction" aria-live="polite">{message}</p><p className="instruction">{path.length}/{target} visited</p><button className="subtle-button" onClick={undo} disabled={path.length<=1||path.length===target}>UNDO LAST MOVE</button></>;
}
function TheHeist({seed,difficulty=6,onWin,onLose}:{seed:number;difficulty?:number;onWin:()=>void;onLose?:()=>void}) {
 const side=7,start=42,exit=6,keyCells=[8,40],switchCell=38,moveLimit=difficulty>=10?34:40,alarmLimit=3;
 const patrols=useMemo(()=>{const shift=seed%7,rotate=(route:number[])=>route.map((_,i)=>route[(i+shift)%route.length]);const routes=[rotate([16,17,18,25,32,31,30,23]),rotate([10,11,12,19,26,33,32,25])];if(difficulty>=10)routes.push(rotate([11,12,19,26,33,32,25,18]));return routes;},[seed,difficulty]);
 const [player,setPlayer]=useState(start),[guards,setGuards]=useState<number[]>(()=>patrols.map(route=>route[0])),[turn,setTurn]=useState(0),[keys,setKeys]=useState<number[]>([]),[securityOff,setSecurityOff]=useState(false),[alarms,setAlarms]=useState(0),[message,setMessage]=useState('Start at A1. Tap one square next to YOU to move. Collect both blue keycards.'),[finished,setFinished]=useState(false);
 const label=(cell:number)=>String.fromCharCode(65+cell%side)+(side-Math.floor(cell/side)),wallCells=new Set([1,3,15,29,45,47]);
 function advance(nextPlayer:number,action:'move'|'disable'='move'){const nextTurn=turn+1,nextGuards=patrols.map(route=>route[nextTurn%route.length]),caught=nextGuards.includes(nextPlayer)||guards.includes(nextPlayer);setTurn(nextTurn);setGuards(nextGuards);if(caught){const count=alarms+1;setAlarms(count);setPlayer(start);setMessage(count>=alarmLimit?'Three alarms: the heist has failed.':'A guard caught you. You return to A1; keycards stay collected. Study the red guard squares and choose another route.');if(count>=alarmLimit){setFinished(true);onLose?.();}return;}setPlayer(nextPlayer);if(action==='disable'){setSecurityOff(true);if(nextTurn>=moveLimit){setMessage('Security disabled, but you used your final move. Heist failed.');setFinished(true);onLose?.();}else setMessage('Security disabled! Now reach the EXIT at G7.');return;}if(keyCells.includes(nextPlayer)&&!keys.includes(nextPlayer)){const next=[...keys,nextPlayer];setKeys(next);setMessage(next.length===2?'Both keycards collected. Go to the purple console at D2 and press DISABLE SECURITY.':'Keycard collected at '+label(nextPlayer)+'. Now collect the other one at '+label(keyCells.find(k=>!next.includes(k))!)+'.');}else setMessage('Move '+nextTurn+'/'+moveLimit+'. Guards moved too. Check their red squares.');if(nextPlayer===exit){if(keys.length===2&&securityOff){setMessage('You escaped with both keycards and security disabled. Heist complete.');setFinished(true);onWin();return;}setMessage('Exit locked. Collect both keycards and disable security at D2 first.');}if(nextTurn>=moveLimit){setMessage('Move limit reached. Heist failed.');setFinished(true);onLose?.();}}
 function move(cell:number){if(finished||turn>=moveLimit)return;const r=Math.floor(player/side),c=player%side,nr=Math.floor(cell/side),nc=cell%side;if(Math.abs(r-nr)+Math.abs(c-nc)!==1){setMessage('Move exactly one square: up, down, left or right. Tap a square directly beside YOU.');return;}if(wallCells.has(cell)){setMessage('That square is a wall (■). Move around it.');return;}if(cell===24&&keys.length<2){setMessage('The checkpoint at D4 is locked. Collect both keycards first.');return;}if(guards.includes(cell)){setMessage('A guard is standing there. Do not move onto a red G square.');return;}advance(cell);}
 function disableSecurity(){if(finished||securityOff)return;if(player!==switchCell){setMessage('The purple console is at D2. Move YOU onto D2 first.');return;}if(keys.length<2){setMessage('The console needs both keycards. Collect B6 and E2 first.');return;}advance(player,'disable');}
 function reset(){setPlayer(start);setGuards(patrols.map(route=>route[0]));setTurn(0);setKeys([]);setSecurityOff(false);setAlarms(0);setFinished(false);setMessage('Restarted. You begin at A1. Collect the blue keycards at B6 and E2.');}
 return <>
 <div className="panel-intro"><strong>THE HEIST</strong><span> · {difficulty>=10?'ADVANCED SECURITY':'SECURITY FACILITY'}</span></div>
 <p className="instruction">You are the gold YOU marker, starting at A1. Collect the two blue keycards at B6 and E2, stand on the purple console at D2 and press DISABLE SECURITY, then escape at G7. Tap a square directly next to YOU to move one step. Guards also move after every step.</p>
 <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:5,margin:'12px 0',fontSize:11,textAlign:'center'}}><div>KEYCARDS<br/><b>{keys.length}/2</b></div><div>ALARMS<br/><b>{alarms}/{alarmLimit}</b></div><div>MOVES<br/><b>{turn}/{moveLimit}</b></div><div>SECURITY<br/><b>{securityOff?'OFF':'ON'}</b></div></div>
 <div style={{display:'grid',gridTemplateColumns:'repeat(8,minmax(0,1fr))',gap:3,width:'min(100%,420px)',margin:'12px auto',textAlign:'center'}}>
 <span/>{Array.from({length:7},(_,c)=><b key={'c'+c} style={{fontSize:12,color:'#d5c7a6'}}>{String.fromCharCode(65+c)}</b>)}
 {Array.from({length:49},(_,cell)=>{const r=Math.floor(cell/7),c=cell%7,isPlayer=player===cell,isGuard=guards.includes(cell),ki=keyCells.indexOf(cell),isExit=cell===exit,isConsole=cell===switchCell,isDoor=cell===24,isWall=wallCells.has(cell),bg=isPlayer?'#d1b36d':isGuard?'#a94d48':isExit?'#c9ad68':ki>=0?'#477f9a':isConsole?'#8065a7':isDoor?'#687e70':isWall?'#111713':'#34463d';return <React.Fragment key={cell}>{c===0&&<b style={{display:'grid',placeItems:'center',fontSize:12,color:'#d5c7a6'}}>{7-r}</b>}<button onClick={()=>move(cell)} disabled={finished||turn>=moveLimit||isPlayer||isWall} aria-label={label(cell)} style={{aspectRatio:'1',minWidth:0,padding:1,borderRadius:5,border:'1px solid #75877a',background:bg,color:'#fff',fontWeight:900,fontSize:cell===start||isExit?8:13}}>{isPlayer?'YOU':isGuard?'G':isExit?'EXIT':ki>=0?(keys.includes(cell)?'✓':'KEY'):isConsole?(securityOff?'OFF':'SYS'):isDoor?(keys.length===2?'OPEN':'LOCK'):isWall?'■':''}</button></React.Fragment>;})}
 </div>
 <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6,fontSize:11,margin:'8px 0 12px'}}><span>GOLD YOU = your position</span><span>RED G = guard</span><span>BLUE KEY = keycard</span><span>PURPLE SYS = console</span><span>GOLD EXIT = escape</span><span>BLACK ■ = wall</span></div>
 <div style={{padding:12,border:'1px solid #74634a',borderRadius:8,margin:'10px 0',background:'#211d18'}}><strong style={{fontSize:12}}>YOUR OBJECTIVE — IN ORDER</strong><ol style={{margin:'8px 0 0',paddingLeft:20,fontSize:13,lineHeight:1.7}}><li>{keys.includes(keyCells[0])?'✓':'○'} Collect keycard at B6.</li><li>{keys.includes(keyCells[1])?'✓':'○'} Collect keycard at E2.</li><li>{securityOff?'✓':'○'} Stand on D2 and press DISABLE SECURITY.</li><li>{player===exit&&securityOff?'✓':'○'} Reach EXIT at G7.</li></ol></div>
 <p className="instruction" aria-live="polite">{message}</p>
 <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}><button className="primary-button" onClick={disableSecurity} disabled={finished||securityOff||player!==switchCell||keys.length<2}>DISABLE SECURITY</button><button className="subtle-button" onClick={reset}>RESTART HEIST</button></div>
 <p className="instruction">GUARDS: {guards.map((g,i)=>'Guard '+(i+1)+' at '+label(g)).join(' · ')}. They move after every step. Avoid red G squares.</p>
 </>;
}
function CountCubes({seed,difficulty=7,advanced=false,onWin,onLose}:{seed:number;difficulty?:number;advanced?:boolean;onWin:()=>void;onLose?:()=>void}) {
 // The advanced variant expands the field and increases the range of stack heights.
 // The full volume exists, but perspective hides many cubes; rotation helps inspection.
 const side=advanced?6:(difficulty>=7?5:4);
 const heights=useMemo(()=>{
  if(advanced){
   // Four identical 3×3 chunks. Each chunk repeats the same simple 1–3 stack pattern.
   const pattern=[1,2,3,2,3,1,3,1,2];
   return Array.from({length:side*side},(_,i)=>{
    const x=i%side,y=Math.floor(i/side);
    return pattern[(y%3)*3+(x%3)];
   });
  }
  const r=rngFor(seed);
  return Array.from({length:side*side},(_,i)=>{
   const x=i%side,y=Math.floor(i/side);
   const centre=(side-1)/2;
   const ridge=Math.max(0,Math.ceil(3-Math.abs(x-centre)-Math.abs(y-centre)));
   return 3+Math.floor(r()*3)+Math.floor(ridge/2);
  });
 },[seed,side,advanced]);
 const total=heights.reduce((sum,h)=>sum+h,0);
 const [answer,setAnswer]=useState('');
 const [tries,setTries]=useState(0);
 const timeLimit=advanced?300:90;const [secondsLeft,setSecondsLeft]=useState(timeLimit);
 const [paused,setPaused]=useState(false);
 const [message,setMessage]=useState('Study the sculpture as it turns. Work out the cubes hidden behind the visible faces.');
 useEffect(()=>{if(tries>0||secondsLeft<=0)return;const timer=window.setInterval(()=>setSecondsLeft(v=>Math.max(0,v-1)),1000);return()=>window.clearInterval(timer);},[tries,secondsLeft]);
 useEffect(()=>{if(secondsLeft===0&&tries===0){setTries(1);setMessage(`Time is up. You did not count the hidden cubes before the ${timeLimit/60}-minute limit.`);onLose?.();}},[secondsLeft,tries,onLose]);
 const cube=advanced?25:30;
 const cubes=useMemo(()=>heights.flatMap((height,index)=>{
  const x=index%side,y=Math.floor(index/side);
  return Array.from({length:height},(_,z)=>({x,y,z,key:`${x}-${y}-${z}`}));
 }),[heights,side]);
 function submit(){
  const n=Number(answer);
  if(!answer||!Number.isInteger(n)||tries>0)return;
  if(n===total){setMessage('Correct. You reconstructed the hidden volume.');onWin();}
  else{setTries(1);setMessage(`Incorrect. The sculpture contained ${total} cubes. The trial is over.`);onLose?.();}
 }
 const face=(name:string,transform:string)=> <span className={`cube-face ${name}`} style={{transform}}/>;
 return <>
  <div className="panel-intro"><strong>{advanced?'COUNT THE CUBES — ADVANCED':'COUNT THE CUBES'}</strong></div>
  <p className="instruction">{advanced?'This 6 × 6 sculpture is built from four identical 3 × 3 chunks. The stack heights repeat in the same pattern in each chunk. Work out one chunk, then multiply by four. You have five minutes and one attempt.':'A solid sculpture made from unit cubes is rotating slowly. Count every cube, including those hidden behind the visible faces. You have one attempt.'}</p>
  <style>{`
   .cube-scene{height:410px;max-width:100%;width:100%;display:grid;place-items:center;perspective:850px;overflow:hidden;background:radial-gradient(ellipse at center,#33443b 0%,#17231e 72%);border:1px solid #596b5e;border-radius:14px;margin:14px auto}
   .cube-rotator{position:relative;top:42px;width:1px;height:1px;transform-style:preserve-3d;animation:cube-slow-turn 26s linear infinite}
   .cube-rotator.paused{animation-play-state:paused}
   @keyframes cube-slow-turn{from{transform:rotateX(-22deg) rotateY(0deg)}to{transform:rotateX(-22deg) rotateY(360deg)}}
   .cubelet{position:absolute;width:${cube}px;height:${cube}px;transform-style:preserve-3d}
   .cube-face{position:absolute;display:block;width:${cube}px;height:${cube}px;border:1px solid #34463d;background:#9eaf9a;backface-visibility:hidden;box-shadow:inset 0 0 0 1px #ffffff18}
   .cube-face.front{background:#aebda4}
   .cube-face.right{background:#718b78}
   .cube-face.left{background:#829b86}
   .cube-face.top{background:#d0d4b5}
   .cube-face.bottom{background:#52695b}
   .cube-face.back{background:#657d6d}
   @media(max-width:520px){.cube-scene{height:360px}.cube-rotator{top:34px}}
  `}</style>
  <div className="cube-scene" aria-label="Slowly rotating three-dimensional sculpture made of cubes">
   <div className={`cube-rotator ${paused?'paused':''}`}>
    {cubes.map(c=><div className="cubelet" key={c.key} style={{transform:`translate3d(${(c.x-(side-1)/2)*cube}px,${-c.z*cube}px,${(c.y-(side-1)/2)*cube}px)`}}>
     {face('front',`translateZ(${cube/2}px)`)}
     {face('back',`rotateY(180deg) translateZ(${cube/2}px)`)}
     {face('right',`rotateY(90deg) translateZ(${cube/2}px)`)}
     {face('left',`rotateY(-90deg) translateZ(${cube/2}px)`)}
     {face('top',`rotateX(90deg) translateZ(${cube/2}px)`)}
     {face('bottom',`rotateX(-90deg) translateZ(${cube/2}px)`)}
    </div>)}
   </div>
  </div>
  <div className="cube-timer" role="timer" aria-live="off"><span>TIME REMAINING</span><strong className={secondsLeft<=10?'urgent':''}>{String(Math.floor(secondsLeft/60)).padStart(2,'0')}:{String(secondsLeft%60).padStart(2,'0')}</strong></div>
  <div className="timer-track"><div className="timer-fill" style={{width:`${secondsLeft/timeLimit*100}%`}}/></div>
  <button className="subtle-button" onClick={()=>setPaused(v=>!v)}>{paused?'RESUME ROTATION':'PAUSE ROTATION'}</button>
  <div className="number-entry"><input type="number" inputMode="numeric" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Total number of cubes"/><button className="primary-button" disabled={!answer||tries>0||secondsLeft===0} onClick={submit}>SUBMIT</button></div>
  <p className="instruction" aria-live="polite">{message}</p>
  <p className="instruction">ONE ATTEMPT · {Math.floor(timeLimit/60)} MINUTES · {side*side} STACKS · INSPECT ALL ANGLES BEFORE ANSWERING</p>
 </>;
}
function EquationPyramid({seed,onWin,onLose}:{seed:number;onWin:()=>void;onLose?:()=>void}) {
 const vals=useMemo(()=>{const r=rngFor(seed);const b=Array.from({length:4},()=>2+Math.floor(r()*8));const rows=[b];while(rows[rows.length-1].length>1){const prev=rows[rows.length-1];rows.push(prev.slice(0,-1).map((v,i)=>v+prev[i+1]));}return rows;},[seed]);
 const blanks=[{r:0,c:1},{r:0,c:3}];const [answers,setAnswers]=useState(['','']);const [tries,setTries]=useState(0);const [message,setMessage]=useState('Every brick is the sum of the two bricks directly beneath it.');
 function submit(){if(answers.some(x=>x===''))return;const ok=answers.every((v,i)=>Number(v)===vals[0][blanks[i].c]);if(ok){onWin();setMessage('Both missing bricks are correct.');}else{const next=tries+1;setTries(next);setMessage(`Not quite. ${Math.max(0,3-next)} attempts remain. Check the two supporting bricks and work upwards.`);if(next>=3)onLose?.();}setAnswers(['','']);}
 return <><p className="instruction">Each brick equals the sum of the two bricks directly beneath it. Find the two missing numbers in the bottom row.</p><div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:7,margin:'20px auto'}}>{[...vals].reverse().map((row,ri)=>{const actualRow=3-ri;return <div key={ri} style={{display:'flex',gap:6}}>{row.map((v,c)=>{const blank=actualRow===0&&blanks.some(b=>b.c===c);return <div key={c} style={{width:54,height:43,display:'grid',placeItems:'center',border:'1px solid #829184',borderRadius:6,background:blank?'#263b32':'#a6b39e',color:blank?'#fff':'#18251d',fontWeight:800}}>{blank?'?':v}</div>;})}</div>;})}</div><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>{blanks.map((_,i)=><input key={i} type="number" inputMode="numeric" value={answers[i]} onChange={e=>setAnswers(a=>a.map((v,j)=>j===i?e.target.value:v))} placeholder={`Missing ${i+1}`}/>)}</div><button className="primary-button full" disabled={answers.some(x=>x==='')||tries>=3} onClick={submit}>CHECK PYRAMID</button><p className="instruction" aria-live="polite">{message} · CHECKS USED {tries}</p></>;
}
function MagicSquare({seed,onWin,onLose}:{seed:number;onWin:()=>void;onLose?:()=>void}) {
 const grid=useMemo(()=>{const n=7,a=Array.from({length:n},()=>Array(n).fill(0));let r=0,c=Math.floor(n/2);for(let k=1;k<=n*n;k++){a[r][c]=k;const nr=(r-1+n)%n,nc=(c+1)%n;if(a[nr][nc])r=(r+1)%n;else{r=nr;c=nc;}}
  // Rotations and reflections keep a magic square magic, so each attempt looks different.
  const q=rngFor(seed+1);const flipR=q()<.5,flipC=q()<.5,swap=q()<.5;const out:number[]=[];
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){let yy=flipR?n-1-y:y,xx=flipC?n-1-x:x;if(swap)[yy,xx]=[xx,yy];out.push(a[yy][xx]);}return out;},[seed]);
 const hidden=useMemo(()=>{const r=rngFor(seed);const lines:number[][]=[];for(let i=0;i<7;i++){lines.push(Array.from({length:7},(_,k)=>i*7+k),Array.from({length:7},(_,k)=>k*7+i));}lines.push(Array.from({length:7},(_,k)=>k*8),Array.from({length:7},(_,k)=>k*6+6));
  // Only keep blank sets that can be recovered one line at a time, so the puzzle always has a pure-arithmetic solution.
  for(;;){const s=new Set<number>();while(s.size<8)s.add(Math.floor(r()*49));const left=new Set(s);let moved=true;while(moved&&left.size){moved=false;for(const l of lines){const u=l.filter(i=>left.has(i));if(u.length===1){left.delete(u[0]);moved=true;}}}if(!left.size)return [...s];}},[seed]);
 const [answers,setAnswers]=useState<Record<number,string>>({});const [tries,setTries]=useState(0);const [message,setMessage]=useState('Complete the eight missing numbers. Every row, column and long diagonal totals 175.');
 function submit(){if(hidden.some(i=>answers[i]===undefined||answers[i]===''))return;const ok=hidden.every(i=>Number(answers[i])===grid[i]);if(ok){onWin();setMessage('Perfect — every missing number is correct.');}else{const next=tries+1;setTries(next);setMessage(`Not quite. ${Math.max(0,3-next)} attempts remain. Check the row and column totals.`);if(next>=3)onLose?.();}}
 return <><p className="instruction">Fill the eight missing cells in this 7 × 7 magic square. Each row and column totals 175; the two main diagonals do too. Use each number from 1 to 49 once.</p><div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:3,maxWidth:420,margin:'16px auto'}}>{grid.map((v,i)=>hidden.includes(i)?<input key={i} aria-label={`Row ${Math.floor(i/7)+1}, column ${i%7+1}`} inputMode="numeric" type="number" value={answers[i]||''} onChange={e=>setAnswers(a=>({...a,[i]:e.target.value}))} style={{minWidth:0,width:'100%',aspectRatio:'1',padding:0,textAlign:'center',borderRadius:4}}/>:<div key={i} style={{display:'grid',placeItems:'center',aspectRatio:'1',background:'#9eae9a',color:'#17231b',borderRadius:4,fontWeight:700,fontSize:13}}>{v}</div>)}</div><button className="primary-button full" disabled={hidden.some(i=>!answers[i])||tries>=3} onClick={submit}>CHECK MAGIC SQUARE</button><p className="instruction" aria-live="polite">{message} · ATTEMPTS USED {tries}/3</p></>;
}

function BigSmallGame({onWin,onLose}:{onWin:()=>void;onLose?:()=>void}) {
 const [choice,setChoice]=useState<'HIGH'|'LOW'|null>(null);const [tries,setTries]=useState(0);const [message,setMessage]=useState('Count the 36 equally likely dice outcomes. Which category has more combinations?');
 const submit=()=>{if(!choice)return;if(choice==='HIGH'){setMessage('Correct. Totals of 7–12 occur in 21 of the 36 outcomes.');onWin();}else{const next=tries+1;setTries(next);setMessage(`Not quite. LOW has fewer combinations. ${Math.max(0,3-next)} attempts remain.`);setChoice(null);if(next>=3)onLose?.();}};
 return <><p className="instruction">Two fair six-sided dice are rolled. HIGH means a total of 7 or more; LOW means a total of 6 or less. Every cell below is one equally likely outcome.</p><div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:3,maxWidth:380,margin:'14px auto'}}><span/>{[1,2,3,4,5,6].map(n=><strong key={n} style={{textAlign:'center',fontSize:12}}>D2 {n}</strong>)}{[1,2,3,4,5,6].flatMap(a=>[<strong key={`r${a}`} style={{display:'grid',placeItems:'center',fontSize:12}}>D1 {a}</strong>,...Array.from({length:6},(_,b)=>{const total=a+b+1;return <div key={`${a}-${b}`} style={{aspectRatio:'1',display:'grid',placeItems:'center',borderRadius:5,border:'1px solid #687b70',background:total>=7?'#405b4b':'#313b38',color:'#fff',fontWeight:800}}>{total}</div>;})])}</div><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,maxWidth:380,margin:'auto'}}>{(['HIGH','LOW'] as const).map(v=><button key={v} className={choice===v?'primary-button':'secondary-button'} onClick={()=>setChoice(v)} aria-pressed={choice===v}>{v} · {v==='HIGH'?'7–12':'2–6'}</button>)}</div><button className="primary-button full" disabled={!choice||tries>=3} onClick={submit}>LOCK IN CHOICE</button><p className="instruction" aria-live="polite">{message} · WRONG ANSWERS {tries}/3</p></>;
}


function KnightsRouteGame({onWin,onLose}:{onWin:()=>void;onLose?:()=>void}) {
 const size=7,start=42,target=6,obstacles=new Set([5,7,9,11,16,23,24,29,32,35,38]);
 const shortestMoves=useMemo(()=>{
  const distances=Array(size*size).fill(Infinity),queue=[start];
  distances[start]=0;
  const jumps=[[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];
  for(let head=0;head<queue.length;head++){
   const current=queue[head],row=Math.floor(current/size),col=current%size;
   for(const [dr,dc] of jumps){
    const nr=row+dr,nc=col+dc;
    if(nr<0||nr>=size||nc<0||nc>=size)continue;
    const next=nr*size+nc;
    if(obstacles.has(next)||distances[next]!==Infinity)continue;
    distances[next]=distances[current]+1;queue.push(next);
   }
  }
  return distances[target];
 },[]);
 const [answer,setAnswer]=useState('');
 const [checked,setChecked]=useState(false);
 const [message,setMessage]=useState('Study the blocked squares. Work out the shortest route in your head, then enter the number of moves.');
 const submit=()=>{
  if(!answer.trim()||checked)return;
  setChecked(true);
  if(Number(answer)===shortestMoves){
   setMessage(`Correct. The shortest possible route is ${shortestMoves} knight moves.`);
   onWin();
  }else{
   setMessage(`Not quite. The shortest possible route is ${shortestMoves} moves. The challenge is over.`);
   onLose?.();
  }
 };
 return <>
  <p className="instruction">A knight moves in an L-shape: two squares in one direction, then one square sideways. It can jump over other squares, but it cannot land on a blocked square. The knight is fixed at the start — you cannot move it or test routes on the board. Mentally work out the fewest moves needed to reach the destination.</p>
  <div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:3,width:'min(100%,360px)',margin:'16px auto',padding:5,borderRadius:9,background:'#17231d',border:'1px solid #718277'}}>
   {Array.from({length:49},(_,cell)=>{
    const row=Math.floor(cell/size),col=cell%size,isStart=start===cell,isGoal=target===cell,isBlock=obstacles.has(cell),light=(row+col)%2===0;
    return <div key={cell} role="img" aria-label={isStart?'Knight starting square':isGoal?'Destination':isBlock?'Blocked square':'Open square'} style={{aspectRatio:'1',minWidth:0,padding:0,borderRadius:3,border:'1px solid #718277',background:isBlock?'#101512':isStart?'#d5dfc9':isGoal?'#d2b777':light?'#a9b89f':'#536b5a',color:isStart?'#17231d':'#fff',fontSize:isStart?23:17,fontWeight:900,display:'grid',placeItems:'center',userSelect:'none'}}>{isStart?'♞':isGoal?'◎':isBlock?'■':''}</div>;
   })}
  </div>
  <p className="instruction" style={{textAlign:'center'}}>♞ START · ◎ DESTINATION · ■ BLOCKED SQUARE</p>
  <p className="instruction" aria-live="polite">{message}</p>
  <div style={{maxWidth:320,margin:'12px auto'}}><label className="instruction" htmlFor="knights-route-answer">FEWEST KNIGHT MOVES REQUIRED</label><input id="knights-route-answer" type="number" min="1" max="20" inputMode="numeric" value={answer} onChange={e=>setAnswer(e.target.value.replace(/[^0-9]/g,'').slice(0,2))} placeholder="Enter number of moves" disabled={checked} style={{width:'100%',marginTop:6,textAlign:'center'}}/><button className="primary-button full" disabled={!answer.trim()||checked} onClick={submit}>CHECK ANSWER</button></div>
 </>;
}

function TimeAttackSudoku({seed,onWin}:{seed:number;onWin:()=>void;onLose?:()=>void}) {
 // A fresh, unique-solution 6 x 6 sudoku with very few clues each attempt; the level timer is the pressure.
 const [state,setState]=useState(()=>miniSudoku.generate(seed,{givens:9}));
 const [sel,setSel]=useState<number|null>(null);
 const clash=new Set(sudokuConflicts(state.grid));
 const won=miniSudoku.isWon(state);
 useEffect(()=>{if(won)onWin();},[won]); // eslint-disable-line react-hooks/exhaustive-deps
 return <><p className="instruction">Every row, column and 2 × 3 box must contain 1–6 exactly once. Few clues are given, so look for squares with only one possible number. Clashing squares turn red.</p>
  <div className="sudoku-grid" role="grid" aria-label="Time Attack Sudoku grid">{state.grid.map((v,i)=>{const r=Math.floor(i/SUDOKU_SIZE),c=i%SUDOKU_SIZE;return <button key={i} role="gridcell" className={`sudoku-cell ${state.given[i]?'sudoku-given':''} ${sel===i?'sudoku-selected':''} ${clash.has(i)?'sudoku-clash':''} ${c%3===2&&c<SUDOKU_SIZE-1?'box-right':''} ${r%2===1&&r<SUDOKU_SIZE-1?'box-bottom':''}`} aria-label={`Row ${r+1}, column ${c+1}, ${v?v:'empty'}`} onClick={()=>setSel(cur=>state.given[i]?null:cur===i?null:i)}>{v||''}</button>;})}</div>
  <div className="sudoku-pad">{[1,2,3,4,5,6,0].map(n=><button key={n} className="sudoku-key" disabled={sel===null||won} onClick={()=>{if(sel!==null)setState(cur=>miniSudoku.reduce(cur,{type:'SET',cell:sel,value:n}));}}>{n===0?'ERASE':n}</button>)}</div>
  <p className="symmetry-progress">{state.grid.filter(Boolean).length} / {state.grid.length} FILLED{clash.size?` · ${clash.size} CLASHING`:''}</p></>;
}

type GrassCell = [number, number];
type GrassPiece = { id: number; cells: GrassCell[] };
type GrassPlacement = { id: number; cells: number[] };

function grassNormalise(cells: GrassCell[]): GrassCell[] {
 const mr=Math.min(...cells.map(x=>x[0])), mc=Math.min(...cells.map(x=>x[1]));
 return cells.map(([r,c])=>[r-mr,c-mc] as GrassCell).sort((a,b)=>a[0]-b[0]||a[1]-b[1]);
}
function grassRotate(cells: GrassCell[], turns: number): GrassCell[] {
 let out=cells;
 for(let i=0;i<((turns%4)+4)%4;i++) out=out.map(([r,c])=>[c,-r] as GrassCell);
 return grassNormalise(out);
}
function grassShapeKey(cells:GrassCell[]):string {
 return [0,1,2,3].map(t=>grassRotate(cells,t).map(([r,c])=>`${r},${c}`).join(';')).sort()[0];
}
function makeGrassPuzzle(seed:number): {pieces:GrassPiece[];size:number} {
 const rand=rngFor((seed||1)+Math.floor(Math.random()*1000000000));
 for(let count=5;count<=7;count++) {
  const size=count,total=size*size,edges:number[][]=[];
  for(let r=0;r<size;r++)for(let c=0;c<size;c++){const i=r*size+c;if(c<size-1)edges.push([i,i+1]);if(r<size-1)edges.push([i,i+size]);}
  for(let attempt=0;attempt<500;attempt++) {
   const parent=Array.from({length:total},(_,i)=>i),weights=Array(total).fill(1);
   const root=(x:number):number=>parent[x]===x?x:(parent[x]=root(parent[x]));
   const pool=edges.slice();
   for(let i=pool.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]];}
   let groups=total;
   for(const [a,b] of pool) {
    const ra=root(a),rb=root(b);
    if(ra!==rb&&weights[ra]+weights[rb]<=size){parent[rb]=ra;weights[ra]+=weights[rb];groups--;if(groups===count)break;}
   }
   if(groups!==count)continue;
   const buckets=new Map<number,GrassCell[]>();
   for(let i=0;i<total;i++){const rt=root(i);if(!buckets.has(rt))buckets.set(rt,[]);buckets.get(rt)!.push([Math.floor(i/size),i%size]);}
   const shapes=[...buckets.values()];
   if(shapes.length!==count||shapes.some(s=>s.length!==size))continue;
   const normalized=shapes.map(grassNormalise),keys=normalized.map(grassShapeKey);
   if(new Set(keys).size!==count)continue;
   for(let i=normalized.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[normalized[i],normalized[j]]=[normalized[j],normalized[i]];}
    // Exactly one piece starts one quarter-turn counter-clockwise from its
    // solution orientation. A single clockwise Rotate restores it; every
    // other piece is already in its solution orientation.
    const forcedIndex=normalized.findIndex(cells=>grassRotate(cells,1).map(([r,c])=>`${r},${c}`).join(';')!==cells.map(([r,c])=>`${r},${c}`).join(';'));
    if(forcedIndex<0)continue;
    normalized[forcedIndex]=grassRotate(normalized[forcedIndex],3);
   return {size,pieces:normalized.map((cells,id)=>({id:id+1,cells}))};
  }
 }
 // Guaranteed fallback: a valid square split into distinct connected stair-step pieces.
 const size=5;
 const fallback:GrassCell[][]=[
  [[0,0],[1,0],[1,1],[1,2],[2,2]],
  [[0,0],[0,1],[0,2],[1,2],[2,2]],
  [[0,0],[1,0],[2,0],[2,1],[2,2]],
  [[0,0],[0,1],[1,1],[2,1],[2,2]],
  [[0,0],[0,1],[0,2],[1,0],[2,0]]
 ];
 const fallbackPieces=fallback.map(cells=>grassNormalise(cells));
 const forcedIndex=fallbackPieces.findIndex(cells=>grassRotate(cells,1).map(([r,c])=>`${r},${c}`).join(';')!==cells.map(([r,c])=>`${r},${c}`).join(';'));
  if(forcedIndex>=0)fallbackPieces[forcedIndex]=grassRotate(fallbackPieces[forcedIndex],3);
 return {size,pieces:fallbackPieces.map((cells,id)=>({id:id+1,cells}))};
}
function LayingGrassGame({seed,onWin}:{seed:number;onWin:()=>void}) {
 const puzzle=useMemo(()=>makeGrassPuzzle(seed),[seed]);
 const {pieces,size}=puzzle,total=size*size;
 const [placements,setPlacements]=useState<GrassPlacement[]>([]);
 const [selected,setSelected]=useState<number|null>(null);
 const [turns,setTurns]=useState<Record<number,number>>({});
 const [flipped,setFlipped]=useState<Record<number,boolean>>({});
 const [dragging,setDragging]=useState(false);
 const [pointer,setPointer]=useState({x:0,y:0});
 const [hover,setHover]=useState<number|null>(null);
 const [flash,setFlash]=useState<{cells:number[];valid:boolean}|null>(null);
 const rootRef=useRef<HTMLDivElement|null>(null);
 const boardRef=useRef<HTMLDivElement|null>(null);
 const dragOriginRef=useRef<'tray'|'board'|null>(null);
 const flashTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const occupied=new Map<number,number>();
 placements.forEach(p=>p.cells.forEach(cell=>occupied.set(cell,p.id)));
 const chosen=pieces.find(p=>p.id===selected);
 const orientation=chosen?grassNormalise(grassRotate(chosen.cells,turns[chosen.id]??0).map(([r,c])=>[r,flipped[chosen.id]?-c:c] as GrassCell)):[];
 const palette=['#8eaf83','#c5a66d','#7f9fb0','#b78c9b','#c18e68','#8c91bd','#9aab72'];
 const placedIds=new Set(placements.map(p=>p.id));
 function getAnchor(clientX:number,clientY:number):number|null {
  const rect=boardRef.current?.getBoundingClientRect();
  if(!rect||clientX<rect.left||clientY<rect.top||clientX>rect.right||clientY>rect.bottom)return null;
  const pitchX=rect.width/size,pitchY=rect.height/size;
  const col=Math.min(size-1,Math.floor((clientX-rect.left)/pitchX));
  const row=Math.min(size-1,Math.floor((clientY-rect.top)/pitchY));
  return row*size+col;
 }
 function previewCells(anchor:number|null) {
  if(anchor===null||selected===null)return [];
  const ar=Math.floor(anchor/size),ac=anchor%size;
  return orientation.map(([r,c])=>ar+r>=size||ac+c>=size?-1:(ar+r)*size+ac+c);
 }
 function isLegal(cells:number[]) {
  return cells.length>0&&cells.every(x=>x>=0&&x<total&&Math.floor(x/size)<size&&x%size<size&&!occupied.has(x));
 }
 function beginDrag(id:number,origin:'tray'|'board',event:React.PointerEvent) {
  event.preventDefault();
  if(placedIds.has(id)&&origin==='tray')return;
  if(origin==='board')setPlacements(v=>v.filter(p=>p.id!==id));
  setSelected(id);setDragging(true);dragOriginRef.current=origin;
  setPointer({x:event.clientX,y:event.clientY});
  setHover(getAnchor(event.clientX,event.clientY));
  try{rootRef.current?.setPointerCapture(event.pointerId);}catch{}
 }
 function onMove(event:React.PointerEvent) {
  if(!dragging)return;
  setPointer({x:event.clientX,y:event.clientY});
  setHover(getAnchor(event.clientX,event.clientY));
 }
 function onDrop(event:React.PointerEvent) {
  if(!dragging||selected===null)return;
  const anchor=getAnchor(event.clientX,event.clientY);
  const cells=previewCells(anchor);
  const valid=anchor!==null&&isLegal(cells);
  setDragging(false);setHover(null);dragOriginRef.current=null;
  if(valid) {
   const next=[...placements,{id:selected,cells}];
   setPlacements(next);setSelected(selected);
   setFlash({cells,valid:true});
   if(next.length===pieces.length)onWin();
  } else {
   setFlash({cells:cells.filter(x=>x>=0&&x<total),valid:false});
  }
  if(flashTimer.current)clearTimeout(flashTimer.current);
  flashTimer.current=setTimeout(()=>setFlash(null),420);
 }
 function rotateSelected(direction:number) {
  if(selected===null)return;
  const nextTurn=((turns[selected]??0)+direction+4)%4;
  const nextShape=grassNormalise(grassRotate(pieces.find(p=>p.id===selected)!.cells,nextTurn).map(([r,c])=>[r,flipped[selected]?-c:c] as GrassCell));
  const placed=placements.find(p=>p.id===selected);
  if(placed){
   const anchor=Math.min(...placed.cells.map(cell=>Math.floor(cell/size)))*size+Math.min(...placed.cells.map(cell=>cell%size));
   const ar=Math.floor(anchor/size),ac=anchor%size;
   const rotated=nextShape.map(([r,c])=>(ar+r>=size||ac+c>=size)?-1:(ar+r)*size+ac+c);
   const otherOccupied=new Set(placements.filter(p=>p.id!==selected).flatMap(p=>p.cells));
   if(rotated.some(cell=>cell<0||otherOccupied.has(cell))){setFlash({cells:rotated.filter(cell=>cell>=0),valid:false});return;}
   setPlacements(v=>v.map(p=>p.id===selected?{...p,cells:rotated}:p));
  }
  setTurns(v=>({...v,[selected]:nextTurn}));
 }
 function handleKey(event:React.KeyboardEvent) {
  if(event.key==='Escape'){setDragging(false);setSelected(null);setHover(null);}
  if(event.key==='r'||event.key==='R')rotateSelected(1);
  if(event.key==='f'||event.key==='F')setFlipped(v=>selected===null?v:{...v,[selected]:!v[selected]});
 }
 function miniShape(cells:GrassCell[],id:number) {
  const rows=Math.max(...cells.map(x=>x[0]))+1,cols=Math.max(...cells.map(x=>x[1]))+1;
  return <span style={{display:'grid',gridTemplateColumns:`repeat(${cols},13px)`,gap:2,pointerEvents:'none'}}>{Array.from({length:rows*cols},(_,i)=>{const on=cells.some(([r,c])=>r*cols+c===i);return <i key={i} style={{width:13,height:13,borderRadius:2,background:on?palette[(id-1)%palette.length]:'transparent',border:on?'1px solid rgba(255,255,255,.3)':'1px solid transparent'}}/>;})}</span>;
 }
 const ghost=chosen&&dragging?orientation:null;
 return <div ref={rootRef} tabIndex={0} onPointerMove={onMove} onPointerUp={onDrop} onPointerCancel={()=>{setDragging(false);setHover(null);}} onKeyDown={handleKey} style={{position:'relative',touchAction:'pan-y',outline:'none',userSelect:'none'}}>
  <p className="instruction">Drag each shape into the square. Shapes snap to the grid. Green means the placement is valid; red means it overlaps or goes outside the board.</p>
  <div ref={boardRef} style={{display:'grid',gridTemplateColumns:`repeat(${size},minmax(0,1fr))`,gap:2,width:'min(100%,390px)',aspectRatio:'1',margin:'14px auto',background:'#17291f',padding:3,borderRadius:9}}>
   {Array.from({length:total},(_,cell)=>{
    const owner=occupied.get(cell);
    const candidate=dragging?previewCells(hover):[];
    const inCandidate=candidate.includes(cell);
    const valid=dragging&&hover!==null&&isLegal(candidate);
    const flashCell=flash?.cells.includes(cell);
    const bg=inCandidate?(valid?'#55c879':'#e15d5d'):flashCell?(flash!.valid?'#55c879':'#e15d5d'):owner!==undefined?palette[(owner-1)%palette.length]:'#30483b';
    return <div key={cell} onPointerDown={event=>{if(owner!==undefined){if(selected!==owner){event.preventDefault();setSelected(owner);return;}beginDrag(owner,'board',event);}}} onClick={()=>{if(owner!==undefined)setSelected(owner);}} style={{minWidth:0,minHeight:0,borderRadius:3,background:bg,border:selected===owner&&owner!==undefined?'2px solid #f0d58e':'1px solid rgba(255,255,255,.13)',transition:'background 80ms ease',cursor:owner!==undefined?'grab':'default',touchAction:owner!==undefined?'none':'pan-y'}}/>;
   })}
  </div>
  <div style={{display:'flex',alignItems:'center',justifyContent:'center',gap:13,flexWrap:'wrap',minHeight:76,maxWidth:430,margin:'14px auto'}}>
   {pieces.map(p=>{const isPlaced=placedIds.has(p.id);const trayShape=grassNormalise(grassRotate(p.cells,turns[p.id]??0).map(([r,c])=>[r,flipped[p.id]?-c:c] as GrassCell));return <div key={p.id} onPointerDown={event=>{if(!isPlaced)beginDrag(p.id,'tray',event);}} style={{minWidth:58,minHeight:58,padding:6,display:'grid',placeItems:'center',gap:3,borderRadius:8,background:'#263c30',border:selected===p.id?'2px solid #e4c77d':'1px solid #607666',cursor:isPlaced?'default':'grab',opacity:isPlaced?.48:1,touchAction:isPlaced?'auto':'none'}}>{miniShape(trayShape,p.id)}<small style={{fontSize:9,color:'#d8e0d8'}}>{isPlaced?'PLACED':'PIECE '+p.id}</small></div>;})}
  </div>
  <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:10,margin:'8px auto 12px',minHeight:56}}>
   <button type="button" aria-label="Rotate selected shape 90 degrees clockwise" disabled={selected===null||dragging} onPointerDown={event=>event.stopPropagation()} onClick={event=>{event.stopPropagation();rotateSelected(1);}} style={{minWidth:54,minHeight:48,borderRadius:24,border:'2px solid #e8d39b',background:selected===null?'#34463b':'#24392d',color:'#fff',fontSize:27,fontWeight:700,lineHeight:1,opacity:selected===null?.55:1,touchAction:'manipulation'}}>↻</button>
   <span style={{alignSelf:'center',fontSize:12,color:'#d8e0d8'}}>{selected===null?'Select a piece on the board or in the tray':'Rotate selected piece 90° clockwise'}</span>
  </div>
  {ghost&&<>
   <div aria-hidden="true" style={{position:'fixed',left:pointer.x,top:pointer.y,transform:'translate(-50%,-50%)',pointerEvents:'none',zIndex:9998,opacity:.88,filter:'drop-shadow(0 5px 8px rgba(0,0,0,.45))'}}>
    <span style={{display:'grid',gridTemplateColumns:`repeat(${Math.max(...ghost.map(x=>x[1]))+1},18px)`,gap:2}}>{Array.from({length:(Math.max(...ghost.map(x=>x[0]))+1)*(Math.max(...ghost.map(x=>x[1]))+1)},(_,i)=>{const cols=Math.max(...ghost.map(x=>x[1]))+1;const on=ghost.some(([r,c])=>r*cols+c===i);return <i key={i} style={{width:18,height:18,borderRadius:3,background:on?palette[((selected??1)-1)%palette.length]:'transparent',border:on?'1px solid rgba(255,255,255,.65)':'1px solid transparent'}}/>;})}</span>
   </div>
  </>}
  <p className="instruction" aria-live="polite" style={{textAlign:'center'}}> {placements.length===pieces.length?'SQUARE COMPLETE':`${placements.length} / ${pieces.length} SHAPES PLACED`} </p>
 </div>;
}

function makeColourBlockLayout(seed:number):ColourBlockPiece[] {
 const random=rngFor(seed);
 let layout=COLOUR_BLOCK_INITIAL_PIECES.map(p=>({...p,shape:[...p.shape]}));
 const directions:[number,number][]=[[-1,0],[1,0],[0,-1],[0,1]];
 // Scramble with reversible legal slides from the known-solvable layout.
 for(let i=0;i<180;i++){
  const piece=layout[Math.floor(random()*layout.length)];
  const [dr,dc]=directions[Math.floor(random()*directions.length)];
  const moved=slideColourBlockPiece(layout,piece.id,dr,dc,1);
  if(moved.moved&&!moved.cleared)layout=moved.pieces;
 }
 return layout;
}
function colourBlockOuterEdges(shape:string[]):string {
 const edges:string[]=[];
 for(let y=0;y<shape.length;y++)for(let x=0;x<shape[y].length;x++){
  if(shape[y][x]!=='#')continue;
  if(y===0||shape[y-1]?.[x]!=='#')edges.push(`M${x} ${y}h1`);
  if(x===shape[y].length-1||shape[y][x+1]!=='#')edges.push(`M${x+1} ${y}v1`);
  if(y===shape.length-1||shape[y+1]?.[x]!=='#')edges.push(`M${x+1} ${y+1}h-1`);
  if(x===0||shape[y][x-1]!=='#')edges.push(`M${x} ${y+1}v-1`);
 }
 return edges.join(' ');
}
function ColourBlockJamGame({seed,onWin}:{seed:number;onWin:()=>void;onLose?:()=>void}) {
 const [pieces,setPieces]=useState<ColourBlockPiece[]>(()=>makeColourBlockLayout(seed));
 const [selected,setSelected]=useState('yellow-a');
 const [moves,setMoves]=useState(0);
 const [message,setMessage]=useState('Clear all 23 shapes through the matching glowing exits. Green has a wider three-square exit; the other colours have two-square exits.');
 const [finished,setFinished]=useState(false);
 const boardRef=useRef<HTMLDivElement|null>(null);
 const drag=useRef<{id:string;pointer:number;lastX:number;lastY:number;row:number;col:number;lastRow:number;lastCol:number;pendingX:number;pendingY:number;moved:number}|null>(null);
 const selectedPiece=pieces.find(p=>p.id===selected);
 const exits:{id:string;colour:string;side:ColourBlockSide;style:React.CSSProperties}[]=[
  {id:'red-exit',colour:'#ef5350',side:'LEFT',style:{left:'-9px',top:'37.5%',height:'25%',width:'9px'}},
  {id:'blue-exit',colour:'#42a5f5',side:'RIGHT',style:{right:'-9px',top:'37.5%',height:'25%',width:'9px'}},
  {id:'yellow-exit',colour:'#ffd54f',side:'TOP',style:{top:'-9px',left:'37.5%',width:'25%',height:'9px'}},
  {id:'green-exit',colour:'#66d18a',side:'BOTTOM',style:{bottom:'-9px',left:'25%',width:'37.5%',height:'9px'}}
 ];
 const applySlide=(id:string,dr:number,dc:number,steps:number)=>{
  if(finished||(!dr&&!dc))return {moved:0,cleared:false};
  const result=slideColourBlockPiece(pieces,id,dr,dc,steps);
  if(!result.moved)return {moved:0,cleared:false};
  setPieces(result.pieces);
  if(result.cleared){
   const name=pieces.find(p=>p.id===id)?.name??'Piece';
   setSelected(result.pieces[0]?.id??'');
   setMessage(name+' cleared its matching exit. '+result.pieces.length+' pieces remain.');
   if(result.pieces.length===0){setFinished(true);setMessage('All 23 shapes cleared their matching exits. Grid complete.');onWin();}
  }
  return {moved:result.moved,cleared:result.cleared};
 };
 const pointerDown=(e:React.PointerEvent<HTMLButtonElement>,p:ColourBlockPiece)=>{
  if(finished)return;
  e.preventDefault();e.currentTarget.focus();
  try{e.currentTarget.setPointerCapture(e.pointerId);}catch{}
  setSelected(p.id);
  drag.current={id:p.id,pointer:e.pointerId,lastX:e.clientX,lastY:e.clientY,row:p.row,col:p.col,lastRow:p.row,lastCol:p.col,pendingX:0,pendingY:0,moved:0};
 };
 const pointerMove=(e:React.PointerEvent<HTMLButtonElement>)=>{
  const d=drag.current;
  if(!d||d.pointer!==e.pointerId||finished)return;
  const rect=boardRef.current?.getBoundingClientRect();if(!rect)return;
  const dx=e.clientX-d.lastX,dy=e.clientY-d.lastY;
  d.lastX=e.clientX;d.lastY=e.clientY;
  // Resolve each part of the gesture independently. This lets a player change
  // from horizontal to vertical (or back) without lifting their finger.
  if(Math.max(Math.abs(dx),Math.abs(dy))<2)return;
  const axis=Math.abs(dx)>=Math.abs(dy)?'x':'y';
  const delta=axis==='x'?dx:dy;
  const unit=axis==='x'?rect.width/8:rect.height/8;
  let pending=axis==='x'?d.pendingX:d.pendingY;
  if(pending!==0&&Math.sign(pending)!==Math.sign(delta))pending=0;
  pending+=delta;
  if(axis==='x'){d.pendingX=pending;d.pendingY=0;}else{d.pendingY=pending;d.pendingX=0;}
  const steps=Math.floor(Math.abs(pending)/unit);
  if(!steps)return;
  const direction=Math.sign(pending);
  const result=applySlide(d.id,axis==='y'?direction:0,axis==='x'?direction:0,steps);
  if(result.moved){
   d.moved+=result.moved;
   if(result.cleared){setMoves(v=>v+1);drag.current=null;return;}
   if(axis==='x')d.lastCol+=direction*result.moved;else d.lastRow+=direction*result.moved;
   pending-=direction*result.moved*unit;
  } else {
   // Do not accumulate pressure against a wall: the next finger movement
   // should feel free and immediate in either direction.
   pending=0;
  }
  if(axis==='x')d.pendingX=pending;else d.pendingY=pending;
 };
 const finishDrag=(pointerId:number)=>{
  const d=drag.current;if(!d||d.pointer!==pointerId)return;
  drag.current=null;
  if(d.moved>0){setMoves(v=>v+1);setMessage('Piece slid '+d.moved+' square'+(d.moved===1?'':'s')+'. Keep clearing a path to its matching exit.');}
 };
 const keyboardMove=(e:React.KeyboardEvent<HTMLButtonElement>,p:ColourBlockPiece)=>{
  const directions:Record<string,[number,number]>={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]};
  const direction=directions[e.key];if(!direction)return;
  e.preventDefault();setSelected(p.id);
  const result=applySlide(p.id,direction[0],direction[1],1);
  if(result.moved){setMoves(v=>v+1);if(!result.cleared)setMessage(p.name+' moved one square.');}
 };
 const reset=()=>{
  drag.current=null;setPieces(makeColourBlockLayout(seed));
  setSelected('yellow-a');setMoves(0);setFinished(false);
  setMessage('Puzzle reset. Clear all 23 shapes; remember that the green exit is wider.');
 };
 return <>
  <p className="instruction"><strong>MISSION:</strong> Clear all 23 pieces through the matching colour exit. Red exits left, blue exits right, yellow exits at the top and green exits at the bottom. Red, blue and yellow exits are two squares wide; green is three squares wide. Pieces slide horizontally or vertically, cannot rotate, jump or overlap, and only clear when they enter their own exit from the correct direction.</p>
  <div className="cbj-status"><span><b>{pieces.length}</b> PIECES LEFT</span><span><b>{moves}</b> MOVES</span><span>{selectedPiece?<><i style={{backgroundColor:selectedPiece.colour}}/>{selectedPiece.name} SELECTED</>:'SELECT A PIECE'}</span></div>
  <div className="cbj-board-wrap"><div ref={boardRef} className="cbj-board" role="group" aria-label="Eight by eight Colour Block Jam sliding puzzle">
   {Array.from({length:64},(_,i)=><div key={i} className="cbj-cell" aria-hidden="true"/>)}
   {exits.map(exit=><div key={exit.id} className="cbj-exit" style={{...exit.style,backgroundColor:exit.colour,color:exit.colour}} aria-label={exit.side+' exit'}/>)}
   {pieces.map(p=>{
    const rows=p.shape.length,cols=Math.max(...p.shape.map(row=>row.length));
    return <button key={p.id} type="button" className={'cbj-piece '+(selected===p.id?'is-selected':'')} style={{left:(p.col/8*100)+'%',top:(p.row/8*100)+'%',width:(cols/8*100)+'%',height:(rows/8*100)+'%',touchAction:'none'}} onPointerDown={e=>pointerDown(e,p)} onPointerMove={pointerMove} onPointerUp={e=>finishDrag(e.pointerId)} onPointerCancel={e=>finishDrag(e.pointerId)} onKeyDown={e=>keyboardMove(e,p)} aria-label={p.name+' piece, '+p.shape.join('/')+' shape, row '+(p.row+1)+', column '+(p.col+1)+'. Use arrow keys to slide.'} aria-pressed={selected===p.id}>
     <svg className="cbj-piece-art" viewBox={'0 0 '+cols+' '+rows} preserveAspectRatio="none" aria-hidden="true">
      {p.shape.flatMap((line,y)=>Array.from(line).flatMap((cell,x)=>cell==='#'?[<rect key={y+'-'+x} x={x} y={y} width="1" height="1" fill={p.colour}/>]:[]))}<path d={colourBlockOuterEdges(p.shape)} fill="none" stroke="#070c0a" strokeWidth=".12" strokeLinejoin="round" strokeLinecap="round"/>
     </svg>
    </button>;
   })}
  </div></div>
  <p className="cbj-help" aria-live="polite">{message}</p>
  <div className="cbj-controls"><span>DRAG OR USE ARROW KEYS · FOUR DIRECTIONS · NO ROTATION</span><button type="button" className="subtle-button" onClick={reset} disabled={moves===0&&pieces.length===COLOUR_BLOCK_INITIAL_PIECES.length}>RESET</button></div>
  <p className="instruction">A piece only leaves when it reaches its matching exit while moving outwards. Green has a three-square opening; red, blue and yellow have two-square openings. Moving along the edge or into the wrong exit will not remove it.</p>
 </>;
}
function CursedGridGame({seed,difficulty=8,onWin,onLose}:{seed:number;difficulty?:number;onWin:()=>void;onLose?:()=>void}) {
 const puzzle=useMemo(()=>generateCursedGrid(seed,difficulty>=9?5:4),[seed,difficulty]);
 const n=puzzle.size;
 const [selected,setSelected]=useState<number[]>([]);const [tries,setTries]=useState(0);
 const [message,setMessage]=useState(`Exactly one cell in each row and column is cursed. Select the ${n} cursed cells.`);
 function submit(){if(selected.length!==n||tries>=3)return;if(puzzle.cursed.every(i=>selected.includes(i))){setMessage('Correct. Every cursed value matches both its row and column clue.');onWin();return;}const next=tries+1;setTries(next);setSelected([]);setMessage(next>=3?'Three checks used. The cursed cells remain unidentified.':'Not quite. A cursed value must fit its row clue and its column clue at the same time.');if(next>=3)onLose?.();}
 return <><p className="instruction">Each row and each column hides exactly one cursed cell. The safe total is the sum of the row or column <em>without</em> its cursed cell. Add up each full row and column, subtract the safe total, and see which cell could be the cursed one.</p>
 <div style={{display:'grid',gridTemplateColumns:`repeat(${n+1},minmax(0,1fr))`,gap:6,width:'min(100%,360px)',margin:'18px auto',alignItems:'center'}}>
  {puzzle.cells.flatMap((value,i)=>{const r=Math.floor(i/n),c=i%n;const cell=<button key={i} onClick={()=>setSelected(v=>v.includes(i)?v.filter(x=>x!==i):v.length<n?[...v,i]:v)} aria-pressed={selected.includes(i)} style={{aspectRatio:'1',borderRadius:8,border:selected.includes(i)?'3px solid #e0c98f':'1px solid #829184',background:selected.includes(i)?'#657e69':'#293a32',color:'#fff',fontSize:24,fontWeight:800}}>{value}</button>;return c===n-1?[cell,<strong key={'r'+r} style={{color:'#e0c98f',textAlign:'center',fontSize:14}}>{puzzle.safeRows[r]}</strong>]:[cell];})}
  {puzzle.safeCols.map((v,c)=><strong key={'c'+c} style={{color:'#e0c98f',textAlign:'center',fontSize:14}}>{v}</strong>)}<span/>
 </div>
 <p className="instruction">SELECTED {selected.length}/{n} · SAFE TOTALS SHOWN GOLD AT THE END OF EACH ROW AND UNDER EACH COLUMN</p><button className="primary-button full" disabled={selected.length!==n||tries>=3} onClick={submit}>CHECK CURSED CELLS</button><p className="instruction" aria-live="polite">{message} · CHECKS {tries}/3</p></>;
}

function HalloweenMonsterGame({seed=1,difficulty=7,onWin,onLose}:{seed?:number;difficulty?:number;onWin:()=>void;onLose?:()=>void}) {
 const roster=[
  {name:'THE WITCH',hp:5,loot:'POISON'},
  {name:'THE SCARECROW',hp:7,loot:'ICE'},
  {name:'THE PUMPKIN KING',hp:9,loot:'DUAL SWORDS'},
  {name:'THE GRAVEKEEPER',hp:6,loot:'GRENADE'},
  {name:'THE HEADLESS RIDER',hp:10,loot:'DYNAMITE'},
  {name:'THE WEREWOLF',hp:8,loot:'POISON'},
  {name:'THE WRAITH',hp:4,loot:'ICE'},
  {name:'THE DEMON',hp:12,loot:'GRENADE'},
  {name:'THE LAST MONSTER',hp:11,loot:'DYNAMITE'},
  {name:'THE BONE COLOSSUS',hp:13,loot:'GRENADE'},
  {name:'THE NIGHTMARE',hp:14,loot:'ICE'},
  {name:'THE HOLLOW KING',hp:16,loot:'DYNAMITE'}
 ];
 const hpScale=(difficulty>=10?1.55:difficulty>=8?1.3:1)*1.45;
 const initial=useMemo(()=>{const r=rngFor(seed+1801);return roster.map((m,i)=>({...m,hp:Math.ceil(m.hp*hpScale),id:i,roll:r()})).sort((a,b)=>a.roll-b.roll).map(({roll,...m})=>m);},[seed,hpScale]);
 const [lanes,setLanes]=useState<(typeof roster[number]|null)[]>(()=>initial.slice(0,3));
 const [reserve,setReserve]=useState(()=>initial.slice(3));
 const [scores,setScores]=useState([5,5,5,5]);
 const allWeapons=['dagger','poison','ice','dual','grenade','dynamite'];
 const [cards,setCards]=useState<string[]>(()=>allWeapons.slice());
 const [rivalCards,setRivalCards]=useState<string[][]>(()=>[allWeapons.slice(),allWeapons.slice(),allWeapons.slice()]);
 const [round,setRound]=useState(1);
 const [lane,setLane]=useState(0);
 const [secondLane,setSecondLane]=useState<number|null>(null);
 const [targetMode,setTargetMode]=useState<'monster'|'player'>('monster');
 const [playerTargets,setPlayerTargets]=useState<number[]>([]);
 const [hostilityActive,setHostilityActive]=useState(false);
 const [warningOpen,setWarningOpen]=useState(false);
 const [weapon,setWeapon]=useState('dagger');
 const [log,setLog]=useState<string[]>(['Four contestants enter with five victory points each. Dagger is unlimited; every other weapon is a one-use card.']);
 const [finished,setFinished]=useState(false);
 const [animating,setAnimating]=useState(false);
 const [attackFx,setAttackFx]=useState<{lane:number;weapon:string}|null>(null);
 const [won,setWon]=useState(false);
 const names=['YOU','RIVAL A','RIVAL B','RIVAL C'];
 const weaponInfo=[
  {id:'dagger',name:'DAGGER',power:'3 DAMAGE · UNLIMITED USE'},
  {id:'dual',name:'DUAL SWORDS',power:'SELECT TWO BATTLEFIELDS · 2 DAMAGE EACH'},
  {id:'poison',name:'POISON',power:'1 DAMAGE NOW + 1 FOR TWO ROUNDS'},
  {id:'ice',name:'ICE',power:'3 DAMAGE · FREEZES THIS BATTLEFIELD'},

  {id:'grenade',name:'GRENADE',power:'6 DAMAGE'},
  {id:'dynamite',name:'DYNAMITE',power:'10 DAMAGE NEXT ROUND'}
 ];
 function resolveAttack(){
  const invalidPlayerTargets=targetMode==='player'&&(weapon==='dual'?playerTargets.length!==2:playerTargets.length!==1);
  if(finished||!cards.includes(weapon)||(targetMode==='monster'&&(!lanes[lane]||(weapon==='dual'&&(secondLane===null||secondLane===lane||!lanes[secondLane]))))||(targetMode==='player'&&(!['dagger','dual'].includes(weapon)||invalidPlayerTargets)))return;
  const board=lanes.slice(),queue=reserve.slice(),points=scores.slice(),hand=cards.slice(),rivalHands=rivalCards.map(h=>h.slice());
  const events:{player:number;lane:number;weapon:string;power:number;playerTarget?:number}[] = targetMode==='player' ? (weapon==='dual' ? playerTargets.map(playerTarget=>({player:0,lane:-1,weapon,power:2,playerTarget})) : [{player:0,lane:-1,weapon,power:3,playerTarget:playerTargets[0]}]) : (weapon==='dual' ? [{player:0,lane,weapon,power:2},{player:0,lane:secondLane!,weapon,power:2}] : [{player:0,lane,weapon,power:weapon==='dagger'?3:weapon==='poison'?1:weapon==='ice'?3:weapon==='grenade'?6:10}]);
  if(weapon!=='dagger')hand.splice(hand.indexOf(weapon),1);
  const r=rngFor(seed+round*997+scores.reduce((a,b)=>a+b,0));
  for(let p=1;p<4;p++){
   const available=board.map((m,i)=>m?i:-1).filter(i=>i>=0);
   const handForRival=rivalHands[p-1];
   if(!available.length||!handForRival.length)continue;
   const options=handForRival.map(id=>({id,power:id==='dagger'?3:id==='poison'?1:id==='ice'?3:id==='dual'?4:id==='grenade'?6:10}));
   const ranked=available.map(target=>({target,hp:board[target]!.hp})).sort((a,b)=>a.hp-b.hp);
   const targetInfo=ranked[Math.floor(r()*Math.min(ranked.length,difficulty>=10?2:3))];
   const target=targetInfo.target;
   const ordered=options.slice().sort((a,b)=>Math.abs(a.power-targetInfo.hp)-Math.abs(b.power-targetInfo.hp));
   const choice=difficulty>=8?ordered[0]:ordered[Math.floor(r()*Math.min(ordered.length,3))];
   const w=choice.id;
   if(w!=='dagger')handForRival.splice(handForRival.indexOf(w),1);
   events.push({player:p,lane:target,weapon:w,power:choice.power});
  }
  events.sort((a,b)=>points[b.player]-points[a.player]||a.player-b.player);
  const lines:string[]=[];
  const frozen=new Set<number>();
  const delayed:{player:number;lane:number;power:number}[]=[];
  const poison:{player:number;lane:number;turns:number}[]=[];
  for(const e of events){
   if(e.playerTarget!==undefined){
    const damage=Math.min(points[e.playerTarget],e.power);
    points[e.playerTarget]=Math.max(0,points[e.playerTarget]-e.power);
    lines.push(names[e.player]+' uses '+e.weapon.toUpperCase()+' on '+names[e.playerTarget]+' for '+damage+' VP damage.');
    continue;
   }
   let target=e.lane;
   if(!board[target]){target=board.findIndex(Boolean);if(target<0)continue;}
   if(frozen.has(target)){lines.push(names[e.player]+' attack blocked: battlefield frozen.');continue;}
   let damage=e.power;
   if(e.weapon==='dynamite'){delayed.push({player:e.player,lane:target,power:10});lines.push(names[e.player]+' plants dynamite on battlefield '+(target+1)+'.');if(e.player===0)hand.splice(hand.indexOf(e.weapon),1);continue;}
   if(e.weapon==='ice')frozen.add(target);
   if(e.weapon==='poison')poison.push({player:e.player,lane:target,turns:2});
   const monster=board[target]!;
   const dealt=Math.min(monster.hp,damage);
   monster.hp-=damage;
   lines.push(names[e.player]+' uses '+e.weapon.toUpperCase()+' on '+monster.name+' ('+dealt+' damage).');
   if(monster.hp<=0){
    points[e.player]+=monster.hp+damage;
    lines.push(names[e.player]+' lands the final blow and claims '+monster.hp+damage+' victory points + '+monster.loot+'.');
    if(queue.length){board[target]=queue.shift()!;lines.push(board[target]!.name+' enters battlefield '+(target+1)+'.');}
    else board[target]=null;
   }

  }
  for(const d of delayed){const m=board[d.lane];if(m){m.hp-=d.power;lines.push('Dynamite detonates on '+m.name+' for '+Math.min(m.hp+d.power,d.power)+' damage.');if(m.hp<=0){points[d.player]+=m.hp+d.power;lines.push(names[d.player]+' claims the delayed final blow.');if(queue.length)board[d.lane]=queue.shift()!;else board[d.lane]=null;}}}
  for(const p of poison){const m=board[p.lane];if(m&&p.turns>0){m.hp-=p.turns;lines.push('Poison drains '+p.turns+' from '+m.name+'.');if(m.hp<=0){points[p.player]+=m.hp+p.turns;lines.push(names[p.player]+' claims the poison kill.');if(queue.length)board[p.lane]=queue.shift()!;else board[p.lane]=null;}}}
  if(round>=4){points[0]=Math.max(0,points[0]-3);lines.push('THE RIVALS TURN ON YOU! Each rival strikes directly: you lose 3 VP.');}
  setLanes(board);setReserve(queue);setScores(points);setCards(hand);setRivalCards(rivalHands);setLog(lines.slice(-12).reverse());
  const remaining=board.some(Boolean)||queue.length>0;
  if(points[0]<=0){setFinished(true);setWon(false);onLose?.();}
  else if(!remaining){const best=Math.max(...points);const playerWon=points[0]===best&&points.filter(x=>x===best).length===1;setFinished(true);setWon(playerWon);if(playerWon)onWin();else onLose?.();}
  else {const next=round+1;setRound(next);if(next===4){setHostilityActive(true);setWarningOpen(true);}}
 }
 function attackRound(){
  const invalidPlayerTargets=targetMode==='player'&&(weapon==='dual'?playerTargets.length!==2:playerTargets.length!==1);
  if(finished||animating||!cards.includes(weapon)||(targetMode==='monster'&&(!lanes[lane]||(weapon==='dual'&&(secondLane===null||secondLane===lane||!lanes[secondLane]))))||(targetMode==='player'&&(!['dagger','dual'].includes(weapon)||invalidPlayerTargets)))return;
  setAnimating(true);setAttackFx(targetMode==='monster'?{lane,weapon}:null);
  window.setTimeout(()=>{resolveAttack();setAttackFx(null);setAnimating(false);},850);
 }
 const totalMonsters=lanes.filter(Boolean).length+reserve.length;
 return <div>
  <style>{`@keyframes monster-breathe{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-5px) scale(1.035)}}@keyframes monster-glow{0%,100%{filter:drop-shadow(0 0 1px #b27a3d)}50%{filter:drop-shadow(0 0 9px #e5a34c)}}@keyframes weapon-flight{0%{transform:translate(-85px,35px) scale(.4) rotate(-25deg);opacity:0}18%{opacity:1}75%{transform:translate(0,-8px) scale(1.25) rotate(12deg);opacity:1}100%{transform:translate(28px,-24px) scale(.5);opacity:0}}@keyframes hit-shake{0%,100%{transform:translateX(0)}20%{transform:translateX(-5px)}40%{transform:translateX(5px)}60%{transform:translateX(-3px)}80%{transform:translateX(3px)}}@keyframes torch-flicker{0%,100%{opacity:.75;transform:scaleY(1)}50%{opacity:1;transform:scaleY(1.2)}}.monster-idle{animation:monster-breathe 2.4s ease-in-out infinite,monster-glow 3s ease-in-out infinite;display:inline-block}.monster-hit{animation:hit-shake .42s ease-in-out}.weapon-projectile{position:absolute;z-index:3;left:50%;top:45%;font-size:30px;pointer-events:none;animation:weapon-flight .8s ease-in forwards;text-shadow:0 0 12px #ffb347}.halloween-torch{display:inline-block;animation:torch-flicker .7s ease-in-out infinite alternate}`}</style>
  <div style={{display:'flex',justifyContent:'space-between',gap:8,margin:'8px 0 12px',padding:'10px 12px',border:'1px solid #75614a',borderRadius:10,background:'#251f1b',color:'#fff'}}><strong>ROUND {round}</strong><strong>{totalMonsters} MONSTERS REMAIN</strong><span className="halloween-torch">🔥</span></div>{hostilityActive&&<p className="instruction" style={{color:'#f0a17e',fontWeight:800}}>⚠ RIVALS ARE HUNTING YOU · −3 VP EACH ROUND</p>}
  <p className="instruction">Four players compete across three battlefields. Dagger has unlimited uses; every other weapon is discarded after one use. You can attack opponents directly with Daggers (3 damage) or Dual Swords (2 damage to each of two opponents). All other weapons can only target monsters.</p>
  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:7,margin:'10px 0'}}><button className={targetMode==='monster'?'primary-button':'subtle-button'} onClick={()=>{setTargetMode('monster');setPlayerTargets([]);}}>TARGET MONSTERS</button><button className={targetMode==='player'?'primary-button':'subtle-button'} onClick={()=>{setTargetMode('player');setPlayerTargets([]);if(!['dagger','dual'].includes(weapon))setWeapon('dagger');}}>TARGET PLAYERS</button></div>
  <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:5,margin:'10px 0'}}>{names.map((n,i)=><div key={n} style={{padding:'8px 3px',textAlign:'center',border:'1px solid '+(i===0?'#d2ad64':'#59675d'),borderRadius:8,background:i===0?'#55442b':'#29362e',color:'#fff'}}><small>{n}</small><strong style={{display:'block',fontSize:20}}>{scores[i]}</strong><small>VP</small></div>)}</div>
  <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:7}}>
   {lanes.map((m,i)=><button key={i} onClick={()=>{if(weapon==='dual'){if(secondLane===i){setSecondLane(null);return;}if(lane===i)return;if(secondLane===null)setSecondLane(i);else{setLane(secondLane);setSecondLane(i);}}else setLane(i);}} disabled={!m||finished||animating} style={{position:'relative',overflow:'hidden',minWidth:0,padding:'10px 5px',border:'2px solid '+((lane===i||secondLane===i)?'#e0bd75':'#657367'),borderRadius:10,background:lane===i?'#4a4535':'#27372e',color:'#fff',textAlign:'center',transition:'border-color .2s,background .2s'}}><small style={{display:'block',opacity:.8}}>BATTLEFIELD {i+1}</small><strong style={{display:'block',fontSize:11,minHeight:30,marginTop:5}}>{m?.name||'CLEARED'}</strong>{m&&<><span className={attackFx?.lane===i?'monster-hit':'monster-idle'} style={{display:'block',fontSize:30,margin:'4px 0'}}>👹</span><div style={{height:6,background:'#161d19',borderRadius:8,overflow:'hidden',margin:'5px 2px'}}><div style={{height:'100%',width:Math.max(0,m.hp/(initial[i]?.hp||m.hp)*100)+'%',background:'#c76b48',transition:'width .5s ease'}}/></div><small>{m.hp} HP / {m.hp} VP</small></>}{attackFx?.lane===i&&<span key={round+'-'+attackFx.weapon} className="weapon-projectile">{({dagger:'🗡️',poison:'☠️',ice:'❄️',dual:'⚔️',grenade:'💣',dynamite:'🧨'} as Record<string,string>)[attackFx.weapon]}</span>}</button>)}
  </div>
  {targetMode==='player'&&!finished&&<><p className="instruction">PLAYER TARGETING · {weapon==='dual'?'SELECT TWO OPPONENTS':'SELECT ONE OPPONENT'} · DAGGER 3 DAMAGE · DUAL SWORDS 2 DAMAGE EACH</p><div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:7}}>{names.slice(1).map((n,i)=>{const id=i+1,selected=playerTargets.includes(id);return <button key={id} onClick={()=>setPlayerTargets(old=>selected?old.filter(x=>x!==id):weapon==='dual'?(old.length<2?[...old,id]:[old[1],id]):[id])} disabled={animating||scores[id]<=0} style={{padding:10,border:'2px solid '+(selected?'#e0bd75':'#657367'),borderRadius:8,background:selected?'#55442b':'#29382f',color:'#fff',opacity:scores[id]<=0?.4:1}}><strong>{n}</strong><span style={{display:'block',fontSize:20,fontWeight:900}}>{scores[id]} VP</span><small>{selected?'TARGET SELECTED':'TAP TO TARGET'}</small></button>;})}</div></>}
  {!finished&&<><p className="instruction" style={{marginTop:14}}>CHOOSE A WEAPON · {targetMode==='player'?(weapon==='dual'?'SELECT TWO OPPONENTS':'SELECT ONE OPPONENT'):weapon==='dual'?'SELECT TWO DIFFERENT BATTLEFIELDS':'SELECT ONE BATTLEFIELD'}</p><div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:7}}>{weaponInfo.map(w=><button key={w.id} onClick={()=>{setWeapon(w.id);setSecondLane(null);setPlayerTargets([]);}} disabled={!cards.includes(w.id)||(targetMode==='player'&&!['dagger','dual'].includes(w.id))} style={{padding:'10px 8px',border:'1px solid '+(weapon===w.id?'#e0bd75':'#657367'),borderRadius:8,background:weapon===w.id?'#55442b':'#29382f',color:'#fff',opacity:!cards.includes(w.id)?0.35:1,textAlign:'left'}}><strong style={{display:'block'}}>{w.name}</strong><small>{w.power}</small></button>)}</div><button className="primary-button full" style={{marginTop:12}} disabled={animating||!cards.includes(weapon)||(targetMode==='monster'?!lanes[lane]||(weapon==='dual'&&(secondLane===null||secondLane===lane||!lanes[secondLane])):(!['dagger','dual'].includes(weapon)||(weapon==='dual'?playerTargets.length!==2:playerTargets.length!==1)))} onClick={attackRound}>{animating?'ATTACK IN MOTION…':'LOCK ATTACK'} · {targetMode==='player'?playerTargets.map(i=>names[i]).join(' + ')||'SELECT TARGET':`BATTLEFIELD ${lane+1}`}</button><p className="instruction">DAGGER: UNLIMITED · ONE-USE WEAPONS LEFT: {cards.filter(c=>c!=='dagger').map(c=>c.toUpperCase()).join(' · ')||'NONE'} · RIVALS: {rivalCards.map((h,i)=>'R'+(i+1)+' '+h.filter(c=>c!=='dagger').length+'/5').join(' · ')}</p></>}
  {warningOpen&&<div role="dialog" aria-modal="true" style={{position:'fixed',inset:0,zIndex:10000,display:'grid',placeItems:'center',padding:20,background:'rgba(0,0,0,.78)'}}><div style={{maxWidth:360,padding:22,border:'2px solid #d16b48',borderRadius:14,background:'#251b19',color:'#fff',textAlign:'center',boxShadow:'0 0 35px rgba(209,107,72,.4)'}}><div style={{fontSize:38}}>🩸</div><h2 style={{margin:'8px 0',color:'#f0b17a'}}>THE ALLIANCE IS OVER</h2><p className="instruction">The rivals have turned against you. From Round 4 onward, all three attack you directly every round. You lose 1 VP to each rival — 3 VP in total — so finish the monsters quickly.</p><button className="primary-button full" onClick={()=>setWarningOpen(false)}>I'LL WATCH MY BACK</button></div></div>}
  {finished&&<div style={{padding:14,marginTop:12,border:'1px solid #8c795d',borderRadius:10,background:'#26352c',color:'#fff',textAlign:'center'}}><strong>{won?'YOU WIN THE MATCH':'YOU LOSE THE MATCH'}</strong><p className="instruction">Final victory points: {scores[0]}. The top rival scored {Math.max(...scores.slice(1))}.</p></div>}
  <div style={{padding:10,marginTop:12,border:'1px solid #59675d',borderRadius:9,background:'#1e2924',color:'#fff'}}><strong>ATTACK RESOLUTION</strong>{log.map((line,i)=><p key={i} className="instruction" style={{margin:'6px 0'}}>{line}</p>)}</div>
 </div>;
}
function ZombieVirusGame({seed,onWin,onLose}:{seed:number;onWin:()=>void;onLose?:()=>void}) {
 const {rules,expected}=useMemo(()=>generateZombies(seed),[seed]);
 const [answers,setAnswers]=useState<string[]>(()=>Array(expected.length).fill(''));const [tries,setTries]=useState(0);const [message,setMessage]=useState('Work out the infected total at the end of each round. Mind the recovery and the quarantine.');
 function submit(){if(answers.some(x=>x.trim()==='')||tries>=3)return;if(expected.every((v,i)=>Number(answers[i])===v)){setMessage('Containment model solved. Every round is correct.');onWin();return;}const next=tries+1;setTries(next);setMessage(next>=3?'Three simulations checked. The outbreak model remains unsolved.':'One or more rounds are wrong. Each round: new infections, then recoveries, then any quarantine. A wrong round carries into the next.');if(next>=3)onLose?.();}
 return <><p className="instruction">Start with {rules.start} infected people. Each round, every infected person infects {rules.infect} new people, then {rules.recover} infected {rules.recover===1?'person recovers':'people recover'}. At the end of round {rules.quarantineRound}, a quarantine also removes {rules.quarantine} infected people. Enter the total infected at the end of every round.</p><div style={{display:'grid',gridTemplateColumns:'repeat(5,minmax(0,1fr))',gap:6,maxWidth:420,margin:'18px auto'}}>{answers.map((v,i)=><label key={i} style={{display:'grid',gap:6,textAlign:'center',color:'#fff'}}><strong style={{fontSize:11}}>ROUND {i+1}</strong><input type="number" inputMode="numeric" min="0" value={v} onChange={e=>setAnswers(a=>a.map((x,j)=>j===i?e.target.value:x))} placeholder="?" style={{minWidth:0,width:'100%',textAlign:'center'}}/></label>)}</div><button className="primary-button full" disabled={answers.some(x=>x.trim()==='')||tries>=3} onClick={submit}>RUN SIMULATION</button><p className="instruction" aria-live="polite">{message} · SIMULATIONS {tries}/3</p></>;
}

function EquationTrafficLightGame({seed,difficulty=7,onWin,onLose}:{seed:number;difficulty?:number;onWin:()=>void;onLose?:()=>void}) {
 const hard=difficulty>=10;
 const puzzle=useMemo(()=>generateTrafficLight(seed,hard?4:3),[seed,hard]);
 const [values,setValues]=useState<string[]>(()=>Array(hard?4:3).fill(''));const [tries,setTries]=useState(0);const [message,setMessage]=useState('Work out each colour from the equations. Different colours have different values.');
 function submit(){if(values.some(v=>v==='')||tries>=3)return;const entered=values.map(Number);const ok=entered.every((v,i)=>v===puzzle.answers[i])&&new Set(entered).size===entered.length;if(ok){setMessage('All signals are correct. The traffic system is solved.');onWin();}else{const n=tries+1;setTries(n);setMessage(n>=3?'The signals remain unsolved.':'At least one colour is wrong. Recheck each equation and remember that all values are different.');if(n>=3)onLose?.();}}
 const colour=(name:string)=>name==='RED'?'#e58b83':name==='AMBER'?'#e5b76b':name==='GREEN'?'#92b99a':'#8daed0';
 return <><p className="instruction">{hard?'Four different colours represent four different whole numbers from 1 to 9. Equations mix adding, subtracting and multiplying; only one set of values fits them all.':'Each colour is a different whole number from 1 to 9. The equations mix adding, subtracting and multiplying; only one set of values fits them all.'}</p><div className="logic-challenge-card">{puzzle.equations.map((eq,i)=><p key={i}>{eq.terms.map((t,k)=><React.Fragment key={k}>{k>0&&` ${eq.op} `}<strong style={{color:colour(puzzle.names[t])}}>{puzzle.names[t]}</strong></React.Fragment>)} = <strong>{eq.total}</strong></p>)}</div><div style={{display:'grid',gridTemplateColumns:`repeat(${puzzle.names.length},minmax(0,1fr))`,gap:8}}>{puzzle.names.map((name,i)=><label key={name} style={{display:'grid',gap:5,textAlign:'center',fontWeight:800,fontSize:12,color:colour(name)}}>{name}<input type="number" min="1" max="9" inputMode="numeric" value={values[i]} onChange={e=>setValues(v=>v.map((x,j)=>i===j?e.target.value:x))} aria-label={name}/></label>)}</div><button className="primary-button full" disabled={values.some(v=>v==='')||tries>=3} onClick={submit}>CHECK SIGNALS</button><p className="instruction" aria-live="polite">{message} · CHECKS {tries}/3</p></>;
}

function HexagonMemoryGame({seed=1,onWin,onLose}:{seed?:number;difficulty?:number;onWin:()=>void;onLose?:()=>void}) {
 const cells=useMemo(()=>{const r=rngFor(seed+731);const coords=[[-2,0],[-2,1],[-2,2],[-1,-1],[-1,0],[-1,1],[-1,2],[0,-2],[0,-1],[0,0],[0,1],[0,2],[1,-2],[1,-1],[1,0],[1,1],[2,-2],[2,-1],[2,0]];return coords.map(([q,s],i)=>({q,s,value:1+Math.floor(r()*9),i}));},[seed]);
 const solution=useMemo(()=>{const r=rngFor(seed+991);const order=Array.from({length:19},(_,i)=>i).sort(()=>r()-.5);return order.slice(0,3);},[seed]);
 const target=solution.reduce((n,i)=>n+cells[i].value,0);
 const [phase,setPhase]=useState<'memorise'|'recall'|'done'>('memorise');
 const [outcome,setOutcome]=useState<'passed'|'failed'|null>(null);
 const [seconds,setSeconds]=useState(30);
 const [selected,setSelected]=useState<number[]>([]);
 const [message,setMessage]=useState('Memorise the numbers and their positions. The hexagon will go blank after 30 seconds.');
 useEffect(()=>{if(phase!=='memorise')return;const id=window.setInterval(()=>setSeconds(v=>{if(v<=1){window.clearInterval(id);setPhase('recall');setMessage('Now select THREE areas whose hidden numbers add up to the target.');return 0;}return v-1;}),1000);return()=>window.clearInterval(id);},[phase]);
 const toggle=(i:number)=>{if(phase!=='recall')return;setSelected(v=>v.includes(i)?v.filter(x=>x!==i):v.length<3?[...v,i]:v);};
 const submit=()=>{if(selected.length!==3||phase!=='recall')return;const sum=selected.reduce((n,i)=>n+cells[i].value,0);const passed=sum===target;setOutcome(passed?'passed':'failed');setPhase('done');setMessage(passed?'PASS — correct. Your three remembered areas match the target total.':`FAIL — your selected areas total ${sum}, not ${target}. The trial has ended.`);if(passed)onWin();else onLose?.();};
 const rows=[3,4,5,4,3];let index=0;
 return <div>
  <p className="instruction">Study the numbers inside the hexagon for 30 seconds. When they disappear, you will be given a target total. Select exactly three positions whose hidden numbers add up to that total.</p>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',maxWidth:360,margin:'12px auto',padding:'10px 14px',background:'#26382e',border:'1px solid #607568',borderRadius:9}}><span style={{fontSize:12,fontWeight:800,letterSpacing:1}}>{phase==='memorise'?'MEMORISE':phase==='recall'?'RECALL':'RESULT'}</span><strong style={{fontSize:24,fontVariantNumeric:'tabular-nums'}}>{phase==='memorise'?`00:${String(seconds).padStart(2,'0')}`:phase==='recall'?`TARGET: ${target}`:outcome==='passed'?'PASS':'FAIL'}</strong></div>
  <div style={{display:'grid',gap:5,justifyItems:'center',margin:'16px auto',maxWidth:360}}>{rows.map((count,row)=><div key={row} style={{display:'flex',gap:5}}>{Array.from({length:count},()=>{const cell=cells[index++];return <button key={cell.i} onClick={()=>toggle(cell.i)} disabled={phase!=='recall'} aria-label={`Hexagon position ${cell.i+1}`} style={{width:'clamp(48px,12vw,62px)',height:'clamp(48px,12vw,62px)',clipPath:'polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%)',border:0,background:selected.includes(cell.i)?'#d2ad64':'#405b4a',color:'#fff',fontSize:22,fontWeight:900,display:'grid',placeItems:'center',outline:selected.includes(cell.i)?'2px solid #f4d995':undefined}}>{phase==='memorise'?cell.value:phase==='recall'?(selected.includes(cell.i)?'✓':''):selected.includes(cell.i)?'✓':''}</button>;})}</div>)}</div>
  {phase==='recall'&&<><p className="instruction" style={{textAlign:'center'}}>SELECTED: {selected.length}/3</p><button className="primary-button full" disabled={selected.length!==3} onClick={submit}>LOCK IN ANSWER</button></>}
  {phase==='done'&&<div role="status" style={{margin:'14px 0',padding:16,border:`2px solid ${outcome==='passed'?'#91b99a':'#c77d72'}`,borderRadius:10,background:outcome==='passed'?'#20382b':'#3a2825',textAlign:'center'}}>
   <strong style={{display:'block',fontSize:25,letterSpacing:2,color:outcome==='passed'?'#b8d9b8':'#f0aaa0'}}>{outcome==='passed'?'TRIAL PASSED':'TRIAL FAILED'}</strong>
   <p className="instruction">{outcome==='passed'?'You identified three areas with the correct combined value.':'Your three chosen areas did not make the target total.'}</p>
   <p className="instruction">YOUR TOTAL: {selected.reduce((n,i)=>n+cells[i].value,0)} · TARGET: {target}</p>
   {outcome==='failed'&&<p className="instruction">ONE VALID SOLUTION: {solution.map(i=>cells[i].value).join(' + ')} = {target}</p>}
  </div>}
  <p className="instruction" aria-live="polite">{message}</p>
 </div>;
}
function BlindGomokuGame({seed=1,onWin,onLose}:{seed?:number;onWin:()=>void;onLose?:()=>void}) {
 const size=9;const [board,setBoard]=useState<number[]>(()=>Array(81).fill(0));const [turn,setTurn]=useState(0);const [ended,setEnded]=useState(false);const [message,setMessage]=useState('You play first. Remember which stones you placed — every stone looks identical.');const rng=useMemo(()=>rngFor(seed+662),[seed]);
 function wins(b:number[],at:number,who:number){const x=at%size,y=Math.floor(at/size);for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){let n=1;for(const sign of [-1,1]){let xx=x+dx*sign,yy=y+dy*sign;while(xx>=0&&xx<size&&yy>=0&&yy<size&&b[yy*size+xx]===who){n++;xx+=dx*sign;yy+=dy*sign;}}if(n>=5)return true;}return false;}
 function aiMove(b:number[]){const empty=b.map((v,i)=>v===0?i:-1).filter(i=>i>=0);if(!empty.length)return -1;const immediate=(who:number)=>empty.find(i=>{const t=b.slice();t[i]=who;return wins(t,i,who);});const win=immediate(2);if(win!==undefined)return win;const block=immediate(1);if(block!==undefined)return block;const near=empty.filter(i=>Math.abs(i%size-4)<=2&&Math.abs(Math.floor(i/size)-4)<=2);const pool=near.length?near:empty;return pool[Math.floor(rng()*pool.length)];}
 function play(i:number){if(ended||board[i]!==0)return;const b=board.slice();b[i]=1;if(wins(b,i,1)){setBoard(b);setEnded(true);setMessage('Five of your stones in a row. You win.');onWin();return;}const ai=aiMove(b);if(ai<0){setBoard(b);setEnded(true);setMessage('The board is full. Draw.');onLose?.();return;}b[ai]=2;setBoard(b);if(wins(b,ai,2)){setEnded(true);setMessage('The opponent made five in a row. Trial failed.');onLose?.();return;}setTurn(v=>v+1);setMessage('Your turn. All stones look identical — keep track of your own placements.');}
 return <><div style={{display:'flex',justifyContent:'space-between',padding:'10px 12px',border:'1px solid #6b705f',borderRadius:9,background:'#252d28',color:'#fff'}}><strong>BLIND GOMOKU</strong><strong>TURN {turn+1}</strong></div><p className="instruction">Take turns placing stones. Every stone looks identical after placement. Remember which ones are yours. Make an unbroken line of five of your own stones to win.</p><div style={{display:'grid',gridTemplateColumns:'repeat(9,minmax(0,1fr))',gap:3,maxWidth:390,margin:'14px auto',padding:7,background:'#b58a55',borderRadius:8}}>{board.map((v,i)=><button key={i} disabled={ended||v!==0} onClick={()=>play(i)} aria-label={`Board position ${i+1}`} style={{aspectRatio:'1',padding:0,border:'1px solid #785a36',borderRadius:3,background:v?'#d7bd8d':'#e6d1a7',color:'#25221d',fontSize:'clamp(12px,3vw,20px)',fontWeight:900}}>{v?'●':''}</button>)}</div><p className="instruction" aria-live="polite">{message}</p></>;
}
function MontageGame({seed=1,onWin,onLose}:{seed?:number;onWin:()=>void;onLose?:()=>void}) {
 const faces=['😀','😎','🤠','🥸','😈','🤖','👻','🥶','🤡','😺','🧛','🧟'];const layout=useMemo(()=>{const r=rngFor(seed+813);const pool=Array.from({length:12},(_,i)=>i).sort(()=>r()-.5).slice(0,8);const dup=pool[Math.floor(r()*pool.length)];const arr=[...pool,dup];for(let i=arr.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return {arr,dup};},[seed]);
 const [phase,setPhase]=useState<'study'|'find'|'done'>('study');const [seconds,setSeconds]=useState(8);const [picked,setPicked]=useState<number[]>([]);const [message,setMessage]=useState('Study the 9 faces. One face appears twice. Find both copies when they disappear.');
 useEffect(()=>{if(phase!=='study')return;const id=window.setInterval(()=>setSeconds(v=>{if(v<=1){window.clearInterval(id);setPhase('find');setMessage('Which face appeared twice? Tap both matching positions.');return 0;}return v-1;}),1000);return()=>window.clearInterval(id);},[phase]);
 function choose(i:number){if(phase!=='find')return;setPicked(v=>v.includes(i)?v.filter(x=>x!==i):v.length<2?[...v,i]:v);}
 function submit(){if(picked.length!==2)return;const ok=picked.every(i=>layout.arr[i]===layout.dup);setPhase('done');if(ok){setMessage('Correct — you found both matching faces.');onWin();}else{setMessage('Not quite. The two matching faces were different positions.');onLose?.();}}
 return <><div style={{display:'flex',justifyContent:'space-between',padding:'10px 12px',border:'1px solid #6b705f',borderRadius:9,background:'#252d28',color:'#fff'}}><strong>{phase==='study'?'MEMORISE THE FACES':'FIND THE MATCH'}</strong><strong>{phase==='study'?`00:${String(seconds).padStart(2,'0')}`:phase==='find'?'TAP TWO':'COMPLETE'}</strong></div><p className="instruction">{phase==='study'?'Memorise the 9 faces and their positions. One face appears twice.':phase==='find'?'Tap the two positions that held the same face. The faces are now hidden.':'Round complete.'}</p><div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:8,maxWidth:330,margin:'14px auto'}}>{layout.arr.map((face,i)=><button key={i} disabled={phase!=='find'} onClick={()=>choose(i)} style={{aspectRatio:'1',borderRadius:12,border:picked.includes(i)?'3px solid #f0d18a':'1px solid #718275',background:picked.includes(i)?'#526b58':'#34463b',color:'#fff',fontSize:phase==='study'?'clamp(32px,9vw,48px)':24}}>{phase==='study'?faces[face]:picked.includes(i)?'✓':String(i+1)}</button>)}</div>{phase==='find'&&<><p className="instruction" style={{textAlign:'center'}}>SELECTED {picked.length}/2</p><button className="primary-button full" disabled={picked.length!==2} onClick={submit}>CHECK MATCH</button></>}<p className="instruction" aria-live="polite">{message}</p></>;
}
function PrisonBreakGame({seed=1,onWin,onLose}:{seed?:number;onWin:()=>void;onLose?:()=>void}) {
 const puzzle=useMemo(()=>{
  const r=rngFor(seed+2291);
  const shuffle=<T,>(items:T[])=>{const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
  const candidates:string[]=[];
  for(let n=1023;n<=9876;n++){const s=String(n);if(s[0]!=='0'&&new Set(s).size===4)candidates.push(s);}
  const score=(secret:string,guess:string)=>{let right=0,wrong=0;for(let i=0;i<4;i++)if(secret[i]===guess[i])right++;else if(secret.includes(guess[i]))wrong++;return [right,wrong] as const;};
  for(let attempt=0;attempt<80;attempt++){
   const secret=shuffle(candidates)[0];
   const guesses=shuffle(candidates.filter(v=>v!==secret)).slice(0,5);
   const clues=guesses.map(guess=>({guess,feedback:score(secret,guess)}));
   const survivors=candidates.filter(candidate=>clues.every(clue=>{const s=score(candidate,clue.guess);return s[0]===clue.feedback[0]&&s[1]===clue.feedback[1];}));
   if(survivors.length===1)return {secret,clues};
  }
  const secret='2834';const guesses=['0431','2184','6087','3904','3861'];
  return {secret,clues:guesses.map(guess=>({guess,feedback:score(secret,guess)}))};
 },[seed]);
 const [code,setCode]=useState('');const [tries,setTries]=useState(0);const [message,setMessage]=useState('Combine all five test results. Every clue gives exact feedback.');
 function submit(){if(!/^\\d{4}$/.test(code)||new Set(code).size!==4||tries>=6){setMessage('Enter exactly four different digits.');return;}if(code===puzzle.secret){setMessage('The prison door unlocks. You found the only code consistent with all five tests.');onWin();return;}const n=tries+1;setTries(n);setCode('');setMessage(n>=6?'The lock remains sealed.':'Incorrect code. Recheck all five test results together.');if(n>=6)onLose?.();}
 return <><p className="instruction">Crack the four-digit exit code. Digits cannot repeat and the first digit cannot be zero. Each test gives the exact number of digits in the correct position and the exact number present in the wrong position.</p><div style={{display:'grid',gap:7,maxWidth:430,margin:'16px auto'}}>{puzzle.clues.map(({guess,feedback})=><div key={guess} style={{display:'grid',gridTemplateColumns:'90px 1fr',gap:10,alignItems:'center',padding:10,border:'1px solid #607267',borderRadius:7,background:'#24332b'}}><strong style={{fontSize:22,letterSpacing:5,textAlign:'center'}}>{guess}</strong><span className="instruction">{feedback[0]} correct and in the right place; {feedback[1]} correct but in the wrong place.</span></div>)}</div><div className="number-entry"><input type="text" inputMode="numeric" maxLength={4} value={code} onChange={e=>setCode(e.target.value.replace(/[^0-9]/g,'').slice(0,4))} placeholder="Four-digit code" aria-label="Four-digit prison code"/><button className="primary-button" disabled={code.length!==4||tries>=6} onClick={submit}>UNLOCK</button></div><p className="instruction" aria-live="polite">{message} · ATTEMPTS {tries}/6</p></>;
}
function LieDetectorGame({onWin,onLose}:{onWin:()=>void;onLose?:()=>void}) {
 const [choice,setChoice]=useState('');const [tries,setTries]=useState(0);const [message,setMessage]=useState('Exactly one person is telling the truth. Identify them.');
 const statements=[['A','“B is lying.”'],['B','“C is lying.”'],['C','“A and B are both lying.”']];
 function submit(){if(!choice||tries>=3)return;if(choice==='B'){setMessage('Correct. B is the only consistent truth-teller.');onWin();return;}const n=tries+1;setTries(n);setChoice('');setMessage(n>=3?'The truth-teller escaped detection.':'Not consistent. Assume only that person is truthful and test the other two statements.');if(n>=3)onLose?.();}
 return <><p className="instruction">Exactly one statement is true and exactly two are false. Choose the only person whose statement can be true without contradiction.</p><div style={{display:'grid',gap:8,maxWidth:420,margin:'16px auto'}}>{statements.map(([person,claim])=><button key={person} className={choice===person?'primary-button':'secondary-button'} onClick={()=>setChoice(person)} aria-pressed={choice===person} style={{padding:14,textAlign:'left'}}><strong>{person}</strong> — {claim}</button>)}</div><button className="primary-button full" disabled={!choice||tries>=3} onClick={submit}>IDENTIFY THE LIAR</button><p className="instruction" aria-live="polite">{message} · CHECKS {tries}/3</p></>;
}


function BaghChalGame({onWin}:{onWin:()=>void}) {
 const tigerStart=12,escape=24,goats=new Set([2,5,8,9,10,13,17,18,19]);
 const [path,setPath]=useState<number[]>([tigerStart]);
 const [message,setMessage]=useState('Find a safe route from C3 to E5 in exactly four moves. The tiger may move one point in any direction.');
 function move(cell:number){
  if(cell===path[path.length-1]||goats.has(cell)||path.includes(cell))return;
  const last=path[path.length-1],dr=Math.abs(Math.floor(cell/5)-Math.floor(last/5)),dc=Math.abs(cell%5-last%5);
  if(Math.max(dr,dc)!==1){setMessage('A tiger moves one connected point at a time, horizontally, vertically or diagonally.');return;}
  const next=[...path,cell],moves=next.length-1;setPath(next);
  if(cell===escape){if(moves===4){setMessage('Escape complete. You reached E5 in the minimum four moves.');onWin();}else setMessage('You reached the edge, but not in the required four-move route. Undo and try again.');}
  else if(moves===4)setMessage('Four moves used, but the tiger has not reached E5. Undo one or more moves and find a better route.');
  else setMessage(`Move ${moves}/4. The tiger is now at ${String.fromCharCode(65+cell%5)}${Math.floor(cell/5)+1}. Keep the escape route open.`);
 }
 function undo(){if(path.length>1)setPath(v=>v.slice(0,-1));setMessage('Last move undone. Reconsider the route to E5.');}
 function reset(){setPath([tigerStart]);setMessage('Route reset. Find a safe four-move escape from C3 to E5.');}
 return <><p className="instruction">Move the tiger from C3 to E5 in exactly four moves. It can move one point horizontally, vertically or diagonally. Goats block the marked points, and the tiger cannot revisit a square. Several first moves are possible, but only one route reaches the exit in four moves.</p><div style={{display:'grid',gridTemplateColumns:'repeat(5,minmax(0,1fr))',gap:4,width:'min(100%,340px)',margin:'18px auto'}}>{Array.from({length:25},(_,i)=>{const row=4-Math.floor(i/5),col=i%5,cell=row*5+col,isTiger=path[path.length-1]===cell,isGoat=goats.has(cell),isGoal=cell===escape,visited=path.includes(cell);return <button key={cell} onClick={()=>move(cell)} disabled={isTiger||isGoat||visited||path.length-1>=4||path[path.length-1]===escape} aria-label={`${String.fromCharCode(65+col)}${row+1}${isGoat?', goat':''}`} style={{aspectRatio:'1',minWidth:0,borderRadius:5,border:visited?'1px solid #d0c17c':'1px solid #75877a',background:isTiger?'#c6a96a':isGoat?'#34483b':visited?'#66856d':isGoal?'#b99d61':'#202c26',color:'#fff',fontWeight:800,fontSize:13}}>{isTiger?'TIGER':isGoat?'GOAT':isGoal?'EXIT':visited?String(path.indexOf(cell)+1):`${String.fromCharCode(65+col)}${row+1}`}</button>;})}</div><p className="instruction" aria-live="polite">{message}</p><p className="instruction">MOVES {path.length-1}/4 · CURRENT POSITION {String.fromCharCode(65+path[path.length-1]%5)}{Math.floor(path[path.length-1]/5)+1}</p><button className="subtle-button" onClick={undo} disabled={path.length<=1}>UNDO LAST MOVE</button><button className="subtle-button" onClick={reset} disabled={path.length<=1}>RESET ROUTE</button></>;
}

function ChapterThreeGame({gameId,seed,difficulty:_difficulty=7,onWin,onLose}:{gameId:string;seed:number;difficulty?:number;onWin:()=>void;onLose?:()=>void}) {
 const v=seed%7;
 const red=2+(v%4), amber=red+2, green=9-red;
 const challenges:Record<string,{title:string;rules:string;question:string;answer:string;hint:string}> = {
  'laying-grass':{title:'THE RECTANGULAR LAWN',rules:'Each turf roll covers exactly 6 square metres. The lawn is rectangular. Rolls cannot be split, overlapped or wasted.',question:`A lawn is 12 metres by ${8+v} metres. Each roll covers 6m². How many whole rolls are needed to cover the lawn exactly?`,answer:String(12*(8+v)/6),hint:'Calculate the lawn area, then divide by 6. The area is designed to divide exactly.'},
  'treasure-island':{title:'THE ISLAND CROSSING',rules:'Navigate a changing reef maze. Move one square up, down, left or right. Reefs are blocked, and you cannot revisit a square. Reach the treasure by the shortest possible route.',question:'The reef map is generated for each attempt. Study the board and find the shortest safe route from START to TREASURE.',answer:'',hint:'Look ahead before committing to a corridor. A route that reaches the treasure is not necessarily the shortest route.'},
  'big-or-small':{title:'THE RISK TABLE',rules:'Two fair six-sided dice are rolled together. HIGH means a total of 7 or more; LOW means a total of 6 or less.',question:'Which choice has the better chance: HIGH or LOW?',answer:'high',hint:'There are 36 equally likely outcomes. Count the combinations that total 7–12, then compare them with totals 2–6.'},
  'equation-traffic-light':{title:'TRAFFIC LIGHT EQUATIONS',rules:'Each colour represents one whole number from 1 to 9. Different colours have different values.',question:`RED + RED = ${red*2}. RED + AMBER = ${red+amber}. AMBER + GREEN = ${amber+green}. What is RED × AMBER × GREEN?`,answer:String(red*amber*green),hint:'Halve the first total to find RED. Subtract RED from the second total to find AMBER, then use the third total to find GREEN.'},
  'knights-route':{title:"KNIGHT'S ROUTE",rules:'Move a knight using standard L-shaped chess moves. The knight can jump over pieces but cannot land on blocked squares.',question:'Move the knight on the board and work out the minimum number of legal moves needed to reach the destination.',answer:'4',hint:'A knight moves two squares in one direction and one square sideways. Look for a route that avoids the blocked squares.'},
  'hall-of-mirrors':{title:'HALL OF MIRRORS',rules:'The laser enters from the left at A3 and travels right to a fixed slash mirror / at D3, which turns it upwards. Place one backslash mirror \\ so the beam turns left and exits at A5. A backslash mirror turns an upward-moving beam left.',question:'The board has columns A–E and rows 1–5, with row 5 at the top. At which coordinate should you place the backslash mirror so the laser exits at A5?',answer:'D5',hint:'After the fixed mirror at D3, the laser travels up column D. It must turn left along row 5 to reach the exit at A5.'},
  'gyul-hap':{title:'FIND THE SET',rules:'A valid set of three cards has each feature either all the same or all different: colour, shape and number.',question:'Card A: red, oval, 1. Card B: green, diamond, 2. Card C: purple, squiggle, 3. Card D: red, diamond, 3. Which three cards form a valid set?',answer:'abc',hint:'Compare A, B and C feature by feature: each of the three features is different on all three cards.'},
  'hexagon':{title:'HEXAGON',rules:'Memorise the 19 numbers in the hexagon for 30 seconds. When they disappear, select three positions whose hidden values add to the target total.',question:'Study the board, then select exactly three areas that make the target.',answer:'',hint:'Remember both each number and its position. Tap three hexagons; tap again to change a selection.'},
  'prison-break':{title:'THE THREE-DIGIT EXIT',rules:'The three-digit code uses no repeated digits. All clues are exact.',question:'682: one digit is correct and in the right place. 614: one digit is correct but in the wrong place. 206: two digits are correct but both in the wrong places. 738: no digit is correct. 780: one digit is correct but in the wrong place. What is the code?',answer:'042',hint:'Eliminate 7, 3 and 8 first. Then use 780 and 206 to locate 0 and 2 before resolving the final digit.'},

  'bagh-chal':{title:'BAGH CHAL — THE TRAP',rules:'In this simplified Bagh-Chal position, a tiger moves one square horizontally, vertically or diagonally. It cannot move onto a point occupied by a goat.',question:'The tiger is at C3. Goats occupy B2, B3, B4, C2, C4, D2 and D4. Which single adjacent square is still a legal move for the tiger? Enter its coordinate.',answer:'d3',hint:'List the eight adjacent points around C3. Cross out every coordinate occupied by a goat. Only one empty neighbour remains.'},
  'halloween-monster':{title:'HALLOWEEN MONSTER — THREE ROUNDS',rules:'Defeat three monsters by identifying the potion that counters each monster’s weakness. Two wrong choices end the battle.',question:'Round 1: Read the monster clue and choose the correct potion. Continue through all three rounds.',answer:'',hint:'Cure purges poison; Shield blocks impact; Fire melts ice; Frost Ward cools flames.'},
  'cursed-grid':{title:'THE CURSED GRID',rules:'The grid contains 1–9 exactly once. Exactly one cell in every row and every column is cursed. The row and column clues give the sum of their safe cells.',question:'Grid A: 2, 9, 4. Grid B: 5, 6, 3. Grid C: 8, 1, 7. Safe row totals are A=13, B=8, C=9. Safe column totals are 1=13, 2=10, 3=7. Enter the three cursed cell coordinates in row order, for example A1B2C3.',answer:'a1b2c3',hint:'Subtract each safe row total from that row’s full total to find the cursed value in that row. Do the same for each column. The matching row and column identify each cursed cell.'},
  'zombie-virus':{title:'OUTBREAK SIMULATION',rules:'The outbreak begins with two infected people. Every infected person infects two new people each round. At the end of each round, exactly one infected person recovers. There are always enough healthy people.',question:'How many people remain infected after four complete rounds?',answer:'122',hint:'Each round follows: next infected = current infected × 3 − 1. Work through four rounds, starting at 2.'},
  'lie-detector':{title:'THE LIE DETECTOR',rules:'Exactly one statement is true and exactly two are false.',question:'A says: “B is lying.” B says: “C is lying.” C says: “A and B are both lying.” Who is telling the truth?',answer:'b',hint:'Test each person as the only truth-teller. Check whether that makes the other two statements false.'},
  'time-attack-sudoku':{title:'TIME ATTACK SUDOKU',rules:'Complete the 4×4 Latin Sudoku. Each row, column and 2×2 box must contain 1, 2, 3 and 4 exactly once.',question:'Row 1 is 1, 2, 3, 4. Row 2 is 3, 4, 1, 2. Row 3 is 2, 1, 4, 3. What is the missing final row?',answer:'4321',hint:'Each column must contain 1, 2, 3 and 4 exactly once. Compare the values already used in each column.'},

  'virus-game':{title:'THE FINAL OUTBREAK',rules:'Exactly two of six contestants are infected. Every statement is either true or false, and exactly three statements below are true.',question:'Exactly two contestants are infected. The infected pair sit next to each other in this line: Aster–Briar–Cedar–Dahlia–Ember–Flint. Briar is infected, and Cedar has tested clear. Which two contestants are infected?',answer:'aster briar',hint:'The pair must include Briar, must be adjacent, and cannot include Cedar. Check the person immediately before Briar.'},
  'secret-number':{title:'THE FINAL SECRET NUMBER',rules:'The answer is a whole number from 1 to 100. Exactly one of the three clues is false.',question:'The number is greater than 40. It is divisible by 7. It is less than 50. What is the number?',answer:'42',hint:'Only one multiple of 7 lies between 41 and 49. Check the three clues against it.'},
  'scale-game':{title:'THE LAST COUNTERFEIT',rules:'Nine coins look identical. One is heavier. You have two balance-scale weighings and must identify it.',question:'Label the coins 1–9. First weigh 1, 2, 3 against 4, 5, 6; they balance. Then weigh coin 7 against coin 8; they also balance. Which coin is counterfeit?',answer:'9',hint:'The first weighing eliminates coins 1–6. The second eliminates 7 and 8, leaving coin 9.'},
  'number-wall':{title:'THE FINAL NUMBER WALL',rules:'Each brick is the sum of the two bricks directly beneath it.',question:'The bottom row is 3, 5, 2, 4. What number is at the very top of the wall?',answer:'28',hint:'Build the row above by adding neighbours: 8, 7, 6. Continue with 15 and 13, then add those two.'},
  'balance-mancala':{title:'THE GRAND MANCALA',rules:'You have six pits containing 4 seeds each. On your move you choose one pit and sow its seeds anti-clockwise, skipping the opponent’s store.',question:'Your six pits are numbered 1–6 from left to right. You sow pit 6, which contains four seeds. In the anticlockwise order, the first seed enters your store. How many seeds from this move land in your store?',answer:'1',hint:'Only the first seed lands in your store. The next three continue into the opponent’s pits.'},
  'gauntlet-two':{title:'THE GAUNTLET II',rules:'Three escalating stages. Clear each stage to unlock the next.',question:'Three escalating arithmetic stages. Clear each stage to unlock the next.',answer:'323',hint:'For 17 × 19, use 17 × (20 − 1). Divide before adding in stage two, and calculate each power before adding in stage three.'},
  'devils-plan-finale':{title:'THE DEVIL’S PLAN',rules:'Four final stages combining code deduction, rates, geometry and probability. Every answer unlocks the next.',question:'Four final trials combining code deduction, rates, geometry and probability.',answer:'2871',hint:'Use the digit sum and reversal difference for the code. Subtract the leak rate from the fill rate, use n(n−3)/2 for polygon diagonals, and count same-colour pairs.'},
  'death-room-gauntlet':{title:'THE DEATH ROOM GAUNTLET',rules:'Three consecutive trials. You must solve each stage to unlock the next. You have three attempts in total across the whole gauntlet.',question:'Three escalating logic trials. Clear each stage to unlock the next.',answer:'745',hint:'Use the reversal difference to relate the first and last digits, then apply the digit-sum and tens-digit clues.'}
 };
 const c=challenges[gameId];
 const [answer,setAnswer]=useState('');const [stage,setStage]=useState(0);const [tries,setTries]=useState(0);const [message,setMessage]=useState('Read the rules carefully, then submit your answer.');
 const gauntlet=['745','35','125']; const finalGauntlet=['323','157','59']; const finale=['2871','24/7','12','19/66'];
 function submit(){
  const normal=answer.trim().toLowerCase().replace(/[^a-z0-9]/g,'');
  const expectedRaw=gameId==='death-room-gauntlet'?gauntlet[stage]:gameId==='gauntlet-two'?finalGauntlet[stage]:gameId==='devils-plan-finale'?finale[stage]:c.answer; const expected=expectedRaw.toLowerCase().replace(/[^a-z0-9]/g,'');
  if(normal===expected){
   if((gameId==='death-room-gauntlet'&&stage<2)||(gameId==='gauntlet-two'&&stage<2)||(gameId==='devils-plan-finale'&&stage<3)){setStage(s=>s+1);setAnswer('');setMessage(`Stage ${stage+1} cleared. The next trial is unlocked.`);return;}
   setMessage('Correct. Trial cleared.');onWin();return;
  }
  const next=tries+1;setTries(next);setMessage(`Not correct. Check the rule and try again. ${3-next} attempt${3-next===1?'':'s'} remaining.`);setAnswer('');
  if(next>=3)onLose?.();
 }
 return <><div className="panel-intro"><strong>{c.title}</strong></div><p className="instruction">{c.rules}</p><div className="logic-challenge-card"><strong>{(gameId==='death-room-gauntlet'||gameId==='gauntlet-two')?`STAGE ${stage+1} OF 3`:gameId==='devils-plan-finale'?`FINAL STAGE ${stage+1} OF 4`: 'YOUR CHALLENGE'}</strong><p>{gameId==='death-room-gauntlet'?['A three-digit code has distinct digits that sum to 16. Reversing it makes it 198 smaller. The tens digit is one less than the units digit. What is the code?','Find the smallest positive integer that leaves remainders 1, 2 and 3 when divided by 2, 3 and 4 respectively, and is divisible by 5.','A cube has total surface area 150 cm². What is its volume in cm³?'][stage]:gameId==='gauntlet-two'?['What is 17 × 19?','A positive integer leaves remainders 2, 3 and 4 when divided by 5, 7 and 9 respectively. Find the smallest such integer.','What is 2 to the power of 5 plus 3 to the power of 3?'][stage]:gameId==='devils-plan-finale'?['A four-digit code has four different non-zero digits. Their sum is 18. The first digit is twice the last. Reversing the code makes a number 1,089 smaller. What is the code?','A tank fills at 3/8 of its capacity per hour and leaks at 1/12 of its capacity per hour. Starting empty, how many hours will it take to fill? Give a simplified fraction.','A regular polygon has 54 diagonals. How many sides does it have?','A bag contains 5 red, 4 blue and 3 green counters. Two are drawn without replacement. What is the probability they are the same colour? Give a simplified fraction.'][stage]:c.question}</p></div><div className="number-entry"><input value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Your answer" aria-label="Your answer"/><button className="primary-button" disabled={!answer.trim()||tries>=3} onClick={submit}>SUBMIT</button></div><p className="instruction" aria-live="polite">{message}</p><p className="instruction">ATTEMPTS USED {tries}/3{(gameId==='death-room-gauntlet'||gameId==='gauntlet-two')? ` · STAGE ${stage+1}/3`:gameId==='devils-plan-finale'? ` · FINAL STAGE ${stage+1}/4`:''}</p></>;
}


type DeductionCell = 0 | 1 | 2;
const DEDUCTION_PATTERN = [
 [1,1,0,0,1,0],
 [0,1,1,1,0,0],
 [1,0,0,1,1,1],
 [1,1,1,0,0,0],
 [0,0,1,1,1,0],
 [0,1,0,0,1,1],
] as const;
function deductionRuns(line:number[]){
 const result:number[]=[];let count=0;
 for(const value of line){if(value){count++;}else if(count){result.push(count);count=0;}}
 if(count)result.push(count);
 return result.length?result:[0];
}
function makeDeductionGrid(seed:number){
 const random=rngFor(seed);
 const flipRows=random()<.5,flipCols=random()<.5,transpose=random()<.5;
 return Array.from({length:6},(_,r)=>Array.from({length:6},(_,c)=>{
  let rr=flipRows?5-r:r,cc=flipCols?5-c:c;
  if(transpose)[rr,cc]=[cc,rr];
  return DEDUCTION_PATTERN[rr][cc];
 }));
}
function DeductionGridGame({seed,onWin}:{seed:number;onWin:()=>void}){
 const solution=useMemo(()=>makeDeductionGrid(seed),[seed]);
 const [cells,setCells]=useState<DeductionCell[][]>(()=>Array.from({length:6},()=>Array<DeductionCell>(6).fill(0)));
 const [message,setMessage]=useState('Start with the longest clues. Mark each square filled, empty or unknown. The four region totals are extra hints.');
 const [checked,setChecked]=useState(false);
 const rowClues=useMemo(()=>solution.map(row=>deductionRuns([...row])),[solution]);
 const colClues=useMemo(()=>Array.from({length:6},(_,c)=>deductionRuns(solution.map(row=>row[c]))),[solution]);
 const regionTotals=useMemo(()=>[0,1,2,3].map(region=>{
  const rowStart=region>=2?3:0,colStart=region%2?3:0;
  return solution.slice(rowStart,rowStart+3).reduce((sum,row)=>sum+row.slice(colStart,colStart+3).reduce<number>((a,v)=>a+v,0),0);
 }),[solution]);
 const marked=cells.flat().filter(v=>v!==0).length;
 const toggle=(r:number,c:number)=>{
  if(checked)return;
  setCells(old=>old.map((row,ri)=>row.map((v,ci)=>ri===r&&ci===c?(v===0?1:v===1?2:0):v)));
  setMessage('Filled → empty → unknown. You can change any square until you check the grid.');
 };
 const verify=()=>{
  if(marked!==36){setMessage(`You have classified ${marked}/36 squares. Mark every square filled or empty before checking.`);return;}
  const correct=cells.every((row,r)=>row.every((v,c)=>v===(solution[r][c]?1:2)));
  if(correct){setChecked(true);setMessage('Correct! Every row and column clue matches.');onWin();}
  else setMessage('Not quite. Recheck the row and column runs, then try again. Your current marks are not locked.');
 };
 return <div style={{maxWidth:460,margin:'0 auto',padding:'6px 2px'}}>
  <div className="panel-intro"><strong>THE DEDUCTION GRID</strong><span> · LOGIC TRIAL</span></div>
  <p className="instruction">Reconstruct the hidden 6×6 pattern. The numbers beside each row and above each column show the lengths of consecutive filled squares, in order. A gap of at least one empty square separates runs. Four small region totals give you extra help.</p>
  <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:5,margin:'10px 0'}}>
   {regionTotals.map((total,i)=><div key={i} style={{border:'1px solid #718579',borderRadius:7,padding:'6px 2px',background:'#263a31',textAlign:'center',fontSize:10}}><strong>REGION {['A','B','C','D'][i]}</strong><div style={{fontSize:15,fontWeight:900}}>{total}<span style={{fontSize:9,opacity:.7}}> / 9</span></div></div>)}
  </div>
  <div style={{display:'grid',gridTemplateColumns:'34px repeat(6, minmax(0,1fr))',gap:4,alignItems:'stretch',width:'100%'}}>
   <div style={{display:'grid',placeItems:'end center',fontSize:9,opacity:.65,paddingBottom:4}}>ROW</div>
   {colClues.map((clue,c)=><div key={c} style={{minHeight:42,display:'flex',flexDirection:'column',justifyContent:'flex-end',alignItems:'center',gap:1,fontSize:11,fontWeight:800,color:'#e4d8b8',lineHeight:1.1}} aria-label={`Column ${c+1}: ${clue.join(', ')}`}>{clue.map((n,i)=><span key={i}>{n}</span>)}</div>)}
   {cells.map((row,r)=><React.Fragment key={r}>
    <div style={{display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',fontSize:11,fontWeight:800,color:'#e4d8b8',lineHeight:1.15}}>{rowClues[r].map((n,i)=><span key={i}>{n}</span>)}</div>
    {row.map((value,c)=><button key={c} onClick={()=>toggle(r,c)} disabled={checked} aria-label={`Row ${r+1}, column ${c+1}: ${value===0?'unknown':value===1?'filled':'empty'}`} style={{aspectRatio:'1',minWidth:0,padding:0,borderTop:r===2?'2px solid #c4a96e':'1px solid #63766b',borderBottom:'1px solid #63766b',borderLeft:c===2?'2px solid #c4a96e':'1px solid #63766b',borderRight:'1px solid #63766b',borderRadius:3,background:value===1?'#b8c9a7':value===2?'#26332d':'#53665a',color:value===1?'#1b2a21':'#d5dfd5',fontSize:14,fontWeight:900,boxShadow:value===1?'inset 0 0 0 1px #e7f2d9':'none'}}>{value===1?'●':value===2?'×':''}</button>)}
   </React.Fragment>)}
  </div>
  <div style={{display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap',fontSize:11,margin:'10px 0'}}><span>● FILLED</span><span>× EMPTY</span><span>BLANK UNKNOWN</span></div>
  <div style={{display:'flex',justifyContent:'space-between',fontSize:12,margin:'10px 2px'}}><span>CLASSIFIED</span><strong>{marked}/36</strong></div>
  <div style={{height:5,borderRadius:8,background:'#26372e',overflow:'hidden',marginBottom:12}}><div style={{height:'100%',width:`${marked/36*100}%`,background:'#b8c9a7',transition:'width .15s'}}/></div>
  <p className="instruction" aria-live="polite">{message}</p>
  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
   <button className="secondary-button" onClick={()=>{setCells(Array.from({length:6},()=>Array<DeductionCell>(6).fill(0)));setChecked(false);setMessage('Grid cleared. Start again using the row, column and region clues.');}}>CLEAR GRID</button>
   <button className="primary-button" onClick={verify} disabled={checked}>CHECK GRID</button>
  </div>
  <p className="instruction">Example: 3 · 1 means three filled squares, a gap, then one filled square. The four region totals count filled squares in each 3×3 quadrant.</p>
 </div>;
}

export function NewCampaignGame({gameId,seed,difficulty=7,onWin,onLose}:Props) {
 if(gameId==='laying-grass')return <LayingGrassGame seed={seed} onWin={onWin}/>;
 if(gameId==='equation-traffic-light')return <EquationTrafficLightGame seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose}/>;
 if(gameId==='hexagon')return <HexagonMemoryGame seed={seed} onWin={onWin} onLose={onLose}/>;
 if(gameId==='blind-gomoku')return <BlindGomokuGame seed={seed} onWin={onWin} onLose={onLose}/>;
 if(gameId==='montage')return <MontageGame seed={seed} onWin={onWin} onLose={onLose}/>;
 if(gameId==='prison-break')return <PrisonBreakGame seed={seed} onWin={onWin} onLose={onLose}/>;
 if(gameId==='cursed-grid')return <CursedGridGame seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose}/>;
 if(gameId==='lie-detector')return <LieDetectorGame onWin={onWin} onLose={onLose}/>;
 if(gameId==='zombie-virus')return <ZombieVirusGame seed={seed} onWin={onWin} onLose={onLose}/>;
 if(gameId==='colour-block-jam')return <ColourBlockJamGame seed={seed} onWin={onWin} onLose={onLose}/>;
 if(gameId==='sniper-holdem')return <SniperHoldem seed={seed} onWin={onWin} onLose={onLose}/>;
 if(['death-room-gauntlet','gauntlet-two','devils-plan-finale'].includes(gameId))return <ChapterThreeGame gameId={gameId} seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose}/>
 if(gameId==='knights-tour')return <KnightTour seed={seed} onWin={onWin}/>;
 if(gameId==='big-or-small')return <BigSmallGame onWin={onWin} onLose={onLose}/>;
 if(gameId==='knights-route')return <KnightsRouteGame onWin={onWin} onLose={onLose}/>;
 if(gameId==='gyul-hap')return <DeductionGridGame seed={seed} onWin={onWin}/>;
 if(gameId==='treasure-island'||gameId==='the-heist')return <TheHeist seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose}/>;
 if(gameId==='count-the-cubes')return <CountCubes seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose}/>;
 if(gameId==='count-the-cubes-hard')return <CountCubes seed={seed} difficulty={difficulty} advanced onWin={onWin} onLose={onLose}/>;
 if(gameId==='cooperative-puzzle')return <PentominoGame seed={seed} difficulty={difficulty} onWin={onWin}/>;
 if(gameId==='equation-pyramid')return <EquationPyramid seed={seed} onWin={onWin} onLose={onLose}/>;
 if(gameId==='magic-square-49')return <MagicSquare seed={seed} onWin={onWin} onLose={onLose}/>;
 if(gameId==='time-attack-sudoku')return <TimeAttackSudoku seed={seed} onWin={onWin}/>;
 if(gameId==='halloween-monster')return <HalloweenMonsterGame seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose}/>;
 return null;
}
