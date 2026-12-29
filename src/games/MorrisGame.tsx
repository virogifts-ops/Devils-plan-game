import { useRef, useState } from 'react';

const POINTS: [number,number][] = [[0,0],[3,0],[6,0],[6,3],[6,6],[3,6],[0,6],[0,3],[1,1],[3,1],[5,1],[5,3],[5,5],[3,5],[1,5],[1,3],[2,2],[3,2],[4,2],[4,3],[4,4],[3,4],[2,4],[2,3]];
const MILLS: number[][] = [[0,1,2],[2,3,4],[4,5,6],[6,7,0],[8,9,10],[10,11,12],[12,13,14],[14,15,8],[16,17,18],[18,19,20],[20,21,22],[22,23,16],[1,9,17],[3,11,19],[5,13,21],[7,15,23]];
const NEIGHBOURS: number[][] = POINTS.map((_,i)=>MILLS.flatMap(line=>line.includes(i)?line.filter(n=>n!==i&&Math.abs(line.indexOf(n)-line.indexOf(i))===1):[]).filter((n,j,a)=>a.indexOf(n)===j));
type Piece = 'p'|'a'|null;
type Counts = {p:number;a:number};

type HintRef={current:((tier:1|2|3)=>string)|null};
export function MorrisGame({seed,onWin,onLose,hintRef}:{seed:number;onWin:()=>void;onLose?:()=>void;hintRef?:HintRef}) {
 const [board,setBoard]=useState<Piece[]>(()=>Array(24).fill(null));
 const [placed,setPlaced]=useState<Counts>({p:0,a:0});
 const [removed,setRemoved]=useState<Counts>({p:0,a:0});
 const [selected,setSelected]=useState<number|null>(null);
 const [capture,setCapture]=useState(false);
 const [finished,setFinished]=useState(false);
 const [message,setMessage]=useState('Place one of your nine pieces on any empty point. Form a line of three to remove a red piece.');
 const randomRef=useRef((seed>>>0)||1);
 const random=()=>{let x=randomRef.current;x^=x<<13;x^=x>>>17;x^=x<<5;randomRef.current=x>>>0;return (x>>>0)/4294967296;};
 const count=(b:Piece[],s:'p'|'a')=>b.filter(v=>v===s).length;
 const mill=(b:Piece[],i:number,s:'p'|'a')=>MILLS.some(line=>line.includes(i)&&line.every(n=>b[n]===s));
 const targets=(b:Piece[],s:'p'|'a')=>{const all=b.map((v,i)=>v===s?i:-1).filter(i=>i>=0),outside=all.filter(i=>!MILLS.some(line=>line.includes(i)&&line.every(n=>b[n]===s)));return outside.length?outside:all;};
 const legal=(b:Piece[],s:'p'|'a')=>{const empty=b.map((v,i)=>v===null?i:-1).filter(i=>i>=0),pieces=b.map((v,i)=>v===s?i:-1).filter(i=>i>=0);return pieces.flatMap(from=>(pieces.length===3?empty:NEIGHBOURS[from].filter(to=>b[to]===null)).map(to=>[from,to] as [number,number]));};
 if(hintRef)hintRef.current=_tier=>{const empty=board.map((v,i)=>v===null?i:-1).filter(i=>i>=0);const winning=empty.filter(i=>{const next=[...board];next[i]='p';return mill(next,i,'p');});const threat=empty.filter(i=>{const next=[...board];next[i]='a';return mill(next,i,'a');});if(placed.p<9){if(winning.length&&board.filter(v=>v==='a').length>3)return 'Placing at point '+(winning[0]+1)+' would complete one of your mills. You will still need to choose a legal capture.';if(winning.length)return 'A mill can be completed this turn, but check the rival’s remaining pieces and capture rules before choosing the final placement.';if(threat.length)return 'The rival can complete a mill at point '+(threat[0]+1)+'. Consider whether that line needs blocking.';return 'You have placed '+placed.p+' of 9 pieces. The next available points include '+empty.slice(0,3).map(i=>i+1).join(', ')+'.';}const options=legal(board,'p');const creates=options.find(([from,to])=>{const next=[...board];next[from]=null;next[to]='p';return mill(next,to,'p');});if(creates)return 'Moving from point '+(creates[0]+1)+' to point '+(creates[1]+1)+' would form a mill. You still need to select a capture.';const threats=legal(board,'a').filter(([from,to])=>{const next=[...board];next[from]=null;next[to]='a';return mill(next,to,'a');});if(threats.length)return 'The rival threatens a mill at point '+(threats[0][1]+1)+'. Check your legal moves for a way to interrupt it.';return 'A legal move starts at point '+(options[0]?.[0]+1)+' and ends at point '+(options[0]?.[1]+1)+'.';};
 const choosePlace=(b:Piece[],s:'p'|'a')=>{const empty=b.map((v,i)=>v===null?i:-1).filter(i=>i>=0),wins=empty.filter(i=>{const c=[...b];c[i]=s;return mill(c,i,s);});if(wins.length&&random()<0.45)return wins[Math.floor(random()*wins.length)];return empty[Math.floor(random()*empty.length)];};
 const finish=(winner:'p'|'a')=>{setFinished(true);setMessage(winner==='p'?'You win. The rival has been reduced to two pieces or fewer.':'The rival wins. Your pieces have been reduced to two or your moves are blocked.');if(winner==='p')onWin();else onLose?.();};
 function rivalTurn(startBoard:Piece[],startPlaced:Counts,startRemoved:Counts){
  let b=[...startBoard],p={...startPlaced},r={...startRemoved};
  if(p.a<9){const at=choosePlace(b,'a');b[at]='a';p.a++;if(mill(b,at,'a')){const t=targets(b,'p');if(t.length){b[t[0]]=null;r.p++;}}}
  else{const options=legal(b,'a');if(!options.length){finish('p');return;}const wins=options.filter(([from,to])=>{const c=[...b];c[from]=null;c[to]='a';return mill(c,to,'a');});const chosen=wins.length&&random()<0.4?wins[Math.floor(random()*wins.length)]:options[Math.floor(random()*options.length)];b[chosen[0]]=null;b[chosen[1]]='a';if(mill(b,chosen[1],'a')){const t=targets(b,'p');if(t.length){b[t[0]]=null;r.p++;}}}
  setBoard(b);setPlaced(p);setRemoved(r);setSelected(null);setCapture(false);
  if(p.p===9&&p.a===9&&(r.p>=7||count(b,'p')<=2)){finish('a');return;}
  if(p.p===9&&p.a===9&&(r.a>=7||count(b,'a')<=2)){finish('p');return;}
  if(p.p===9&&p.a===9&&!legal(b,'p').length){finish('a');return;}
  setMessage('Rival has moved. Your turn. Look for a mill or block the next threat.');
 }
 function act(i:number){
  if(finished)return;
  if(capture){if(board[i]!=='a'||!targets(board,'a').includes(i))return;const b=[...board];b[i]=null;const r={...removed,a:removed.a+1};setBoard(b);setRemoved(r);setCapture(false);if(placed.p===9&&placed.a===9&&(r.a>=7||count(b,'a')<=2)){finish('p');return;}rivalTurn(b,placed,r);return;}
  if(placed.p<9){if(board[i]!==null)return;const b=[...board];b[i]='p';const p={...placed,p:placed.p+1};setBoard(b);setPlaced(p);if(mill(b,i,'p')){setCapture(true);setMessage('MILL! Tap a highlighted red piece to remove it. Pieces in a mill are protected while any rival piece is outside a mill.');}else rivalTurn(b,p,removed);return;}
  if(placed.a<9)return;
  if(selected===null){if(board[i]==='p'){setSelected(i);setMessage('Now tap a connected empty point. With exactly three pieces, you may fly to any empty point.');}return;}
  if(i===selected){setSelected(null);return;}
  if(board[i]!==null){setMessage('That point is occupied. Choose an empty point.');return;}
  if(count(board,'p')>3&&!NEIGHBOURS[selected].includes(i)){setMessage('Move along a connecting line to a neighbouring point. You may only fly when you have exactly three pieces.');return;}
  const b=[...board];b[selected]=null;b[i]='p';setBoard(b);setSelected(null);if(mill(b,i,'p')){setCapture(true);setMessage('MILL! Remove one unprotected red piece.');}else rivalTurn(b,placed,removed);
 }
 const placing=placed.p<9||placed.a<9;
 return <div style={{maxWidth:480,margin:'0 auto'}}>
  <div className="panel-intro"><strong>NINE MEN’S MORRIS</strong><span> · TACTICAL BOARD</span></div>
  <p className="instruction">Form mills — straight lines of three connected pieces — and remove rival pieces. Both sides place nine pieces first, then move along the lines. With exactly three pieces you can fly to any empty point. Reduce the rival to two pieces or block all their moves to win.</p>
  <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:5,margin:'10px 0',textAlign:'center',fontSize:11}}><div>YOU ON BOARD<br/><b>{count(board,'p')}</b></div><div>RIVAL ON BOARD<br/><b>{count(board,'a')}</b></div><div>RIVAL TAKEN<br/><b>{removed.a}/7</b></div><div>YOU TAKEN<br/><b>{removed.p}/7</b></div></div>
  <div style={{position:'relative',width:'min(100%,360px)',aspectRatio:'1',margin:'14px auto',background:'#2c2525',border:'1px solid #816d6d',borderRadius:12,overflow:'hidden'}}>
   <svg viewBox="0 0 560 560" width="100%" height="100%" style={{position:'absolute',inset:0}} aria-hidden="true">{MILLS.map((line,i)=><line key={i} x1={40+POINTS[line[0]][0]*80} y1={40+POINTS[line[0]][1]*80} x2={40+POINTS[line[2]][0]*80} y2={40+POINTS[line[2]][1]*80} stroke="#afa696" strokeWidth="5" strokeLinecap="round" opacity=".75"/>)}</svg>
   {POINTS.map((point,i)=>{const v=board[i],highlight=capture&&v==='a'&&targets(board,'a').includes(i);return <button key={i} onClick={()=>act(i)} aria-label={'Point '+(i+1)+', '+(v==='p'?'your piece':v==='a'?'rival piece':'empty')} style={{position:'absolute',left:((40+point[0]*80)/560*100)+'%',top:((40+point[1]*80)/560*100)+'%',transform:'translate(-50%,-50%)',width:'11%',aspectRatio:'1',borderRadius:'50%',border:selected===i||highlight?'4px solid #f3d58a':'2px solid #cec8be',background:v==='p'?'#e0c17c':v==='a'?'#a64d49':'#4a3e3e',boxShadow:v?'0 2px 7px rgb(var(--shadow-rgb) / 0.53)':'inset 0 0 0 2px #9b8f7b',padding:0,zIndex:2}}>{selected===i?<span style={{fontSize:10,color:'#241d13'}}>YOU</span>:highlight?<span style={{fontSize:10,color:'#fff'}}>×</span>:null}</button>;})}
  </div>
  <div style={{display:'flex',justifyContent:'center',gap:14,flexWrap:'wrap',fontSize:11,margin:'8px 0'}}><span>GOLD = YOU</span><span>RED = RIVAL</span><span>GOLD RING = SELECTED / CAPTURE</span></div>
  <p className="instruction" aria-live="polite">{capture?'MILL COMPLETE · TAP A HIGHLIGHTED RED PIECE TO CAPTURE.':placing?'PLACEMENT PHASE · YOU '+placed.p+'/9 · RIVAL '+placed.a+'/9':'YOUR MOVE · Select a gold piece, then a connected empty point.'}<br/>{message}</p>
  
 </div>;
}
