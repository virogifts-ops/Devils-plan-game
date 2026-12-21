import React, { useMemo, useState } from 'react';

import { compare, evaluate, keyOf, type HandRank } from './sniperHoldemLogic';
type Player = { id:number; name:string; chips:number; cards:number[]; folded:boolean; safe:boolean };
type Round = { players:Player[]; board:number[]; pot:number; street:1|2; hand:number; first:number; phase:'bet1'|'bet2'|'snipe'|'result'|'over'; userSnipe:string; snipes:string[]; message:string; lastWinner?:string; lastHand?:string };
const names=['YOU','ASTER','BRIAR','CEDAR'];
const cardStyle:React.CSSProperties={width:42,height:58,borderRadius:7,background:'linear-gradient(145deg,#fffdf4,#e6dfc9)',color:'#17231d',display:'grid',placeItems:'center',fontWeight:900,fontSize:23,border:'1px solid #c6bda7',boxShadow:'0 3px 8px #0005'};
const btn:React.CSSProperties={border:'1px solid #718579',borderRadius:8,padding:'10px 12px',background:'#2b4035',color:'#f4f0df',fontWeight:800,cursor:'pointer'};
const muted:React.CSSProperties={fontSize:12,color:'#bdc9bf',lineHeight:1.45};
function shuffle<T>(items:T[],rand:()=>number){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function evaluate(cards:number[]):HandRank{
 const counts=new Map<number,number>();cards.forEach(n=>counts.set(n,(counts.get(n)||0)+1));
 const groups=[...counts].map(([n,c])=>({n,c})).sort((a,b)=>b.c-a.c||b.n-a.n);
 const unique=[...new Set(cards)].sort((a,b)=>a-b);
 let straight=0;
 for(let start=1;start<=6;start++)if([0,1,2,3,4].every(i=>unique.includes(start+i)))straight=start+4;
 const four=groups.find(g=>g.c===4),triple=groups.find(g=>g.c===3),pairs=groups.filter(g=>g.c===2);
 if(four)return {rank:7,label:'FOUR OF A KIND',top:four.n,kickers:groups.filter(g=>g.n!==four.n).map(g=>g.n),name:four.n+' FOUR'};
 if(triple&&pairs.length)return {rank:6,label:'FULL HOUSE',top:triple.n,kickers:[pairs[0].n],name:triple.n+' FULL HOUSE'};
 if(straight)return {rank:5,label:'STRAIGHT',top:straight,kickers:[],name:straight+' STRAIGHT'};
 if(triple)return {rank:4,label:'THREE OF A KIND',top:triple.n,kickers:groups.filter(g=>g.n!==triple.n).map(g=>g.n),name:triple.n+' TRIPS'};
 if(pairs.length>=2)return {rank:3,label:'TWO PAIR',top:pairs[0].n,kickers:[pairs[1].n,...groups.filter(g=>g.c===1).map(g=>g.n)],name:pairs[0].n+' TWO PAIR'};
 if(pairs.length===1)return {rank:2,label:'ONE PAIR',top:pairs[0].n,kickers:groups.filter(g=>g.c===1).map(g=>g.n),name:pairs[0].n+' PAIR'};
 return {rank:1,label:'HIGH CARD',top:groups[0].n,kickers:groups.slice(1).map(g=>g.n),name:groups[0].n+' HIGH'};
}
function compare(a:HandRank,b:HandRank){if(a.rank!==b.rank)return a.rank-b.rank;if(a.top!==b.top)return a.top-b.top;for(let i=0;i<Math.max(a.kickers.length,b.kickers.length);i++){const d=(a.kickers[i]||0)-(b.kickers[i]||0);if(d)return d;}return 0;}
function freshRound(seed:number,hand:number,oldPlayers:Player[]):Round{
 let x=(seed+hand*2654435761)>>>0;const rand=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
 const deck=shuffle(Array.from({length:40},(_,i)=>i%10+1),rand);
 const players:Player[]=oldPlayers.map(p=>({...p,cards:[] as number[],folded:p.chips<1,safe:p.safe}));
 players.forEach(p=>{if(!p.safe&&p.chips>0){p.chips--;p.cards=[deck.pop()!,deck.pop()!];}});
 const active=players.filter(p=>!p.safe&&p.cards.length);
 const board=[deck.pop()!,deck.pop()!];
 return {players,board,pot:active.length,street:1,hand,first:(hand-1)%4,phase:'bet1',userSnipe:'',snipes:[],message:'Two community cards are up. Choose how to play the first betting round.'};
}
function keyOf(h:HandRank){return h.rank+':'+h.top;}
function aiStrength(p:Player,board:number[]){
 const cards=[...p.cards,...board];
 if(cards.length<5){
  const counts=new Map<number,number>();cards.forEach(n=>counts.set(n,(counts.get(n)||0)+1));
  const pair=[...counts.entries()].filter(([,count])=>count>=2).sort((a,b)=>b[1]-a[1]||b[0]-a[0])[0];
  return pair?4+pair[0]/10:2+Math.max(...cards)/10;
 }
 const hand=evaluate(cards);return hand.rank*2+hand.top/10;
}
function aiSnipesFor(players:Player[],board:number[]){
 const active=players.filter(p=>!p.safe&&!p.folded&&p.cards.length);
 return active.filter(ai=>ai.id!==0).flatMap(ai=>{
  const target=active.filter(p=>p.id!==ai.id)
   .map(p=>evaluate([...p.cards,...board]))
   .sort((a,b)=>compare(b,a))[0];
  return target?[keyOf(target)]:[];
 });
}
function resolveRound(round:Round,players:Player[],pot:number,snipes:string[]):Round{
 const ranked=players.filter(p=>!p.safe&&!p.folded&&p.cards.length).map(p=>({p,h:evaluate([...p.cards,...round.board])}));
 const unsniped=ranked.filter(x=>!snipes.includes(keyOf(x.h)));
 const pool=unsniped.length?unsniped:ranked;
 pool.sort((a,b)=>compare(b.h,a.h)||(Math.max(...b.p.cards)-Math.max(...a.p.cards))||(b.p.cards.reduce((s,n)=>s+n,0)-a.p.cards.reduce((s,n)=>s+n,0)));
 if(!pool.length)return {...round,players,pot,phase:'result',message:'No active hands. The pot carries into the next deal.'};
 const best=pool[0],winners=pool.filter(x=>compare(x.h,best.h)===0);
 const share=Math.floor(pot/winners.length),remainder=pot%winners.length;
 players=players.map(p=>{const index=winners.findIndex(w=>w.p.id===p.id);return index<0?p:{...p,chips:p.chips+share+(index===0?remainder:0)};});
 const winnerNames=winners.map(w=>w.p.name).join(' & ');
 return {...round,players,pot,phase:'result',lastWinner:winnerNames,lastHand:best.h.label,message:winners.length>1?'Split pot. '+winnerNames+' share the chips.':winnerNames+' wins with '+best.h.label+'.'};
}
export function SniperHoldem({seed,onWin,onLose}:{seed:number;onWin:()=>void;onLose?:()=>void}){
 const initial=useMemo(()=>freshRound(seed,1,names.map((name,id)=>({id,name,chips:60,cards:[],folded:false,safe:false}))),[seed]);
 const [game,setGame]=useState<Round>(initial);
 const [raise,setRaise]=useState(2);
 const [snipeRank,setSnipeRank]=useState('5');
 const [snipeTop,setSnipeTop]=useState('8');
 const [help,setHelp]=useState(false);
 const [finished,setFinished]=useState(false);
 const [history,setHistory]=useState<string[]>([]);
 const me=game.players[0];
 const currentHand=me.cards.length&&game.board.length===4?evaluate([...me.cards,...game.board]):null;
 const nextHand=()=>{
  if(finished)return;
  const reached=game.players.some(p=>p.chips>=75);
  if(reached){
   const safePlayers=game.players.filter(p=>p.chips>=75);
   let updated=game.players.map(p=>p.chips>=75?{...p,chips:0,safe:true}:p);
   const recipients=updated.filter(p=>!p.safe);
   safePlayers.forEach(s=>{let surplus=s.chips-75;if(surplus>0&&recipients.length){const each=Math.floor(surplus/recipients.length),extra=surplus%recipients.length;updated=updated.map(p=>recipients.some(r=>r.id===p.id)?{...p,chips:p.chips+each+(recipients.findIndex(r=>r.id===p.id)<extra?1:0)}:p);}});
   if(updated[0].safe){setFinished(true);setGame(g=>({...g,players:updated,phase:'over',message:'You reached 75 chips and secured your survival.'}));onWin();return;}
   if(updated.filter(p=>!p.safe).length===1){const winner=updated.find(p=>!p.safe);if(winner?.id===0){setFinished(true);onWin();}else{setFinished(true);onLose?.();}setGame(g=>({...g,players:updated,phase:'over',message:'Only one player remains at the table.'}));return;}
   const next=freshRound(seed+game.hand,game.hand+1,updated);setHistory(h=>[...h.slice(-4),game.message]);setGame(next);return;
  }
  if(game.hand>=18){const sorted=[...game.players].sort((a,b)=>b.chips-a.chips);const won=sorted[0].id===0;setFinished(true);setGame(g=>({...g,phase:'over',message:won?'You finish the 18-hand match with the most chips. Victory!':'The 18 hands are over. A rival finishes with more chips.'}));if(won)onWin();else onLose?.();return;}
  const live=game.players.filter(p=>!p.safe&&p.chips>0);
  if(live.length<=1){setFinished(true);setGame(g=>({...g,phase:'over',message:live[0]?.id===0?'You are the last player standing.':'You have been eliminated from the table.'}));if(live[0]?.id===0)onWin();else onLose?.();return;}
  const next=freshRound(seed+game.hand,game.hand+1,game.players);
  setHistory(h=>[...h.slice(-4),game.message]);setGame(next);
 };
 const bet=(choice:'fold'|'call'|'raise',amount=0)=>{
  if(game.phase!=='bet1'&&game.phase!=='bet2')return;
  const meNow=game.players[0];if(!meNow.cards.length||meNow.folded)return;
  const opponents=game.players.filter(p=>p.id!==0&&!p.safe&&p.cards.length&&!p.folded);
  const minStack=Math.min(meNow.chips,...opponents.map(p=>p.chips));
  let userPut=0,players=game.players.map(p=>({...p}));
  if(choice==='fold'){players[0].folded=true;}
  else{
   const desired=choice==='raise'?Math.max(1,Math.min(amount,minStack)):Math.min(1,minStack);
   userPut=desired;players[0].chips-=userPut;
  }
  let aiContrib=0;
  players=players.map(p=>{
   if(p.id===0||p.safe||!p.cards.length||p.folded)return p;
   const strength=aiStrength(p,game.board);
   if(choice==='fold'&&strength<3.4)return {...p,folded:true};
   const cap=Math.min(p.chips,Math.max(1,userPut||1));
   if(strength<4.4&&userPut>1)return {...p,folded:true};
   const contribution=Math.min(cap,Math.max(1,userPut||1));
   aiContrib+=contribution;
   return {...p,chips:p.chips-contribution};
  });
  const pot=game.pot+userPut+aiContrib;
  if(choice==='fold'){
   const board=[...game.board];
   if(board.length<4){
    let x=(seed+game.hand*991+board.length*71)>>>0;const rand=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
    const deck=shuffle(Array.from({length:40},(_,i)=>i%10+1),rand);
    [...players.flatMap(p=>p.cards),...board].forEach(n=>{const at=deck.indexOf(n);if(at>=0)deck.splice(at,1);});
    while(board.length<4)board.push(deck.pop()!);
   }
   const activeAfterFold=players.filter(p=>p.id!==0&&!p.safe&&!p.folded&&p.cards.length);
   if(activeAfterFold.length===0){
    const strongest=players.filter(p=>p.id!==0&&!p.safe&&p.cards.length).sort((a,b)=>aiStrength(b,board)-aiStrength(a,board))[0];
    if(strongest)strongest.folded=false;
   }
   const aiSnipes=aiSnipesFor(players,board);
   const resolved=resolveRound({...game,players,board,pot,phase:'snipe'},players,pot,aiSnipes);
   setGame({...resolved,snipes:aiSnipes,message:'You folded. The rivals play out the hand. '+resolved.message});
   return;
  }
  const survivors=players.filter(p=>!p.safe&&!p.folded&&p.cards.length);
  if(survivors.length===1){const winner=survivors[0];players=players.map(p=>p.id===winner.id?{...p,chips:p.chips+pot}:p);setGame(g=>({...g,players,pot:0,phase:'result',lastWinner:winner.name,message:winner.name+' takes the pot — everyone else folded.'}));return;}
  if(game.phase==='bet1'){
   const board=[...game.board];
   let x=(seed+game.hand*777+board.length*33)>>>0;const rand=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
   const deck=shuffle(Array.from({length:40},(_,i)=>i%10+1),rand);const need=[...players.flatMap(p=>p.cards),...board];for(const n of need){const i=deck.indexOf(n);if(i>=0)deck.splice(i,1);}
   board.push(deck.pop()!,deck.pop()!);
   setGame({...game,players,board,pot,street:2,phase:'bet2',message:'The final two community cards are revealed. Make your second bet.'});
  }else{
   setGame({...game,players,pot,phase:'snipe',message:'Choose one exact hand to snipe, or pass. A matching hand is disqualified from winning.'});
  }
 };
 const chooseSnipe=(value:string)=>{
  if(game.phase!=='snipe')return;
  const players=game.players.map(p=>({...p}));
  const aiSnipes=aiSnipesFor(players,game.board);
  const snipes=[...(value?[value]:[]),...aiSnipes];
  const resolved=resolveRound(game,players,game.pot,snipes);
  setGame({...resolved,snipes,message:resolved.message+' Snipes fired: '+(snipes.length?snipes.map(s=>{const [rank,top]=s.split(':');return top+' '+(['','HIGH','PAIR','TWO PAIR','TRIPS','STRAIGHT','FULL HOUSE','FOUR'][Number(rank)]||'');}).join(', '):'none')+'.'});
 };
 const shown=(n:number)=> <div style={cardStyle}>{n}</div>;
 const finishRound=()=>{if(game.phase!=='result')return;nextHand();};
 const liveCount=game.players.filter(p=>!p.safe&&p.chips>0).length;
 const rankLabel=currentHand?currentHand.label+' · '+currentHand.top:'';
 return <div style={{maxWidth:560,margin:'0 auto',padding:'8px 2px',color:'#f4f0df'}}>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,flexWrap:'wrap'}}><div><div style={{fontSize:11,letterSpacing:2,color:'#d5bb7a',fontWeight:900}}>THE DEVIL'S PLAN · DEATH ROOM</div><div style={{fontSize:24,fontWeight:950,letterSpacing:1}}>SNIPER HOLD'EM</div></div><button style={btn} onClick={()=>setHelp(v=>!v)}>{help?'CLOSE RULES':'HOW TO PLAY'}</button></div>
  {help&&<div style={{margin:'12px 0',padding:12,border:'1px solid #718579',borderRadius:10,background:'#1e2e26'}}><b>THE OBJECTIVE</b><p style={muted}>Win chips until you reach 75. Pay 75 chips to secure survival. The last player left without safety loses.</p><b>THE HAND</b><p style={muted}>40 cards: four copies of 1–10. Two private cards, then two shared cards and a bet, then two more shared cards and a second bet. Make the best five-card hand.</p><b>RANKINGS</b><p style={muted}>Four of a kind · Full house · Straight · Three of a kind · Two pair · Pair · High card. No suits or flushes.</p><b>SNIPING</b><p style={muted}>Before showdown, name a hand by its type and key number. Any matching hand is pushed below every hand that was not sniped.</p></div>}
  <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:6,margin:'14px 0'}}>{game.players.map(p=><div key={p.id} style={{padding:8,borderRadius:8,border:p.id===0?'1px solid #d2b66d':'1px solid #52665a',background:p.safe?'#273c30':'#1e2e26',textAlign:'center'}}><div style={{fontSize:10,fontWeight:900,letterSpacing:1}}>{p.name}</div><div style={{fontSize:22,fontWeight:950,color:p.safe?'#d9c27f':'#f5efdc'}}>{p.chips}</div><div style={{fontSize:9,color:'#bac8bb'}}>{p.safe?'SAFE':p.folded?'FOLDED':p.chips===0?'BUST':'CHIPS'}</div></div>)}</div>
  <div style={{borderRadius:16,padding:12,background:'radial-gradient(ellipse at center,#315743,#183026 70%)',border:'2px solid #b59a5e',boxShadow:'inset 0 0 0 4px #16251e,0 8px 20px #0005'}}>
   <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'#d8c58d',fontWeight:900}}><span>HAND {game.hand} / 18</span><span>POT {game.pot} CHIPS</span></div>
   <div style={{textAlign:'center',margin:'16px 0 8px',fontSize:10,letterSpacing:2,color:'#d3c28c'}}>COMMUNITY CARDS</div><div style={{display:'flex',justifyContent:'center',gap:7,flexWrap:'wrap'}}>{game.board.map((n,i)=><div key={i}>{shown(n)}</div>)}{Array.from({length:4-game.board.length},(_,i)=><div key={'hidden'+i} style={{...cardStyle,background:'repeating-linear-gradient(45deg,#344b3d,#344b3d 5px,#24392e 5px,#24392e 10px)',color:'#d8c58d'}}>?</div>)}</div>
   <div style={{margin:'16px 0 6px',display:'flex',justifyContent:'center',gap:8}}>{me.cards.length?me.cards.map((n,i)=><div key={i}>{shown(n)}</div>):<span style={muted}>No cards this hand</span>}</div><div style={{textAlign:'center',fontSize:11,color:'#e2d4a6'}}>YOUR PRIVATE CARDS</div>
  </div>
  {currentHand&&<div style={{textAlign:'center',margin:'10px 0',fontSize:12,color:'#e2d4a6'}}>CURRENT BEST: <b>{rankLabel}</b></div>}
  <div style={{padding:'12px 0'}}><div style={{fontWeight:900,fontSize:13,marginBottom:8}}>{game.phase==='bet1'?'FIRST BETTING ROUND':game.phase==='bet2'?'SECOND BETTING ROUND':game.phase==='snipe'?'SNIPING PHASE':game.phase==='result'?'SHOWDOWN':'GAME COMPLETE'}</div><p style={{...muted,fontSize:13}}>{game.message}</p>
   {(game.phase==='bet1'||game.phase==='bet2')&&<div style={{display:'grid',gap:8}}><div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}><button style={btn} onClick={()=>bet('fold')}>FOLD</button><button style={btn} onClick={()=>bet('call')}>CHECK / CALL 1</button></div><div style={{display:'flex',gap:8,alignItems:'center',flexWrap:'wrap'}}><label style={muted}>Raise to:</label><input aria-label="Raise amount" type="number" min={1} max={10} value={raise} onChange={e=>setRaise(Math.max(1,Math.min(10,Number(e.target.value)||1)))} style={{width:70,padding:8,borderRadius:7}}/><button style={{...btn,background:'#a78343',color:'#1b241d'}} onClick={()=>bet('raise',raise)}>RAISE</button></div></div>}
   {game.phase==='snipe'&&<div style={{display:'grid',gap:8}}><div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}><label style={muted}>HAND TYPE<select value={snipeRank} onChange={e=>setSnipeRank(e.target.value)} style={{display:'block',width:'100%',padding:9,borderRadius:7,marginTop:5}}>{[{v:'7',t:'Four of a kind'},{v:'6',t:'Full house'},{v:'5',t:'Straight'},{v:'4',t:'Three of a kind'},{v:'3',t:'Two pair'},{v:'2',t:'One pair'},{v:'1',t:'High card'}].map(o=><option key={o.v} value={o.v}>{o.t}</option>)}</select></label><label style={muted}>KEY NUMBER<select value={snipeTop} onChange={e=>setSnipeTop(e.target.value)} style={{display:'block',width:'100%',padding:9,borderRadius:7,marginTop:5}}>{Array.from({length:10},(_,i)=>i+1).filter(n=>snipeRank!=='5'||n>=5).map(n=><option key={n} value={n}>{n}</option>)}</select></label></div><button style={{...btn,background:'#a78343',color:'#1b241d'}} onClick={()=>chooseSnipe(snipeRank+':'+snipeTop)}>FIRE SNIPE</button><button style={btn} onClick={()=>chooseSnipe('')}>PASS — NO SNIPE</button></div>}
   {game.phase==='result'&&<button style={{...btn,width:'100%',marginTop:8,background:'#a78343',color:'#1b241d'}} onClick={finishRound}>DEAL NEXT HAND</button>}
   {game.phase==='over'&&<div style={{marginTop:10,fontWeight:900,color:'#e3c77d'}}>TABLE CLOSED</div>}
  </div>
  <div style={{borderTop:'1px solid #53685a',paddingTop:10,display:'flex',justifyContent:'space-between',fontSize:11,color:'#aebdb2'}}><span>PLAYERS STILL IN: {liveCount}</span><span>SAFETY: 75 CHIPS</span></div>
  {history.length>0&&<details style={{marginTop:10}}><summary style={{cursor:'pointer',fontSize:12}}>RECENT HANDS</summary>{history.map((h,i)=><p key={i} style={muted}>{h}</p>)}</details>}
 </div>;
}
