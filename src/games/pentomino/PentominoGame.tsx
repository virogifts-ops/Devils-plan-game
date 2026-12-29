import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { pentominoPuzzle, orientationCells, orientationCount, canPlace, occupied } from './index';
import type { Placement } from './index';

const reducer = pentominoPuzzle.reduce;
const palette=['#8eaf83','#c5a66d','#7f9fb0','#b78c9b','#c18e68','#8c91bd'];
type DragState={piece:string;pointerId:number;origin:'tray'|'board';x:number;y:number;anchor:number|null};
function Mini({piece,orientation}:{piece:string;orientation:number}) {
 const cells=orientationCells(piece,orientation),rows=Math.max(...cells.map(c=>c[0]))+1,cols=Math.max(...cells.map(c=>c[1]))+1;
 return <span style={{display:'grid',gridTemplateColumns:`repeat(${cols},11px)`,gap:2,pointerEvents:'none'}}>{Array.from({length:rows*cols},(_,i)=>{const on=cells.some(([r,c])=>r*cols+c===i);return <i key={i} style={{width:11,height:11,borderRadius:2,background:on?'currentColor':'transparent',opacity:on?1:0,border:on?'1px solid #ffffff55':'1px solid transparent'}}/>;})}</span>;
}
export function PentominoGame({seed,difficulty=9,onWin,hintRef}:{seed:number;difficulty?:number;onWin:()=>void;hintRef?:{current:((tier:1|2|3)=>string)|null}}) {
 const pieceCount=difficulty>=9?6:5;
 const initial=useMemo(()=>pentominoPuzzle.generate(seed,{pieces:pieceCount}),[seed,pieceCount]);
 const [state,dispatch]=useReducer(reducer,initial);
 const [selected,setSelected]=useState<string|null>(null);
 const [orient,setOrient]=useState<Record<string,number>>({});
 const [drag,setDrag]=useState<DragState|null>(null);
 const [message,setMessage]=useState('Drag a piece from the rack onto the matching silhouette. Rotate or flip it to make it fit.');
 const [flash,setFlash]=useState<{cells:number[];valid:boolean}|null>(null);
 const rootRef=useRef<HTMLDivElement|null>(null),boardRef=useRef<HTMLDivElement|null>(null),flashTimer=useRef<ReturnType<typeof setTimeout>|null>(null);
 const won=pentominoPuzzle.isWon(state),taken=occupied(state),placedCount=state.pieces.filter(id=>state.placements[id]).length;
 useEffect(()=>{if(won)onWin();},[won,onWin]);
 if(hintRef)hintRef.current=tier=>pentominoPuzzle.hint(state,tier).text??'Try the tightest corner of the silhouette.';
 function anchorAt(x:number,y:number):number|null {
  const rect=boardRef.current?.getBoundingClientRect();if(!rect||x<rect.left||y<rect.top||x>rect.right||y>rect.bottom)return null;
  const col=Math.min(state.cols-1,Math.floor((x-rect.left)/(rect.width/state.cols))),row=Math.min(state.rows-1,Math.floor((y-rect.top)/(rect.height/state.rows)));
  return row*state.cols+col;
 }
 function shape(id:string,orientation=orient[id]??0){return orientationCells(id,orientation);}
 function previewCells(anchor:number|null,id=selected):number[] {
  if(anchor===null||id===null)return [];
  const row=Math.floor(anchor/state.cols),col=anchor%state.cols;
  return shape(id).map(([r,c])=>{const rr=row+r,cc=col+c;return rr>=state.rows||cc>=state.cols?-1:rr*state.cols+cc;});
 }
 function startDrag(id:string,origin:'tray'|'board',e:React.PointerEvent) {
  if(state.phase==='won')return;e.preventDefault();setSelected(id);
  if(origin==='board')dispatch({type:'REMOVE',piece:id});
  const point={x:e.clientX,y:e.clientY};
  setDrag({piece:id,pointerId:e.pointerId,origin,...point,anchor:anchorAt(e.clientX,e.clientY)});
  try{rootRef.current?.setPointerCapture(e.pointerId);}catch{}
 }
 function moveDrag(e:React.PointerEvent) {
  if(!drag||drag.pointerId!==e.pointerId)return;
  setDrag({...drag,x:e.clientX,y:e.clientY,anchor:anchorAt(e.clientX,e.clientY)});
 }
 function finishDrag(e:React.PointerEvent) {
  if(!drag||drag.pointerId!==e.pointerId)return;
  const anchor=anchorAt(e.clientX,e.clientY),cells=previewCells(anchor,drag.piece);
  const row=anchor===null?-1:Math.floor(anchor/state.cols),col=anchor===null?-1:anchor%state.cols;
  const placement:Placement={piece:drag.piece,orientation:orient[drag.piece]??0,row,col};
  const valid=anchor!==null&&canPlace(state,placement);
  setDrag(null);
  if(valid){dispatch({type:'PLACE',...placement});setSelected(drag.piece);setMessage('Nice fit. Keep arranging the remaining pieces.');setFlash({cells,valid:true});}
  else{setMessage('That placement does not fit. Try another spot, or rotate or flip the piece.');setFlash({cells:cells.filter(i=>i>=0),valid:false});}
  if(flashTimer.current)clearTimeout(flashTimer.current);flashTimer.current=setTimeout(()=>setFlash(null),420);
 }
 function rotate(direction:1|-1) {
  if(!selected)return;const count=orientationCount(selected),next=((orient[selected]??0)+direction+count)%count;
  const placed=state.placements[selected];
  if(placed){const candidate={...placed,orientation:next};if(canPlace(state,candidate)){dispatch({type:'PLACE',...candidate});setOrient(v=>({...v,[selected]:next}));setMessage('Piece rotated in place.');return;}dispatch({type:'REMOVE',piece:selected});setMessage('Piece picked up. Drop it into a new position after rotating.');}
  setOrient(v=>({...v,[selected]:next}));
 }
 function flip(){if(!selected)return;const count=orientationCount(selected),current=orient[selected]??0,target=(current+Math.max(1,Math.floor(count/2)))%count,placed=state.placements[selected];if(placed){const candidate={...placed,orientation:target};if(canPlace(state,candidate)){dispatch({type:'PLACE',...candidate});setOrient(v=>({...v,[selected]:target}));setMessage('Piece flipped in place.');return;}dispatch({type:'REMOVE',piece:selected});setMessage('Piece picked up. Drop it into a new position after flipping.');}setOrient(v=>({...v,[selected]:target}));}
 const ghost=drag?shape(drag.piece):null,candidate=drag?previewCells(drag.anchor,drag.piece):[],legal=!!drag&&drag.anchor!==null&&canPlace(state,{piece:drag.piece,orientation:orient[drag.piece]??0,row:Math.floor(drag.anchor/state.cols),col:drag.anchor%state.cols});
 return <div ref={rootRef} tabIndex={0} onPointerMove={moveDrag} onPointerUp={finishDrag} onPointerCancel={()=>setDrag(null)} style={{position:'relative',outline:'none',userSelect:'none',touchAction:'pan-y'}}>
 <style>{`
 .pb-board{display:grid;gap:3px;margin:14px auto;width:min(100%,390px);background:#262020;padding:5px;border:1px solid #836f6f;border-radius:12px;box-shadow:0 8px 24px rgb(var(--shadow-rgb) / 0.4)}
 .pb-cell,.pb-void{aspect-ratio:1;min-width:0;min-height:0;border-radius:4px}
 .pb-void{background:transparent}
 .pb-cell{border:1px dashed #857070;background:#3b3131;touch-action:none;cursor:grab;transition:background .1s,transform .1s}
 .pb-cell.filled{border:1px solid #ffffff55}
 .pb-cell.preview{outline:2px solid #78d28d;outline-offset:-2px;filter:brightness(1.3)}
 .pb-cell.invalid{outline:2px solid #f06a70;outline-offset:-2px;background:#7c3037}
 .pb-rack{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;max-width:440px;margin:14px auto;min-height:84px}
 .pb-piece{min-width:72px;min-height:72px;padding:8px;border-radius:10px;border:1px solid #877171;background:#3e3535;color:#d7d3cb;display:grid;place-items:center;gap:5px;touch-action:none;cursor:grab;box-shadow:0 4px 0 #211c1c;transition:transform .15s,opacity .15s}
 .pb-piece.selected{border:2px solid #e4c77d;box-shadow:0 0 14px #d8b96a66,0 4px 0 #211c1c;transform:translateY(-2px)}
 .pb-piece.placed{opacity:.45}
 .pb-controls{display:flex;justify-content:center;gap:18px;flex-wrap:wrap;margin:12px auto}
 .pb-control{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:72px}
 .pb-controls button{width:58px;min-width:58px;min-height:48px;border-radius:24px;border:1px solid #ddc78e;background:#3e3535;color:#fff;font-size:23px}
 .pb-control small{font-size:11px;font-weight:700;letter-spacing:.08em;color:#e4d8b8;text-transform:uppercase}
 @media(prefers-reduced-motion:reduce){.pb-cell,.pb-piece{transition:none}}
 `}</style>
 <p className="instruction">Drag each piece from the rack onto the silhouette. Pieces snap to the grid. Green shows a valid fit; red shows an overlap or a piece outside the shape. You can also drag a placed piece to move it.</p>
 <div ref={boardRef} className="pb-board" style={{gridTemplateColumns:`repeat(${state.cols},minmax(0,1fr))`,maxWidth:Math.min(390,state.cols*48)}}>
 {state.board.map((on,i)=>{const owner=taken.get(i),isCandidate=candidate.includes(i),flashCell=flash?.cells.includes(i);const colour=owner?palette[state.pieces.indexOf(owner)%palette.length]:isCandidate?(legal?'#55c879':'#e15d5d'):flashCell?(flash!.valid?'#55c879':'#e15d5d'):undefined;return on?<div key={i} className={`pb-cell ${owner?'filled':''} ${isCandidate?(legal?'preview':'invalid'):''}`} onPointerDown={e=>{if(owner)startDrag(owner,'board',e);}} style={{background:colour??'#4c4040',cursor:owner?'grab':'default'}} aria-label={owner?`Piece ${owner}`:'Empty silhouette square'}/>:<span key={i} className="pb-void"/>;})}
 </div>
 <div className="pb-rack">{state.pieces.map(id=>{const placed=!!state.placements[id],orientation=orient[id]??0;return <button key={id} type="button" disabled={placed} onPointerDown={e=>{if(!placed)startDrag(id,'tray',e);}} onClick={()=>{setSelected(id);setMessage(`Piece ${id} selected. Drag it onto the silhouette.`);}} className={`pb-piece ${selected===id?'selected':''} ${placed?'placed':''}`} style={{color:palette[state.pieces.indexOf(id)%palette.length]}}><Mini piece={id} orientation={orientation}/><small>{placed?'PLACED':id}</small></button>;})}</div>
 <div className="pb-controls"><div className="pb-control"><button type="button" aria-label="Rotate piece" disabled={!selected} onPointerDown={e=>e.stopPropagation()} onClick={()=>rotate(1)}>↻</button><small style={{fontSize:13,fontWeight:800,letterSpacing:.4,display:"block",marginTop:3}}>Rotate</small></div><div className="pb-control"><button type="button" aria-label="Mirror flip piece" disabled={!selected} onPointerDown={e=>e.stopPropagation()} onClick={flip}>⇋</button><small style={{fontSize:13,fontWeight:800,letterSpacing:.4,display:"block",marginTop:3}}>Mirror Flip</small></div></div>
 <p className="memory-progress">{placedCount} / {state.pieces.length} PIECES PLACED</p>
 <p className="instruction" aria-live="polite">{message}</p>
 {ghost&&drag&&<div aria-hidden="true" style={{position:'fixed',left:drag.x,top:drag.y,transform:'translate(-50%,-50%)',pointerEvents:'none',zIndex:9998,opacity:.9,filter:'drop-shadow(0 5px 8px rgb(var(--shadow-rgb) / 0.53))'}}><Mini piece={drag.piece} orientation={orient[drag.piece]??0}/></div>}
 </div>;
}
