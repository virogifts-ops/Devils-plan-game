import * as React from 'react';
import { SniperHoldem } from './SniperHoldem';
import { MorrisGame } from './MorrisGame';
import { WallGoGame } from './WallGoGame';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PentominoGame } from './pentomino/PentominoGame';
import { CryptogramGame } from './Cryptogram';
import { HalloweenGame } from './halloween/HalloweenGame';
import { generateTrafficLight } from './traffic-light';
import { generateCursedGrid, generateZombies } from './cursed-grid';
import { COLOUR_BLOCK_INITIAL_PIECES, slideColourBlockPiece, type ColourBlockPiece, type ColourBlockSide } from './colour-block-jam/engine';
import { playSound } from '../audio';
import { COUNT_CUBES_RULES, generateCountCubeHeights } from './count-cubes';
import { heistFailureReason } from './heist-rules';
import { makeHeistLayout } from './heist-layout';
import { PerfectSequence, Impostor, SigilSequence, MemoryDealer, DominoCode, DealersGrid } from './SelectedPuzzleGames';
import { Entanglement } from './Entanglement3D';
import { TurningRings } from './TurningRings';
import { FeatherFall } from './FeatherFall';
import { DevilsDie } from './DevilsDie';
import { StarTrail } from './StarTrail';
import { FINALE_ATTEMPTS, isFinaleTester, loadFinaleStage, markFinaleSkipped, saveFinaleStage } from '../finale';
import { magicSquareGrid, magicSquareHiddenCells } from './magic-square';
import { SevenSentinels } from './SevenSentinels';

/** A game registers one of these so the hint button can describe the puzzle the player is actually looking at. */
export type HintProvider = (tier: 1 | 2 | 3) => string;
type HintRef = { current: HintProvider | null };
type Props = { gameId: string; seed: number; difficulty?: number; active?: boolean; onWin: () => void; onLose?: () => void; onWrongGuess?: () => boolean; hintRef?: HintRef };
const rngFor = (seed:number) => { let x=seed>>>0; return () => { x+=0x6D2B79F5; let t=x; t=Math.imul(t^(t>>>15),t|1); t^=t+Math.imul(t^(t>>>7),t|61); return ((t^(t>>>14))>>>0)/4294967296; }; };
function knightTour(seed:number,target:number) {
 // Build eight guaranteed-valid variations from a complete 5×5 knight tour:
 // four board symmetries, plus the reverse of each route. Reversing an open
 // tour is valid too, and gives a different set of starting squares.
 const base=[0,7,4,13,24,17,20,11,2,5,16,23,14,3,6,15,22,19,8,1,10,21,12,9,18];
 const transform=(cell:number,mode:number)=>{
  let r=Math.floor(cell/5),c=cell%5;
  if(mode>=4)c=4-c;
  for(let n=0;n<(mode%4);n++){const next=c;c=4-r;r=next;}
  return r*5+c;
 };
 const variations:number[][]=[];
 for(let mode=0;mode<4;mode++){
  variations.push(base.map(cell=>transform(cell,mode)));
  variations.push([...base].reverse().map(cell=>transform(cell,mode)));
 }
 const unique=variations.filter((route,index)=>variations.findIndex(other=>other.join(',')===route.join(','))===index);
 const selected=unique[((Math.abs(Math.trunc(seed))||0)%unique.length)];
 return selected.slice(0,target);
}
function KnightTour({seed,onWin}:{seed:number;onWin:()=>void}) {
 const target=25;
 const tour=useMemo(()=>knightTour(seed,target),[seed,target]);
 const [path,setPath]=useState<number[]>([tour[0]]);
 const [message,setMessage]=useState(`Start is fixed. Visit ${target} different squares using legal knight moves. Visit every square on the board exactly once.`);
 const valid=(a:number,b:number)=>{const dr=Math.abs(Math.floor(a/5)-Math.floor(b/5)),dc=Math.abs(a%5-b%5);return dr*dc===2;};
 const stuck=(visited:number[])=>visited.length<target&&!Array.from({length:25},(_,i)=>i).some(i=>!visited.includes(i)&&valid(visited[visited.length-1],i));
 function undo(){if(path.length<=1||path.length===target)return;const next=path.slice(0,-1);setPath(next);setMessage(`${next.length} of ${target} squares visited. Last move undone.`);}
 function tap(i:number){if(path.length===target)return;if(path.includes(i)){setMessage('That square has already been visited.');return;}if(!valid(path[path.length-1],i)){setMessage('A knight moves two squares one direction and one square sideways.');return;}const next=[...path,i];setPath(next);if(next.length===target){setMessage(`Challenge complete! You reached all ${target} squares.`);onWin();}else if(stuck(next))setMessage(`${next.length} of ${target} squares visited, and the knight has no legal move left. Press UNDO to step back.`);else setMessage(`${next.length} of ${target} squares visited. Keep going.`);}
 const current=path[path.length-1],knightRow=Math.floor(current/5),knightCol=current%5;
 return <><p className="instruction">VARIATION {((Math.abs(Math.trunc(seed))||0)%8)+1} OF 8 · Move the knight like a chess piece: two squares in one direction, then one at a right angle. Visit all 25 squares exactly once. The knight glides to each square. Visited squares turn green and show their move number; every unvisited square displays its chess coordinate.</p><div className="knight-tour-board" role="group" aria-label="Knight's Tour chessboard" style={{display:'grid',gridTemplateColumns:'repeat(5,minmax(0,1fr))',gap:0,maxWidth:390,width:'100%',aspectRatio:'1',margin:'18px auto',position:'relative',border:'3px solid #9a9a9a',borderRadius:4,overflow:'hidden',boxShadow:'0 8px 24px rgb(var(--shadow-rgb) / 0.33)'}}>{Array.from({length:25},(_,i)=>{const light=(Math.floor(i/5)+i%5)%2===0;const order=path.indexOf(i);const coordinate=String.fromCharCode(65+i%5)+(5-Math.floor(i/5));const visited=order>=0;return <button key={i} className={`knight-tour-square ${visited?'visited':''}`} onClick={()=>tap(i)} disabled={visited} aria-label={'Square '+coordinate+(visited?', visited move '+(order+1):'')} style={{aspectRatio:'1',minWidth:0,border:'1px solid #777',borderRadius:0,padding:0,background:visited?(light?'#319b59':'#237b45'):(light?'#f4f1e8':'#24272b'),color:visited?'#fff':(light?'#202329':'#f7f5ed'),fontWeight:900,fontSize:visited?'clamp(17px,5vw,25px)':'clamp(12px,3.5vw,17px)',position:'relative',cursor:visited?'default':'pointer',opacity:1}}>{visited?<><span>{order+1}</span><small style={{position:'absolute',left:4,bottom:3,fontSize:10,lineHeight:1,color:'#fff3f1',opacity:.9}}>{coordinate}</small></>:<span>{coordinate}</span>}</button>})}<div className="knight-tour-piece" aria-hidden="true" style={{left:(knightCol*20)+'%',top:(knightRow*20)+'%',width:'20%',height:'20%'}}>♞</div></div><p className="instruction" style={{textAlign:'center'}}><span style={{color:'#49bd70',fontWeight:900}}>GREEN = VISITED</span> · A1–E5 = REMAINING SQUARE COORDINATES</p><p className="instruction" aria-live="polite">{message}</p><p className="instruction">{path.length}/{target} visited</p><button className="subtle-button undo-button" onClick={undo} disabled={path.length<=1||path.length===target}>UNDO LAST MOVE</button></>;
}
function TheHeist({difficulty=6,onWin,onLose,cinematic=false,hintRef}:{seed:number;difficulty?:number;onWin:()=>void;onLose?:()=>void;cinematic?:boolean;hintRef?:HintRef}) {
 const side=7,moveLimit=difficulty>=10?34:40,alarmLimit=3;
 // A new floor plan every time the trial is opened.
 const [layout]=useState(()=>makeHeistLayout(Math.random,moveLimit,difficulty>=10));
 const {start,exit,keyCells,switchCell,door,walls:wallCells,routes:patrols}=layout;
 const label=(cell:number)=>String.fromCharCode(65+cell%side)+(side-Math.floor(cell/side));
 const [player,setPlayer]=useState(start),[guards,setGuards]=useState<number[]>(()=>patrols.map(route=>route[0])),[turn,setTurn]=useState(0),[keys,setKeys]=useState<number[]>([]),[securityOff,setSecurityOff]=useState(false),[alarms,setAlarms]=useState(0),[message,setMessage]=useState('Start at '+label(start)+'. Tap one square next to YOU to move. Collect both blue keycards.'),[finished,setFinished]=useState(false);
 const [caughtFlash,setCaughtFlash]=useState(false);
 if(hintRef)hintRef.current=tier=>{
  const target=keys.length<2?keyCells.find(k=>!keys.includes(k))!:!securityOff?switchCell:exit;
  if(target===exit&&Math.abs(Math.floor(player/side)-Math.floor(exit/side))+Math.abs(player%side-exit%side)===1)return 'The exit is one square away. Check the guards’ next positions before making the final move.';
  const nextGuards=patrols.map(route=>route[(turn+1)%route.length]);
  const neighbours=(cell:number)=>{const r=Math.floor(cell/side),c=cell%side;return [[r-1,c],[r+1,c],[r,c-1],[r,c+1]].filter(([y,x])=>y>=0&&y<side&&x>=0&&x<side).map(([y,x])=>y*side+x);};
  const starts=neighbours(player).filter(cell=>!wallCells.has(cell)&&!(cell===door&&!securityOff)&&!nextGuards.includes(cell));
  const distance=(from:number)=>{const queue:[number,number][]=[[from,0]],seen=new Set([from]);for(let head=0;head<queue.length;head++){const [at,d]=queue[head];if(at===target)return d;for(const n of neighbours(at)){if(seen.has(n)||wallCells.has(n)||(n===door&&!securityOff))continue;seen.add(n);queue.push([n,d+1]);}}return Infinity;};
  const best=starts.sort((a,b)=>distance(a)-distance(b))[0];
  if(best===undefined)return 'The next objective is '+label(target)+'. Wait for a gap in the guard patrols before moving.';
  return tier===1?'A safe next step is '+label(best)+'. The guards move after every step, so check their new positions before choosing again.':tier===2?'Move to '+label(best)+' first; the nearest required objective is '+label(target)+'. Recheck the red guard squares after the move.':'The next objective is '+label(target)+'. The shortest safe route begins at '+label(best)+', but the guard positions will change after you move.';
 };
 function advance(nextPlayer:number,action:'move'|'disable'='move'){setCaughtFlash(false);const nextTurn=turn+1,nextGuards=patrols.map(route=>route[nextTurn%route.length]),caught=nextGuards.includes(nextPlayer);setTurn(nextTurn);setGuards(nextGuards);if(caught){const count=alarms+1;setCaughtFlash(true);playSound('wrong');setAlarms(count);setPlayer(start);const failure=heistFailureReason(count,nextTurn,moveLimit);setMessage(failure==='alarms'?'Three alarms: the heist has failed.':failure==='moves'?'Move limit reached after the guard caught you. The heist has failed.':'A guard caught you. You return to '+label(start)+'; keycards stay collected. Study the red guard squares and choose another route.');if(failure){setFinished(true);onLose?.();}return;}setPlayer(nextPlayer);if(action==='disable'){setSecurityOff(true);if(nextTurn>=moveLimit){setMessage('Security disabled, but you used your final move. Heist failed.');setFinished(true);onLose?.();}else setMessage('Security disabled! The exit door is unlocked. Reach the EXIT at '+label(exit)+'.');return;}if(keyCells.includes(nextPlayer)&&!keys.includes(nextPlayer)){const next=[...keys,nextPlayer];setKeys(next);setMessage(next.length===2?'Both keycards collected. Go to the purple console at '+label(switchCell)+' and press DISABLE SECURITY.':'Keycard collected at '+label(nextPlayer)+'. Now collect the other one at '+label(keyCells.find(k=>!next.includes(k))!)+'.');}else setMessage('Move '+nextTurn+'/'+moveLimit+'. Guards moved too. Check their red squares.');if(nextPlayer===exit){if(keys.length===2&&securityOff){setMessage('You escaped with both keycards and security disabled. Heist complete.');setFinished(true);onWin();return;}setMessage('Exit locked. Collect both keycards and disable security at '+label(switchCell)+' first.');}if(nextTurn>=moveLimit){setMessage('Move limit reached. Heist failed.');setFinished(true);onLose?.();}}
 function move(cell:number){if(finished||turn>=moveLimit)return;const r=Math.floor(player/side),c=player%side,nr=Math.floor(cell/side),nc=cell%side;if(Math.abs(r-nr)+Math.abs(c-nc)!==1){setMessage('Move exactly one square: up, down, left or right. Tap a square directly beside YOU.');return;}if(wallCells.has(cell)){setMessage('That square is a wall (■). Move around it.');return;}if(cell===door&&!securityOff){setMessage('The exit door at '+label(door)+' is locked. Disable security at the console first.');return;}if(guards.includes(cell)){setMessage('A guard is standing there. Do not move onto a red G square.');return;}advance(cell);}
 function disableSecurity(){if(finished||securityOff)return;if(player!==switchCell){setMessage('The purple console is at '+label(switchCell)+'. Move YOU onto it first.');return;}if(keys.length<2){setMessage('The console needs both keycards. Collect '+label(keyCells[0])+' and '+label(keyCells[1])+' first.');return;}advance(player,'disable');}
 return <>
 <div className="panel-intro"><strong>THE HEIST</strong><span> · {difficulty>=10?'ADVANCED SECURITY':'SECURITY FACILITY'}</span></div>
 <div style={{padding:12,border:'1px solid #74634a',borderRadius:8,margin:'10px 0',background:'#211d18'}}><strong style={{fontSize:12}}>YOUR OBJECTIVE — IN ORDER</strong><ol style={{margin:'8px 0 0',paddingLeft:20,fontSize:13,lineHeight:1.7}}><li>{keys.includes(keyCells[0])?'✓':'○'} Collect keycard at {label(keyCells[0])}.</li><li>{keys.includes(keyCells[1])?'✓':'○'} Collect keycard at {label(keyCells[1])}.</li><li>{securityOff?'✓':'○'} Stand on {label(switchCell)} and press DISABLE SECURITY to unlock the door.</li><li>{player===exit&&securityOff?'✓':'○'} Go through the door at {label(door)} to the EXIT at {label(exit)}.</li></ol></div>

 <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:5,margin:'12px 0',fontSize:11,textAlign:'center'}}><div>KEYCARDS<br/><b>{keys.length}/2</b></div><div>ALARMS<br/><b>{alarms}/{alarmLimit}</b></div><div>MOVES<br/><b>{turn}/{moveLimit}</b></div><div>SECURITY<br/><b>{securityOff?'OFF':'ON'}</b></div></div>
 <div className={`heist-scene ${cinematic?'heist-cinematic':''} ${caughtFlash?'caught':''}`}><div className="heist-board" style={{display:'grid',gridTemplateColumns:'repeat(8,minmax(0,1fr))',gap:3,width:'min(100%,420px)',margin:'12px auto',textAlign:'center'}}>
 <span/>{Array.from({length:7},(_,c)=><b key={'c'+c} style={{fontSize:12,color:'#d5c7a6',marginBottom:cinematic?10:0}}>{String.fromCharCode(65+c)}</b>)}
 {Array.from({length:49},(_,cell)=>{const r=Math.floor(cell/7),c=cell%7,isPlayer=player===cell,isGuard=guards.includes(cell),guardIndex=guards.indexOf(cell),nextGuard=guardIndex>=0?patrols[guardIndex][(turn+1)%patrols[guardIndex].length]:null,dr=nextGuard===null?0:Math.floor(nextGuard/7)-r,dc=nextGuard===null?0:nextGuard%7-c,facing=Math.abs(dc)>Math.abs(dr)?(dc>0?'east':'west'):(dr>0?'south':'north'),ki=keyCells.indexOf(cell),isExit=cell===exit,isConsole=cell===switchCell,isDoor=cell===door,isWall=wallCells.has(cell),bg=isPlayer?'#d1b36d':isGuard?'#a94d48':isExit?'#c9ad68':ki>=0?'#477f9a':isConsole?'#8065a7':isDoor?'#897373':isWall?'#c4672f':'#4b4040';return <React.Fragment key={cell}>{c===0&&<b style={{display:'grid',placeItems:'center',fontSize:12,color:'#d5c7a6'}}>{7-r}</b>}<button className={isGuard?`heist-guard-cell heist-facing-${facing}`:isPlayer?'heist-thief-cell':''} onClick={()=>move(cell)} disabled={finished||turn>=moveLimit||isPlayer||isWall} aria-label={label(cell)} style={{aspectRatio:'1',minWidth:0,padding:1,borderRadius:5,border:'1px solid #8e816b',background:bg,color:'#fff',fontWeight:900,fontSize:cell===start||isExit?8:13}}>{isPlayer?<span className="hi hi-player" aria-hidden="true">🥷</span>:isGuard?<span className="hi hi-guard" aria-hidden="true">💂</span>:isExit?<span className="hi hi-exit" aria-hidden="true">🚪</span>:ki>=0?(keys.includes(cell)?<span className="hi hi-done" aria-hidden="true">✅</span>:<span className="hi hi-key" aria-hidden="true">🗝️</span>):isConsole?<span className="hi hi-sys" aria-hidden="true">{securityOff?'💤':'🖥️'}</span>:isDoor?<span className="hi hi-door" aria-hidden="true">{securityOff?'🔓':'🔒'}</span>:isWall?<><i className="hb-top"/><i className="hb-near"/><i className="hb-right"/></>:null}</button></React.Fragment>;})}
 </div></div>
 <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:6,fontSize:11,margin:'8px 0 12px'}}><span>🥷 You</span><span>💂 Guard (red cone = watching)</span><span>🗝️ Keycard</span><span>🖥️ Security console</span><span>🔒 Exit door (console unlocks it)</span><span>🚪 Exit</span><span>🧱 Wall (orange block)</span></div>

 <p className="instruction" aria-live="polite">{message}</p>
 <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}><button className="primary-button" onClick={disableSecurity} disabled={finished||securityOff||player!==switchCell||keys.length<2}>DISABLE SECURITY</button></div>
 <p className="instruction">GUARDS: {guards.map((g,i)=>'Guard '+(i+1)+' at '+label(g)).join(' · ')}. They move after every step. Avoid red G squares.</p>
 </>;
}
function CountCubes({seed,difficulty=7,active=true,onWin,onLose,hintRef}:{seed:number;difficulty?:number;advanced?:boolean;active?:boolean;onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
 // The full volume exists, but perspective hides many cubes; rotation helps inspection.
 const side=difficulty>=9?5:4;
 const heights=useMemo(()=>generateCountCubeHeights(seed,side),[seed,side]);
 const total=heights.reduce((sum,h)=>sum+h,0);
 if(hintRef)hintRef.current=tier=>{const count=tier===1?1:tier===2?2:3;const rows=Array.from({length:count},(_,y)=>{const values=heights.slice(y*side,y*side+side);const total=values.reduce((a,b)=>a+b,0);const label=y===0?'back row':y===side-1?'front row':`row ${y+1}`;return `${label} (left to right): stack heights ${values.join(', ')}; row total ${total}`;});return `${rows.join('. ')}. Each stack height is the number of cubes in that stack, including cubes hidden behind other stacks. Add each stack once; do not count visible faces separately.`;};
 const [answer,setAnswer]=useState('');
 const [tries,setTries]=useState(0);
 const rules=COUNT_CUBES_RULES.normal;const timeLimit=rules.timeLimitSec;const maxAttempts=rules.maxAttempts;const [secondsLeft,setSecondsLeft]=useState<number>(timeLimit);
 const [paused,setPaused]=useState(false);
 const [message,setMessage]=useState('Study the sculpture as it turns. Work out the cubes hidden behind the visible faces.');
 useEffect(()=>{if(!active)return;const timer=window.setInterval(()=>{if(document.visibilityState==='hidden')return;setSecondsLeft(current=>{if(current<=1){window.clearInterval(timer);return 0;}return current-1;});},1000);return()=>window.clearInterval(timer);},[active]);
 const onLoseRef=useRef(onLose);onLoseRef.current=onLose;const timeoutReported=useRef(false);
 useEffect(()=>{if(secondsLeft===0&&tries<maxAttempts&&!timeoutReported.current){timeoutReported.current=true;setTries(maxAttempts);setMessage(`Time is up. You used ${tries} of ${maxAttempts} answers. The trial is over.`);onLoseRef.current?.();}},[secondsLeft,tries,maxAttempts]);
 const cube=rules.cubeSize;
 const cubes=useMemo(()=>heights.flatMap((height,index)=>{
  const x=index%side,y=Math.floor(index/side);
  return Array.from({length:height},(_,z)=>({x,y,z,key:`${x}-${y}-${z}`}));
 }),[heights,side]);
 function submit(){
  const n=Number(answer);
  if(!answer||!Number.isInteger(n)||tries>=maxAttempts||secondsLeft===0)return;
  if(n===total){setMessage('Correct. You reconstructed the hidden volume.');onWin();}
  else{const next=tries+1;setTries(next);setMessage(next>=maxAttempts?'Third incorrect answer. The trial is over.':`Not quite. ${maxAttempts-next} ${maxAttempts-next===1?'attempt':'attempts'} remaining. Recount the hidden stacks and try again.`);if(next>=maxAttempts)onLose?.();}
 }
 const face=(name:string,transform:string)=> <span className={`cube-face ${name}`} style={{transform}}/>;
 return <>
  <div className="panel-intro"><strong>COUNT THE CUBES</strong></div>
  <p className="instruction">A solid sculpture made from unit cubes is rotating slowly. Count the height of every stack, including cubes hidden behind other stacks. You have 3 minutes and three attempts.</p>
  <style>{`
   .cube-scene{height:410px;max-width:100%;width:100%;display:grid;place-items:center;perspective:850px;overflow:hidden;background:radial-gradient(ellipse at center,#493e3e 0%,#251f1f 72%);border:1px solid #756363;border-radius:14px;margin:14px auto}
   .cube-rotator{position:relative;top:42px;width:1px;height:1px;transform-style:preserve-3d;animation:cube-slow-turn 26s linear infinite}
   .cube-rotator.paused{animation-play-state:paused}
   @keyframes cube-slow-turn{from{transform:rotateX(-22deg) rotateY(0deg)}to{transform:rotateX(-22deg) rotateY(360deg)}}
   .cubelet{position:absolute;width:${cube}px;height:${cube}px;transform-style:preserve-3d}
   .cube-face{position:absolute;display:block;width:${cube}px;height:${cube}px;border:1px solid #4b4040;background:#b3a99a;backface-visibility:hidden;box-shadow:inset 0 0 0 1px #ffffff18}
   .cube-face.front{background:#bfb7ab}
   .cube-face.right{background:#91836d}
   .cube-face.left{background:#9f9480}
   .cube-face.top{background:#d0d4b5}
   .cube-face.bottom{background:#715f5f}
   .cube-face.back{background:#887373}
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
  <div className="number-entry"><input type="number" inputMode="numeric" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Total number of cubes"/><button className="primary-button" disabled={!answer||tries>=maxAttempts||secondsLeft===0} onClick={submit}>SUBMIT</button></div>
  <p className="instruction" aria-live="polite">{message}</p>
  <p className="instruction">{maxAttempts} ATTEMPTS · {Math.floor(timeLimit/60)} MINUTES · {side*side} STACKS · INSPECT ALL ANGLES BEFORE ANSWERING · {Math.max(0,maxAttempts-tries)} LEFT</p>
 </>;
}
function EquationPyramid({seed,active=true,onWin,onLose,hintRef}:{seed:number;active?:boolean;onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
 const vals=useMemo(()=>{
  const r=rngFor(seed);
  const base=Array.from({length:6},()=>3+Math.floor(r()*13));
  const rows=[base];
  while(rows[rows.length-1].length>1){const prev=rows[rows.length-1];rows.push(prev.slice(0,-1).map((v,i)=>v+prev[i+1]));}
  return rows;
 },[seed]);
 const blanks=useMemo(()=>{
  const r=rngFor(seed+7919);
  const all=vals.flatMap((row,ri)=>row.map((_,c)=>({r:ri,c}))).filter(p=>p.r<5);
  // Hide seven bricks across the pyramid. Only accept sets that can be solved
  // by repeatedly applying the addition rule forwards or backwards.
  for(let attempt=0;attempt<500;attempt++){
   const pool=[...all];const chosen:{r:number;c:number}[]=[];
   while(chosen.length<7&&pool.length){const i=Math.floor(r()*pool.length);chosen.push(pool.splice(i,1)[0]);}
   const missing=new Set(chosen.map(p=>p.r+':'+p.c));
   let progress=true;
   while(progress&&missing.size){
    progress=false;
    for(let ri=0;ri<5;ri++)for(let c=0;c<vals[ri+1].length;c++){
     const keys=[ri+':'+c,ri+':'+(c+1),(ri+1)+':'+c];
     const unknown=keys.filter(k=>missing.has(k));
     if(unknown.length===1){missing.delete(unknown[0]);progress=true;}
    }
   }
   if(!missing.size)return chosen.sort((a,b)=>a.r-b.r||a.c-b.c);
  }
  return [{r:0,c:1},{r:0,c:4},{r:1,c:1},{r:2,c:1},{r:3,c:0},{r:3,c:2},{r:4,c:0}];
 },[vals,seed]);
 const [answers,setAnswers]=useState<string[]>(()=>blanks.map(()=>''));const [tries,setTries]=useState(0);const [message,setMessage]=useState('Every brick is the sum of the two bricks directly beneath it. Work both upwards and backwards.');
 const [secondsLeft,setSecondsLeft]=useState(60);const expiredRef=useRef(false);const onLoseRef=useRef(onLose);onLoseRef.current=onLose;
 // Keep the interval mounted for the whole puzzle. Parent callbacks can change identity on render;
 // putting onLose in the interval effect dependencies would restart the countdown.
 useEffect(()=>{if(!active)return;const timer=window.setInterval(()=>{if(document.visibilityState==='hidden')return;setSecondsLeft(current=>{if(current<=1){window.clearInterval(timer);if(!expiredRef.current){expiredRef.current=true;setMessage('Time is up. The pyramid challenge has ended.');onLoseRef.current?.();}return 0;}return current-1;});},1000);return()=>window.clearInterval(timer);},[active]);
 if(hintRef)hintRef.current=tier=>{
  const target=blanks.map(p=>vals[p.r][p.c]);
  const first=blanks[0];
 if(blanks.length<=1){const support=vals[first.r+1]?.[first.c];return 'Only one missing brick remains at row '+(first.r+1)+', position '+(first.c+1)+'. One supporting brick directly below it is '+support+'; work out the other support before adding them.';}
  if(tier===1)return `The first missing brick is at row ${first.r+1}, position ${first.c+1}. Its two neighbouring values determine it.`;
  if(tier===2)return `Start at row ${first.r+1}, position ${first.c+1}. Its value is ${target[0]}. Then use the same subtraction rule to unlock neighbouring bricks.`;
  const partial=blanks.slice(0,Math.max(1,Math.ceil(blanks.length/2)));return 'Some missing values from bottom to top: '+partial.map(p=>{const i=blanks.indexOf(p);return `row ${p.r+1}, position ${p.c+1} = ${target[i]}`;}).join('; ')+'. Use the same relationships to work out the remaining bricks.';
 };
 function submit(){
  if(secondsLeft<=0||answers.some(x=>x===''))return;
  const ok=answers.every((v,i)=>Number(v)===vals[blanks[i].r][blanks[i].c]);
  if(ok){onWin();setMessage('All seven missing bricks are correct. The pyramid is complete.');}
  else{const next=tries+1;setTries(next);setMessage(`Not quite. ${Math.max(0,3-next)} attempts remain. Check each relationship — a missing lower brick can be found by subtraction.`);if(next>=3)onLose?.();}
  setAnswers(blanks.map(()=>'')); 
 }
 return <><p className="instruction">Every brick is the sum of the two bricks directly beneath it. Complete the seven missing bricks in this six-level pyramid. You may need to work upwards AND backwards using subtraction.</p><div role="timer" aria-live="off" style={{display:'flex',alignItems:'center',justifyContent:'center',gap:9,margin:'10px auto 14px',padding:'9px 16px',width:'fit-content',border:'1px solid #b58b48',borderRadius:10,background:secondsLeft<=15?'#512d29':'#3e3535',color:'#fff',fontWeight:900,fontSize:22,fontVariantNumeric:'tabular-nums',letterSpacing:1}}><span style={{fontSize:12,letterSpacing:1.5}}>TIME LEFT</span>{`00:${String(secondsLeft).padStart(2,'0')}`}</div><div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:5,margin:'16px auto'}}>{[...vals].reverse().map((row,ri)=>{const actualRow=5-ri;return <div key={ri} className="equation-brick-row" style={{display:'flex',gap:4}}>{row.map((v,c)=>{const blank=blanks.some(p=>p.r===actualRow&&p.c===c);return <div key={c} className={`equation-brick ${blank?'equation-brick-missing':''}`} style={{width:Math.min(48,Math.floor(310/row.length)),height:39,display:'grid',placeItems:'center',border:'1px solid #988c77',borderRadius:6,background:blank?'#3e3535':'#b7ad9f',color:blank?'#fff':'#272121',fontWeight:800,fontSize:row.length>4?12:14,animationDelay:`${(ri*6+c)*45}ms`}}>{blank?<input key={`${actualRow}-${c}`} aria-label={`Row ${actualRow+1}, position ${c+1}`} type="number" inputMode="numeric" value={answers[blanks.findIndex(p=>p.r===actualRow&&p.c===c)]||''} onChange={e=>{const index=blanks.findIndex(p=>p.r===actualRow&&p.c===c);setAnswers(a=>a.map((value,j)=>j===index?e.target.value:value));}} style={{width:'100%',minWidth:0,height:'100%',padding:0,border:0,outline:'none',background:'transparent',color:'#fff',textAlign:'center',fontWeight:900,fontSize:row.length>4?13:16}}/>:v}</div>;})}</div>;})}</div><button className="primary-button full" disabled={answers.some(x=>x==='')||tries>=3||secondsLeft<=0} onClick={submit}>CHECK PYRAMID</button><p className="instruction" aria-live="polite">{message} · 7 MISSING BRICKS · CHECKS USED {tries}/3</p></>;
}
function MagicSquare({seed,onWin,onLose,hintRef}:{seed:number;onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
 const grid=useMemo(()=>magicSquareGrid(seed),[seed]);
 const hidden=useMemo(()=>magicSquareHiddenCells(seed),[seed]);
 if(hintRef)hintRef.current=(_tier)=>{
  const left=hidden.filter(i=>answers[i]===undefined||answers[i]===''||Number(answers[i])!==grid[i]);
  if(!left.length)return 'Every blank already matches.';
  const fillCount=left.length<=1?0:Math.max(1,Math.ceil(left.length/2));
  const filled=left.slice(0,fillCount);
  setAnswers(current=>{const next={...current};for(const i of filled)next[i]=String(grid[i]);return next;});
  return `Hint used: I filled in ${filled.length} of the ${left.length} remaining blank squares for you. ${left.length-filled.length} still to solve.`;
 };
 const [answers,setAnswers]=useState<Record<number,string>>({});const [tries,setTries]=useState(0);const [message,setMessage]=useState('Complete the eight missing numbers. Every row, column and long diagonal totals 100.');
 function submit(){if(hidden.some(i=>answers[i]===undefined||answers[i]===''))return;const ok=hidden.every(i=>Number(answers[i])===grid[i]);if(ok){onWin();setMessage('Perfect — every missing number is correct.');}else{const next=tries+1;setTries(next);setMessage(`Not quite. ${Math.max(0,3-next)} attempts remain. Check the row and column totals.`);if(next>=3)onLose?.();}}
 return <><p className="instruction">Fill the eight missing cells in this 7 × 7 magic square. Every cell is either 14 or 15. Each row, column and long diagonal totals 100.</p><div className="magic-square-board" style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:3,maxWidth:420,margin:'16px auto'}}>{grid.map((v,i)=>hidden.includes(i)?<input className="magic-square-blank" key={i} aria-label={`Row ${Math.floor(i/7)+1}, column ${i%7+1}`} inputMode="numeric" type="number" value={answers[i]||''} onChange={e=>setAnswers(a=>({...a,[i]:e.target.value}))} style={{minWidth:0,width:'100%',aspectRatio:'1',padding:0,textAlign:'center',borderRadius:4,animationDelay:`${i*9}ms`}}/>:<div className="magic-square-stone" key={i} style={{display:'grid',placeItems:'center',aspectRatio:'1',background:'#b2a999',color:'#251f1f',borderRadius:4,fontWeight:700,fontSize:13,animationDelay:`${i*9}ms`}}>{v}</div>)}</div><button className="primary-button full" disabled={hidden.some(i=>!answers[i])||tries>=3} onClick={submit}>CHECK MAGIC SQUARE</button><p className="instruction" aria-live="polite">{message} · ATTEMPTS USED {tries}/3</p></>;
}

function BigSmallGame({onWin,onLose,hintRef}:{onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
 const [choice,setChoice]=useState<'HIGH'|'LOW'|null>(null);const [tries,setTries]=useState(0);const [message,setMessage]=useState('Count the 36 equally likely dice outcomes. Which category has more combinations?');
 if(hintRef)hintRef.current=tier=>tier===1?'A total of 2 can occur in exactly one dice outcome, and a total of 3 can occur in two.':tier===2?'A total of 4 occurs in three outcomes; totals near the middle have more combinations than totals near the extremes.':'A total of 5 occurs in four outcomes. Count the remaining totals on the LOW side before comparing both groups.';
 const submit=()=>{if(!choice)return;if(choice==='HIGH'){setMessage('Correct. Totals of 7–12 occur in 21 of the 36 outcomes.');onWin();}else{const next=tries+1;setTries(next);setMessage(`Not quite. LOW has fewer combinations. ${Math.max(0,3-next)} attempts remain.`);setChoice(null);if(next>=3)onLose?.();}};
 return <><p className="instruction">Two fair six-sided dice are rolled. HIGH means a total of 7 or more; LOW means a total of 6 or less. Every cell below is one equally likely outcome.</p><div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:3,maxWidth:380,margin:'14px auto'}}><span/>{[1,2,3,4,5,6].map(n=><strong key={n} style={{textAlign:'center',fontSize:12}}>D2 {n}</strong>)}{[1,2,3,4,5,6].flatMap(a=>[<strong key={`r${a}`} style={{display:'grid',placeItems:'center',fontSize:12}}>D1 {a}</strong>,...Array.from({length:6},(_,b)=>{const total=a+b+1;return <div key={`${a}-${b}`} style={{aspectRatio:'1',display:'grid',placeItems:'center',borderRadius:5,border:'1px solid #877171',background:total>=7?'#615252':'#413636',color:'#fff',fontWeight:800}}>{total}</div>;})])}</div><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:10,maxWidth:380,margin:'auto'}}>{(['HIGH','LOW'] as const).map(v=><button key={v} className={choice===v?'primary-button':'secondary-button'} onClick={()=>setChoice(v)} aria-pressed={choice===v}>{v} · {v==='HIGH'?'7–12':'2–6'}</button>)}</div><button className="primary-button full" disabled={!choice||tries>=3} onClick={submit}>LOCK IN CHOICE</button><p className="instruction" aria-live="polite">{message} · WRONG ANSWERS {tries}/3</p></>;
}


function KnightsRouteGame({onWin,onLose,hintRef}:{onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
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
 const bestPath=useMemo(()=>{const parent=Array(size*size).fill(-1),queue=[start],seen=new Set([start]);const jumps=[[2,1],[2,-1],[-2,1],[-2,-1],[1,2],[1,-2],[-1,2],[-1,-2]];for(let head=0;head<queue.length;head++){const at=queue[head];if(at===target)break;const r=Math.floor(at/size),c=at%size;for(const [dr,dc] of jumps){const nr=r+dr,nc=c+dc;if(nr<0||nr>=size||nc<0||nc>=size)continue;const next=nr*size+nc;if(obstacles.has(next)||seen.has(next))continue;seen.add(next);parent[next]=at;queue.push(next);}}const route:number[]=[];for(let at=target;at!==-1;at=parent[at])route.push(at);return route.reverse();},[]);
 if(hintRef)hintRef.current=tier=>{const coord=(cell:number)=>String.fromCharCode(65+cell%size)+(size-Math.floor(cell/size));const steps=Math.min(bestPath.length-2,tier);return 'A shortest route begins '+bestPath.slice(0,steps+1).map(coord).join(' → ')+'. Work out the remaining knight moves without landing on a blocked square.';};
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
  <div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:3,width:'min(100%,360px)',margin:'16px auto',padding:5,borderRadius:9,background:'#251f1f',border:'1px solid #897d68'}}>
   {Array.from({length:49},(_,cell)=>{
    const row=Math.floor(cell/size),col=cell%size,isStart=start===cell,isGoal=target===cell,isBlock=obstacles.has(cell),light=(row+col)%2===0;
    return <div key={cell} role="img" aria-label={isStart?'Knight starting square':isGoal?'Destination':isBlock?'Blocked square':'Open square'} style={{aspectRatio:'1',minWidth:0,padding:0,borderRadius:3,border:'1px solid #897d68',background:isBlock?'#101512':isStart?'#dfdbd4':isGoal?'#d2b777':light?'#bbb3a5':'#746161',color:isStart?'#251f1f':'#fff',fontSize:isStart?23:17,fontWeight:900,display:'grid',placeItems:'center',userSelect:'none'}}>{isStart?'♞':isGoal?'◎':isBlock?'■':''}</div>;
   })}
  </div>
  <p className="instruction" style={{textAlign:'center'}}>♞ START · ◎ DESTINATION · ■ BLOCKED SQUARE</p>
  <p className="instruction" aria-live="polite">{message}</p>
  <div style={{maxWidth:320,margin:'12px auto'}}><label className="instruction" htmlFor="knights-route-answer">FEWEST KNIGHT MOVES REQUIRED</label><input id="knights-route-answer" type="number" min="1" max="20" inputMode="numeric" value={answer} onChange={e=>setAnswer(e.target.value.replace(/[^0-9]/g,'').slice(0,2))} placeholder="Enter number of moves" disabled={checked} style={{width:'100%',marginTop:6,textAlign:'center'}}/><button className="primary-button full" disabled={!answer.trim()||checked} onClick={submit}>CHECK ANSWER</button></div>
 </>;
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
 // Vary the board and piece sizes on every attempt instead of always
 // accepting the first successful 5x5 pentomino partition.
 const sizes=[5,6,7];
 for(let i=sizes.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[sizes[i],sizes[j]]=[sizes[j],sizes[i]];}
 for(const count of sizes) {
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
function LayingGrassGame({seed,onWin,hintRef}:{seed:number;onWin:()=>void;hintRef?:HintRef}) {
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
 if(hintRef)hintRef.current=tier=>{const remaining=pieces.filter(piece=>!placedIds.has(piece.id));const piece=remaining[Math.min(tier-1,remaining.length-1)];if(!piece)return 'Every turf piece is already placed.';const height=Math.max(...piece.cells.map(([r])=>r))+1,width=Math.max(...piece.cells.map(([,c])=>c))+1;return 'Piece '+piece.id+' covers '+piece.cells.length+' squares in a '+height+' × '+width+' bounding shape. Its cells are '+piece.cells.map(([r,c])=>'('+ (r+1)+','+(c+1)+')').join(', ')+'. Match that outline to an open part of the lawn.';};
 function getAnchor(clientX:number,clientY:number):number|null {
  const rect=boardRef.current?.getBoundingClientRect();
  if(!rect||clientX<rect.left||clientY<rect.top||clientX>rect.right||clientY>rect.bottom)return null;
  const pitchX=rect.width/size,pitchY=rect.height/size;
  // Snap the centre of the dragged shape to the cell under the pointer,
  // instead of placing its top-left corner under the finger.
  const col=Math.min(size-1,Math.floor((clientX-rect.left)/pitchX));
  const row=Math.min(size-1,Math.floor((clientY-rect.top)/pitchY));
  const shapeRows=Math.max(...orientation.map(([r])=>r))+1;
  const shapeCols=Math.max(...orientation.map(([,c])=>c))+1;
  const anchorRow=row-Math.floor((shapeRows-1)/2);
  const anchorCol=col-Math.floor((shapeCols-1)/2);
  return anchorRow*size+anchorCol;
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
  <div ref={boardRef} style={{display:'grid',gridTemplateColumns:`repeat(${size},minmax(0,1fr))`,gap:2,width:'min(100%,390px)',aspectRatio:'1',margin:'14px auto',background:'#2a2323',padding:3,borderRadius:9}}>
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
   {pieces.map(p=>{const isPlaced=placedIds.has(p.id);const trayShape=grassNormalise(grassRotate(p.cells,turns[p.id]??0).map(([r,c])=>[r,flipped[p.id]?-c:c] as GrassCell));return <div key={p.id} onPointerDown={event=>{if(!isPlaced)beginDrag(p.id,'tray',event);}} style={{minWidth:58,minHeight:58,padding:6,display:'grid',placeItems:'center',gap:3,borderRadius:8,background:'#3e3535',border:selected===p.id?'2px solid #e4c77d':'1px solid #816c6c',cursor:isPlaced?'default':'grab',opacity:isPlaced?.48:1,touchAction:isPlaced?'auto':'none'}}>{miniShape(trayShape,p.id)}<small style={{fontSize:10,color:'#e1ded8'}}>{isPlaced?'PLACED':'PIECE '+p.id}</small></div>;})}
  </div>
  <div style={{display:'flex',justifyContent:'center',alignItems:'center',gap:10,margin:'8px auto 12px',minHeight:56}}>
   <button type="button" aria-label="Rotate selected shape 90 degrees clockwise" disabled={selected===null||dragging} onPointerDown={event=>event.stopPropagation()} onClick={event=>{event.stopPropagation();rotateSelected(1);}} style={{minWidth:54,minHeight:48,borderRadius:24,border:'2px solid #e8d39b',background:selected===null?'#4b4040':'#3c3333',color:'#fff',fontSize:27,fontWeight:700,lineHeight:1,opacity:selected===null?.55:1,touchAction:'manipulation'}}>↻</button>
   <span style={{alignSelf:'center',fontSize:12,color:'#e1ded8'}}>{selected===null?'Select a piece on the board or in the tray':'Rotate selected piece 90° clockwise'}</span>
  </div>
  {ghost&&<>
   <div aria-hidden="true" style={{position:'fixed',left:pointer.x,top:pointer.y,transform:'translate(-50%,-50%)',pointerEvents:'none',zIndex:9998,opacity:.88,filter:'drop-shadow(0 5px 8px rgb(var(--shadow-rgb) / 0.45))'}}>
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
function ColourBlockJamGame({seed,active=true,onWin,onLose,hintRef}:{seed:number;active?:boolean;onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
 const [pieces,setPieces]=useState<ColourBlockPiece[]>(()=>makeColourBlockLayout(seed));
 const [selected,setSelected]=useState('yellow-a');
 const [moves,setMoves]=useState(0);
 const [message,setMessage]=useState('Clear all 23 shapes through the matching glowing exits. Green has a wider three-square exit; the other colours have two-square exits.');
 const [finished,setFinished]=useState(false);
 const [secondsLeft,setSecondsLeft]=useState(45);
 const onLoseRef=useRef(onLose);onLoseRef.current=onLose;
 const timeoutReported=useRef(false);
 useEffect(()=>{if(!active||finished)return;const timer=window.setInterval(()=>{if(document.visibilityState==='hidden')return;setSecondsLeft(current=>{if(current<=1){window.clearInterval(timer);return 0;}return current-1;});},1000);return()=>window.clearInterval(timer);},[active,finished]);
 useEffect(()=>{if(secondsLeft===0&&!finished&&!timeoutReported.current){timeoutReported.current=true;setFinished(true);setMessage('Time is up. The Colour Block Jam trial has ended.');onLoseRef.current?.();}},[secondsLeft,finished]);
 const boardRef=useRef<HTMLDivElement|null>(null);
 const drag=useRef<{id:string;pointer:number;lastX:number;lastY:number;row:number;col:number;lastRow:number;lastCol:number;pendingX:number;pendingY:number;moved:number}|null>(null);
 const selectedPiece=pieces.find(p=>p.id===selected);
 if(hintRef)hintRef.current=_tier=>{if(pieces.length<=1)return 'Only one shape remains. Check its matching exit and make sure the final corridor is clear before sliding it out.';const directions:[number,number,string][]=[[0,-1,'left'],[0,1,'right'],[-1,0,'up'],[1,0,'down']];for(const piece of pieces){for(const [dr,dc,name] of directions){for(let steps=1;steps<=7;steps++){const result=slideColourBlockPiece(pieces,piece.id,dr,dc,steps);if(result.moved&&result.cleared)return 'Piece '+piece.name+' can slide '+name+' to clear its matching exit. '+(pieces.length-1)+' other shapes will still remain.';}}}const piece=selectedPiece??pieces[0];return 'Piece '+piece.name+' currently occupies '+piece.shape.flat().filter(cell=>cell==='#').length+' squares. Its matching exit is '+piece.targetSide.toLowerCase()+'. Clear the corridor in that direction before trying to slide it.';};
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
  try{boardRef.current?.setPointerCapture(e.pointerId);}catch{}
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
 return <>
  <p className="instruction"><strong>MISSION:</strong> Clear all 23 pieces through the matching colour exit. Red exits left, blue exits right, yellow exits at the top and green exits at the bottom. Red, blue and yellow exits are two squares wide; green is three squares wide. Pieces slide horizontally or vertically, cannot rotate, jump or overlap, and only clear when they enter their own exit from the correct direction.</p>
  <div className="cbj-status"><span><b>{pieces.length}</b> PIECES LEFT</span><span><b>{moves}</b> MOVES</span><span>{selectedPiece?<><i style={{backgroundColor:selectedPiece.colour}}/>{selectedPiece.name} SELECTED</>:'SELECT A PIECE'}</span></div>
  <div className="cbj-board-wrap"><div ref={boardRef} className="cbj-board" role="group" aria-label="Eight by eight Colour Block Jam sliding puzzle" onPointerMove={pointerMove} onPointerUp={e=>finishDrag(e.pointerId)} onPointerCancel={e=>finishDrag(e.pointerId)}>
   {Array.from({length:64},(_,i)=><div key={i} className="cbj-cell" aria-hidden="true"/>)}
   {exits.map(exit=><div key={exit.id} className="cbj-exit" style={{...exit.style,backgroundColor:exit.colour,color:exit.colour}} aria-label={exit.side+' exit'}/>)}
   {pieces.map(p=>{
    const rows=p.shape.length,cols=Math.max(...p.shape.map(row=>row.length));
    return <button key={p.id} type="button" className={'cbj-piece '+(selected===p.id?'is-selected':'')} style={{left:(p.col/8*100)+'%',top:(p.row/8*100)+'%',width:(cols/8*100)+'%',height:(rows/8*100)+'%',touchAction:'none'}} onPointerDown={e=>pointerDown(e,p)} onKeyDown={e=>keyboardMove(e,p)} aria-label={p.name+' piece, '+p.shape.join('/')+' shape, row '+(p.row+1)+', column '+(p.col+1)+'. Use arrow keys to slide.'} aria-pressed={selected===p.id}>
     <svg className="cbj-piece-art" viewBox={'0 0 '+cols+' '+rows} preserveAspectRatio="none" aria-hidden="true">
      {p.shape.flatMap((line,y)=>Array.from(line).flatMap((cell,x)=>cell==='#'?[<rect key={y+'-'+x} x={x} y={y} width="1" height="1" fill={p.colour}/>]:[]))}<path d={colourBlockOuterEdges(p.shape)} fill="none" stroke="#070c0a" strokeWidth=".12" strokeLinejoin="round" strokeLinecap="round"/>
     </svg>
    </button>;
   })}
  </div></div>
  <p className="cbj-help" aria-live="polite">{message}</p>
  <div className="cbj-controls"><span>DRAG OR USE ARROW KEYS · FOUR DIRECTIONS · NO ROTATION</span></div>
  <p className="instruction">A piece only leaves when it reaches its matching exit while moving outwards. Green has a three-square opening; red, blue and yellow have two-square openings. Moving along the edge or into the wrong exit will not remove it.</p>
 </>;
}
function CursedGridGame({seed,difficulty=8,onWin,onLose,hintRef}:{seed:number;difficulty?:number;onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
 const puzzle=useMemo(()=>generateCursedGrid(seed,difficulty>=9?5:4),[seed,difficulty]);
 const n=puzzle.size;
 if(hintRef)hintRef.current=tier=>{const rowSum=(r:number)=>puzzle.cells.slice(r*n,r*n+n).reduce((a,b)=>a+b,0);const cell=(i:number)=>`row ${Math.floor(i/n)+1}, column ${i%n+1}`;const values=Array.from({length:n},(_,r)=>rowSum(r)-puzzle.safeRows[r]);
  return tier===1?`In row 1, subtract its gold safe total from the full row total. The cursed value there is ${values[0]}; find it in that row and check its column.`:tier===2?`The cursed cell in row 1 is at ${cell(puzzle.cursed[0])} and in row 2 at ${cell(puzzle.cursed[1])}.`:`The cursed cells in the first ${n-1} rows are: ${puzzle.cursed.slice(0,n-1).map(cell).join('; ')}. Use the remaining row and column totals to locate the last one.`;};
 const [selected,setSelected]=useState<number[]>([]);const [tries,setTries]=useState(0);
 const [message,setMessage]=useState(`Exactly one cell in each row and column is cursed. Select the ${n} cursed cells.`);
 function submit(){if(selected.length!==n||tries>=3)return;if(puzzle.cursed.every(i=>selected.includes(i))){setMessage('The curse is broken. Every cursed cell has been found.');onWin();return;}const next=tries+1;setTries(next);setSelected([]);setMessage(next>=3?'The curse consumes the grid. Three checks used.':'The runes flare — that pattern is not right. Find one cursed cell in every row and column.');if(next>=3)onLose?.();}
 return <>
 <style>{`
 .cg-scene{position:relative;isolation:isolate;overflow:hidden;margin:12px auto 16px;padding:17px 12px 16px;border:1px solid #78424b;border-radius:16px;background:radial-gradient(ellipse at 50% 42%,#42202d 0%,#21131f 48%,#180f0e 100%);box-shadow:inset 0 0 42px #a22b4526,0 12px 28px rgb(var(--shadow-rgb) / 0.47)}
 .cg-scene:before,.cg-scene:after{content:"";position:absolute;inset:-35%;z-index:-1;pointer-events:none;border-radius:50%;border:1px solid #bd536344;animation:cg-ritual 12s linear infinite}
 .cg-scene:after{inset:-22%;border-color:#d4a65b33;animation-duration:18s;animation-direction:reverse}
 @keyframes cg-ritual{to{transform:rotate(360deg)}}
 .cg-heading{text-align:center;color:#f0d2c2;font-weight:1000;letter-spacing:3px;font-size:clamp(17px,5vw,22px);text-shadow:0 0 8px #e64b6b,0 0 22px #a52a4b;margin:0 0 5px}
 .cg-subtitle{text-align:center;color:#d19aa1;font-size:10px;letter-spacing:2px;font-weight:900;margin-bottom:14px}
 .cg-sigil{display:flex;align-items:center;justify-content:center;gap:10px;color:#c65a70;font-size:15px;margin-bottom:12px;text-shadow:0 0 12px #f03b62}
 .cg-board{position:relative;display:grid;grid-template-columns:repeat(${n+1},minmax(0,1fr));gap:7px;width:min(100%,370px);margin:0 auto;align-items:center}
 .cg-tile{position:relative;aspect-ratio:1;border:1px solid #80505d!important;border-radius:9px!important;background:linear-gradient(145deg,#392330,#231a19)!important;color:#f7e9e5!important;font-size:clamp(19px,5.5vw,25px)!important;font-weight:900!important;box-shadow:inset 0 1px #ffffff12,0 4px 0 #150e0d,0 6px 12px rgb(var(--shadow-rgb) / 0.4);transition:transform .18s,border-color .18s,box-shadow .18s;overflow:hidden}
 .cg-tile:before{content:"";position:absolute;inset:3px;border:1px solid #b95b6b33;border-radius:6px;pointer-events:none}
 .cg-tile:after{content:"";position:absolute;inset:-50%;background:linear-gradient(110deg,transparent 42%,#ffb5c51b 50%,transparent 58%);transform:translateX(-70%);animation:cg-shimmer 5s ease-in-out infinite}
 @keyframes cg-shimmer{0%,65%,100%{transform:translateX(-70%)}85%{transform:translateX(70%)}}
 .cg-tile.selected{transform:translateY(-3px) scale(1.035);border:2px solid #ffcc77!important;background:radial-gradient(circle at 50% 40%,#a33a53,#492332)!important;box-shadow:0 0 7px #ff557b,0 0 20px #e63c65a8,inset 0 0 15px #ff9e7433,0 4px 0 #170d16}
 .cg-total{color:#e6bd78;text-align:center;font-size:14px;font-weight:1000;text-shadow:0 0 9px #d28d42}
 .cg-total-label{text-align:center;color:#b9858d;font-size:10px;letter-spacing:1px;font-weight:900}
 .cg-status{display:flex;justify-content:center;gap:7px;margin:12px 0 0}
 .cg-heart{width:9px;height:9px;border-radius:50%;background:#df526e;box-shadow:0 0 9px #f34c6d}
 .cg-heart.spent{background:#49303c;box-shadow:none}
 .cg-board-hint{color:#d5a3a7;text-align:center;font-size:10px;letter-spacing:1.1px;font-weight:800;margin-top:13px}
 @media(prefers-reduced-motion:reduce){.cg-scene:before,.cg-scene:after,.cg-tile:after{animation:none}}
 `}</style>
 <div className="cg-scene">
  <div className="cg-heading">THE CURSED GRID</div>
  <div className="cg-subtitle">✦ THE WARD IS BREAKING · FIND THE CURSE ✦</div>
  <div className="cg-sigil" aria-hidden="true"><span>☽</span><span>⛧</span><span>☾</span></div>
  <div className="cg-board">
   {puzzle.cells.flatMap((value,i)=>{const r=Math.floor(i/n),c=i%n;const active=selected.includes(i);const cell=<button key={i} className={`cg-tile ${active?'selected':''}`} onClick={()=>setSelected(v=>v.includes(i)?v.filter(x=>x!==i):v.length<n?[...v,i]:v)} aria-pressed={active} aria-label={`Row ${r+1}, column ${c+1}, value ${value}${active?', marked as cursed':''}`}>{active?<><span aria-hidden="true">✦</span>{value}</>:value}</button>;return c===n-1?[cell,<div key={'r'+r}><div className="cg-total">{puzzle.safeRows[r]}</div><div className="cg-total-label">WARD</div></div>]:[cell];})}
   {puzzle.safeCols.map((v,c)=><div key={'c'+c}><div className="cg-total">{v}</div><div className="cg-total-label">WARD</div></div>)}<span/>
  </div>
  <div className="cg-board-hint">SELECT ${n} CELLS · ONE CURSE PER ROW & COLUMN</div>
  <div className="cg-status" aria-label={`${tries} of 3 checks used`}>{Array.from({length:3},(_,i)=><span key={i} className={`cg-heart ${i<tries?'spent':''}`}/>)}</div>
 </div>
 <p className="instruction">Each row and column hides exactly one cursed cell. The gold WARD number is the safe total: add the row or column, then subtract its ward total to reveal the cursed value. Find the matching cell in every row and column.</p>
 <p className="instruction">MARKED AS CURSED: {selected.length}/{n} · CHECKS LEFT: {3-tries}</p>
 <button className="primary-button full" disabled={selected.length!==n||tries>=3} onClick={submit}>BREAK THE CURSE</button>
 <p className="instruction" aria-live="polite">{message}</p>
 </>;
}

function ZombieVirusGame({seed,active=true,onWin,onLose,hintRef}:{seed:number;active?:boolean;onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
 const {rules,expected}=useMemo(()=>generateZombies(seed),[seed]);
 if(hintRef)hintRef.current=tier=>{const step=(i:number)=>{const before=i===0?rules.start:expected[i-1];const q=i+1===rules.quarantineRound?" − "+rules.quarantine+" (quarantine)":"";return "Round "+(i+1)+": "+before+" + "+before+" × "+rules.infect+" − "+rules.recover+q+" = "+expected[i];};const reveal=tier===1?1:tier===2?Math.max(1,Math.ceil(expected.length/2)):Math.max(1,expected.length-1);return expected.slice(0,reveal).map((_,i)=>step(i)).join(". ")+". Work out the remaining rounds from the same rule.";};
 const [answers,setAnswers]=useState<string[]>(()=>Array(expected.length).fill(""));
 const [secondsLeft,setSecondsLeft]=useState(60);
 const [submitted,setSubmitted]=useState(false);
 const [revealCount,setRevealCount]=useState(0);
 const [reviewSeconds,setReviewSeconds]=useState(0);
 const [reviewStarted,setReviewStarted]=useState(false);
 const [replay,setReplay]=useState<{key:number;vals:number[]}|null>(null);
 const revealElapsedRef=useRef(0);
 const resultReportedRef=useRef(false);
 const [message,setMessage]=useState("Work out the infected total at the end of each round. Watch how infection, recovery and quarantine change the outbreak.");
 const outcomeRef=useRef<{onWin:()=>void;onLose?:()=>void}>({onWin,onLose});
 outcomeRef.current={onWin,onLose};
 const breakdown=useMemo(()=>{let before=rules.start;return expected.map((_,i)=>{const newInfections=before*rules.infect;const afterInfection=before+newInfections;const afterRecovery=afterInfection-rules.recover;const quarantine=i+1===rules.quarantineRound?rules.quarantine:0;const final=afterRecovery-quarantine;const row={round:i+1,before,newInfections,afterInfection,recoveries:rules.recover,afterRecovery,quarantine,final};before=final;return row;});},[rules,expected]);
 useEffect(()=>{
  if(submitted||!active)return;
  const timer=window.setInterval(()=>{if(document.visibilityState!=='hidden')setSecondsLeft(v=>Math.max(0,v-1));},1000);
  return()=>window.clearInterval(timer);
 },[submitted,active]);
 useEffect(()=>{
  if(secondsLeft!==0||submitted)return;
  setReplay({key:Date.now(),vals:answers.map(v=>v.trim()===""?0:Number(v))});
  setRevealCount(0);setReviewSeconds(0);setReviewStarted(false);revealElapsedRef.current=0;resultReportedRef.current=false;setSubmitted(true);
  setMessage("Time is up. The outbreak simulation will now run before the result is revealed.");
 },[secondsLeft,submitted,answers]);
 useEffect(()=>{
  if(!submitted||!replay||!active||revealCount>=expected.length)return;
  const revealTimer=window.setInterval(()=>{
   if(document.visibilityState==='hidden')return;
   revealElapsedRef.current+=100;
   if(revealElapsedRef.current>=1800){
    revealElapsedRef.current-=1800;
    setRevealCount(current=>Math.min(expected.length,current+1));
   }
  },100);
  return()=>window.clearInterval(revealTimer);
 },[submitted,replay,active,revealCount,expected.length]);
 useEffect(()=>{
  if(submitted&&replay&&revealCount>=expected.length&&!reviewStarted){
   setMessage("The outbreak has finished. Review the final scene before the result is revealed.");
   setReviewSeconds(10);setReviewStarted(true);
  }
 },[submitted,replay,revealCount,expected.length,reviewStarted]);
 useEffect(()=>{
  if(!submitted||!replay||!active||!reviewStarted||reviewSeconds<=0)return;
  const timer=window.setInterval(()=>{
   if(document.visibilityState==='hidden')return;
   setReviewSeconds(current=>Math.max(0,current-1));
  },1000);
  return()=>window.clearInterval(timer);
 },[submitted,replay,active,reviewStarted,reviewSeconds]);
 useEffect(()=>{
  if(!submitted||!replay||!active||document.visibilityState==='hidden'||!reviewStarted||reviewSeconds!==0||resultReportedRef.current)return;
  resultReportedRef.current=true;
  const correct=expected.every((v,i)=>Number(replay.vals[i])===v);
  if(correct){setMessage("Simulation complete. Every round is correct — containment successful!");outcomeRef.current.onWin();}
  else{setMessage("Simulation complete. One or more round totals were incorrect. You lose a life.");outcomeRef.current.onLose?.();}
 },[submitted,replay,active,reviewStarted,reviewSeconds,expected]);
 function submit(){if(answers.some(x=>x.trim()==="")||submitted||secondsLeft<=0)return;setReplay({key:Date.now(),vals:answers.map(Number)});setRevealCount(0);setReviewSeconds(0);setReviewStarted(false);revealElapsedRef.current=0;resultReportedRef.current=false;setSubmitted(true);setMessage("Outbreak in progress… watch the infection spread and the response teams work.");}
 const people=(count:number,emoji:string,limit=5)=><span className="zv-people">{Array.from({length:Math.min(limit,count)},(_,i)=><span key={i}>{emoji}</span>)}{count>limit&&<b>+{count-limit}</b>}{count===0&&<span className="zv-none">—</span>}</span>;
 return <>
  <style>{".zv-tree-scroll{padding:4px 2px 12px}.zv-tree{display:grid;grid-template-columns:repeat(auto-fit,minmax(132px,1fr));gap:14px;align-items:stretch}.zv-round-column{position:relative;display:flex;flex-direction:column;align-items:center;gap:7px;padding:10px 8px;border:1px solid #746161;border-radius:12px;background:#272121;min-width:0}.zv-round-column:not(:last-child)::after{content:'➜';position:absolute;right:-15px;top:19px;z-index:2;color:#e3c77e;font-size:18px;text-shadow:0 1px 5px #111}.zv-round-heading{font-size:11px;letter-spacing:1px;color:#e4d4ad;font-weight:900;margin-bottom:2px}.zv-node{position:relative;width:100%;padding:8px 6px;text-align:center;border:1px solid #746161;border-radius:8px;background:#312a2a;color:#f0eee4;font-size:11px;line-height:1.4}.zv-node:not(:last-child)::after{content:'↓';position:absolute;left:calc(50% - 5px);bottom:-16px;color:#d9c99f;font-size:15px;z-index:1}.zv-node b{display:block;font-size:18px;color:#f0d38c;margin-top:3px}.zv-node.infection{background:#382522;border-color:#a6534d}.zv-node.recovery{background:#3a3030;border-color:#9a8d79}.zv-node.quarantine{background:#382f20;border-color:#b08a4b}.zv-node.final{background:#3b3131;border:2px solid #d0ad63}.zv-row{animation:zvReveal .45s ease both}.zv-people{display:flex;align-items:center;justify-content:center;gap:3px;flex-wrap:wrap;font-size:17px;min-height:25px}.zv-people b{font-size:11px;color:#f0d38c}.zv-none{color:#9d917d}@keyframes zvReveal{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}"}</style>
  <p className="instruction">Start with {rules.start} infected people. Each infected person infects {rules.infect} new {rules.infect===1?"person":"people"} per round. Then {rules.recover} infected {rules.recover===1?"person recovers":"people recover"}. Round {rules.quarantineRound} also quarantines {rules.quarantine}. Enter the infected total at the end of every round.</p>
  <div style={{display:"flex",justifyContent:"center",alignItems:"center",gap:8,margin:"14px auto",padding:"9px 14px",width:"fit-content",borderRadius:10,border:"1px solid #b08a4b",background:"#3b3131",color:"#f1c978",fontWeight:900,letterSpacing:1}}><span>ROUND CLOCK</span><span style={{fontSize:23,fontVariantNumeric:"tabular-nums"}}>{Math.floor(secondsLeft/60)}:{String(secondsLeft%60).padStart(2,"0")}</span></div>
  <div style={{display:"grid",gridTemplateColumns:"repeat(5,minmax(0,1fr))",gap:6,maxWidth:420,margin:"18px auto"}}>{answers.map((v,i)=><label key={i} style={{display:"grid",gap:6,textAlign:"center",color:"#fff"}}><strong style={{fontSize:11}}>ROUND {i+1}</strong><input type="number" inputMode="numeric" min="0" value={v} disabled={submitted} onChange={e=>setAnswers(a=>a.map((x,j)=>j===i?e.target.value:x))} placeholder="?" style={{minWidth:0,width:"100%",textAlign:"center"}}/></label>)}</div>
  {submitted&&replay&&<div className="zv-board" key={replay.key} aria-live="polite">
   <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",gap:8,margin:"12px 0",padding:"10px 12px",borderRadius:9,background:"#3b3131",border:"1px solid #8d7f6a"}}><strong style={{fontSize:12,letterSpacing:1,color:"#e7d8b4"}}>OUTBREAK LIVE FEED</strong><strong style={{fontSize:12,color:"#f1c978"}}>{revealCount<expected.length?"ROUND "+revealCount+"/"+expected.length:reviewSeconds>0?"REVIEW "+reviewSeconds+"s":"SIMULATION ENDED"}</strong></div>
   {revealCount>0&&<div className="zv-tree-scroll"><div className="zv-tree">{breakdown.slice(0,revealCount).map((round,i)=>{const entered=replay.vals[i];const ok=entered===round.final;return <div key={i} className="zv-round-column zv-row">
    <div className="zv-round-heading">ROUND {round.round}</div>
    <div style={{fontSize:10,fontWeight:800,color:ok?"#91d5a3":"#f18b7d",textAlign:"center"}}>{ok?"YOUR ANSWER CORRECT":"YOUR ANSWER INCORRECT"} · {entered}</div>
    <div className="zv-node">Initial infected<b>{round.before}</b></div>
    <div className="zv-node infection">New infections<b>+{round.newInfections}</b></div>
    <div className="zv-node">After infection<b>{round.afterInfection}</b></div>
    <div className="zv-node recovery">People recovered<b>−{round.recoveries}</b></div>
    <div className="zv-node">After recovery<b>{round.afterRecovery}</b></div>
    {round.quarantine>0&&<div className="zv-node quarantine">Quarantined<b>−{round.quarantine}</b></div>}
    <div className="zv-node final">INFECTED AT END<div className="zv-people">{people(round.final,"🧟")}</div><b>{round.final}</b></div>
   </div>;})}</div></div>}
   {revealCount===expected.length&&<div style={{padding:14,marginTop:10,textAlign:"center",border:"1px solid #a98c53",borderRadius:10,background:"#2d2625"}}><strong style={{display:"block",color:"#f0d38c",letterSpacing:1}}>OUTBREAK AFTERMATH</strong><div style={{fontSize:26,margin:"8px 0"}}>🧟　🚧　🧍‍⚕️</div><p className="instruction" style={{margin:0}}>The final infected count is <b>{expected[expected.length-1]}</b>. The simulation result will appear in {reviewSeconds} seconds.</p></div>}
  </div>}
  <button className="primary-button full" disabled={answers.some(x=>x.trim()==="")||submitted||secondsLeft<=0} onClick={submit}>{submitted?"SIMULATION RUNNING…":"RUN SIMULATION"}</button>
  <p className="instruction" aria-live="polite">{message}{submitted&&revealCount<expected.length?" · ROUND "+revealCount+"/"+expected.length:""}</p>
 </>;
}
function EquationTrafficLightGame({seed,difficulty=7,onWin,onLose,hintRef}:{seed:number;difficulty?:number;onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
 const hard=difficulty>=10;
 const puzzle=useMemo(()=>generateTrafficLight(seed,hard?4:3),[seed,hard]);
 if(hintRef)hintRef.current=tier=>{const prod=puzzle.equations.find(e=>e.op==='×');const first=prod??puzzle.equations[0];const nm=(t:number)=>puzzle.names[t];const pairs:string[]=[];if(first.op==='×')for(let a=1;a<=9;a++)for(let b=a+1;b<=9;b++)if(a*b===first.total)pairs.push(`${a}×${b}`);
  return tier===1?(first.op==='×'?`Start with ${first.terms.map(nm).join(' × ')} = ${first.total}. With different numbers from 1 to 9 the only options are ${pairs.join(' or ')||'few'}. Check each option against the other equations.`:`Start with ${first.terms.map(nm).join(' + ')} = ${first.total} and test it against the other equations.`):tier===2?`${nm(0)} is ${puzzle.answers[0]}. Use the connected equations to work out the other colours.`:`The values for ${puzzle.names.slice(0,-1).map((n,i)=>`${n} = ${puzzle.answers[i]}`).join(', ')} are shown. Work out the final colour from the remaining equation.`;};
 const [values,setValues]=useState<string[]>(()=>Array(hard?4:3).fill(''));const [tries,setTries]=useState(0);const [message,setMessage]=useState('Work out each colour from the equations. Different colours have different values.');
 function submit(){if(values.some(v=>v==='')||tries>=3)return;const entered=values.map(Number);const ok=entered.every((v,i)=>v===puzzle.answers[i])&&new Set(entered).size===entered.length;if(ok){setMessage('All signals are correct. The traffic system is solved.');onWin();}else{const n=tries+1;setTries(n);setMessage(n>=3?'The signals remain unsolved.':'At least one colour is wrong. Recheck each equation and remember that all values are different.');if(n>=3)onLose?.();}}
 const colour=(name:string)=>name==='RED'?'#e58b83':name==='AMBER'?'#e5b76b':name==='GREEN'?'#b7afa0':'#8daed0';
 return <><p className="instruction">{hard?'Four different colours represent four different whole numbers from 1 to 9. Equations mix adding, subtracting and multiplying; only one set of values fits them all.':'Each colour is a different whole number from 1 to 9. The equations mix adding, subtracting and multiplying; only one set of values fits them all.'}</p><div className="logic-challenge-card">{puzzle.equations.map((eq,i)=><p key={i}>{eq.terms.map((t,k)=><React.Fragment key={k}>{k>0&&` ${eq.op} `}<strong style={{color:colour(puzzle.names[t])}}>{puzzle.names[t]}</strong></React.Fragment>)} = <strong>{eq.total}</strong></p>)}</div><div style={{display:'grid',gridTemplateColumns:`repeat(${puzzle.names.length},minmax(0,1fr))`,gap:8}}>{puzzle.names.map((name,i)=><label key={name} style={{display:'grid',gap:5,textAlign:'center',fontWeight:800,fontSize:12,color:colour(name)}}>{name}<input type="number" min="1" max="9" inputMode="numeric" value={values[i]} onChange={e=>setValues(v=>v.map((x,j)=>i===j?e.target.value:x))} aria-label={name}/></label>)}</div><button className="primary-button full" disabled={values.some(v=>v==='')||tries>=3} onClick={submit}>CHECK SIGNALS</button><p className="instruction" aria-live="polite">{message} · CHECKS {tries}/3</p></>;
}

function HexagonMemoryGame({seed=1,active=true,onWin,onLose,hintRef}:{seed?:number;difficulty?:number;active?:boolean;onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
 const cells=useMemo(()=>{const r=rngFor(seed+731);const coords=[[-2,0],[-2,1],[-2,2],[-1,-1],[-1,0],[-1,1],[-1,2],[0,-2],[0,-1],[0,0],[0,1],[0,2],[1,-2],[1,-1],[1,0],[1,1],[2,-2],[2,-1],[2,0]];return coords.map(([q,s],i)=>({q,s,value:1+Math.floor(r()*9),i}));},[seed]);
 const solution=useMemo(()=>{const r=rngFor(seed+991);const order=Array.from({length:19},(_,i)=>i).sort(()=>r()-.5);return order.slice(0,3);},[seed]);
 const target=solution.reduce((n,i)=>n+cells[i].value,0);
 if(hintRef)hintRef.current=tier=>{const index=solution[Math.min(tier-1,1)];const cell=cells[index];const row=cell.q+3;const position=cells.filter(item=>item.q===cell.q).findIndex(item=>item.i===index)+1;return tier===3?'The third selected position is in row '+(cells[solution[2]].q+3)+'. Use the remembered value there to complete the target total.':'One selected number was in row '+row+', position '+position+', and its value was '+cell.value+'. Use the remaining remembered positions to reach the target.';};
 const [phase,setPhase]=useState<'memorise'|'recall'|'done'>('memorise');
 const [outcome,setOutcome]=useState<'passed'|'failed'|null>(null);
 const [seconds,setSeconds]=useState(30);
 const [selected,setSelected]=useState<number[]>([]);
 const [message,setMessage]=useState('Memorise the numbers and their positions. The hexagon will go blank after 30 seconds.');
 useEffect(()=>{if(phase!=='memorise'||!active)return;const id=window.setInterval(()=>{if(document.visibilityState==='hidden')return;setSeconds(v=>{if(v<=1){window.clearInterval(id);setPhase('recall');setMessage('Now select THREE areas whose hidden numbers add up to the target.');return 0;}return v-1;});},1000);return()=>window.clearInterval(id);},[phase,active]);
 const toggle=(i:number)=>{if(phase!=='recall')return;setSelected(v=>v.includes(i)?v.filter(x=>x!==i):v.length<3?[...v,i]:v);};
 const submit=()=>{if(selected.length!==3||phase!=='recall')return;const sum=selected.reduce((n,i)=>n+cells[i].value,0);const passed=sum===target;setOutcome(passed?'passed':'failed');setPhase('done');setMessage(passed?'PASS — correct. Your three remembered areas match the target total.':`FAIL — your selected areas total ${sum}, not ${target}. The trial has ended.`);if(passed)onWin();else onLose?.();};
 const rows=[3,4,5,4,3];let index=0;
 return <div>
  <p className="instruction">Study the numbers inside the hexagon for 30 seconds. When they disappear, you will be given a target total. Select exactly three positions whose hidden numbers add up to that total.</p>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',maxWidth:360,margin:'12px auto',padding:'10px 14px',background:'#3b3131',border:'1px solid #7f6b6b',borderRadius:9}}><span style={{fontSize:12,fontWeight:800,letterSpacing:1}}>{phase==='memorise'?'MEMORISE':phase==='recall'?'RECALL':'RESULT'}</span><strong style={{fontSize:24,fontVariantNumeric:'tabular-nums'}}>{phase==='memorise'?`00:${String(seconds).padStart(2,'0')}`:phase==='recall'?`TARGET: ${target}`:outcome==='passed'?'PASS':'FAIL'}</strong></div>
  <div style={{display:'grid',gap:5,justifyItems:'center',margin:'16px auto',maxWidth:360}}>{rows.map((count,row)=><div key={row} style={{display:'flex',gap:5}}>{Array.from({length:count},()=>{const cell=cells[index++];return <button key={cell.i} onClick={()=>toggle(cell.i)} disabled={phase!=='recall'} aria-label={`Hexagon position ${cell.i+1}`} style={{width:'clamp(48px,12vw,62px)',height:'clamp(48px,12vw,62px)',clipPath:'polygon(25% 5%,75% 5%,100% 50%,75% 95%,25% 95%,0 50%)',border:0,background:selected.includes(cell.i)?'#d2ad64':'#615252',color:'#fff',fontSize:22,fontWeight:900,display:'grid',placeItems:'center',outline:selected.includes(cell.i)?'2px solid #f4d995':undefined}}>{phase==='memorise'?cell.value:phase==='recall'?(selected.includes(cell.i)?'✓':''):selected.includes(cell.i)?'✓':''}</button>;})}</div>)}</div>
  {phase==='recall'&&<><p className="instruction" style={{textAlign:'center'}}>SELECTED: {selected.length}/3</p><button className="primary-button full" disabled={selected.length!==3} onClick={submit}>LOCK IN ANSWER</button></>}
  {phase==='done'&&<div role="status" style={{margin:'14px 0',padding:16,border:`2px solid ${outcome==='passed'?'#b7afa0':'#c77d72'}`,borderRadius:10,background:outcome==='passed'?'#3a3131':'#3a2825',textAlign:'center'}}>
   <strong style={{display:'block',fontSize:25,letterSpacing:2,color:outcome==='passed'?'#d5d0c7':'#f0aaa0'}}>{outcome==='passed'?'TRIAL PASSED':'TRIAL FAILED'}</strong>
   <p className="instruction">{outcome==='passed'?'You identified three areas with the correct combined value.':'Your three chosen areas did not make the target total.'}</p>
   <p className="instruction">YOUR TOTAL: {selected.reduce((n,i)=>n+cells[i].value,0)} · TARGET: {target}</p>
   {outcome==='failed'&&<p className="instruction">ONE VALID SOLUTION: {solution.map(i=>cells[i].value).join(' + ')} = {target}</p>}
  </div>}
  <p className="instruction" aria-live="polite">{message}</p>
 </div>;
}
function BlindGomokuGame({seed=1,onWin,onLose,hintRef}:{seed?:number;onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
 const size=9;const [board,setBoard]=useState<number[]>(()=>Array(81).fill(0));const [turn,setTurn]=useState(0);const [ended,setEnded]=useState(false);const [message,setMessage]=useState('You play first. Remember which stones you placed — every stone looks identical.');const rng=useMemo(()=>rngFor(seed+662),[seed]);
 function wins(b:number[],at:number,who:number){const x=at%size,y=Math.floor(at/size);for(const [dx,dy] of [[1,0],[0,1],[1,1],[1,-1]]){let n=1;for(const sign of [-1,1]){let xx=x+dx*sign,yy=y+dy*sign;while(xx>=0&&xx<size&&yy>=0&&yy<size&&b[yy*size+xx]===who){n++;xx+=dx*sign;yy+=dy*sign;}}if(n>=5)return true;}return false;}
 if(hintRef)hintRef.current=_tier=>{const empty=board.map((v,i)=>v===0?i:-1).filter(i=>i>=0);const opponent=empty.find(i=>{const next=board.slice();next[i]=2;return wins(next,i,2);});if(opponent!==undefined)return 'The opponent can complete five in a row at square '+(opponent+1)+'. Check whether another line also needs defending.';const near=empty.filter(i=>Math.abs(i%size-4)<=2&&Math.abs(Math.floor(i/size)-4)<=2);const candidate=near.find(i=>{const next=board.slice();next[i]=1;return wins(next,i,1);});if(candidate!==undefined)return 'You have a one-move winning line available. Check both open ends and the opponent’s immediate threats before committing.';const counts=board.reduce((n,v)=>n+(v===1?1:0),0);const dirs=[[1,0],[0,1],[1,1],[1,-1]] as const;const line=(b:number[],at:number,dx:number,dy:number)=>{let total=1;for(const sign of [-1,1]){let x=at%size+dx*sign,y=Math.floor(at/size)+dy*sign;while(x>=0&&x<size&&y>=0&&y<size&&b[y*size+x]===1){total++;x+=dx*sign;y+=dy*sign;}}return total;};const candidates=near.map(i=>{const next=board.slice();next[i]=1;return{cell:i,length:Math.max(...dirs.map(([dx,dy])=>line(next,i,dx,dy)))};}).sort((a,b)=>b.length-a.length);const best=candidates[0];return best&&best.length<5?'You have placed '+counts+' stones. Placing at square '+(best.cell+1)+' would extend one of your lines to '+best.length+' consecutive stones.':'You have placed '+counts+' stones. Your longest current line is '+Math.max(1,...board.map((v,i)=>v===1?Math.max(...dirs.map(([dx,dy])=>line(board,i,dx,dy))):0))+' stones long; check its open ends.';};
 function aiMove(b:number[]){const empty=b.map((v,i)=>v===0?i:-1).filter(i=>i>=0);if(!empty.length)return -1;const immediate=(who:number)=>empty.find(i=>{const t=b.slice();t[i]=who;return wins(t,i,who);});const win=immediate(2);if(win!==undefined)return win;const block=immediate(1);if(block!==undefined)return block;const near=empty.filter(i=>Math.abs(i%size-4)<=2&&Math.abs(Math.floor(i/size)-4)<=2);const pool=near.length?near:empty;return pool[Math.floor(rng()*pool.length)];}
 function play(i:number){if(ended||board[i]!==0)return;const b=board.slice();b[i]=1;if(wins(b,i,1)){setBoard(b);setEnded(true);setMessage('Five of your stones in a row. You win.');onWin();return;}const ai=aiMove(b);if(ai<0){setBoard(b);setEnded(true);setMessage('The board is full. Draw.');onLose?.();return;}b[ai]=2;setBoard(b);if(wins(b,ai,2)){setEnded(true);setMessage('The opponent made five in a row. Trial failed.');onLose?.();return;}setTurn(v=>v+1);setMessage('Your turn. All stones look identical — keep track of your own placements.');}
 return <><div style={{display:'flex',justifyContent:'space-between',padding:'10px 12px',border:'1px solid #6b705f',borderRadius:9,background:'#312929',color:'#fff'}}><strong>BLIND GOMOKU</strong><strong>TURN {turn+1}</strong></div><p className="instruction">Take turns placing stones. Every stone looks identical after placement. Remember which ones are yours. Make an unbroken line of five of your own stones to win.</p><div style={{display:'grid',gridTemplateColumns:'repeat(9,minmax(0,1fr))',gap:3,maxWidth:390,margin:'14px auto',padding:7,background:'#b58a55',borderRadius:8}}>{board.map((v,i)=><button key={i} disabled={ended||v!==0} onClick={()=>play(i)} aria-label={`Board position ${i+1}`} style={{aspectRatio:'1',padding:0,border:'1px solid #785a36',borderRadius:3,background:v?'#d7bd8d':'#e6d1a7',color:'#25221d',fontSize:'clamp(12px,3vw,20px)',fontWeight:900}}>{v?'●':''}</button>)}</div><p className="instruction" aria-live="polite">{message}</p></>;
}
function MontageGame({seed=1,active=true,onWin,onLose,hintRef}:{seed?:number;active?:boolean;onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
 const people=[
  {skin:'#9b6248',hair:'#25201e',shirt:'#b58a45',style:0,detail:0},
  {skin:'#e0b58f',hair:'#5b3427',shirt:'#715f5f',style:1,detail:1},
  {skin:'#bd8060',hair:'#171719',shirt:'#8c713d',style:2,detail:2},
  {skin:'#f0c9a5',hair:'#c49a42',shirt:'#47627a',style:3,detail:0},
  {skin:'#754a39',hair:'#30241f',shirt:'#9b7040',style:4,detail:1},
  {skin:'#d49a76',hair:'#713f32',shirt:'#836f6f',style:5,detail:2}
 ];
 const layout=useMemo(()=>{const r=rngFor(seed+813);const cards=people.flatMap((_,id)=>[{id,key:id+'a'},{id,key:id+'b'}]);for(let i=cards.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[cards[i],cards[j]]=[cards[j],cards[i]];}return cards;},[seed]);
 const [phase,setPhase]=useState<'study'|'play'|'done'>('study');
 const [seconds,setSeconds]=useState(10);
 const [remaining,setRemaining]=useState(45);
 const [flipped,setFlipped]=useState<number[]>([]);
 const [matched,setMatched]=useState<number[]>([]);
 if(hintRef)hintRef.current=tier=>{const pairs=people.map((_,id)=>({id,indices:layout.map((card,index)=>card.id===id?index:-1).filter(index=>index>=0)})).filter(pair=>!pair.indices.every(index=>matched.includes(index)));const pair=pairs[Math.min(tier-1,pairs.length-1)];return pair?'The matching portraits for person '+(pair.id+1)+' are at positions '+(pair.indices[0]+1)+' and '+(pair.indices[1]+1)+'. There are still other pairs to find.':'All matching pairs have been cleared.';};
 const [attempts,setAttempts]=useState(0);
 const [busy,setBusy]=useState(false);
 const [message,setMessage]=useState('Study all 12 portraits. There are six pairs of identical people. Remember where each face is.');
 const onLoseRef=useRef(onLose);onLoseRef.current=onLose;
 useEffect(()=>{if(phase!=='study'||!active)return;const id=window.setInterval(()=>{if(document.visibilityState==='hidden')return;setSeconds(v=>{if(v<=1){window.clearInterval(id);setPhase('play');setMessage('Find all six matching pairs. Turn over two portraits at a time.');return 0;}return v-1;});},1000);return()=>window.clearInterval(id);},[phase,active]);
 useEffect(()=>{if(phase!=='play'||!active)return;const id=window.setInterval(()=>{if(document.visibilityState==='hidden')return;setRemaining(v=>{if(v<=1){window.clearInterval(id);setPhase('done');setMessage('Time is up. The montage was not fully matched.');onLoseRef.current?.();return 0;}return v-1;});},1000);return()=>window.clearInterval(id);},[phase,active]);
 function choose(i:number){if(phase!=='play'||busy||matched.includes(i)||flipped.includes(i))return;const next=[...flipped,i];setFlipped(next);if(next.length===2){setAttempts(v=>v+1);setBusy(true);if(layout[next[0]].id===layout[next[1]].id){const found=[...matched,...next];setMatched(found);setFlipped([]);setBusy(false);if(found.length===12){setPhase('done');setMessage('Every face matched. Montage complete!');onWin();}}else{window.setTimeout(()=>{setFlipped([]);setBusy(false);},850);}}}
 function Portrait({person}:{person:typeof people[number]}){return <svg viewBox="0 0 100 112" width="100%" height="100%" aria-hidden="true">
  <defs><linearGradient id="portraitBg" x2="0" y2="1"><stop stopColor="#756363"/><stop offset="1" stopColor="#403636"/></linearGradient><linearGradient id="faceShade" x2="1" y2="1"><stop stopColor={person.skin}/><stop offset="1" stopColor="#8a5745"/></linearGradient></defs>
  <rect width="100" height="112" rx="12" fill="url(#portraitBg)"/><circle cx="50" cy="48" r="39" fill="#d5b66b" opacity=".13"/>
  <path d={person.style===0?'M13 112 Q16 78 50 78 Q84 78 87 112Z':person.style===1?'M8 112 Q17 75 50 77 Q83 75 92 112Z': 'M10 112 Q18 73 50 78 Q82 73 90 112Z'} fill={person.shirt}/>
  <path d={person.style===2?'M22 47 Q13 4 50 8 Q88 5 78 51 L72 34 Q51 21 28 38Z':person.style===3?'M17 48 Q9 4 50 7 Q91 4 83 50 L75 28 Q49 17 25 34Z':person.style===4?'M17 47 Q14 10 50 8 Q87 9 83 49 L75 30 Q52 18 25 34Z':'M18 49 Q11 8 50 8 Q89 8 82 49 L74 29 Q50 19 26 34Z'} fill={person.hair}/>
  <path d="M29 39 Q27 25 50 24 Q73 25 71 39 L68 68 Q63 84 50 86 Q37 84 32 68Z" fill="url(#faceShade)"/>
  {person.style===1&&<path d="M27 44 Q19 24 36 16 M73 44 Q81 24 64 16" stroke={person.hair} strokeWidth="9" fill="none" strokeLinecap="round"/>}
  {person.style===3&&<path d="M27 34 Q49 18 73 34" stroke={person.hair} strokeWidth="9" fill="none" strokeLinecap="round"/>}
  <path d="M36 51 q5 -4 10 0 M55 51 q5 -4 10 0" stroke="#382b27" strokeWidth="2.6" fill="none" strokeLinecap="round"/>
  <ellipse cx="41" cy="55" rx="2.1" ry="2.8" fill="#241f1c"/><ellipse cx="60" cy="55" rx="2.1" ry="2.8" fill="#241f1c"/>
  <path d="M50 57 l-2 9 4 1" stroke="#85503f" strokeWidth="1.8" fill="none" strokeLinecap="round"/>
  <path d="M42 72 Q50 78 59 71" stroke="#713e37" strokeWidth="2" fill="none" strokeLinecap="round"/>
  {person.detail===1&&<path d="M31 48 Q50 42 69 48" stroke="#d8c18a" strokeWidth="3" fill="none"/>}
  {person.detail===2&&<path d="M34 57 Q50 53 66 57" stroke="#d7c18b" strokeWidth="2" fill="none"/>}
  <path d="M18 112 Q23 91 50 89 Q77 91 82 112" fill={person.shirt}/><path d="M39 89 L50 101 L61 89" fill="#d7bd7d" opacity=".9"/>
 </svg>;}
 return <div style={{border:'1px solid #8d7948',borderRadius:16,padding:12,background:'linear-gradient(155deg,#403636,#292323)',boxShadow:'inset 0 0 28px #b9984a18'}}>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',padding:'10px 12px',border:'1px solid #a78a4b',borderRadius:10,background:'#322b2b',color:'#f0d89a'}}>
   <strong style={{letterSpacing:1.5}}>THE MONTAGE</strong><strong>{phase==='study'? 'STUDY 00:'+String(seconds).padStart(2,'0'):phase==='play'? 'TIME 00:'+String(remaining).padStart(2,'0'):'COMPLETE'}</strong>
  </div>
  <p className="instruction" style={{color:'#e3d5b2'}}>{phase==='study'?'Memorise the 12 illustrated faces and their positions. Each person appears exactly twice.':phase==='play'?'Turn over two cards. Match every person to their identical portrait before time runs out.':'Round complete.'}</p>
  <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:8,maxWidth:440,margin:'14px auto'}}>
   {layout.map((card,i)=>{const shown=phase==='study'||flipped.includes(i)||matched.includes(i);return <button key={card.key} disabled={phase!=='play'||busy||matched.includes(i)||flipped.includes(i)} onClick={()=>choose(i)} aria-label={shown?'Portrait card':'Hidden portrait card'} style={{aspectRatio:'0.82',padding:3,borderRadius:11,border:matched.includes(i)?'2px solid #e5c36e':flipped.includes(i)?'2px solid #f2d68c':'1px solid #8f7948',background:matched.includes(i)?'#715f5f':shown?'#4f4242':'linear-gradient(145deg,#b49550,#68542e)',boxShadow:matched.includes(i)?'0 0 12px #d6b45b55':'0 3px 8px rgb(var(--shadow-rgb) / 0.33)',overflow:'hidden',position:'relative'}}>
    {shown?<Portrait person={people[card.id]}/>:<div style={{height:'100%',display:'grid',placeItems:'center',border:'1px solid #e1c77f66',borderRadius:7,background:'repeating-linear-gradient(45deg,#4e4242,#4e4242 7px,#5c4e4e 7px,#5c4e4e 14px)'}}><span style={{fontFamily:'serif',fontSize:30,color:'#e4c477',textShadow:'0 2px 5px rgb(var(--shadow-rgb) / 1)'}}>✦</span><small style={{color:'#f0dba4',letterSpacing:2}}>D.P.</small></div>}
    {matched.includes(i)&&<span style={{position:'absolute',right:4,bottom:4,background:'#e4c477',color:'#383030',borderRadius:20,fontSize:10,fontWeight:900,padding:'2px 5px'}}>MATCH</span>}
   </button>;})}
  </div>
  <div style={{display:'flex',justifyContent:'space-between',color:'#e5d6ad',fontSize:12,padding:'4px 2px'}}><span>PAIRS FOUND {matched.length/2}/6</span><span>MOVES {attempts}</span></div>
  <div style={{height:6,borderRadius:8,background:'#272121',overflow:'hidden',marginTop:7}}><div style={{height:'100%',width:(matched.length/12*100)+'%',background:'linear-gradient(90deg,#9f9480,#e6c36d)',transition:'width .25s'}}/></div>
  <p className="instruction" aria-live="polite" style={{color:'#e3d5b2',marginBottom:0}}>{message}</p>
 </div>;
}
function PrisonBreakGame({seed=1,onWin,onLose,onWrongGuess,hintRef}:{seed?:number;onWin:()=>void;onLose?:()=>void;onWrongGuess?:()=>boolean;hintRef?:HintRef}) {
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
 if(hintRef)hintRef.current=tier=>{const d=puzzle.secret.split('');const absent=[...'0123456789'].filter(x=>!d.includes(x));return tier===1?`The code contains ${d.slice().sort().join(', ')} in some order, and does not contain ${absent.slice(0,3).join(', ')}.`:tier===2?`The first digit is ${d[0]}. Use the test feedback to place the remaining digits.`:`The last digit is ${d[3]}. The two middle positions are still for you to determine.`;};
 const [code,setCode]=useState('');const [tries,setTries]=useState(0);const [message,setMessage]=useState('Combine all five test results. Every clue gives exact feedback.');
 const [spin,setSpin]=useState(0);const [lastGuess,setLastGuess]=useState('');const [spark,setSpark]=useState(false);const [clueKind,setClueKind]=useState<'idle'|'partial'|'miss'|'success'>('idle');const [lastFeedback,setLastFeedback]=useState<{right:number;wrong:number}|null>(null);
 function submit(){
  if(!/^\d{4}$/.test(code)||new Set(code).size!==4||tries>=6){setMessage('Enter exactly four different digits.');return;}
  let right=0,wrong=0;for(let i=0;i<4;i++)if(puzzle.secret[i]===code[i])right++;else if(puzzle.secret.includes(code[i]))wrong++;
  setSpin(v=>v+1);setLastGuess(code);setLastFeedback({right,wrong});
  if(code===puzzle.secret){setClueKind('success');playSound('correct');setMessage('The prison door unlocks. You found the only code consistent with all five tests.');onWin();return;}
  const n=tries+1;setTries(n);setCode('');setClueKind(right+wrong>0?'partial':'miss');setSpark(right+wrong===0);playSound(right+wrong>0?'clink':'wrong');
  window.setTimeout(()=>setSpark(false),700);
  const lifePaid=onWrongGuess?.()??true;
  if(!lifePaid){setMessage('No lives remaining. The prison trial is over.');onLose?.();return;}
  if(n>=6){setMessage('The lock remains sealed. Six incorrect codes — trial failed.');onLose?.();}
  else setMessage(`Incorrect code — 1 life lost. Recheck all five test results together. ${6-n} attempts remaining.`);
 }
 return <><p className="instruction">Crack the four-digit exit code. Digits cannot repeat and the first digit cannot be zero. Each test gives the exact number of digits in the correct position and the exact number present in the wrong position.</p>
 <div className={`vault-door vault-${clueKind} ${spark?'vault-sparks':''}`} aria-label="Heavy vault door and four combination dials">
  <div className="vault-door-rim"/><div className="vault-door-wheel"><i/><i/><i/><i/></div>
  <div className="vault-lock-label">SECURITY LOCK · 4 DIGITS</div>
  <div className="vault-dials">{Array.from({length:4},(_,i)=><div className="vault-dial" key={spin+'-'+i} style={{animationDelay:`${i*65}ms`}}><span>{code[i]||lastGuess[i]||'0'}</span><small>{['I','II','III','IV'][i]}</small></div>)}</div>
  <div className="vault-bolt-row"><i/><i/><i/><i/></div>
  <div className="vault-door-status">{clueKind==='success'?'LOCK RELEASED':clueKind==='partial'?'MECHANISM ENGAGED':clueKind==='miss'?'CODE REJECTED':'AWAITING CODE'}</div>
 </div>
 <div style={{display:'grid',gap:7,maxWidth:430,margin:'16px auto'}}>{puzzle.clues.map(({guess,feedback})=><div key={guess} style={{display:'grid',gridTemplateColumns:'90px 1fr',gap:10,alignItems:'center',padding:10,border:'1px solid #7d6969',borderRadius:7,background:'#362d2d'}}><strong style={{fontSize:22,letterSpacing:5,textAlign:'center'}}>{guess}</strong><span className="instruction">{feedback[0]} correct and in the right place; {feedback[1]} correct but in the wrong place.</span></div>)}</div>
 <div className="number-entry"><input type="text" inputMode="numeric" maxLength={4} value={code} onChange={e=>setCode(e.target.value.replace(/[^0-9]/g,'').slice(0,4))} placeholder="Four-digit code" aria-label="Four-digit prison code"/><button className="primary-button" disabled={code.length!==4||tries>=6} onClick={submit}>UNLOCK</button></div>
 {lastFeedback&&<p className="vault-feedback" aria-live="polite">LATEST CLUE · {lastFeedback.right} IN PLACE · {lastFeedback.wrong} MISPLACED</p>}
 <p className="instruction" aria-live="polite">{message} · ATTEMPTS {tries}/6</p></>;
}
function ChapterThreeGame({gameId,seed,difficulty:_difficulty=7,onWin,onLose,hintRef}:{gameId:string;seed:number;difficulty?:number;onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
 const v=seed%7;
 const red=2+(v%4), amber=red+2, green=9-red;
 const challenges:Record<string,{title:string;rules:string;question:string;answer:string;hint:string}> = {
  'laying-grass':{title:'THE RECTANGULAR LAWN',rules:'Each turf roll covers exactly 6 square metres. The lawn is rectangular. Rolls cannot be split, overlapped or wasted.',question:`A lawn is 12 metres by ${8+v} metres. Each roll covers 6m². How many whole rolls are needed to cover the lawn exactly?`,answer:String(12*(8+v)/6),hint:'Calculate the lawn area, then divide by 6. The area is designed to divide exactly.'},
  'treasure-island':{title:'THE ISLAND CROSSING',rules:'Navigate a changing reef maze. Move one square up, down, left or right. Reefs are blocked, and you cannot revisit a square. Reach the treasure by the shortest possible route.',question:'The reef map is generated for each attempt. Study the board and find the shortest safe route from START to TREASURE.',answer:'',hint:'Look ahead before committing to a corridor. A route that reaches the treasure is not necessarily the shortest route.'},
  'big-or-small':{title:'THE RISK TABLE',rules:'Two fair six-sided dice are rolled together. HIGH means a total of 7 or more; LOW means a total of 6 or less.',question:'Which choice has the better chance: HIGH or LOW?',answer:'high',hint:'A total of 2 can occur in one way, and a total of 3 can occur in two ways. Count the remaining LOW totals before comparing.'},
  'equation-traffic-light':{title:'TRAFFIC LIGHT EQUATIONS',rules:'Each colour represents one whole number from 1 to 9. Different colours have different values.',question:`RED + RED = ${red*2}. RED + AMBER = ${red+amber}. AMBER + GREEN = ${amber+green}. What is RED × AMBER × GREEN?`,answer:String(red*amber*green),hint:`RED is ${red}. Use the second equation to work out AMBER, then use the third equation for GREEN.`},
  'knights-route':{title:"KNIGHT'S ROUTE",rules:'Move a knight using standard L-shaped chess moves. The knight can jump over pieces but cannot land on blocked squares.',question:'Move the knight on the board and work out the minimum number of legal moves needed to reach the destination.',answer:'4',hint:'The start and destination are the same colour on the chessboard, so the shortest route must use an even number of moves. The blocked squares rule out some otherwise legal jumps.'},
  'hall-of-mirrors':{title:'HALL OF MIRRORS',rules:'The laser enters from the left at A3 and travels right to a fixed slash mirror / at D3, which turns it upwards. Place one backslash mirror \\ so the beam turns left and exits at A5. A backslash mirror turns an upward-moving beam left.',question:'The board has columns A–E and rows 1–5, with row 5 at the top. At which coordinate should you place the backslash mirror so the laser exits at A5?',answer:'D5',hint:'The fixed mirror sends the beam upwards. A backslash mirror turns an upward beam left; trace the exit row and find where it meets the beam column.'},
  'gyul-hap':{title:'FIND THE SET',rules:'A valid set of three cards has each feature either all the same or all different: colour, shape and number.',question:'Card A: red, oval, 1. Card B: green, diamond, 2. Card C: purple, squiggle, 3. Card D: red, diamond, 3. Which three cards form a valid set?',answer:'abc',hint:'Card D shares its colour with A and its shape with B. Check the number feature as well before choosing a trio.'},
  'hexagon':{title:'HEXAGON',rules:'Memorise the 19 numbers in the hexagon for 30 seconds. When they disappear, select three positions whose hidden values add to the target total.',question:'Study the board, then select exactly three areas that make the target.',answer:'',hint:'Remember both each number and its position. Tap three hexagons; tap again to change a selection.'},
  'prison-break':{title:'THE THREE-DIGIT EXIT',rules:'The three-digit code uses no repeated digits. All clues are exact.',question:'682: one digit is correct and in the right place. 614: one digit is correct but in the wrong place. 206: two digits are correct but both in the wrong places. 738: no digit is correct. 780: one digit is correct but in the wrong place. What is the code?',answer:'042',hint:'Eliminate 7, 3 and 8 first. Then use 780 and 206 to locate 0 and 2 before resolving the final digit.'},

  'bagh-chal':{title:'BAGH CHAL — THE TRAP',rules:'In this simplified Bagh-Chal position, a tiger moves one square horizontally, vertically or diagonally. It cannot move onto a point occupied by a goat.',question:'The tiger is at C3. Goats occupy B2, B3, B4, C2, C4, D2 and D4. Which single adjacent square is still a legal move for the tiger? Enter its coordinate.',answer:'d3',hint:'List the eight adjacent points around C3. Cross out every coordinate occupied by a goat. Only one empty neighbour remains.'},
  'halloween-monster':{title:'HALLOWEEN MONSTER — THREE ROUNDS',rules:'Defeat three monsters by identifying the potion that counters each monster’s weakness. Two wrong choices end the battle.',question:'Round 1: Read the monster clue and choose the correct potion. Continue through all three rounds.',answer:'',hint:'Fire counters ice. Read the current monster’s weakness carefully, then match its effect to the potion that counters it.'},
  'cursed-grid':{title:'THE CURSED GRID',rules:'The grid contains 1–9 exactly once. Exactly one cell in every row and every column is cursed. The row and column clues give the sum of their safe cells.',question:'Grid A: 2, 9, 4. Grid B: 5, 6, 3. Grid C: 8, 1, 7. Safe row totals are A=13, B=8, C=9. Safe column totals are 1=13, 2=10, 3=7. Enter the three cursed cell coordinates in row order, for example A1B2C3.',answer:'a1b2c3',hint:'Subtract each safe row total from that row’s full total to find the cursed value in that row. Do the same for each column. The matching row and column identify each cursed cell.'},
  'zombie-virus':{title:'OUTBREAK SIMULATION',rules:'The outbreak begins with two infected people. Every infected person infects two new people each round. At the end of each round, exactly one infected person recovers. There are always enough healthy people.',question:'How many people remain infected after four complete rounds?',answer:'122',hint:'Each round follows: next infected = current infected × 3 − 1. Work through four rounds, starting at 2.'},
  'lie-detector':{title:'THE LIE DETECTOR',rules:'Exactly one statement is true and exactly two are false.',question:'A says: “B is lying.” B says: “C is lying.” C says: “A and B are both lying.” Who is telling the truth?',answer:'b',hint:'Test each person as the only truth-teller. Check whether that makes the other two statements false.'},
  'virus-game':{title:'THE FINAL OUTBREAK',rules:'Exactly two of six contestants are infected. Every statement is either true or false, and exactly three statements below are true.',question:'Exactly two contestants are infected. The infected pair sit next to each other in this line: Aster–Briar–Cedar–Dahlia–Ember–Flint. Briar is infected, and Cedar has tested clear. Which two contestants are infected?',answer:'aster briar',hint:'The pair must include Briar, must be adjacent, and cannot include Cedar. Check the person immediately before Briar.'},
  'secret-number':{title:'THE FINAL SECRET NUMBER',rules:'The answer is a whole number from 1 to 100. Exactly one of the three clues is false.',question:'The number is greater than 40. It is divisible by 7. It is less than 50. What is the number?',answer:'42',hint:'The number lies in the forties. Test the multiples of 7 in that interval against the three clues, remembering that exactly one clue is false.'},
  'scale-game':{title:'THE LAST COUNTERFEIT',rules:'Nine coins look identical. One is heavier. You have two balance-scale weighings and must identify it.',question:'Label the coins 1–9. First weigh 1, 2, 3 against 4, 5, 6; they balance. Then weigh coin 7 against coin 8; they also balance. Which coin is counterfeit?',answer:'9',hint:'A balanced weighing rules out every coin placed on either pan. Apply that deduction separately to both weighings before deciding what remains.'},
  'number-wall':{title:'THE FINAL NUMBER WALL',rules:'Each brick is the sum of the two bricks directly beneath it.',question:'The bottom row is 3, 5, 2, 4. What number is at the very top of the wall?',answer:'28',hint:'The first row above the base is 8, 7, 6. Use those three values to build the next row before finding the top.'},
  'balance-mancala':{title:'THE GRAND MANCALA',rules:'You have six pits containing 4 seeds each. On your move you choose one pit and sow its seeds anti-clockwise, skipping the opponent’s store.',question:'Your six pits are numbered 1–6 from left to right. You sow pit 6, which contains four seeds. In the anticlockwise order, the first seed enters your store. How many seeds from this move land in your store?',answer:'1',hint:'After sowing from pit 6, the route wraps around your side and skips the opponent’s store. Trace each seed’s destination in order.'},
  'gauntlet-two':{title:'THE GAUNTLET II',rules:'Three escalating stages. Clear each stage to unlock the next.',question:'Three escalating arithmetic stages. Clear each stage to unlock the next.',answer:'323',hint:'For 17 × 19, use 17 × (20 − 1). Divide before adding in stage two, and calculate each power before adding in stage three.'},
  'devils-plan-finale':{title:'THE DEVIL’S PLAN',rules:'Five final stages combining code deduction, rates, geometry and counting. Every answer is a whole number. Every answer unlocks the next.',question:'Five final trials combining code deduction, rates, geometry and probability.',answer:'2871',hint:'Use the digit sum and reversal difference for the code. Subtract the leak rate from the fill rate, use n(n−3)/2 for polygon diagonals, and count same-colour pairs.'},
  'death-room-gauntlet':{title:'THE DEATH ROOM GAUNTLET',rules:'Three consecutive trials. You must solve each stage to unlock the next. You have three attempts in total across the whole gauntlet.',question:'Three escalating logic trials. Clear each stage to unlock the next.',answer:'745',hint:'Use the reversal difference to relate the first and last digits, then apply the digit-sum and tens-digit clues.'}
 };
 const c=challenges[gameId];
 const isFinale=gameId==='devils-plan-finale';
 const [answer,setAnswer]=useState('');const [stage,setStage]=useState(()=>isFinale?loadFinaleStage().stage:0);const [tries,setTries]=useState(()=>isFinale?loadFinaleStage().tries:0);const [message,setMessage]=useState('Read the rules carefully, then submit your answer.');
 const maxTries=isFinale?FINALE_ATTEMPTS[stage]:3;
 function advance(){const next=stage+1;setStage(next);setAnswer('');if(isFinale){setTries(0);saveFinaleStage(next,0);}setMessage(`Stage ${stage+1} cleared. The next trial is unlocked.`);}
 function skip(){markFinaleSkipped();if(stage<FINALE_ATTEMPTS.length-1)advance();else onWin();}
 const gauntlet=['745','35','125']; const finalGauntlet=['323','157','59']; const finale=['2871','2','12','19','401'];
 if(hintRef&&c&&gameId!=='devils-plan-finale')hintRef.current=tier=>{const expected=gameId==='death-room-gauntlet'?gauntlet[stage]:gameId==='gauntlet-two'?finalGauntlet[stage]:gameId==='devils-plan-finale'?finale[stage]:c.answer;if(!expected)return c.hint;return tier===1?c.hint:tier===2?(expected.length>1?`Stage ${stage+1}: the answer has ${expected.length} characters and begins with ${expected[0]}. ${c.hint}`:c.hint):expected.length>2?`Stage ${stage+1}: the first two characters are ${expected.slice(0,2)}. Use the remaining clue to determine the rest.`:c.hint;};
 function submit(){
  const normal=answer.trim().toLowerCase().replace(/[^a-z0-9]/g,'');
  const expectedRaw=gameId==='death-room-gauntlet'?gauntlet[stage]:gameId==='gauntlet-two'?finalGauntlet[stage]:gameId==='devils-plan-finale'?finale[stage]:c.answer; const expected=expectedRaw.toLowerCase().replace(/[^a-z0-9]/g,'');
  if(normal===expected){
   if((gameId==='death-room-gauntlet'&&stage<2)||(gameId==='gauntlet-two'&&stage<2)||(isFinale&&stage<4)){advance();return;}
   setMessage('Correct. Trial cleared.');onWin();return;
  }
  const next=tries+1;setTries(next);if(isFinale&&next<maxTries)saveFinaleStage(stage,next);setMessage(`Not correct. Check the rule and try again. ${maxTries-next} attempt${maxTries-next===1?'':'s'} remaining.`);setAnswer('');
  if(next>=maxTries)onLose?.();
 }
 return <><div className="panel-intro"><strong>{c.title}</strong></div><p className="instruction">{c.rules}</p><div className="logic-challenge-card"><strong>{(gameId==='death-room-gauntlet'||gameId==='gauntlet-two')?`STAGE ${stage+1} OF 3`:gameId==='devils-plan-finale'?`FINAL STAGE ${stage+1} OF 5`: 'YOUR CHALLENGE'}</strong><p>{gameId==='death-room-gauntlet'?['A three-digit code has distinct digits that sum to 16. Reversing it makes it 198 smaller. The tens digit is one less than the units digit. What is the code?','Find the smallest positive integer that leaves remainders 1, 2 and 3 when divided by 2, 3 and 4 respectively, and is divisible by 5.','A cube has total surface area 150 cm². What is its volume in cm³?'][stage]:gameId==='gauntlet-two'?['What is 17 × 19?','A positive integer leaves remainders 2, 3 and 4 when divided by 5, 7 and 9 respectively. Find the smallest such integer.','What is 2 to the power of 5 plus 3 to the power of 3?'][stage]:gameId==='devils-plan-finale'?['A four-digit code has four different non-zero digits. Their sum is 18. The first digit is twice the last. Reversing the code makes a number 1,089 smaller. What is the code?','A 10 litre tank fills at 8 litres per hour but leaks 3 litres per hour. Starting empty, how many hours will it take to fill?','A regular polygon has 54 diagonals. How many sides does it have?','A bag contains 5 red, 4 blue and 3 green counters. How many different pairs of same-colour counters could be drawn?','How many whole numbers from 1 to 1000 are divisible by 3 or 5, but not divisible by 7?'][stage]:c.question}</p></div><div className="number-entry"><input value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Your answer" aria-label="Your answer" autoComplete="off" spellCheck={false}/><button className="primary-button" disabled={!answer.trim()||tries>=maxTries} onClick={submit}>SUBMIT</button></div>{isFinale&&isFinaleTester()&&<button className="subtle-button" onClick={skip}>TEST ONLY: SKIP THIS QUESTION</button>}<p className="instruction" aria-live="polite">{message}</p><p className="instruction">ATTEMPTS USED {tries}/{maxTries}{(gameId==='death-room-gauntlet'||gameId==='gauntlet-two')? ` · STAGE ${stage+1}/3`:gameId==='devils-plan-finale'? ` · FINAL STAGE ${stage+1}/5`:''}</p></>;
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
function DeductionGridGame({seed,onWin,hintRef}:{seed:number;onWin:()=>void;hintRef?:HintRef}){
 const solution=useMemo(()=>makeDeductionGrid(seed),[seed]);
 const [cells,setCells]=useState<DeductionCell[][]>(()=>Array.from({length:6},()=>Array<DeductionCell>(6).fill(0)));
 const [message,setMessage]=useState('Start with the longest clues. Mark each square filled, empty or unknown. The four region totals are extra hints.');
 const [checked,setChecked]=useState(false);
 const rowClues=useMemo(()=>solution.map(row=>deductionRuns([...row])),[solution]);
 if(hintRef)hintRef.current=tier=>{const show=(r:number)=>solution[r].map(v=>v?'■':'□').join('');const slack=(r:number)=>{const runs=rowClues[r];const sum=runs.reduce((a,b)=>a+b,0);return 6-(sum+runs.length-1);};const order=solution.map((_,r)=>r).sort((a,b)=>slack(a)-slack(b));const wrong=solution.map((_,r)=>r).find(r=>solution[r].some((v,c)=>(cells[r][c]===1)!==(v===1)));const row=wrong??order[0];
  return tier===1?`Row ${row+1} (clue ${rowClues[row].join('-')}) is the most constrained: it has only ${slack(row)} square${slack(row)===1?'':'s'} of freedom, so its longest run overlaps itself.`:tier===2?`Row ${row+1} contains ${solution[row].filter(Boolean).length} filled squares, in columns ${solution[row].map((v,c)=>v?c+1:0).filter(Boolean).join(', ')}.`:`Row ${row+1} is ${show(row)} (■ filled, □ empty). Row ${(row+1)%6+1} is ${show((row+1)%6)}.`;};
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
   {regionTotals.map((total,i)=><div key={i} style={{border:'1px solid #8c7f69',borderRadius:7,padding:'6px 2px',background:'#3d3333',textAlign:'center',fontSize:10}}><strong>REGION {['A','B','C','D'][i]}</strong><div style={{fontSize:15,fontWeight:900}}>{total}<span style={{fontSize:10,opacity:.7}}> / 9</span></div></div>)}
  </div>
  <div style={{display:'grid',gridTemplateColumns:'34px repeat(6, minmax(0,1fr))',gap:4,alignItems:'stretch',width:'100%'}}>
   <div style={{display:'grid',placeItems:'end center',fontSize:10,opacity:.65,paddingBottom:4}}>ROW</div>
   {colClues.map((clue,c)=><div key={c} style={{minHeight:42,display:'flex',flexDirection:'column',justifyContent:'flex-end',alignItems:'center',gap:1,fontSize:11,fontWeight:800,color:'#e4d8b8',lineHeight:1.1}} aria-label={`Column ${c+1}: ${clue.join(', ')}`}>{clue.map((n,i)=><span key={i}>{n}</span>)}</div>)}
   {cells.map((row,r)=><React.Fragment key={r}>
    <div style={{display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',fontSize:11,fontWeight:800,color:'#e4d8b8',lineHeight:1.15}}>{rowClues[r].map((n,i)=><span key={i}>{n}</span>)}</div>
    {row.map((value,c)=><button key={c} onClick={()=>toggle(r,c)} disabled={checked} aria-label={`Row ${r+1}, column ${c+1}: ${value===0?'unknown':value===1?'filled':'empty'}`} style={{aspectRatio:'1',minWidth:0,padding:0,borderTop:r===2?'2px solid #c4a96e':'1px solid #816d6d',borderBottom:'1px solid #816d6d',borderLeft:c===2?'2px solid #c4a96e':'1px solid #816d6d',borderRight:'1px solid #816d6d',borderRadius:3,background:value===1?'#c9c2b8':value===2?'#372f2f':'#6f5d5d',color:value===1?'#2c2525':'#e0dcd5',fontSize:14,fontWeight:900,boxShadow:value===1?'inset 0 0 0 1px #f2dcd9':'none'}}>{value===1?'●':value===2?'×':''}</button>)}
   </React.Fragment>)}
  </div>
  <div style={{display:'flex',gap:12,justifyContent:'center',flexWrap:'wrap',fontSize:11,margin:'10px 0'}}><span>● FILLED</span><span>× EMPTY</span><span>BLANK UNKNOWN</span></div>
  <div style={{display:'flex',justifyContent:'space-between',fontSize:12,margin:'10px 2px'}}><span>CLASSIFIED</span><strong>{marked}/36</strong></div>
  <div style={{height:5,borderRadius:8,background:'#3b3131',overflow:'hidden',marginBottom:12}}><div style={{height:'100%',width:`${marked/36*100}%`,background:'#c9c2b8',transition:'width .15s'}}/></div>
  <p className="instruction" aria-live="polite">{message}</p>
  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
   <button className="secondary-button" onClick={()=>{setCells(Array.from({length:6},()=>Array<DeductionCell>(6).fill(0)));setChecked(false);setMessage('Grid cleared. Start again using the row, column and region clues.');}}>CLEAR GRID</button>
   <button className="primary-button" onClick={verify} disabled={checked}>CHECK GRID</button>
  </div>
  <p className="instruction">Example: 3 · 1 means three filled squares, a gap, then one filled square. The four region totals count filled squares in each 3×3 quadrant.</p>
 </div>;
}

export function NewCampaignGame({gameId,seed,difficulty=7,active=true,onWin,onLose,onWrongGuess,hintRef}:Props) {
 if(gameId==='perfect-sequence')return <PerfectSequence seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose}/>;
 if(gameId==='impostor')return <Impostor seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose}/>;
 if(gameId==='colour-conspiracy')return <SigilSequence seed={seed} difficulty={difficulty} active={active} onWin={onWin} onLose={onLose}/>;
 if(gameId==='memory-dealer')return <MemoryDealer seed={seed} difficulty={difficulty} active={active} onWin={onWin} onLose={onLose}/>;
 if(gameId==='turning-rings')return <TurningRings seed={seed} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='feather-fall')return <FeatherFall seed={seed} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='star-trail')return <StarTrail seed={seed} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='domino-code')return <DominoCode seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose}/>;
 if(gameId==='dealers-grid')return <DealersGrid seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose}/>;
 if(gameId==='entanglement')return <Entanglement seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose}/>;
 if(gameId==='nine-mens-morris')return <MorrisGame seed={seed} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='wall-go')return <WallGoGame seed={seed} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='laying-grass')return <LayingGrassGame seed={seed} onWin={onWin} hintRef={hintRef}/>;
 if(gameId==='equation-traffic-light')return <EquationTrafficLightGame seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='hexagon')return <HexagonMemoryGame seed={seed} active={active} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='blind-gomoku')return <BlindGomokuGame seed={seed} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='montage')return <MontageGame seed={seed} active={active} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='prison-break')return <PrisonBreakGame seed={seed} onWin={onWin} onLose={onLose} onWrongGuess={onWrongGuess} hintRef={hintRef}/>;
 if(gameId==='cursed-grid')return <CursedGridGame seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='cryptogram')return <CryptogramGame seed={seed} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='zombie-virus')return <ZombieVirusGame seed={seed} active={active} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='colour-block-jam')return <ColourBlockJamGame seed={seed} active={active} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='sniper-holdem')return <SniperHoldem seed={seed} onWin={onWin} onLose={onLose}/>;
 if(['death-room-gauntlet','gauntlet-two','devils-plan-finale'].includes(gameId))return <ChapterThreeGame gameId={gameId} seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose} hintRef={hintRef}/>
 if(gameId==='knights-tour')return <KnightTour seed={seed} onWin={onWin}/>;
 if(gameId==='big-or-small')return <BigSmallGame onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='knights-route')return <KnightsRouteGame onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='gyul-hap')return <DeductionGridGame seed={seed} onWin={onWin} hintRef={hintRef}/>;
 if(gameId==='treasure-island'||gameId==='the-heist')return <TheHeist seed={seed} difficulty={difficulty} cinematic={gameId==='the-heist'} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='count-the-cubes')return <CountCubes seed={seed} difficulty={difficulty} active={active} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='devils-die')return <DevilsDie seed={seed} onWin={onWin} onLose={onLose} hintRef={hintRef} difficulty={difficulty}/>;
 if(gameId==='cooperative-puzzle')return <PentominoGame seed={seed} difficulty={difficulty} onWin={onWin} hintRef={hintRef}/>;
 if(gameId==='equation-pyramid')return <EquationPyramid seed={seed} active={active} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='magic-square-49')return <MagicSquare seed={seed} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 if(gameId==='seven-sentinels')return <SevenSentinels seed={seed} onWin={onWin} onLose={onLose} onWrongGuess={onWrongGuess} hintRef={hintRef}/>;
 if(gameId==='halloween-monster')return <HalloweenGame seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose} hintRef={hintRef}/>;
 return null;
}
