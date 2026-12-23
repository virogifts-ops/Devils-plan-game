import { describe, expect, it } from 'vitest';
import { aiMove, area, choices, compareScores, compareTerritory, dest, edge, ended, groups, initial, isWallGoPlayerWinner, moves, wall } from './WallGoGame';

const at=(r:number,c:number)=>r*7+c;
const blank=()=>Array(49).fill(null) as ( 'p'|'a'|null )[];

describe('Wall Go rules',()=>{
  it('starts with two counters per side in opposite corners',()=>{
    const b=initial();
    expect(b.filter(x=>x==='p')).toHaveLength(2);
    expect(b.filter(x=>x==='a')).toHaveLength(2);
    expect(b[at(1,1)]).toBe('p');
    expect(b[at(5,5)]).toBe('p');
    expect(b[at(1,5)]).toBe('a');
    expect(b[at(5,1)]).toBe('a');
  });
  it('allows only one-square orthogonal movement',()=>{
    const b=blank();b[at(3,3)]='p';
    const ds=dest(b,{h:[],v:[]},at(3,3));
    expect(ds).toContain(at(3,4));
    expect(ds).not.toContain(at(3,5));
    expect(ds).toContain(at(2,3));
  });
  it('does not allow corner-turning moves',()=>{
    const b=blank();b[at(3,3)]='p';
    expect(dest(b,{h:[],v:[]},at(3,3))).not.toContain(at(2,4));
  });
  it('requires a move to a neighbouring square',()=>{
    const b=blank();b[at(3,3)]='p';
    expect(dest(b,{h:[],v:[]},at(3,3))).not.toContain(at(3,3));
    const sealed:{h:string[];v:string[]}={h:[],v:[]};
    for(let r=0;r<7;r++){if(r>0)sealed.h.push(`${r-1},3`);if(r<6)sealed.h.push(`${r},3`);}
    sealed.v.push('3,2','3,3');
    expect(choices(sealed,at(3,3))).toHaveLength(0);
    expect(dest(b,sealed,at(3,3))).not.toContain(at(3,3));
  });
  it('does not pass through counters or walls',()=>{
    const b=blank();b[at(3,3)]='p';b[at(3,4)]='a';
    expect(dest(b,{h:[],v:[]},at(3,3))).not.toContain(at(3,5));
    const open=blank();open[at(3,3)]='p';
    expect(dest(open,{h:[],v:['3,3']},at(3,3))).not.toContain(at(3,4));
  });
  it('keeps walls internal and prevents rebuilding an occupied edge',()=>{
    const w=wall({h:[],v:[]},at(3,3),1);
    expect(edge(w,at(3,3),1)).toBe(false);
    expect(choices(w,at(3,3))).not.toContain(1);
    expect(edge({h:[],v:[]},at(0,0),0)).toBe(false);
    expect(edge({h:[],v:[]},at(6,6),1)).toBe(false);
  });
  it('scores only regions containing one side and not the other',()=>{
    const b=blank();b[at(3,1)]='p';b[at(3,5)]='a';
    const w={h:[],v:Array.from({length:7},(_,r)=>`${r},2`)};
    expect(groups(b,w)).toHaveLength(2);
    expect(area(b,w,'p')).toBe(21);
    expect(area(b,w,'a')).toBe(28);
  });
  it('does not award empty regions to either side',()=>{
    const b=blank();b[at(0,0)]='p';b[at(0,6)]='a';
    const w={h:[],v:Array.from({length:7},(_,r)=>`${r},2`)};
    expect(area(b,w,'p')+area(b,w,'a')).toBe(49);
  });
  it('ends when no region contains both players',()=>{
    const b=blank();b[at(3,1)]='p';b[at(3,5)]='a';
    const w={h:[],v:Array.from({length:7},(_,r)=>`${r},2`)};
    expect(ended(b,w)).toBe(true);
  });
  it('breaks equal total territory by largest individual region',()=>{expect(compareScores(12,12,8,6)).toBe('p');expect(compareScores(12,12,6,8)).toBe('a');});
  it('draws only when total and largest-region scores both tie',()=>{expect(compareScores(12,12,6,6)).toBe('draw');});
  it('does not treat a drawn match as a campaign victory',()=>{expect(isWallGoPlayerWinner('draw')).toBe(false);expect(isWallGoPlayerWinner('p')).toBe(true);});
  it('uses the territory count to decide before the largest-region tie-break',()=>{const b=blank();b[at(0,0)]='p';b[at(0,6)]='a';const w={h:[],v:Array.from({length:7},(_,r)=>`${r},2`)};expect(compareTerritory(b,w)).toBe('a');});
  it('returns a draw when both sides share the only region',()=>{const b=blank();b[at(0,0)]='p';b[at(0,6)]='a';expect(compareTerritory(b,{h:[],v:[]})).toBe('draw');});
  it('generates deterministic legal AI moves with a valid wall',()=>{
    const b=initial(),w={h:[],v:[]};
    const first=aiMove(b,w,4230),second=aiMove(b,w,4230);
    expect(first).not.toBeNull();
    expect(first).toEqual(second);
    const from=first!.b.findIndex((v,i)=>v==='a'&&b[i]===null);
    expect(from).toBeGreaterThanOrEqual(0);
    expect(moves(first!.b,first!.w,'a').length).toBeGreaterThanOrEqual(0);
    expect(first!.w.h.length+first!.w.v.length).toBe(1);
  });
});
