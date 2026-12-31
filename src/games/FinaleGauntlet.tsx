import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NewCampaignGame } from './NewCampaignGames';
import { countAllRectangles, countTheRectangles } from './count-the-rectangles';
import { MirrorsTrial } from '../angel/trials/Games4';
import type { Play } from '../angel/trials/shared';
import { FINALE_ATTEMPTS, loadFinaleStage, saveFinaleStage } from '../finale';

const TITLES = ['SHATTERED MEMORIES', 'THE DEVIL’S GRID', 'THE HELLBOUND DIE', 'INFERNAL SIGILS', 'MIRRORS OF DAMNATION'];
const SUBTITLES = ['REBUILD THE PATTERN', 'COUNT THE HIDDEN RECTANGLES', 'ROLL THE SKULL HOME', 'REVERSE THE SIGIL SEQUENCE', 'GUIDE ALL THREE GEMS TO THE EXIT'];

function MemoryRound({ seed, active, onWin, onLose }: { seed:number; active:boolean; onWin:()=>void; onLose:()=>void }) {
  const size = 4;
  const colours = ['#b64e4e','#d29a37','#57936b','#4d80b6','#8a66a8','#ded5bd'];
  const symbols = ['◆','●','✦','▲','⬟','✚'];
  const pattern = useMemo(() => { let x=seed>>>0; return Array.from({length:size*size},()=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return x%6;}); },[seed]);
  const [visible,setVisible] = useState(true);
  const [placed,setPlaced] = useState<(number|null)[]>(Array(size*size).fill(null));
  const [selected,setSelected] = useState(0);
  const [seconds,setSeconds] = useState(23);
  useEffect(()=>{if(!visible||!active)return;const start=Date.now();const timer=window.setInterval(()=>{const left=Math.max(0,23-Math.floor((Date.now()-start)/1000));setSeconds(left);if(left===0){setVisible(false);window.clearInterval(timer);}},200);return()=>window.clearInterval(timer);},[visible,active]);
  const complete=placed.every(v=>v!==null);
  return <div className="finale-memory">
    <p className="instruction">{visible?'Memorise all 16 positions. The pattern hides in '+seconds+' seconds.':'Rebuild the 4 × 4 pattern. Select a colour, then fill each square.'}</p>
    <div style={{display:'grid',gridTemplateColumns:'repeat(4,minmax(0,1fr))',gap:5,maxWidth:420,margin:'12px auto'}}>
      {pattern.map((v,i)=>{const shown=visible?v:placed[i];return <button key={i} disabled={visible} onClick={()=>setPlaced(old=>old.map((x,k)=>k===i?selected:x))} aria-label={'Row '+(Math.floor(i/4)+1)+', column '+(i%4+1)} style={{aspectRatio:'1',borderRadius:8,border:'1px solid #a98c5a',background:shown===null?'#302a2a':colours[shown],color:'#fff',fontSize:22,fontWeight:900}}>{shown===null?'?':symbols[shown]}</button>;})}
    </div>
    {!visible&&<><div style={{display:'grid',gridTemplateColumns:'repeat(6,minmax(0,1fr))',gap:6,maxWidth:420,margin:'10px auto'}}>{colours.map((c,i)=><button key={i} onClick={()=>setSelected(i)} aria-label={'Select colour '+(i+1)} style={{height:42,borderRadius:8,border:selected===i?'3px solid #fff':'1px solid #a98c5a',background:c,color:'#fff',fontWeight:900}}>{symbols[i]}</button>)}</div><p className="instruction">Selected colour: {symbols[selected]} · {placed.filter(v=>v!==null).length}/16 filled</p><button className="primary-button full" disabled={!complete} onClick={()=>{if(placed.every((v,i)=>v===pattern[i]))onWin();else onLose();}}>CHECK PATTERN</button></>}
  </div>;
}

function RectangleRound({seed,onWin,onLose}:{seed:number;onWin:()=>void;onLose:()=>void}) {
  const config={rows:5,cols:5,target:7,valueMin:1,valueMax:3,minSolutions:4,maxSolutions:12,mode:'count' as const,shape:['00100','01110','11111','01110','00100']};
  const puzzle=useMemo(()=>countTheRectangles.generate(seed,config),[seed]);
  const [answer,setAnswer]=useState('');
  const examples=countAllRectangles(puzzle.grid,puzzle.target);
  return <div>
    <div className="rectangle-target"><span>TARGET SUM</span><strong>{puzzle.target}</strong><small>COUNT EVERY MATCHING RECTANGLE</small></div>
    <div className="rectangle-grid" style={{gridTemplateColumns:'repeat(5,minmax(0,1fr))',maxWidth:420,margin:'12px auto'}}>{puzzle.grid.flatMap((row,r)=>row.map((v,c)=><div className={'rectangle-cell '+(v<0?'rectangle-empty':'')} key={r+'-'+c}>{v<0?'×':v}</div>))}</div>
    <p className="instruction">Count every contiguous rectangle whose values add to 7. Single cells and overlapping rectangles count. The four corners of each rectangle must follow the grid lines.</p>
    <div className="rectangle-entry"><input type="number" min="0" inputMode="numeric" value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Your total"/><button className="primary-button" disabled={!answer.trim()} onClick={()=>Number(answer)===examples.length?onWin():onLose()}>SUBMIT COUNT</button></div>
  </div>;
}

export function FinaleGauntlet({seed,active,onWin,onLose,tester=false,onSkip}:{seed:number;active:boolean;onWin:()=>void;onLose:()=>void;tester?:boolean;onSkip:()=>void}) {
  const saved=useMemo(()=>loadFinaleStage(),[]);
  const [stage,setStage]=useState(saved.stage);
  const [attemptsUsed,setAttemptsUsed]=useState(()=>Array.from({length:5},(_,i)=>i===saved.stage?saved.tries:0));
  const [roundKey,setRoundKey]=useState(0);
  const resolved=useRef(false);
  const handleLose=useCallback(()=>{if(resolved.current)return;resolved.current=true;const used=attemptsUsed[stage]+1;setAttemptsUsed(prev=>prev.map((v,i)=>i===stage?used:v));if(used>=FINALE_ATTEMPTS[stage]){saveFinaleStage(0,0);onLose();return;}saveFinaleStage(stage,used);setRoundKey(v=>v+1);},[attemptsUsed,stage,onLose]);
  const handleWin=useCallback(()=>{if(resolved.current)return;resolved.current=true;if(stage===4){saveFinaleStage(0,0);onWin();return;}const next=stage+1;setStage(next);saveFinaleStage(next,0);setRoundKey(v=>v+1);},[stage,onWin]);
  const play=useMemo<Play>(()=>({seed:seed+stage*104729+roundKey*7919,over:false,paused:!active,tester:false,lose:handleLose,again:handleLose,win:handleWin,moves:{current:null}}),[seed,stage,roundKey,active,handleLose,handleWin]);
  useEffect(()=>{resolved.current=false;},[stage,roundKey]);
  const attemptsLeft=Math.max(0,FINALE_ATTEMPTS[stage]-attemptsUsed[stage]);
  const skip=()=>{if(!tester)return;resolved.current=true;onSkip();if(stage===4){saveFinaleStage(0,0);onWin();return;}const next=stage+1;setStage(next);setAttemptsUsed(prev=>prev.map((v,i)=>i===next?0:v));saveFinaleStage(next,0);setRoundKey(v=>v+1);};
  return <section className="finale-gauntlet">
    <div className="panel-intro"><strong>THE FINAL GAUNTLET</strong><span> · TRIAL {stage+1} OF 5</span></div>
    <h2 style={{textAlign:'center',letterSpacing:'.08em',fontSize:22}}>{TITLES[stage]}</h2>
    <p className="instruction" style={{textAlign:'center'}}>{SUBTITLES[stage]}</p>
    <div style={{display:'grid',gridTemplateColumns:'repeat(5,1fr)',gap:5,margin:'12px 0'}}>{TITLES.map((title,i)=><div key={title} aria-label={title} style={{height:5,borderRadius:8,background:i<stage?'#c7a45d':i===stage?'#f1dfaa':'#4a4141'}}/>)}</div>
    <p className="instruction" style={{textAlign:'center'}}>ATTEMPTS REMAINING: {attemptsLeft} · THIS TRIAL HAS ITS OWN ATTEMPT LIMIT.</p>
    {stage===0?<MemoryRound key={'memory-'+roundKey} seed={seed+roundKey*7919} active={active} onWin={handleWin} onLose={handleLose}/>:null}
    {stage===1?<RectangleRound key={'rect-'+roundKey} seed={seed+roundKey*7919+31} onWin={handleWin} onLose={handleLose}/>:null}
    {stage===2?<NewCampaignGame key={'die-'+roundKey} gameId="devils-die" seed={seed+roundKey*7919+53} difficulty={10} active={active} onWin={handleWin} onLose={handleLose}/>:null}
    {stage===3?<NewCampaignGame key={'sigil-'+roundKey} gameId="colour-conspiracy" seed={seed+roundKey*7919+79} difficulty={7} active={active} onWin={handleWin} onLose={handleLose}/>:null}
    {stage===4?<MirrorsTrial key={'mirrors-'+roundKey} play={play}/>:null}
    {tester&&<button className="subtle-button full" onClick={skip}>TEST ONLY: SKIP THIS TRIAL</button>}
  </section>;
}
