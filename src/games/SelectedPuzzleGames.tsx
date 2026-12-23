import React, { useMemo, useState, useEffect } from 'react';

type Props={seed:number;difficulty?:number;onWin:()=>void;onLose?:()=>void};
const rng=(seed:number)=>{let x=seed>>>0;return()=>{x=(x+0x6D2B79F5)|0;let t=Math.imul(x^(x>>>15),1|x);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296;}};
const shuffle=<T,>(items:T[],random:()=>number)=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const shell:React.CSSProperties={display:'grid',gap:12,width:'100%',maxWidth:620,margin:'0 auto'};
const grid:React.CSSProperties={display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:8};
const tile:React.CSSProperties={minHeight:58,border:'1px solid #9c895d',borderRadius:12,background:'linear-gradient(145deg,#27352f,#111a17)',color:'#f5e8bd',fontWeight:900,fontSize:20,cursor:'pointer'};
const button:React.CSSProperties={border:'1px solid #b99b59',borderRadius:10,padding:'11px 14px',background:'#25352c',color:'#f6e8bd',fontWeight:900,cursor:'pointer'};
const note:React.CSSProperties={color:'#d8d0b9',fontSize:13,lineHeight:1.5,textAlign:'center'};
function Status({children}:{children:React.ReactNode}){return <p aria-live="polite" style={{...note,minHeight:22}}>{children}</p>}

export function PerfectSequence({seed,onWin,onLose}:Props){
 const cards=useMemo(()=>{const r=rng(seed);return shuffle([1,2,3,4,5,6,7,8],r);},[seed]);
 const [chosen,setChosen]=useState<number[]>([]),[wrong,setWrong]=useState(0),[message,setMessage]=useState('Tap the cards in ascending order, from the smallest to the largest.');
 const tap=(n:number)=>{if(chosen.includes(n)||chosen.length===8)return;const expected=chosen.length+1;if(n!==expected){const next=wrong+1;setWrong(next);setMessage('Not quite. Find the next smallest card.');if(next>=3)onLose?.();return;}const next=[...chosen,n];setChosen(next);setMessage(next.length===8?'Perfect sequence completed.':'Correct. Find the next number.');if(next.length===8)onWin();};
 return <div style={shell}><div style={grid}>{cards.map((n,i)=><button key={i} style={{...tile,background:chosen.includes(n)?'linear-gradient(145deg,#27633e,#183d2a)':tile.background,opacity:chosen.includes(n)?.55:1}} onClick={()=>tap(n)} disabled={chosen.includes(n)}>{n}</button>)}</div><Status>{message} · {chosen.length}/8 in order · {3-wrong} mistakes left</Status></div>;
}

export function Impostor({seed,onWin,onLose}:Props){
 const data=useMemo(()=>{const r=rng(seed),shape=['◆','●','▲','■'][Math.floor(r()*4)],colour=['#d9aa4c','#6fa7c5','#bd7180','#8db77a'][Math.floor(r()*4)],odd=Math.floor(r()*6);return Array.from({length:6},(_,i)=>i===odd?{shape:['◆','●','▲','■'].filter(s=>s!==shape)[Math.floor(r()*3)],colour,number:1+Math.floor(r()*4)}:{shape,colour,number:1+Math.floor(r()*4)}).map((x,i)=>({...x,number:i===odd?x.number:3}));},[seed]);
 const odd=data.findIndex((x,i)=>data.some((y,j)=>j!==i&&y.shape!==x.shape));const [picked,setPicked]=useState<number|null>(null),[message,setMessage]=useState('Five cards share a hidden pattern. Find the one impostor.');
 const [tries,setTries]=useState(0);
 const choose=(i:number)=>{if(picked!==null)return;setPicked(i);if(i===odd){setMessage('Impostor exposed. You spotted the odd card.');onWin();}else{const n=tries+1;setTries(n);setMessage('That card belongs. Look for the one with a different symbol.');if(n>=2)onLose?.();else setPicked(null);}};
 return <div style={shell}><div style={{...grid,gridTemplateColumns:'repeat(3,minmax(0,1fr))'}}>{data.map((x,i)=><button key={i} onClick={()=>choose(i)} style={{...tile,minHeight:92,display:'grid',placeItems:'center',gap:2}}><span style={{fontSize:30,color:x.colour}}>{x.shape}</span><small style={{fontSize:10,letterSpacing:2}}>CARD {i+1}</small></button>)}</div><Status>{message} · {Math.max(0,2-tries)} wrong choices remaining</Status></div>;
}

export function ColourConspiracy({seed,onWin,onLose}:Props){
 const puzzle=useMemo(()=>{const r=rng(seed),symbols=shuffle(['◆','●','▲','■'],r);const offset=Math.floor(r()*4);const answer=Array.from({length:4},(_,row)=>Array.from({length:4},(_,col)=>symbols[(col+row+offset)%4]));const cells=answer.map(row=>row.map((v)=>({value:v,locked:r()>.52})));return{answer,cells};},[seed]);
 const [cells,setCells]=useState(()=>puzzle.cells.map(row=>row.map(c=>c.locked?c.value:''))),[active,setActive]=useState<number|null>(null),[checks,setChecks]=useState(0),[message,setMessage]=useState('Each row and column must contain ◆ ● ▲ ■ exactly once. Fill every empty square.');
 const symbols=['◆','●','▲','■'];
 const choose=(symbol:string)=>{if(active===null)return;const next=cells.map(row=>[...row]);next[Math.floor(active/4)][active%4]=symbol;setCells(next);setActive(null);};
 const check=()=>{const n=checks+1;setChecks(n);const good=cells.every((row,r)=>row.every((v,c)=>v===puzzle.answer[r][c]));if(good){setMessage('Every row and column is balanced.');onWin();}else{setMessage('The pattern is not quite right. Check for repeated symbols in each row and column.');if(n>=3)onLose?.();}};
 return <div style={shell}><div style={grid}>{cells.flatMap((row,r)=>row.map((v,c)=>{const i=r*4+c,locked=puzzle.cells[r][c].locked;return <button key={i} disabled={locked} onClick={()=>setActive(i)} style={{...tile,minHeight:58,background:active===i?'#6a5125':locked?'#304b3c':'#17231e',borderColor:active===i?'#f4d27c':'#9c895d'}}>{v||'＋'}</button>}))}</div><div style={{display:'flex',justifyContent:'center',gap:8,flexWrap:'wrap'}}>{symbols.map(s=><button key={s} style={button} onClick={()=>choose(s)}>{s}</button>)}<button style={button} onClick={()=>{if(active!==null){const n=cells.map(row=>[...row]);n[Math.floor(active/4)][active%4]='';setCells(n);}}}>ERASE</button></div><button style={button} onClick={check}>CHECK GRID</button><Status>{message} · {3-checks} checks left</Status></div>;
}

export function MemoryDealer({seed,onWin,onLose}:Props){
 const cards=useMemo(()=>{const r=rng(seed),target=Math.floor(r()*4);return shuffle(Array.from({length:12},(_,i)=>({id:i,face:i%4===target?'★':['◆','●','▲','■'][i%4]})),r);},[seed]);
 const [revealed,setRevealed]=useState(true),[selected,setSelected]=useState<number[]>([]),[seconds,setSeconds]=useState(6),[message,setMessage]=useState('Memorise the four star cards. They will turn face down shortly.');
 useEffect(()=>{if(!revealed)return;const t=window.setInterval(()=>setSeconds(s=>{if(s<=1){window.clearInterval(t);setRevealed(false);setMessage('Now select the four cards that showed a star.');return 0;}return s-1;}),1000);return()=>window.clearInterval(t);},[revealed]);
 const tap=(i:number)=>{if(revealed||selected.includes(i)||selected.length===4)return;const next=[...selected,i];setSelected(next);if(next.length===4){const correct=next.every(n=>cards[n].face==='★');if(correct){setMessage('All four stars remembered.');onWin();}else{setMessage('Those were not all star cards.');onLose?.();}}};
 return <div style={shell}><div style={{textAlign:'center',color:'#f3d88b',fontWeight:900}}>{revealed?'MEMORISE · '+seconds+'s':'FIND THE FOUR STARS'} </div><div style={{...grid,gridTemplateColumns:'repeat(4,minmax(0,1fr))'}}>{cards.map((c,i)=><button key={c.id} style={{...tile,minHeight:66,background:selected.includes(i)?'#285b3b':revealed?'#5a4525':'#17231e'}} disabled={revealed||selected.includes(i)} onClick={()=>tap(i)}>{revealed?c.face:selected.includes(i)?'✓':'?'}</button>)}</div><Status>{message} · {selected.length}/4 selected</Status></div>;
}

export function DominoCode({seed,onWin,onLose}:Props){
 const puzzle=useMemo(()=>{const r=rng(seed),chain=Array.from({length:6},(_,i)=>[i+1,((i+1)%6)+1]);return shuffle(chain.map((v)=>r()>.5?[...v].reverse():v),r);},[seed]);
 const [placed,setPlaced]=useState<number[]>([]),[message,setMessage]=useState('Build one unbroken domino chain. The touching ends must show the same number.');
 const [wrong,setWrong]=useState(0);
 const end=placed.length? puzzle[placed[placed.length-1]][1]:null;
 const tap=(i:number)=>{if(placed.includes(i))return;const d=puzzle[i];if(placed.length===0){setPlaced([i]);return;}if(d[0]===end||d[1]===end){const next=[...placed,i];setPlaced(next);if(next.length===6){setMessage('The domino chain is complete.');onWin();}}else{const n=wrong+1;setWrong(n);setMessage('Those ends do not match. Try a domino with '+end+'.');if(n>=3)onLose?.();}};
 return <div style={shell}><div style={{display:'flex',justifyContent:'center',gap:5,flexWrap:'wrap',minHeight:54,alignItems:'center'}}>{placed.map(i=><span key={i} style={{...tile,display:'inline-flex',alignItems:'center',padding:'8px 10px',minHeight:38}}>{puzzle[i].join(' | ')}</span>)}</div><div style={{...grid,gridTemplateColumns:'repeat(3,minmax(0,1fr))'}}>{puzzle.map((d,i)=><button key={i} disabled={placed.includes(i)} onClick={()=>tap(i)} style={{...tile,opacity:placed.includes(i)?.25:1}}>{d[0]} : {d[1]}</button>)}</div><Status>{message} · {placed.length}/6 dominoes placed · {3-wrong} mistakes left</Status><button style={button} onClick={()=>{setPlaced([]);setWrong(0);setMessage('Chain reset. Start with any domino.');}}>RESET CHAIN</button></div>;
}

export function DealersGrid({seed,onWin,onLose}:Props){
 const puzzle=useMemo(()=>{const r=rng(seed),nums=shuffle([1,2,3,4,5,6,7,8,9],r),hide=shuffle([1,2,3,4,5,6,7,8,9].map((_,i)=>i),r).slice(0,4);return{nums,hide};},[seed]);
 const [values,setValues]=useState<Record<number,number>>({}),[active,setActive]=useState<number|null>(null),[checks,setChecks]=useState(0),[message,setMessage]=useState('Place each card from 1 to 9 once. Every row and column must match its target total.');
 const rowTargets=[puzzle.nums[0]+puzzle.nums[1]+puzzle.nums[2],puzzle.nums[3]+puzzle.nums[4]+puzzle.nums[5],puzzle.nums[6]+puzzle.nums[7]+puzzle.nums[8]];
 const colTargets=[0,1,2].map(c=>puzzle.nums[c]+puzzle.nums[c+3]+puzzle.nums[c+6]);
 const place=(n:number)=>{if(active===null)return;setValues(v=>({...v,[active]:n}));setActive(null);};
 const check=()=>{const complete=puzzle.hide.every(i=>values[i]!==undefined);const all=[...puzzle.nums];puzzle.hide.forEach(i=>{all[i]=values[i]||0;});const good=complete&&all.every((v,i)=>v===puzzle.nums[i])&&new Set(all).size===9;if(good){setMessage('The dealer’s grid is correct.');onWin();}else{const n=checks+1;setChecks(n);setMessage('Not yet. Check the row and column totals, and use each card once.');if(n>=3)onLose?.();}};
 return <div style={shell}><div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:7}}>{puzzle.nums.map((n,i)=><button key={i} onClick={()=>puzzle.hide.includes(i)&&setActive(i)} disabled={!puzzle.hide.includes(i)} style={{...tile,minHeight:62,background:active===i?'#705324':puzzle.hide.includes(i)?(values[i]?'#285b3b':'#17231e'):'#34473b'}}>{puzzle.hide.includes(i)?values[i]||'＋':n}</button>)}</div><div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:6}}>{rowTargets.map((n,i)=><small key={'r'+i} style={note}>ROW {i+1}: {n}</small>)}{colTargets.map((n,i)=><small key={'c'+i} style={note}>COL {i+1}: {n}</small>)}</div><div style={{display:'flex',gap:6,justifyContent:'center',flexWrap:'wrap'}}>{[1,2,3,4,5,6,7,8,9].map(n=><button key={n} style={{...button,padding:'8px 12px'}} onClick={()=>place(n)}>{n}</button>)}</div><button style={button} onClick={check}>CHECK GRID</button><Status>{message} · {3-checks} checks left</Status></div>;
}

export function Entanglement({seed,onWin,onLose}:Props){
 const target=['A','B','C','D','E','F'];
 const start=useMemo(()=>shuffle(target,rng(seed)),[seed]);
 const [slots,setSlots]=useState(start),[selected,setSelected]=useState<number|null>(null),[moves,setMoves]=useState(0),[message,setMessage]=useState('Untangle the six links. Select one letter, then select the slot where it belongs. Put the links in A–F order.');
 const tap=(i:number)=>{if(selected===null){setSelected(i);return;}if(selected===i){setSelected(null);return;}const next=[...slots];[next[selected],next[i]]=[next[i],next[selected]];setSlots(next);setSelected(null);const n=moves+1;setMoves(n);if(next.every((v,j)=>v===target[j])){setMessage('All six links are untangled.');onWin();}else if(n>=18){setMessage('The links are still tangled. The move limit has been reached.');onLose?.();}};
 return <div style={shell}><div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:10}}>{slots.map((v,i)=><button key={i} onClick={()=>tap(i)} style={{...tile,minHeight:88,borderRadius:'50%',borderWidth:selected===i?4:1,borderColor:selected===i?'#f5d57b':'#9c895d',background:selected===i?'#735522':'#1d3028',fontSize:27}}>{v}</button>)}</div><Status>{message} · {moves}/18 swaps</Status><button style={button} onClick={()=>{setSlots(start);setSelected(null);setMoves(0);setMessage('Links reset. Select a link, then its destination slot.');}}>RESET LINKS</button></div>;
}
