import { useMemo, useState } from 'react';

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
function CountCubes({seed,difficulty=7,onWin,onLose}:{seed:number;difficulty?:number;onWin:()=>void;onLose?:()=>void}) {
 // Chapter 2 should demand sustained visual counting, not a handful of easy additions.
 const side=difficulty>=9?6:difficulty>=7?5:4;
 const columns=side*side;
 const minHeight=difficulty>=9?2:2;
 const maxHeight=difficulty>=9?9:8;
 const heights=useMemo(()=>{const r=rngFor(seed);return Array.from({length:columns},()=>minHeight+Math.floor(r()*(maxHeight-minHeight+1)));},[seed,columns,minHeight,maxHeight]);
 const total=heights.reduce((a,b)=>a+b,0);
 const [answer,setAnswer]=useState('');
 const [tries,setTries]=useState(0);
 const maxTries=1;
 const [message,setMessage]=useState('Count every cube carefully. There are many separate stacks, and each stack has a different height.');
 function submit(){const n=Number(answer);if(!answer||!Number.isInteger(n)||tries>=maxTries)return;if(n===total){onWin();setMessage('Correct — you counted every stack.');}else{setTries(1);setMessage('Not quite. The trial is over.');onLose?.();}setAnswer('');}
 return <><p className="instruction">Count every cube in this {side} × {side} field of stacks. Each stack contains between {minHeight} and {maxHeight} cubes. Add all {columns} stack heights. You have one attempt.</p><div style={{display:'grid',gridTemplateColumns:`repeat(${side},minmax(0,1fr))`,gap:side===6?5:8,maxWidth:390,margin:'18px auto',padding:'8px',background:'rgba(120,140,125,.08)',borderRadius:12}}>{heights.map((h,i)=><div key={i} aria-label={`Stack ${i+1}: ${h} cubes`} style={{display:'flex',flexDirection:'column-reverse',alignItems:'center',justifyContent:'flex-start',minHeight:Math.max(126,maxHeight*19+28),borderBottom:'2px solid #718078',paddingBottom:4}}>{Array.from({length:h},(_,j)=><div key={j} style={{width:'min(100%, 42px)',height:side===6?15:18,flexShrink:0,marginTop:-1,background:(i+j)%2?'#91a68e':'#c4b58c',border:'1px solid #4b5c51',transform:'skewY(-8deg)',boxShadow:'2px 2px 0 #53675a'}}/>)}<small style={{marginTop:5,color:'var(--muted,#aaa)',fontSize:9}}>#{i+1}</small></div>)}</div><div className="number-entry"><input type="number" inputMode="numeric" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Total number of cubes"/><button className="primary-button" disabled={!answer||tries>=maxTries} onClick={submit}>SUBMIT</button></div><p className="instruction" aria-live="polite">{message}</p><p className="instruction">ATTEMPTS USED · {tries}/{maxTries}</p></>;
}
function CooperativePuzzle({seed,onWin}:{seed:number;onWin:()=>void}) {
 const pieces=[
  {id:'I',shape:[[0,0],[0,1],[0,2],[0,3],[0,4]],anchor:[0,0]},
  {id:'P',shape:[[0,0],[0,1],[1,0],[1,1],[2,0]],anchor:[1,0]},
  {id:'F',shape:[[0,1],[1,1],[1,2],[2,0],[2,1]],anchor:[1,1]},
  {id:'U',shape:[[0,0],[0,1],[1,1],[2,0],[2,1]],anchor:[1,3]}
 ];
 const order=useMemo(()=>{const r=rngFor(seed);return [...pieces].sort(()=>r()-.5);},[seed]);
 const [selected,setSelected]=useState<string|null>(null);
 const [placed,setPlaced]=useState<string[]>([]);
 const [message,setMessage]=useState('Select a pentomino piece, then tap the top-left anchor square where it belongs.');
 function place(cell:number){
  if(!selected){setMessage('Choose a piece first.');return;}
  const piece=pieces.find(p=>p.id===selected)!;const row=Math.floor(cell/5),col=cell%5;
  if(row!==piece.anchor[0]||col!==piece.anchor[1]){setMessage('That placement does not fit the silhouette. Try another anchor square.');return;}
  const next=[...placed,selected];setPlaced(next);setSelected(null);
  if(next.length===4){onWin();setMessage('All four pentominoes fit the target silhouette.');}
  else setMessage(`Piece ${selected} placed. Choose another piece.`);
 }
 return <><p className="instruction">Fit all four five-square pieces into the 4 × 5 silhouette without rotating them. Select a piece, then tap the square at the top-left of its placement.</p><div style={{display:'grid',gridTemplateColumns:'repeat(5,minmax(0,1fr))',gap:4,maxWidth:360,margin:'18px auto'}}>{Array.from({length:20},(_,i)=>{const r=Math.floor(i/5),c=i%5;const owner=pieces.find(p=>placed.includes(p.id)&&p.shape.some(([y,x])=>y+p.anchor[0]===r&&x+p.anchor[1]===c));return <button key={i} onClick={()=>place(i)} disabled={!!owner} aria-label={`Row ${r+1}, column ${c+1}`} style={{aspectRatio:'1',borderRadius:5,border:'1px solid #819087',background:owner?'#91a68e':'#34463d',color:'#fff',fontWeight:700}}>{owner?owner.id:''}</button>;})}</div><div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:8,maxWidth:380,margin:'auto'}}>{order.map(piece=><button key={piece.id} className="secondary-button" disabled={placed.includes(piece.id)} onClick={()=>{setSelected(piece.id);setMessage(`Piece ${piece.id} selected. Tap its correct anchor square on the board.`);}} style={{padding:10,border:selected===piece.id?'2px solid #d4bd83':undefined}}><strong>PIECE {piece.id}</strong><div style={{display:'grid',gridTemplateColumns:'repeat(5,10px)',gap:2,justifyContent:'center',marginTop:6}}>{Array.from({length:15},(_,i)=>{const r=Math.floor(i/5),col=i%5;return <span key={i} style={{width:10,height:10,borderRadius:2,background:piece.shape.some(([y,x])=>y===r&&x===col)?'#b7c5ad':'transparent'}}/>;})}</div></button>)}</div><p className="instruction" aria-live="polite">{message}</p><p className="instruction">{placed.length}/4 pieces placed</p></>;
}
function EquationPyramid({seed,onWin}:{seed:number;onWin:()=>void}) {
 const vals=useMemo(()=>{const r=rngFor(seed);const b=Array.from({length:4},()=>2+Math.floor(r()*8));const rows=[b];while(rows[rows.length-1].length>1){const prev=rows[rows.length-1];rows.push(prev.slice(0,-1).map((v,i)=>v+prev[i+1]));}return rows;},[seed]);
 const blanks=[{r:0,c:1},{r:0,c:3}];const [answers,setAnswers]=useState(['','']);const [tries,setTries]=useState(0);const [message,setMessage]=useState('Every brick is the sum of the two bricks directly beneath it.');
 function submit(){if(answers.some(x=>x===''))return;const ok=answers.every((v,i)=>Number(v)===vals[0][blanks[i].c]);if(ok){onWin();setMessage('Both missing bricks are correct.');}else{setTries(t=>t+1);setMessage('Not quite. Check the two supporting bricks and work upwards.');}setAnswers(['','']);}
 return <><p className="instruction">Each brick equals the sum of the two bricks directly beneath it. Find the two missing numbers in the bottom row.</p><div style={{display:'flex',flexDirection:'column',alignItems:'center',gap:7,margin:'20px auto'}}>{[...vals].reverse().map((row,ri)=>{const actualRow=3-ri;return <div key={ri} style={{display:'flex',gap:6}}>{row.map((v,c)=>{const blank=actualRow===0&&blanks.some(b=>b.c===c);return <div key={c} style={{width:54,height:43,display:'grid',placeItems:'center',border:'1px solid #829184',borderRadius:6,background:blank?'#263b32':'#a6b39e',color:blank?'#fff':'#18251d',fontWeight:800}}>{blank?'?':v}</div>;})}</div>;})}</div><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>{blanks.map((_,i)=><input key={i} type="number" inputMode="numeric" value={answers[i]} onChange={e=>setAnswers(a=>a.map((v,j)=>j===i?e.target.value:v))} placeholder={`Missing ${i+1}`}/>)}</div><button className="primary-button full" disabled={answers.some(x=>x==='')} onClick={submit}>CHECK PYRAMID</button><p className="instruction" aria-live="polite">{message} · CHECKS USED {tries}</p></>;
}
function MagicSquare({seed,onWin}:{seed:number;onWin:()=>void}) {
 const grid=useMemo(()=>{const n=7,a=Array.from({length:n},()=>Array(n).fill(0));let r=0,c=Math.floor(n/2);for(let k=1;k<=n*n;k++){a[r][c]=k;const nr=(r-1+n)%n,nc=(c+1)%n;if(a[nr][nc])r=(r+1)%n;else{r=nr;c=nc;}}return a.flat();},[]);
 const hidden=useMemo(()=>{const r=rngFor(seed);const s=new Set<number>();while(s.size<8)s.add(Math.floor(r()*49));return [...s];},[seed]);
 const [answers,setAnswers]=useState<Record<number,string>>({});const [message,setMessage]=useState('Complete the eight missing numbers. Every row, column and long diagonal totals 175.');
 function submit(){if(hidden.some(i=>answers[i]===undefined||answers[i]===''))return;const ok=hidden.every(i=>Number(answers[i])===grid[i]);if(ok){onWin();setMessage('Perfect — every missing number is correct.');}else setMessage('Not quite. Check the row and column totals, then try again.');}
 return <><p className="instruction">Fill the eight missing cells in this 7 × 7 magic square. Each row and column totals 175; the two main diagonals do too. Use each number from 1 to 49 once.</p><div style={{display:'grid',gridTemplateColumns:'repeat(7,minmax(0,1fr))',gap:3,maxWidth:420,margin:'16px auto'}}>{grid.map((v,i)=>hidden.includes(i)?<input key={i} aria-label={`Row ${Math.floor(i/7)+1}, column ${i%7+1}`} inputMode="numeric" type="number" value={answers[i]||''} onChange={e=>setAnswers(a=>({...a,[i]:e.target.value}))} style={{minWidth:0,width:'100%',aspectRatio:'1',padding:0,textAlign:'center',borderRadius:4}}/>:<div key={i} style={{display:'grid',placeItems:'center',aspectRatio:'1',background:'#9eae9a',color:'#17231b',borderRadius:4,fontWeight:700,fontSize:13}}>{v}</div>)}</div><button className="primary-button full" disabled={hidden.some(i=>!answers[i])} onClick={submit}>CHECK MAGIC SQUARE</button><p className="instruction" aria-live="polite">{message}</p></>;
}
export function NewCampaignGame({gameId,seed,difficulty=7,onWin,onLose}:Props) {
 if(gameId==='knights-tour')return <KnightTour seed={seed} onWin={onWin}/>;
 if(gameId==='count-the-cubes')return <CountCubes seed={seed} difficulty={difficulty} onWin={onWin} onLose={onLose}/>;
 if(gameId==='cooperative-puzzle')return <CooperativePuzzle seed={seed} onWin={onWin}/>;
 if(gameId==='equation-pyramid')return <EquationPyramid seed={seed} onWin={onWin}/>;
 if(gameId==='magic-square-49')return <MagicSquare seed={seed} onWin={onWin}/>;
 return null;
}
