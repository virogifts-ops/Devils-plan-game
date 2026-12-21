import React, { useMemo, useState } from 'react';
import { compare, createDeck, evaluate, type HandRank } from './sniperHoldemLogic';

type Player = { id:number; name:string; chips:number };
type Deal = { hand:number; players:[{cards:number[]},{cards:number[]}]; board:number[]; pot:number; result?:string; winner?:number|null; phase:'call'|'result'|'over'; message:string };
const labels:Record<number,string>={7:'Four of a kind',6:'Full house',5:'Straight',4:'Three of a kind',3:'Two pair',2:'One pair',1:'High card'};
const card:React.CSSProperties={width:46,height:62,borderRadius:8,background:'linear-gradient(145deg,#fffdf4,#e6dfc9)',color:'#17231d',display:'grid',placeItems:'center',fontWeight:900,fontSize:25,border:'1px solid #c6bda7',boxShadow:'0 3px 8px #0005'};
const button:React.CSSProperties={border:'1px solid #718579',borderRadius:9,padding:'11px 14px',background:'#2b4035',color:'#f4f0df',fontWeight:850,cursor:'pointer'};
const muted:React.CSSProperties={fontSize:12,color:'#bdc9bf',lineHeight:1.5};
function shuffled<T>(items:T[],rand:()=>number){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function deal(seed:number,hand:number,user:number,rival:number):Deal{
 let x=(seed+hand*2654435761)>>>0;const rand=()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x/4294967296;};
 const deck=shuffled(createDeck(),rand);
 const userCards=[deck.pop()!,deck.pop()!],rivalCards=[deck.pop()!,deck.pop()!],board=[deck.pop()!,deck.pop()!,deck.pop()!];
 return {hand,players:[{cards:userCards},{cards:rivalCards}],board,pot:2,phase:'call',message:'Study your two cards and the three shared cards. You can take one sniper shot this match, or let the hands compete.'};
}
function best(cards:number[]):HandRank{return evaluate(cards);}
function winnerOf(a:HandRank,b:HandRank):number|null{const c=compare(a,b);return c>0?0:c<0?1:null;}
export function SniperHoldem({seed,onWin,onLose}:{seed:number;onWin:()=>void;onLose?:()=>void}){
 const [chips,setChips]=useState<[number,number]>([20,20]);
 const [shots,setShots]=useState(3);
 const [game,setGame]=useState<Deal>(()=>deal(seed,1,20,20));
 const [guess,setGuess]=useState('2');
 const [help,setHelp]=useState(false);
 const [finished,setFinished]=useState(false);
 const userHand=useMemo(()=>best([...game.players[0].cards,...game.board]),[game]);
 const rivalHand=useMemo(()=>best([...game.players[1].cards,...game.board]),[game]);
 const cardView=(n:number)=><div style={card}>{n}</div>;
 const conclude=(shot:boolean)=>{
  if(game.phase!=='call'||finished)return;
  const correct=shot&&Number(guess)===rivalHand.rank;
  const natural=winnerOf(userHand,rivalHand);
  const handWinner=correct?0:natural;
  const next:[number,number]=[chips[0],chips[1]];
  if(handWinner===0)next[0]+=game.pot;
  else if(handWinner===1)next[1]+=game.pot;
  else {next[0]+=1;next[1]+=1;}
  const outcome=handWinner===0?'You win the pot.':handWinner===1?'The rival wins the pot.':'Split pot — equal hands.';
  const text=correct?'Perfect shot! You correctly called the rival’s '+rivalHand.label+'. '+outcome:shot?'Missed shot — the normal showdown decides it. '+outcome:outcome;
  setChips(next);
  setGame({...game,phase:'result',winner:handWinner,result:text,message:text});
 };
 const nextHand=()=>{
  if(game.phase!=='result'||finished)return;
  if(chips[0]>=30){setFinished(true);setGame(g=>({...g,phase:'over',message:'You reached 30 chips. You win the head-to-head match!'}));onWin();return;}
  if(chips[1]>=30||chips[0]===0||game.hand>=10){
   const won=chips[0]>chips[1];setFinished(true);setGame(g=>({...g,phase:'over',message:won?'Ten hands complete. You finish with more chips — victory!':'The rival finishes ahead. You lose the match.'}));
   if(won)onWin();else onLose?.();return;
  }
  setGame(deal(seed,game.hand+1,chips[0],chips[1]));
 };
 const callShot=()=>{if(shots<=0)return;setShots(v=>v-1);conclude(true);};
 const liveLabel=game.phase==='call'?'MAKE YOUR CALL':game.phase==='result'?'SHOWDOWN':'MATCH COMPLETE';
 return <div style={{maxWidth:560,margin:'0 auto',padding:'8px 2px',color:'#f4f0df'}}>
  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',gap:8,flexWrap:'wrap'}}>
   <div><div style={{fontSize:11,letterSpacing:2,color:'#d5bb7a',fontWeight:900}}>THE DEVIL'S PLAN · DEATH ROOM</div><div style={{fontSize:24,fontWeight:950,letterSpacing:1}}>SNIPER HOLD'EM</div><div style={{fontSize:12,color:'#d8c58d'}}>HEAD-TO-HEAD · 1 VS 1</div></div>
   <button style={button} onClick={()=>setHelp(v=>!v)}>{help?'CLOSE RULES':'HOW TO PLAY'}</button>
  </div>
  {help&&<div style={{margin:'12px 0',padding:12,border:'1px solid #718579',borderRadius:10,background:'#1e2e26'}}>
   <b>THE AIM</b><p style={muted}>Beat one rival over up to 10 hands. You both start with 20 chips. Reach 30 chips to win immediately; otherwise the player with more chips after hand 10 wins.</p>
   <b>EACH HAND</b><p style={muted}>You get two private cards. Three shared cards are dealt face-up. Together, your two cards and the three shared cards make your five-card poker hand. The rival’s private cards stay hidden until the showdown.</p>
   <b>YOUR SNIPER SHOTS</b><p style={muted}>You have three shots for the whole match. Before the showdown, choose the type of hand you think the rival has. If you guess correctly, your rival’s hand is disqualified and you win the pot. If you miss, the normal poker showdown decides the winner. You can also save your shots and skip.</p>
   <b>HAND ORDER</b><p style={muted}>Four of a kind beats full house, straight, three of a kind, two pair, one pair, then high card. If both hands have the same type, the higher number wins.</p>
  </div>}
  <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8,margin:'14px 0'}}>
   {[{name:'YOU',value:chips[0]},{name:'RIVAL',value:chips[1]}].map((p,i)=><div key={p.name} style={{padding:10,borderRadius:9,border:i===0?'1px solid #d2b66d':'1px solid #52665a',background:'#1e2e26',textAlign:'center'}}><div style={{fontSize:11,fontWeight:900,letterSpacing:1}}>{p.name}</div><div style={{fontSize:26,fontWeight:950,color:'#f5efdc'}}>{p.value}</div><div style={{fontSize:10,color:'#bac8bb'}}>CHIPS</div></div>)}
  </div>
  <div style={{borderRadius:16,padding:13,background:'radial-gradient(ellipse at center,#315743,#183026 70%)',border:'2px solid #b59a5e',boxShadow:'inset 0 0 0 4px #16251e,0 8px 20px #0005'}}>
   <div style={{display:'flex',justifyContent:'space-between',fontSize:11,color:'#d8c58d',fontWeight:900}}><span>HAND {game.hand} / 10</span><span>POT {game.pot} CHIPS</span></div>
   <div style={{textAlign:'center',margin:'16px 0 8px',fontSize:10,letterSpacing:2,color:'#d3c28c'}}>THREE SHARED CARDS</div>
   <div style={{display:'flex',justifyContent:'center',gap:8}}>{game.board.map((n,i)=><div key={i}>{cardView(n)}</div>)}</div>
   <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12,marginTop:17}}>
    <div style={{textAlign:'center'}}><div style={{fontSize:10,color:'#e2d4a6',marginBottom:7,fontWeight:900}}>YOUR PRIVATE CARDS</div><div style={{display:'flex',justifyContent:'center',gap:6}}>{game.players[0].cards.map((n,i)=><div key={i}>{cardView(n)}</div>)}</div><div style={{fontSize:11,color:'#e2d4a6',marginTop:6}}>Your hand: <b>{userHand.label}</b></div></div>
    <div style={{textAlign:'center'}}><div style={{fontSize:10,color:'#e2d4a6',marginBottom:7,fontWeight:900}}>RIVAL'S PRIVATE CARDS</div><div style={{display:'flex',justifyContent:'center',gap:6}}>{game.phase==='result'||game.phase==='over'?game.players[1].cards.map((n,i)=><div key={i}>{cardView(n)}</div>):[0,1].map(i=><div key={i} style={{...card,background:'repeating-linear-gradient(45deg,#344b3d,#344b3d 5px,#24392e 5px,#24392e 10px)',color:'#d8c58d'}}>?</div>)}</div><div style={{fontSize:11,color:'#e2d4a6',marginTop:6}}>{game.phase==='result'||game.phase==='over'?<>Rival hand: <b>{rivalHand.label}</b></>:'Hidden until showdown'}</div></div>
   </div>
  </div>
  <div style={{padding:'13px 0'}}>
   <div style={{fontWeight:900,fontSize:13,marginBottom:8}}>{liveLabel}</div><p style={{...muted,fontSize:13}}>{game.message}</p>
   {game.phase==='call'&&<div style={{display:'grid',gap:9}}>
    <div style={{padding:11,border:'1px solid #718579',borderRadius:10,background:'#1e2e26'}}><div style={{fontWeight:900,fontSize:12,marginBottom:5}}>SNIPER SHOTS LEFT: {shots}</div><p style={muted}>Choose the hand type you think your rival holds. A correct call wins the pot.</p>
     <select value={guess} onChange={e=>setGuess(e.target.value)} disabled={shots===0} style={{width:'100%',padding:11,borderRadius:8,marginBottom:8}}>{Object.entries(labels).sort((a,b)=>Number(b[0])-Number(a[0])).map(([rank,label])=><option key={rank} value={rank}>{label}</option>)}</select>
     <button style={{...button,width:'100%',background:'#a78343',color:'#1b241d'}} disabled={shots===0} onClick={callShot}>TAKE SNIPER SHOT</button>
    </div>
    <button style={{...button,width:'100%'}} onClick={()=>conclude(false)}>SKIP SHOT — SHOWDOWN</button>
   </div>}
   {game.phase==='result'&&<button style={{...button,width:'100%',marginTop:8,background:'#a78343',color:'#1b241d'}} onClick={nextHand}>NEXT HAND</button>}
   {game.phase==='over'&&<div style={{marginTop:10,fontWeight:900,color:'#e3c77d'}}>TABLE CLOSED</div>}
  </div>
  <div style={{borderTop:'1px solid #53685a',paddingTop:10,display:'flex',justifyContent:'space-between',fontSize:11,color:'#aebdb2'}}><span>SNIPER SHOTS: {shots} / 3</span><span>FIRST TO 30 CHIPS WINS</span></div>
 </div>;
}
