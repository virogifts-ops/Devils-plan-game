import React, { useMemo, useState, useEffect } from 'react';

type Props={seed:number;difficulty?:number;active?:boolean;onWin:()=>void;onLose?:()=>void};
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
 const puzzle=useMemo(()=>{const r=rng(seed),shape=['◆','●','▲','■'][Math.floor(r()*4)],colour=['#d9aa4c','#6fa7c5','#bd7180','#8db77a'][Math.floor(r()*4)],odd=Math.floor(r()*6);const cards=Array.from({length:6},(_,i)=>i===odd?{shape:['◆','●','▲','■'].filter(s=>s!==shape)[Math.floor(r()*3)],colour,number:1+Math.floor(r()*4)}:{shape,colour,number:3});return{cards,odd};},[seed]);
 const data=puzzle.cards,odd=puzzle.odd;const [picked,setPicked]=useState<number|null>(null),[message,setMessage]=useState('Five cards share a hidden pattern. Find the one impostor.');
 const [tries,setTries]=useState(0);
 const choose=(i:number)=>{if(picked!==null)return;setPicked(i);if(i===odd){setMessage('Impostor exposed. You spotted the odd card.');onWin();}else{const n=tries+1;setTries(n);setMessage('That card belongs. Look for the one with a different symbol.');if(n>=3)onLose?.();else setPicked(null);}};
 return <div style={shell}><div style={{...grid,gridTemplateColumns:'repeat(3,minmax(0,1fr))'}}>{data.map((x,i)=><button key={i} onClick={()=>choose(i)} style={{...tile,minHeight:92,display:'grid',placeItems:'center',gap:2}}><span style={{fontSize:30,color:x.colour}}>{x.shape}</span><small style={{fontSize:10,letterSpacing:2}}>CARD {i+1}</small></button>)}</div><Status>{message} · {Math.max(0,3-tries)} wrong choices remaining</Status></div>;
}

export function SigilSequence({seed,onWin,onLose}:Props){
 const puzzle=useMemo(()=>{const r=rng(seed);const out:number[]=[];while(out.length<5){const next=Math.floor(r()*16);if(next!==out[out.length-1])out.push(next);}const palette=['#ef6461','#f2bd4b','#54b8e8','#9b78df','#65c98a'];return{sequence:out,colours:palette};},[seed]);
 const {sequence,colours}=puzzle;
 const [phase,setPhase]=useState<'ready'|'show'|'input'|'done'>('ready');
 const [lit,setLit]=useState(-1),[litColour,setLitColour]=useState('#f6d879'),[step,setStep]=useState(0),[message,setMessage]=useState('Watch the five sigils and remember their colours and positions. You will need to repeat the sequence backwards.');
 useEffect(()=>{if(phase!=='show')return;const timers:number[]=[];sequence.forEach((cell,i)=>{timers.push(window.setTimeout(()=>{setLit(cell);setLitColour(colours[i]);},650+i*850));timers.push(window.setTimeout(()=>setLit(-1),1150+i*850));});timers.push(window.setTimeout(()=>{setLit(-1);setPhase('input');setMessage('Now repeat the sequence in REVERSE order.');},650+sequence.length*850));return()=>timers.forEach(window.clearTimeout);},[phase,sequence,colours]);
 const tap=(cell:number)=>{if(phase!=='input')return;const expectedIndex=sequence.length-1-step;if(cell!==sequence[expectedIndex]){setPhase('done');setMessage('Incorrect reverse sequence. The sigils fade.');onLose?.();return;}setLitColour(colours[expectedIndex]);setLit(cell);window.setTimeout(()=>setLit(-1),180);const next=step+1;setStep(next);if(next===sequence.length){setPhase('done');setMessage('All five sigils recalled in reverse.');onWin();}};
 return <div style={shell}><div style={{textAlign:'center',color:'#f3d88b',fontWeight:900,letterSpacing:1}}>{phase==='ready'?'THE SIGIL SEQUENCE':phase==='show'?'WATCH CAREFULLY…':phase==='input'?'REPEAT IN REVERSE':'SEQUENCE COMPLETE'}</div><div style={{...grid,maxWidth:390,margin:'0 auto',width:'100%'}}>{Array.from({length:16},(_,i)=><button key={i} disabled={phase!=='input'} onClick={()=>tap(i)} aria-label={`Sigil ${i+1}`} style={{...tile,minHeight:66,background:lit===i?litColour:'linear-gradient(145deg,#27352f,#111a17)',color:lit===i?'#21190d':'#f5e8bd',borderColor:lit===i?litColour:'#9c895d',boxShadow:lit===i?`0 0 22px ${litColour}aa`:'none',fontSize:25,transition:'background .12s,box-shadow .12s'}}>{['✦','✧','✥','✣'][i%4]}</button>)}</div>{phase==='ready'&&<button style={button} onClick={()=>{setStep(0);setPhase('show');setMessage('Watch the five sigils and their different colours.');}}>SHOW FIVE SIGILS</button>}<Status>{phase==='input'?`REVERSE SEQUENCE · ${step}/5`:message}</Status></div>;
}
export function MemoryDealer({seed,onWin,onLose,active=true}:Props){
 const suits=['♠','♥','♦','♣'];
 const rankLabel=(rank:number)=>rank===14?'Ace':rank===13?'King':rank===12?'Queen':rank===11?'Jack':String(rank);
 const cards=useMemo(()=>{const r=rng(seed);const deck=shuffle(suits.flatMap(suit=>Array.from({length:13},(_,i)=>({id:i+'-'+suit,rank:i+2,suit}))),r);return deck.slice(0,12);},[seed]);
 const challenge=useMemo(()=>{
  const options:{label:string;pairs:number[][]}[]=[];
  for(const rank of Array.from(new Set(cards.map(c=>c.rank)))){
   const matches=cards.map((c,i)=>c.rank===rank?i:-1).filter(i=>i>=0);
   if(matches.length>=2)options.push({label:`FIND TWO ${rankLabel(rank).toUpperCase()}S`,pairs:matches.flatMap((a,i)=>matches.slice(i+1).map(b=>[a,b]))});
  }
  for(const suit of suits){
   const matches=cards.map((c,i)=>c.suit===suit?i:-1).filter(i=>i>=0);
   if(matches.length>=2)options.push({label:`FIND TWO ${suit} CARDS`,pairs:matches.flatMap((a,i)=>matches.slice(i+1).map(b=>[a,b]))});
  }
  for(const rank of Array.from(new Set(cards.map(c=>c.rank)))){
   for(const suit of suits){
    const rankCards=cards.map((c,i)=>c.rank===rank?i:-1).filter(i=>i>=0);
    const suitCards=cards.map((c,i)=>c.suit===suit?i:-1).filter(i=>i>=0);
    const pairs=rankCards.flatMap(a=>suitCards.filter(b=>a!==b).map(b=>[a,b]));
    if(pairs.length)options.push({label:`FIND ONE ${rankLabel(rank).toUpperCase()} AND ONE ${suit}`,pairs});
   }
  }
  return options[Math.floor(rng(seed+7919)()*options.length)];
 },[cards,seed]);
 const [revealed,setRevealed]=useState(true),[selected,setSelected]=useState<number[]>([]),[seconds,setSeconds]=useState(8),[message,setMessage]=useState('Memorise the cards.');
 useEffect(()=>{if(!revealed||!active)return;const t=window.setInterval(()=>{if(document.visibilityState==='hidden')return;setSeconds(s=>{if(s<=1){window.clearInterval(t);setRevealed(false);setMessage(challenge.label+'.');return 0;}return s-1;});},1000);return()=>window.clearInterval(t);},[revealed,challenge.label,active]);
 const tap=(i:number)=>{if(revealed||selected.includes(i)||selected.length===2)return;const next=[...selected,i];setSelected(next);if(next.length===2){const key=[...next].sort((a,b)=>a-b).join(',');const correct=challenge.pairs.some(pair=>[...pair].sort((a,b)=>a-b).join(',')===key);if(correct){setMessage('Correct. You found the requested cards.');onWin();}else{setMessage('That selection is incorrect.');onLose?.();}}};
 const red=(s:string)=>s==='♥'||s==='♦';
 return <div style={shell}><div style={{textAlign:'center',color:'#f3d88b',fontWeight:900}}>{revealed?'MEMORISE THE CARDS · '+seconds+'s':challenge.label}</div><div style={{...grid,gridTemplateColumns:'repeat(4,minmax(0,1fr))'}}>{cards.map((c,i)=><button key={c.id} disabled={revealed||selected.length===2||selected.includes(i)} onClick={()=>tap(i)} style={{...tile,minHeight:92,borderRadius:9,background:revealed?'linear-gradient(145deg,#fffdf5,#e5dfce)':selected.includes(i)?'#285b3b':'linear-gradient(145deg,#183d31,#0c1b16)',color:revealed?(red(c.suit)?'#b52b35':'#17231e'):'#f5e8bd',border:'2px solid #c8ad70',position:'relative',fontFamily:'Georgia,serif',fontSize:22}}>{revealed?<><span style={{position:'absolute',top:4,left:7,fontSize:14,lineHeight:1}}>{c.rank===14?'A':c.rank===13?'K':c.rank===12?'Q':c.rank===11?'J':c.rank}</span><span style={{fontSize:31}}>{c.suit}</span><span style={{position:'absolute',bottom:3,right:7,fontSize:14,transform:'rotate(180deg)'}}>{c.rank===14?'A':c.rank===13?'K':c.rank===12?'Q':c.rank===11?'J':c.rank}</span></>:selected.includes(i)?'✓':'🂠'}</button>)}</div><Status>{message} · {selected.length}/2 selected</Status></div>;
}
export function DominoCode({seed,onWin,onLose}:Props){
 const puzzle=useMemo(()=>{const r=rng(seed);const route=[1+Math.floor(r()*6)];while(route.length<10){let n=1+Math.floor(r()*6);while(n===route[route.length-1])n=1+Math.floor(r()*6);route.push(n);}const tiles=route.slice(0,9).map((a,i)=>({id:i,a,b:route[i+1],start:i===0}));return shuffle(tiles.map(t=>t.start?t:(r()<0.5?{...t,a:t.b,b:t.a}:t)),r);},[seed]);
 const [placed,setPlaced]=useState<number[]>([]),[rotated,setRotated]=useState<number[]>([]),[message,setMessage]=useState('Start with the marked first domino, then connect all nine tiles. Rotate each tile when its matching number faces the wrong way.'),[wrong,setWrong]=useState(0);
 const oriented=(i:number)=>rotated.includes(i)?[puzzle[i].b,puzzle[i].a]:[puzzle[i].a,puzzle[i].b];
 const end=placed.length?oriented(placed[placed.length-1])[1]:null;
 const pips=(n:number)=>{const positions:Record<number,number[]>={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};return <span style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gridTemplateRows:'repeat(3,1fr)',gap:1,width:34,height:34}}>{Array.from({length:9},(_,i)=><i key={i} style={{borderRadius:'50%',background:positions[n]?.includes(i)?'#1c1b18':'transparent',width:7,height:7,alignSelf:'center',justifySelf:'center'}}/>)}</span>};
 const place=(i:number)=>{if(placed.includes(i))return;if(placed.length===0&&!puzzle[i].start){setMessage('Begin with the domino marked FIRST.');return;}const d=oriented(i);if(end===null||d[0]===end){const next=[...placed,i];setPlaced(next);if(next.length===9){setMessage('The full domino chain is complete.');onWin();}}else if(d[1]===end){setMessage('The matching number is on the other half. Rotate this domino first.');}else{const n=wrong+1;setWrong(n);setMessage('No matching end. The open end is '+end+'.');if(n>=4)onLose?.();}};
 return <div style={shell}><div style={{textAlign:'center',color:'#f3d88b',fontWeight:900}}>DOMINO TABLE · {placed.length}/9 CONNECTED</div><div style={{display:'flex',justifyContent:'center',gap:5,flexWrap:'wrap',minHeight:62,alignItems:'center',padding:8,background:'#101a15',border:'1px solid #8d7748',borderRadius:12}}>{placed.map(i=>{const d=oriented(i);return <span key={i} style={{display:'inline-flex',alignItems:'center',background:'#f3ead1',color:'#171714',borderRadius:6,padding:'4px 5px',border:'2px solid #c5a96c',boxShadow:'0 2px 5px #0008'}}>{pips(d[0])}<i style={{width:2,height:34,background:'#6d6046'}}/>{pips(d[1])}</span>})}</div><div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:8}}>{puzzle.map((d,i)=>{const v=oriented(i);return <div key={d.id} style={{display:'grid',gap:3,opacity:placed.includes(i)?.35:1}}><button disabled={placed.includes(i)} onClick={()=>place(i)} style={{...tile,minHeight:60,display:'flex',alignItems:'center',justifyContent:'center',gap:4,background:'linear-gradient(145deg,#f4ebd3,#d8c9a4)',color:'#171714',border:'2px solid #b79b60',borderRadius:7}}>{pips(v[0])}<i style={{width:2,height:35,background:'#74674e'}}/>{pips(v[1])}</button><button disabled={placed.includes(i)||d.start} onClick={()=>setRotated(v=>v.includes(i)?v.filter(x=>x!==i):[...v,i])} style={{...button,padding:'5px 2px',fontSize:10}}>{d.start?'FIRST · FIXED':'ROTATE ↻'}</button></div>})}</div><Status>{message} · {4-wrong} mistakes left</Status><button style={button} onClick={()=>{setPlaced([]);setRotated([]);setWrong(0);setMessage('Chain reset. Start with FIRST, then match the touching pips.');}}>RESET CHAIN</button></div>;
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
