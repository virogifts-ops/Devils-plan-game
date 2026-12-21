import * as React from 'react';
import { useRef, useState } from 'react';

type Props = { onWin: () => void; onLose?: () => void };
const LINKS: [number,number][] = [
  [0,1],[1,2],[2,5],[5,4],[4,7],[7,6],[7,8],[6,3],[3,0],[3,4],
  [8,17],
  [17,16],[16,13],[13,14],[14,11],[11,10],[10,9],[9,12],[12,15],[15,16],[13,10],
  [11,20],
  [18,19],[19,20],[20,23],[23,26],[26,25],[25,22],[22,21],[21,18],[19,22],[22,23],[23,24],[24,25]
];
const ADJ = new Map<number,number[]>();
for (const [a,b] of LINKS) {
  ADJ.set(a,[...(ADJ.get(a)||[]),b]);
  ADJ.set(b,[...(ADJ.get(b)||[]),a]);
}
const KEY_ROOMS = [6,14];
const MOVE_LIMIT = 22;
const roomName = (id:number) => {
  const floor = Math.floor(id/9)+1;
  return `L${floor} · ${String.fromCharCode(65+(id%9))}`;
};

export function SecretVaultGame({onWin,onLose}:Props) {
  const [room,setRoom] = useState(0);
  const [keys,setKeys] = useState<number[]>([]);
  const [relay,setRelay] = useState(false);
  const [moves,setMoves] = useState(0);
  const [rotation,setRotation] = useState(-8);
  const [tilt,setTilt] = useState(9);
  const [message,setMessage] = useState('You are in the entrance chamber. Find both access sigils, then reach the security relay.');
  const [finished,setFinished] = useState(false);
  const gesture=useRef<{x:number;y:number;rotation:number;tilt:number;pointerId:number}|null>(null);
  function startMapGesture(event:React.PointerEvent<HTMLDivElement>){
    if((event.target as HTMLElement).closest('button')) return;
    gesture.current={x:event.clientX,y:event.clientY,rotation,tilt,pointerId:event.pointerId};
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function moveMapGesture(event:React.PointerEvent<HTMLDivElement>){
    const start=gesture.current;if(!start||start.pointerId!==event.pointerId)return;
    const dx=event.clientX-start.x,dy=event.clientY-start.y;
    if(Math.abs(dx)+Math.abs(dy)>3){
      setRotation(Math.max(-65,Math.min(65,start.rotation+dx*.65)));
      setTilt(Math.max(-8,Math.min(38,start.tilt-dy*.42)));
    }
  }
  function endMapGesture(event:React.PointerEvent<HTMLDivElement>){
    if(gesture.current?.pointerId===event.pointerId)gesture.current=null;
  }
  const neighbours = ADJ.get(room)||[];
  const floorNames = ['THE ENTRY WING','THE SECURITY WING','THE INNER SANCTUM'];
  function moveTo(next:number) {
    if(finished || !neighbours.includes(next)) return;
    if(next===11 && keys.length<2) {
      setMessage('SECURITY RELAY SEALED · Find both access sigils before entering this chamber.');
      return;
    }
    if(next===26 && !relay) {
      setMessage('VAULT DOOR SEALED · Activate the security relay first.');
      return;
    }
    const count=moves+1;
    setMoves(count);
    setRoom(next);
    if(KEY_ROOMS.includes(next) && !keys.includes(next)) {
      const updated=[...keys,next];
      setKeys(updated);
      setMessage(updated.length===2
        ? 'SECOND SIGIL ACQUIRED · Both access sigils are recognised. Find the relay on Level 2.'
        : 'ACCESS SIGIL ACQUIRED · One more sigil remains somewhere deeper in the vault.');
    } else if(next===11) {
      setRelay(true);
      setMessage('SECURITY RELAY ONLINE · The inner sanctum has been unlocked. Reach the gold vault door on Level 3.');
    } else if(next===26) {
      setFinished(true);
      setMessage('VAULT BREACHED · The core has reached the inner chamber.');
      onWin();
      return;
    } else {
      setMessage(`Moved to ${roomName(next)}. Study the connected passages before committing to the next chamber.`);
    }
    if(count>=MOVE_LIMIT) {
      setFinished(true);
      setMessage('SECURITY TIMEOUT · The move allowance has been exhausted. Restart and plan a tighter route.');
      onLose?.();
    }
  }
  function reset() {
    setRoom(0);setKeys([]);setRelay(false);setMoves(0);setFinished(false);
    setMessage('Vault reset. Find both access sigils, activate the relay and reach the inner sanctum.');
  }

  return <div className="secret-vault">
    <style>{`
      .secret-vault{width:100%;max-width:680px;margin:0 auto;color:#e8e2d2}
      .sv-intro{display:flex;justify-content:space-between;align-items:center;gap:8px;margin:2px 0 12px;color:#d8c39a;font:700 10px 'DM Mono',monospace;letter-spacing:1.5px}
      .sv-hud{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:12px 0}
      .sv-stat{padding:10px 7px;text-align:center;border:1px solid #63543b;border-radius:9px;background:linear-gradient(145deg,#29251d,#171a18)}
      .sv-stat span{display:block;color:#a99b7d;font:9px 'DM Mono';letter-spacing:1px}
      .sv-stat strong{display:block;margin-top:5px;color:#f2d58d;font:700 19px 'DM Mono';font-variant-numeric:tabular-nums}
      .sv-stat strong.good{color:#8ce2b8}
      .sv-scene{position:relative;perspective:1100px;min-height:600px;padding:18px 8px 22px;overflow:hidden;border:1px solid #4d665d;border-radius:15px;background:radial-gradient(ellipse at 50% 35%,#24483e 0%,#111c1a 65%,#0a1110 100%);touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none}.sv-scene:active{cursor:grabbing}
      .sv-stack{display:grid;gap:14px;transform:rotateX(var(--sv-tilt)) rotateZ(var(--sv-rotation));transform-style:preserve-3d;transition:transform .35s cubic-bezier(.2,.7,.2,1);max-width:390px;margin:0 auto}
      .sv-floor{position:relative;padding:11px;border:1px solid #648477;border-radius:11px;background:linear-gradient(145deg,#29453cdd,#172a25ee);box-shadow:0 9px 22px #0008,inset 0 0 24px #7fffd00a;transform:translateZ(0)}
      .sv-floor.active{border-color:#e4c47b;box-shadow:0 0 0 1px #e4c47b66,0 10px 28px #000a,0 0 24px #d6b86a18}
      .sv-floor-head{display:flex;justify-content:space-between;gap:8px;margin:0 2px 9px;color:#b5c7b9;font:700 9px 'DM Mono';letter-spacing:1.4px}
      .sv-floor-head b{color:#e8cc8e}
      .sv-map{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;aspect-ratio:1}
      .sv-links{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0}
      .sv-link{stroke:#668477;stroke-width:3.5;stroke-linecap:round;opacity:.75}
      .sv-link.vertical{stroke:#d5b66f;stroke-width:5;stroke-dasharray:4 5;opacity:1}
      .sv-room{position:relative;z-index:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;padding:4px 2px;border:1px solid #526a5e;border-radius:8px;background:linear-gradient(145deg,#20372f,#14221e);color:#c8d6ca;font:700 10px 'DM Mono';transition:transform .15s,border-color .15s,background .15s;box-shadow:0 3px 0 #0b1411}
      .sv-room:disabled{opacity:.62;cursor:default}.sv-room:disabled .sv-symbol{color:#b79a65}.sv-room:disabled small{color:#d0b77f}
      .sv-room.available{border-color:#8ec9a9;background:linear-gradient(145deg,#315744,#1b382b);color:#e4f6e9;box-shadow:0 0 12px #75e2a522}
      .sv-room.current{border:2px solid #fff1bb;background:radial-gradient(circle,#e4c47b,#9c7739);color:#171a15;box-shadow:0 0 17px #f2d58d99,0 3px 0 #594323;transform:scale(1.04)}
      .sv-room.special{border-color:#c4a15d}
      .sv-room .sv-symbol{font-size:clamp(15px,4vw,21px);line-height:1.1}
      .sv-room small{font-size:7px;line-height:1.1;letter-spacing:.3px;opacity:.9}
      .sv-room.current small{color:#302515}
      .sv-floor-bridge{display:flex;justify-content:center;align-items:center;gap:9px;margin:10px 0 1px;color:#d8bb78;font:9px 'DM Mono';letter-spacing:1px}
      .sv-floor-bridge i{display:block;width:1px;height:15px;background:linear-gradient(#8b7548,#d7bd7d);box-shadow:0 0 8px #e5c77a}
      .sv-controls{display:flex;flex-wrap:wrap;justify-content:center;gap:7px;margin:12px 0}.sv-gesture-hint{display:flex;align-items:center;justify-content:center;gap:8px;margin:0 0 9px;padding:10px 12px;border:1px solid #577d69;border-radius:9px;background:#193329;color:#d9f0df;font:700 10px/1.45 'DM Mono';text-align:center}.sv-gesture-hint b{color:#f2d58d}.sv-map-guide{margin:0 0 9px;color:#c5d7c9;font:10px/1.5 'DM Mono';text-align:center}.sv-map-guide strong{color:#a8e1bc}
      .sv-controls button{min-height:38px;padding:8px 12px;border:1px solid #756343;border-radius:7px;background:#24271f;color:#e9d5a5;font:700 9px 'DM Mono';letter-spacing:.7px}
      .sv-controls button:active{transform:translateY(1px)}
      .sv-legend{display:flex;flex-wrap:wrap;justify-content:center;gap:12px;margin:10px 0;color:#b8b09e;font:9px 'DM Mono'}
      .sv-legend span{display:flex;align-items:center;gap:5px}
      .sv-dot{width:8px;height:8px;border-radius:50%;display:inline-block}
      .sv-message{min-height:62px;margin:12px 0;padding:13px;border:1px solid #786643;border-radius:9px;background:linear-gradient(120deg,#29251d,#171b18);color:#e8dfc9;font:11px/1.6 'DM Mono';text-align:center}
      .sv-objective{display:grid;gap:7px;padding:13px;border:1px solid #4b5f53;border-radius:10px;background:#121b17}
      .sv-objective h3{margin:0 0 2px;color:#e2c37f;font:700 10px 'DM Mono';letter-spacing:1.2px}
      .sv-objective div{display:flex;align-items:center;gap:8px;color:#c9c5b8;font-size:11px}
      .sv-objective b{margin-left:auto;color:#8ee0b3;font:9px 'DM Mono';white-space:nowrap}
      .sv-bottom{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-top:12px}
      .sv-bottom .primary-button,.sv-bottom .subtle-button{flex:1}
      @media(max-width:420px){.sv-scene{min-height:570px;padding:13px 5px}.sv-stack{gap:11px}.sv-floor{padding:8px}.sv-map{gap:5px}.sv-room{border-radius:6px}.sv-room small{font-size:6px}.sv-message{font-size:10px}}
      @media(prefers-reduced-motion:reduce){.sv-stack,.sv-room{transition:none}}
    `}</style>
    <div className="sv-intro"><strong>THE VAULT COMPLEX</strong><span>3 LEVELS · LIVE MAP</span></div>
    <p className="instruction">Navigate the connected chambers across three floors. Collect both access sigils, reach the Level 2 security relay, then enter the Level 3 inner sanctum. You have {MOVE_LIMIT} moves. You can backtrack, but every chamber entered uses a move.</p>
    <div className="sv-hud">
      <div className="sv-stat"><span>ACCESS SIGILS</span><strong className={keys.length===2?'good':''}>{keys.length}/2</strong></div>
      <div className="sv-stat"><span>SECURITY RELAY</span><strong className={relay?'good':''}>{relay?'ON':'OFF'}</strong></div>
      <div className="sv-stat"><span>MOVES LEFT</span><strong className={MOVE_LIMIT-moves<=5?'':'good'}>{MOVE_LIMIT-moves}</strong></div>
    </div>
    <div className="sv-gesture-hint"><span>☝️</span><span><b>SWIPE THE MAP</b> left / right to rotate · up / down to tilt</span></div>
    <p className="sv-map-guide">Tap a <strong>glowing green chamber</strong> connected to your current room to move one step. Gold rooms are objectives.</p>
    <div className="sv-scene" onPointerDown={startMapGesture} onPointerMove={moveMapGesture} onPointerUp={endMapGesture} onPointerCancel={endMapGesture}>
      <div className="sv-stack" style={{'--sv-tilt':tilt+'deg','--sv-rotation':rotation+'deg'} as React.CSSProperties}>
        {[0,1,2].map(floor=><section key={floor} className={'sv-floor '+(Math.floor(room/9)===floor?'active':'')}>
          <div className="sv-floor-head"><span>{floorNames[floor]}</span><b>LEVEL {floor+1}</b></div>
          <div className="sv-map">
            <svg className="sv-links" viewBox="0 0 300 300" preserveAspectRatio="none">
              {LINKS.filter(([a,b])=>Math.floor(a/9)===floor&&Math.floor(b/9)===floor).map(([a,b])=>{
                const ax=50+(a%3)*100,ay=50+(Math.floor((a%9)/3))*100,bx=50+(b%3)*100,by=50+(Math.floor((b%9)/3))*100;
                return <line key={a+'-'+b} className="sv-link" x1={ax} y1={ay} x2={bx} y2={by}/>;
              })}
            </svg>
            {Array.from({length:9},(_,local)=>{
              const id=floor*9+local,active=room===id,canMove=neighbours.includes(id)&&!finished,locked=(id===11&&keys.length<2)||(id===26&&!relay);
              const special=id===0||id===26||KEY_ROOMS.includes(id)||id===11;
              const symbol=id===0?'⌂':id===26?'⬡':KEY_ROOMS.includes(id)?(keys.includes(id)?'✓':'✧'):id===11?(relay?'◉':'⊙'):active?'●':'◇';
              const label=id===0?'ENTRY':id===26?(relay?'VAULT':'SEALED'):KEY_ROOMS.includes(id)?(keys.includes(id)?'CLEARED':'SIGIL'):id===11?(keys.length===2?'RELAY':'LOCKED'):String.fromCharCode(65+local);
              return <button key={id} className={'sv-room '+(active?'current ':'')+(canMove?'available ':'')+(special?'special':'')} disabled={!canMove} onClick={()=>moveTo(id)} aria-label={`Level ${floor+1}, chamber ${String.fromCharCode(65+local)}${locked?', sealed':''}`}>
                <span className="sv-symbol">{symbol}</span><small>{active?'YOU':label}</small>
              </button>;
            })}
          </div>
          {floor<2&&<div className="sv-floor-bridge"><i/>{floor===0?'LIFT SHAFT · LEVEL 1 I ↕ LEVEL 2 I':'LIFT SHAFT · LEVEL 2 C ↕ LEVEL 3 C'}<i/></div>}
        </section>)}
      </div>
    </div>
    <div className="sv-legend">
      <span><i className="sv-dot" style={{background:'#e4c47b'}}/>YOU</span>
      <span><i className="sv-dot" style={{background:'#8ec9a9'}}/>CONNECTED</span>
      <span><i className="sv-dot" style={{background:'#c4a15d'}}/>SPECIAL ROOM</span>
    </div>
    <div className="sv-controls">
      <button onClick={()=>setRotation(v=>Math.max(-65,v-15))}>↶ ROTATE LEFT</button>
      <button onClick={()=>setRotation(v=>Math.min(65,v+15))}>ROTATE RIGHT ↷</button>
      <button onClick={()=>setTilt(v=>v===9?22:9)}>TILT VIEW</button>
      <button onClick={()=>setRotation(0)}>RESET VIEW</button>
    </div>
    <div className="sv-message" aria-live="polite">{message}</div>
    <div className="sv-objective">
      <h3>VAULT BREACH SEQUENCE</h3>
      <div>01 · Find the first access sigil <b>{keys.includes(6)?'ACQUIRED':'SEARCH'}</b></div>
      <div>02 · Find the second access sigil <b>{keys.includes(14)?'ACQUIRED':'SEARCH'}</b></div>
      <div>03 · Activate the Level 2 relay <b>{relay?'ONLINE':'SEALED'}</b></div>
      <div>04 · Reach the Level 3 vault door <b>{finished?'BREACHED':'LOCKED'}</b></div>
    </div>
    <div className="sv-bottom">
      <button className="subtle-button" onClick={reset}>RESTART VAULT</button>
      <span className="instruction" style={{margin:0,textAlign:'right'}}>CURRENT CHAMBER<br/><strong>{roomName(room)}</strong></span>
    </div>
  </div>;
}
