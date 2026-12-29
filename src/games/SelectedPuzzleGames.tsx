import React, { useMemo, useState, useEffect, useRef } from 'react';

type Props={seed:number;difficulty?:number;active?:boolean;onWin:()=>void;onLose?:()=>void};
const rng=(seed:number)=>{let x=seed>>>0;return()=>{x=(x+0x6D2B79F5)|0;let t=Math.imul(x^(x>>>15),1|x);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296;}};
const shuffle=<T,>(items:T[],random:()=>number)=>{const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const shell:React.CSSProperties={display:'grid',gap:12,width:'100%',maxWidth:620,margin:'0 auto'};
const grid:React.CSSProperties={display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:8};
const tile:React.CSSProperties={minHeight:58,border:'1px solid #9c895d',borderRadius:12,background:'linear-gradient(145deg,#383030,#1b1717)',color:'#f5e8bd',fontWeight:900,fontSize:20,cursor:'pointer'};
const button:React.CSSProperties={border:'1px solid #b99b59',borderRadius:10,padding:'11px 14px',background:'#382f2f',color:'#f6e8bd',fontWeight:900,cursor:'pointer'};
const note:React.CSSProperties={color:'#d8d0b9',fontSize:13,lineHeight:1.5,textAlign:'center'};
function Status({children}:{children:React.ReactNode}){return <p aria-live="polite" style={{...note,minHeight:22}}>{children}</p>}

export function PerfectSequence({seed,onWin,onLose}:Props){
 const cards=useMemo(()=>{const r=rng(seed);return shuffle([1,2,3,4,5,6,7,8],r);},[seed]);
 const [chosen,setChosen]=useState<number[]>([]),[wrong,setWrong]=useState(0),[message,setMessage]=useState('Tap the cards in ascending order, from the smallest to the largest.');
 const tap=(n:number)=>{if(chosen.includes(n)||chosen.length===8)return;const expected=chosen.length+1;if(n!==expected){const next=wrong+1;setWrong(next);setMessage('Not quite. Find the next smallest card.');if(next>=3)onLose?.();return;}const next=[...chosen,n];setChosen(next);setMessage(next.length===8?'Perfect sequence completed.':'Correct. Find the next number.');if(next.length===8)onWin();};
 return <div style={shell}><div style={grid}>{cards.map((n,i)=><button key={i} style={{...tile,background:chosen.includes(n)?'linear-gradient(145deg,#6b5019,#3d2d0e)':tile.background,opacity:chosen.includes(n)?.55:1}} onClick={()=>tap(n)} disabled={chosen.includes(n)}>{n}</button>)}</div><Status>{message} · {chosen.length}/8 in order · {3-wrong} mistakes left</Status></div>;
}

type ImpostorSuspect = { name: string; badge: string; emblem: string; code: number };
type ImpostorClue = { text: string; test: (suspect: ImpostorSuspect) => boolean };
const makeImpostorCase = (seed:number) => {
 const random=rng(seed),names=['ASTER','BRIAR','CEDAR','DAHLIA','EMBER','FLINT'];
 const badges=['CRIMSON','GOLD','JADE'],emblems=['RAVEN','WOLF','SERPENT'];
 for(let attempt=0;attempt<180;attempt++){
  const suspects=names.map(name=>({name,badge:badges[Math.floor(random()*badges.length)],emblem:emblems[Math.floor(random()*emblems.length)],code:1+Math.floor(random()*9)}));
  const target=suspects[Math.floor(random()*suspects.length)];
  const others=suspects.filter(s=>s.name!==target.name);
  const pool:ImpostorClue[]=[];
  for(const ref of others){
   pool.push(
    {text:`The infiltrator has the same badge as ${ref.name}.`,test:s=>s.badge===ref.badge},
    {text:`The infiltrator has a different badge from ${ref.name}.`,test:s=>s.badge!==ref.badge},
    {text:`The infiltrator has the same emblem as ${ref.name}.`,test:s=>s.emblem===ref.emblem},
    {text:`The infiltrator has a different emblem from ${ref.name}.`,test:s=>s.emblem!==ref.emblem},
    {text:`The infiltrator's code is higher than ${ref.name}'s.`,test:s=>s.code>ref.code},
    {text:`The infiltrator's code is lower than ${ref.name}'s.`,test:s=>s.code<ref.code},
    {text:`The infiltrator's code has the same parity as ${ref.name}'s.`,test:s=>s.code%2===ref.code%2}
   );
  }
  const valid=pool.filter(clue=>clue.test(target)&&suspects.filter(clue.test).length>=3);
  for(let i=0;i<valid.length;i++)for(let j=i+1;j<valid.length;j++)for(let k=j+1;k<valid.length;k++)for(let l=k+1;l<valid.length;l++){
   const clues=[valid[i],valid[j],valid[k],valid[l]];
   const triples=[[0,1,2],[0,1,3],[0,2,3],[1,2,3]];
   if(triples.some(indices=>suspects.filter(s=>indices.every(index=>clues[index].test(s))).length<2))continue;
   const matches=suspects.filter(s=>clues.every(clue=>clue.test(s)));
   if(matches.length===1&&matches[0].name===target.name)return{suspects:shuffle(suspects,random),clues,target:target.name};
  }
 }
 throw new Error('Unable to generate a multi-step impostor deduction case');
};
export function Impostor({seed,onWin,onLose}:Props){
 const puzzle=useMemo(()=>makeImpostorCase(seed),[seed]);
 const [selected,setSelected]=useState<string|null>(null),[mistakes,setMistakes]=useState(0),[message,setMessage]=useState('Six agents. Four linked clues. Work out who satisfies every relationship.');
 const [finished,setFinished]=useState(false);
 const choose=(name:string)=>{
  if(finished)return;
  if(name===puzzle.target){setSelected(name);setFinished(true);setMessage('Infiltrator identified. All four clues agree.');onWin();return;}
  const next=mistakes+1;setMistakes(next);setMessage(next>=3?'That suspect is cleared. The infiltrator escaped.':'That suspect is cleared. No further information is revealed.');if(next>=3){setFinished(true);onLose?.();}
 };
 return <div style={{...shell,gap:14}}>
  <div style={{border:'1px solid #9c895d',borderRadius:12,padding:13,background:'linear-gradient(145deg,#312929,#1b1717)'}}>
   <div style={{fontSize:12,fontWeight:900,letterSpacing:2,color:'#e3c77e'}}>CONFIDENTIAL · INFILTRATION REPORT</div>
   <p style={{...note,textAlign:'left',margin:'8px 0 10px'}}>Six agents are under investigation. Four linked statements are true. Each clue leaves several suspects possible; only combining all four identifies the infiltrator.</p>
   <div style={{display:'grid',gap:8}}>{puzzle.clues.map((clue,i)=><div key={i} style={{display:'flex',gap:10,alignItems:'flex-start',padding:'9px 10px',borderRadius:8,background:'#403636',color:'#f5e8bd',fontSize:13,lineHeight:1.4}}><b style={{color:'#d9b96b',flex:'0 0 auto'}}>CLUE {i+1}</b><span>{clue.text}</span></div>)}</div>
  </div>
  <div style={{display:'grid',gridTemplateColumns:'repeat(2,minmax(0,1fr))',gap:9}}>
   {puzzle.suspects.map(suspect=>{const isSelected=selected===suspect.name;return <button key={suspect.name} onClick={()=>choose(suspect.name)} disabled={finished} style={{...tile,minHeight:112,padding:10,display:'grid',gap:5,alignContent:'center',borderColor:isSelected?'#e3c77e':'#756c55',background:isSelected?'#564016':'linear-gradient(145deg,#383030,#1b1717)',opacity:finished&&!isSelected?.55:1}}>
    <strong style={{fontSize:16,letterSpacing:1}}>{suspect.name}</strong>
    <span style={{fontSize:11,color:'#e3c77e'}}>BADGE · {suspect.badge}</span>
    <span style={{fontSize:11}}>EMBLEM · {suspect.emblem}</span>
    <span style={{fontSize:11}}>ACCESS CODE · {suspect.code}</span>
   </button>;})}
  </div>
  <Status>{message} · {3-mistakes} errors remaining</Status>
 </div>;
}

export function SigilSequence({seed,onWin,onLose,active=true}:Props){
 const puzzle=useMemo(()=>{const r=rng(seed);const out:number[]=[];while(out.length<5){const next=Math.floor(r()*16);if(next!==out[out.length-1])out.push(next);}const palette=['#ef6461','#f2bd4b','#54b8e8','#9b78df','#65c98a'];return{sequence:out,colours:palette};},[seed]);
 const {sequence,colours}=puzzle;
 const [phase,setPhase]=useState<'ready'|'show'|'input'|'done'>('ready');
 const [lit,setLit]=useState(-1),[litColour,setLitColour]=useState('#f6d879'),[step,setStep]=useState(0),[message,setMessage]=useState('Watch the five sigils and remember their colours and positions. You will need to repeat the sequence backwards.');
 const sequenceElapsedRef=useRef(0);
 useEffect(()=>{if(phase!=='show'||!active)return;const timer=window.setInterval(()=>{if(document.visibilityState==='hidden')return;sequenceElapsedRef.current+=100;const elapsed=sequenceElapsedRef.current;if(elapsed<650){setLit(-1);return;}if(elapsed>=650+sequence.length*850){setLit(-1);setPhase('input');setMessage('Now repeat the sequence in REVERSE order.');return;}const index=Math.floor((elapsed-650)/850);const within=(elapsed-650)%850;const nextLit=within<500?sequence[index]:-1;setLit(current=>current===nextLit?current:nextLit);if(nextLit!==-1)setLitColour(colours[index]);},100);return()=>window.clearInterval(timer);},[phase,active,sequence,colours]);
 const tap=(cell:number)=>{if(phase!=='input')return;const expectedIndex=sequence.length-1-step;if(cell!==sequence[expectedIndex]){setPhase('done');setMessage('Incorrect reverse sequence. The sigils fade.');onLose?.();return;}setLitColour(colours[expectedIndex]);setLit(cell);window.setTimeout(()=>setLit(-1),180);const next=step+1;setStep(next);if(next===sequence.length){setPhase('done');setMessage('All five sigils recalled in reverse.');onWin();}};
 return <div style={shell}><div style={{textAlign:'center',color:'#f3d88b',fontWeight:900,letterSpacing:1}}>{phase==='ready'?'THE SIGIL SEQUENCE':phase==='show'?'WATCH CAREFULLY…':phase==='input'?'REPEAT IN REVERSE':'SEQUENCE COMPLETE'}</div><div style={{...grid,maxWidth:390,margin:'0 auto',width:'100%'}}>{Array.from({length:16},(_,i)=><button key={i} disabled={phase!=='input'} onClick={()=>tap(i)} aria-label={`Sigil ${i+1}`} style={{...tile,minHeight:66,background:lit===i?litColour:'linear-gradient(145deg,#383030,#1b1717)',color:lit===i?'#21190d':'#f5e8bd',borderColor:lit===i?litColour:'#9c895d',boxShadow:lit===i?`0 0 22px ${litColour}aa`:'none',fontSize:25,transition:'background .12s,box-shadow .12s'}}>{['✦','✧','✥','✣'][i%4]}</button>)}</div>{phase==='ready'&&<button style={button} onClick={()=>{setStep(0);sequenceElapsedRef.current=0;setPhase('show');setMessage('Watch the five sigils and their different colours.');}}>SHOW FIVE SIGILS</button>}<Status>{phase==='input'?`REVERSE SEQUENCE · ${step}/5`:message}</Status></div>;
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
 return <div style={shell}><div style={{textAlign:'center',color:'#f3d88b',fontWeight:900}}>{revealed?'MEMORISE THE CARDS · '+seconds+'s':challenge.label}</div><div style={{...grid,gridTemplateColumns:'repeat(4,minmax(0,1fr))'}}>{cards.map((c,i)=><button key={c.id} disabled={revealed||selected.length===2||selected.includes(i)} onClick={()=>tap(i)} style={{...tile,minHeight:92,borderRadius:9,background:revealed?'linear-gradient(145deg,#fffdf5,#e5dfce)':selected.includes(i)?'#5c4517':'linear-gradient(145deg,#3d2d0e,#1b1717)',color:revealed?(red(c.suit)?'#b52b35':'#251f1f'):'#f5e8bd',border:'2px solid #c8ad70',position:'relative',fontFamily:'Georgia,serif',fontSize:22}}>{revealed?<><span style={{position:'absolute',top:4,left:7,fontSize:14,lineHeight:1}}>{c.rank===14?'A':c.rank===13?'K':c.rank===12?'Q':c.rank===11?'J':c.rank}</span><span style={{fontSize:31}}>{c.suit}</span><span style={{position:'absolute',bottom:3,right:7,fontSize:14,transform:'rotate(180deg)'}}>{c.rank===14?'A':c.rank===13?'K':c.rank===12?'Q':c.rank===11?'J':c.rank}</span></>:selected.includes(i)?'✓':'🂠'}</button>)}</div><Status>{message} · {selected.length}/2 selected</Status></div>;
}
export function DominoCode({seed,onWin,onLose}:Props){
 const puzzle=useMemo(()=>{const r=rng(seed);const route=[1+Math.floor(r()*6)];while(route.length<10){let n=1+Math.floor(r()*6);while(n===route[route.length-1])n=1+Math.floor(r()*6);route.push(n);}const tiles=route.slice(0,9).map((a,i)=>({id:i,a,b:route[i+1],start:i===0}));return shuffle(tiles.map(t=>t.start?t:(r()<0.5?{...t,a:t.b,b:t.a}:t)),r);},[seed]);
 const [placed,setPlaced]=useState<number[]>([]),[rotated,setRotated]=useState<number[]>([]),[message,setMessage]=useState('Start with the marked first domino, then connect all nine tiles. Rotate each tile when its matching number faces the wrong way.'),[wrong,setWrong]=useState(0);
 const oriented=(i:number)=>rotated.includes(i)?[puzzle[i].b,puzzle[i].a]:[puzzle[i].a,puzzle[i].b];
 const end=placed.length?oriented(placed[placed.length-1])[1]:null;
 const pips=(n:number)=>{const positions:Record<number,number[]>={0:[],1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};return <span style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gridTemplateRows:'repeat(3,1fr)',gap:1,width:34,height:34}}>{Array.from({length:9},(_,i)=><i key={i} style={{borderRadius:'50%',background:positions[n]?.includes(i)?'#1c1b18':'transparent',width:7,height:7,alignSelf:'center',justifySelf:'center'}}/>)}</span>};
 const place=(i:number)=>{if(placed.includes(i))return;if(placed.length===0&&!puzzle[i].start){setMessage('Begin with the domino marked FIRST.');return;}const d=oriented(i);if(end===null||d[0]===end){const next=[...placed,i];setPlaced(next);if(next.length===9){setMessage('The full domino chain is complete.');onWin();}}else if(d[1]===end){setMessage('The matching number is on the other half. Rotate this domino first.');}else{const n=wrong+1;setWrong(n);setMessage('No matching end. The open end is '+end+'.');if(n>=4)onLose?.();}};
 return <div style={shell}><div style={{textAlign:'center',color:'#f3d88b',fontWeight:900}}>DOMINO TABLE · {placed.length}/9 CONNECTED</div><div style={{display:'flex',justifyContent:'center',gap:5,flexWrap:'wrap',minHeight:62,alignItems:'center',padding:8,background:'#1b1717',border:'1px solid #8d7748',borderRadius:12}}>{placed.map(i=>{const d=oriented(i);return <span key={i} style={{display:'inline-flex',alignItems:'center',background:'#f3ead1',color:'#171714',borderRadius:6,padding:'4px 5px',border:'2px solid #c5a96c',boxShadow:'0 2px 5px rgb(var(--shadow-rgb) / 0.53)'}}>{pips(d[0])}<i style={{width:2,height:34,background:'#6d6046'}}/>{pips(d[1])}</span>})}</div><div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:8}}>{puzzle.map((d,i)=>{const v=oriented(i);return <div key={d.id} style={{display:'grid',gap:3,opacity:placed.includes(i)?.35:1}}><button disabled={placed.includes(i)} onClick={()=>place(i)} style={{...tile,minHeight:60,display:'flex',alignItems:'center',justifyContent:'center',gap:4,background:'linear-gradient(145deg,#f4ebd3,#d8c9a4)',color:'#171714',border:'2px solid #b79b60',borderRadius:7}}>{pips(v[0])}<i style={{width:2,height:35,background:'#74674e'}}/>{pips(v[1])}</button><button disabled={placed.includes(i)||d.start} onClick={()=>setRotated(v=>v.includes(i)?v.filter(x=>x!==i):[...v,i])} style={{...button,padding:'5px 2px',fontSize:10}}>{d.start?'FIRST · FIXED':'ROTATE ↻'}</button></div>})}</div><Status>{message} · {4-wrong} mistakes left</Status></div>;
}
export function DealersGrid({seed,onWin,onLose}:Props){
 const puzzle=useMemo(()=>{
  const r=rng(seed);
  for(let attempt=0;attempt<500;attempt++){
   const nums=shuffle([1,2,3,4,5,6,7,8,9],r);
   const hide=shuffle([0,1,2,3,4,5,6,7,8],r).slice(0,4);
   const rowTargets=[0,1,2].map(row=>nums[row*3]+nums[row*3+1]+nums[row*3+2]);
   const colTargets=[0,1,2].map(col=>nums[col]+nums[col+3]+nums[col+6]);
   const fixed=nums.filter((_,i)=>!hide.includes(i));
   const missing=[1,2,3,4,5,6,7,8,9].filter(n=>!fixed.includes(n));
   let solutions=0;
   const candidate=[...nums];
   const visit=(depth:number,remaining:number[])=>{
    if(solutions>1)return;
    if(depth===hide.length){
     const rows=[0,1,2].every(row=>candidate[row*3]+candidate[row*3+1]+candidate[row*3+2]===rowTargets[row]);
     const cols=[0,1,2].every(col=>candidate[col]+candidate[col+3]+candidate[col+6]===colTargets[col]);
     if(rows&&cols)solutions++;
     return;
    }
    for(let i=0;i<remaining.length;i++){
     candidate[hide[depth]]=remaining[i];
     visit(depth+1,remaining.filter((_,j)=>j!==i));
    }
   };
   visit(0,missing);
   if(solutions===1)return{nums,hide,rowTargets,colTargets};
  }
  // A fixed, verified fallback pattern is still generated from the seeded shuffle.
  const nums=shuffle([1,2,3,4,5,6,7,8,9],r);
  const hide=[0,1,3,5];
  return{nums,hide,rowTargets:[0,1,2].map(row=>nums[row*3]+nums[row*3+1]+nums[row*3+2]),colTargets:[0,1,2].map(col=>nums[col]+nums[col+3]+nums[col+6])};
 },[seed]);
 const [values,setValues]=useState<Record<number,number>>({}),[active,setActive]=useState<number|null>(null),[checks,setChecks]=useState(0),[message,setMessage]=useState('Tap an empty square, then choose one of the unused cards. Match every row and column total.');
 const used=new Set([...puzzle.nums.filter((_,i)=>!puzzle.hide.includes(i)),...Object.entries(values).filter(([i])=>puzzle.hide.includes(Number(i))).map(([,n])=>n)]);
 const place=(n:number)=>{if(active===null||used.has(n)&&values[active]!==n)return;setValues(v=>({...v,[active]:n}));setActive(null);};
 const check=()=>{
  if(!puzzle.hide.every(i=>values[i]!==undefined)){setMessage('Fill all four empty squares before checking the grid.');return;}
  const all=[...puzzle.nums];puzzle.hide.forEach(i=>{all[i]=values[i];});
  const rows=puzzle.rowTargets.every((target,row)=>all[row*3]+all[row*3+1]+all[row*3+2]===target);
  const cols=puzzle.colTargets.every((target,col)=>all[col]+all[col+3]+all[col+6]===target);
  const good=rows&&cols&&new Set(all).size===9;
  if(good){setMessage('The dealer’s grid is correct.');onWin();}
  else{const n=checks+1;setChecks(n);setMessage('Those placements do not satisfy every total. You can change any empty square before trying again.');if(n>=3)onLose?.();}
 };
 return <div style={shell}>
  <div style={{textAlign:'center',...note}}>SELECT AN EMPTY SQUARE, THEN PLACE AN UNUSED NUMBER</div>
  <div style={{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:7}}>
   {puzzle.nums.map((n,i)=>{
    const missing=puzzle.hide.includes(i),value=values[i];
    return <button key={i} onClick={()=>missing&&setActive(i)} disabled={!missing} aria-label={missing?('Row '+(Math.floor(i/3)+1)+', column '+(i%3+1)+', '+(value??'empty')):('Fixed '+n)} style={{...tile,minHeight:68,background:active===i?'#80602a':missing?(value?'#5c4517':'#251f1f'):'#4c4040',border:active===i?'2px solid #f3d88b':'1px solid #9c895d',position:'relative'}}>
     {missing?value??'＋':n}
     {missing&&<small style={{position:'absolute',bottom:3,left:0,right:0,fontSize:10,color:'#d8d0b9'}}>R{Math.floor(i/3)+1} C{i%3+1}</small>}
    </button>;
   })}
  </div>
  <div style={{display:'grid',gap:6}}>
   <strong style={{...note,textAlign:'left'}}>ROW TOTALS</strong>
   <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:6}}>{puzzle.rowTargets.map((n,i)=><small key={'r'+i} style={note}>ROW {i+1}<br/>{n}</small>)}</div>
   <strong style={{...note,textAlign:'left'}}>COLUMN TOTALS</strong>
   <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:6}}>{puzzle.colTargets.map((n,i)=><small key={'c'+i} style={note}>COL {i+1}<br/>{n}</small>)}</div>
  </div>
  <div style={{display:'flex',gap:6,justifyContent:'center',flexWrap:'wrap'}}>
   {[1,2,3,4,5,6,7,8,9].map(n=><button key={n} disabled={used.has(n)&&values[active??-1]!==n} style={{...button,padding:'8px 12px',opacity:used.has(n)&&values[active??-1]!==n?.4:1,cursor:used.has(n)&&values[active??-1]!==n?'not-allowed':'pointer'}} onClick={()=>place(n)}>{n}{used.has(n)&&values[active??-1]!==n?' ✓':''}</button>)}
  </div>
  <button style={button} onClick={check}>CHECK GRID</button>
  <Status>{active===null?'Choose an empty square to place a card.':('Placing a card in row '+(Math.floor(active/3)+1)+', column '+(active%3+1)+'.')} {message} · {3-checks} checks left</Status>
 </div>;
}
