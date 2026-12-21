export type ColourBlockSide = 'LEFT' | 'RIGHT' | 'TOP' | 'BOTTOM';
export type ColourBlockPiece = {id:string;name:string;colour:string;row:number;col:number;shape:string[];targetSide:ColourBlockSide};
export const COLOUR_BLOCK_SIZE=8;
export const COLOUR_BLOCK_INITIAL_PIECES:ColourBlockPiece[]=[
 {id:'red-a',name:'RED',colour:'#ef5350',row:0,col:1,shape:['##'],targetSide:'LEFT'},
 {id:'blue-a',name:'BLUE',colour:'#42a5f5',row:0,col:5,shape:['##'],targetSide:'RIGHT'},
 {id:'yellow-a',name:'YELLOW',colour:'#ffd54f',row:1,col:3,shape:['##','##'],targetSide:'TOP'},
 {id:'green-a',name:'GREEN',colour:'#66d18a',row:5,col:2,shape:['###'],targetSide:'BOTTOM'},
 {id:'red-b',name:'RED',colour:'#ef5350',row:3,col:1,shape:['##','##'],targetSide:'LEFT'},
 {id:'blue-b',name:'BLUE',colour:'#42a5f5',row:3,col:6,shape:['#','#'],targetSide:'RIGHT'},
 {id:'yellow-b',name:'YELLOW',colour:'#ffd54f',row:2,col:2,shape:['#'],targetSide:'TOP'},
 {id:'green-b',name:'GREEN',colour:'#66d18a',row:4,col:4,shape:['##','.#'],targetSide:'BOTTOM'},
 {id:'red-c',name:'RED',colour:'#ef5350',row:6,col:1,shape:['##'],targetSide:'LEFT'},
 {id:'blue-c',name:'BLUE',colour:'#42a5f5',row:6,col:5,shape:['##'],targetSide:'RIGHT'},
 {id:'yellow-c',name:'YELLOW',colour:'#ffd54f',row:5,col:0,shape:['#'],targetSide:'TOP'},
 {id:'green-c',name:'GREEN',colour:'#66d18a',row:5,col:1,shape:['#'],targetSide:'BOTTOM'},
 {id:'red-d',name:'RED',colour:'#ef5350',row:7,col:4,shape:['#'],targetSide:'LEFT'},
 {id:'blue-d',name:'BLUE',colour:'#42a5f5',row:7,col:6,shape:['#'],targetSide:'RIGHT'},
 {id:'yellow-d',name:'YELLOW',colour:'#ffd54f',row:1,col:0,shape:['#'],targetSide:'TOP'},
 {id:'green-d',name:'GREEN',colour:'#66d18a',row:1,col:7,shape:['#'],targetSide:'BOTTOM'},
 {id:'red-e',name:'RED',colour:'#ef5350',row:2,col:5,shape:['#'],targetSide:'LEFT'},
 {id:'blue-e',name:'BLUE',colour:'#42a5f5',row:2,col:6,shape:['#'],targetSide:'RIGHT'},
 {id:'yellow-e',name:'YELLOW',colour:'#ffd54f',row:7,col:2,shape:['#'],targetSide:'TOP'},
 {id:'green-e',name:'GREEN',colour:'#66d18a',row:7,col:3,shape:['#'],targetSide:'BOTTOM'},
 {id:'red-f',name:'RED',colour:'#ef5350',row:2,col:0,shape:['#'],targetSide:'LEFT'},
 {id:'blue-f',name:'BLUE',colour:'#42a5f5',row:2,col:7,shape:['#','#'],targetSide:'RIGHT'},
 {id:'green-f',name:'GREEN',colour:'#66d18a',row:6,col:0,shape:['#'],targetSide:'BOTTOM'}
];
export type ColourBlockMoveResult={pieces:ColourBlockPiece[];moved:number;cleared:boolean};
export type ColourBlockExit={start:number;end:number};
export function getColourBlockExit(side:ColourBlockSide):ColourBlockExit{
 return side==='BOTTOM'?{start:2,end:4}:side==='TOP'?{start:3,end:4}:{start:3,end:4};
}
export function pieceCells(piece:ColourBlockPiece,row=piece.row,col=piece.col){
 return piece.shape.flatMap((line,y)=>Array.from(line).flatMap((value,x)=>value==='#'?[{row:row+y,col:col+x}]:[]));
}
export function validateColourBlockLayout(pieces:ColourBlockPiece[]):string[]{
 const errors:string[]=[],ids=new Set<string>(),occupied=new Map<string,string>();
 for(const piece of pieces){
  if(ids.has(piece.id))errors.push('Duplicate piece id: '+piece.id);ids.add(piece.id);
  const width=piece.shape[0]?.length??0;
  if(!piece.shape.length||!width||piece.shape.some(row=>row.length!==width||!/^[#.]+$/.test(row))||!piece.shape.some(row=>row.includes('#'))){errors.push('Invalid shape: '+piece.id);continue;}
  for(const cell of pieceCells(piece)){
   if(cell.row<0||cell.col<0||cell.row>=COLOUR_BLOCK_SIZE||cell.col>=COLOUR_BLOCK_SIZE){errors.push('Out of bounds: '+piece.id);continue;}
   const key=cell.row+','+cell.col,other=occupied.get(key);
   if(other)errors.push('Overlap: '+other+' / '+piece.id+' at '+key);else occupied.set(key,piece.id);
  }
 }
 return errors;
}
function canStep(piece:ColourBlockPiece,dr:number,dc:number,pieces:ColourBlockPiece[]):boolean{
 if(Math.abs(dr)+Math.abs(dc)!==1)return false;
 const occupied=new Set(pieces.filter(other=>other.id!==piece.id).flatMap(other=>pieceCells(other).map(cell=>cell.row*COLOUR_BLOCK_SIZE+cell.col)));
 return pieceCells(piece,piece.row+dr,piece.col+dc).every(cell=>cell.row>=0&&cell.col>=0&&cell.row<COLOUR_BLOCK_SIZE&&cell.col<COLOUR_BLOCK_SIZE&&!occupied.has(cell.row*COLOUR_BLOCK_SIZE+cell.col));
}
function reachesMatchingExit(piece:ColourBlockPiece,dr:number,dc:number):boolean{
 const cells=pieceCells(piece),opening=getColourBlockExit(piece.targetSide);
 // Every occupied square must fit inside the opening, not just the
 // subset of squares that happens to touch the board edge.
 const fits=(values:number[])=>values.length>0&&values.every(value=>value>=opening.start&&value<=opening.end);
 if(piece.targetSide==='LEFT'&&dc<0)return cells.some(cell=>cell.col===0)&&fits(cells.map(cell=>cell.row));
 if(piece.targetSide==='RIGHT'&&dc>0)return cells.some(cell=>cell.col===COLOUR_BLOCK_SIZE-1)&&fits(cells.map(cell=>cell.row));
 if(piece.targetSide==='TOP'&&dr<0)return cells.some(cell=>cell.row===0)&&fits(cells.map(cell=>cell.col));
 if(piece.targetSide==='BOTTOM'&&dr>0)return cells.some(cell=>cell.row===COLOUR_BLOCK_SIZE-1)&&fits(cells.map(cell=>cell.col));
 return false;
}
export function slideColourBlockPiece(pieces:ColourBlockPiece[],id:string,dr:number,dc:number,steps=1):ColourBlockMoveResult{
 if(!Number.isInteger(steps)||steps<1||Math.abs(dr)+Math.abs(dc)!==1)return {pieces,moved:0,cleared:false};
 const original=pieces.find(piece=>piece.id===id);if(!original)return {pieces,moved:0,cleared:false};
 let current=original,moved=0,next=pieces;
 for(let step=0;step<Math.min(steps,COLOUR_BLOCK_SIZE);step++){
  // Pieces can start already aligned with their exit. A swipe outwards from
  // that edge must clear them immediately; requiring an in-board step first
  // incorrectly forces the player to move away and swipe back.
  if(reachesMatchingExit(current,dr,dc))return {pieces:next.filter(piece=>piece.id!==id),moved:Math.max(1,moved),cleared:true};
  if(!canStep(current,dr,dc,next))break;
  current={...current,row:current.row+dr,col:current.col+dc};
  next=next.map(piece=>piece.id===id?current:piece);moved++;
  if(reachesMatchingExit(current,dr,dc))return {pieces:next.filter(piece=>piece.id!==id),moved,cleared:true};
 }
 return {pieces:next,moved,cleared:false};
}
