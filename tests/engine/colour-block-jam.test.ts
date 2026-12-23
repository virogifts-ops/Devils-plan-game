import { describe,expect,it } from 'vitest';
import { COLOUR_BLOCK_INITIAL_PIECES,getColourBlockExit,slideColourBlockPiece,validateColourBlockLayout,type ColourBlockPiece } from '../../src/games/colour-block-jam/engine';
const piece=(overrides:Partial<ColourBlockPiece>):ColourBlockPiece=>({id:'test',name:'RED',colour:'#ef5350',row:3,col:1,shape:['#'],targetSide:'LEFT',...overrides});
describe('Colour Block Jam engine',()=>{
 it('starts with 23 valid, non-overlapping pieces and a denser board',()=>{
  expect(COLOUR_BLOCK_INITIAL_PIECES).toHaveLength(23);
  expect(validateColourBlockLayout(COLOUR_BLOCK_INITIAL_PIECES)).toEqual([]);
  const occupied=COLOUR_BLOCK_INITIAL_PIECES.reduce((total,p)=>total+p.shape.join('').replace(/[^#]/g,'').length,0);
  expect(occupied).toBeGreaterThanOrEqual(39);
 });
 it('uses a three-cell green exit while the other exits remain two cells wide',()=>{
  expect(getColourBlockExit('BOTTOM')).toEqual({start:2,end:4});
  expect(getColourBlockExit('LEFT')).toEqual({start:3,end:4});
  expect(getColourBlockExit('RIGHT')).toEqual({start:3,end:4});
  expect(getColourBlockExit('TOP')).toEqual({start:3,end:4});
 });
 it('slides only in one cardinal direction and never jumps through another piece',()=>{
  const mover=piece({row:3,col:1}),wall=piece({id:'wall',row:3,col:3,targetSide:'RIGHT',colour:'#42a5f5',name:'BLUE'});
  const result=slideColourBlockPiece([mover,wall],'test',0,1,6);
  expect(result.moved).toBe(1);expect(result.pieces.find(p=>p.id==='test')?.col).toBe(2);expect(result.cleared).toBe(false);
 });
 it('rejects diagonal, zero-distance and invalid step requests',()=>{
  const state=[piece({})];
  expect(slideColourBlockPiece(state,'test',1,1,1)).toMatchObject({moved:0,cleared:false});
  expect(slideColourBlockPiece(state,'test',0,0,1)).toMatchObject({moved:0,cleared:false});
  expect(slideColourBlockPiece(state,'test',0,-1,0)).toMatchObject({moved:0,cleared:false});
 });
 it('clears a piece only when it enters its own exit from the correct direction',()=>{
  const state=[piece({col:1})];
  expect(slideColourBlockPiece(state,'test',0,1,1).cleared).toBe(false);
  expect(slideColourBlockPiece(state,'test',0,-1,1)).toMatchObject({moved:1,cleared:true,pieces:[]});
 });
 it('allows a three-cell green shape through the expanded green exit',()=>{
  const green=piece({id:'green',name:'GREEN',colour:'#66d18a',targetSide:'BOTTOM',row:6,col:2,shape:['###']});
  expect(slideColourBlockPiece([green],'green',1,0,1)).toMatchObject({moved:1,cleared:true,pieces:[]});
 });
 it('does not allow a four-cell shape through the three-cell green exit',()=>{
  const green=piece({id:'green',name:'GREEN',colour:'#66d18a',targetSide:'BOTTOM',row:6,col:2,shape:['####']});
  const result=slideColourBlockPiece([green],'green',1,0,1);
  expect(result.cleared).toBe(false);expect(result.pieces[0].row).toBe(7);
 });
 it('does not allow a shape wider than a two-cell exit to escape',()=>{
  const wide=piece({shape:['#','#','#'],row:2,col:1});
  const result=slideColourBlockPiece([wide],'test',0,-1,1);
  expect(result.cleared).toBe(false);expect(result.pieces).toHaveLength(1);
 });
 it('does not mutate the original board state',()=>{
  const state=[piece({col:1})],snapshot=JSON.stringify(state);
  slideColourBlockPiece(state,'test',0,-1,1);expect(JSON.stringify(state)).toBe(snapshot);
 });
 it('does not remove a piece merely because it is already aligned with an exit',()=>{
  const atEdge=piece({col:0}),inward=slideColourBlockPiece([atEdge],'test',0,1,1);
  expect(inward.cleared).toBe(false);expect(inward.pieces).toHaveLength(1);
 });
});
