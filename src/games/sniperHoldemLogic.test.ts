import { describe, expect, it } from 'vitest';
import { compare, createDeck, evaluate, keyOf } from './sniperHoldemLogic';

describe('Sniper Hold’em hand evaluator',()=>{
  it('builds a 40-card deck with four copies of every number 1–10',()=>{
    const deck=createDeck();
    expect(deck).toHaveLength(40);
    expect(Array.from({length:10},(_,i)=>deck.filter(card=>card===i+1).length)).toEqual(Array(10).fill(4));
  });
  it('ranks the seven hand classes in the correct order',()=>{
    const high=evaluate([1,3,5,7,9]);
    const pair=evaluate([2,2,4,6,8]);
    const twoPair=evaluate([2,2,4,4,8]);
    const trips=evaluate([3,3,3,6,8]);
    const straight=evaluate([2,3,4,5,6]);
    const fullHouse=evaluate([4,4,4,7,7]);
    const quads=evaluate([9,9,9,9,2]);
    expect([high,pair,twoPair,trips,straight,fullHouse,quads].map(h=>h.rank)).toEqual([1,2,3,4,5,6,7]);
  });
  it('chooses the best five from six cards',()=>{
    const hand=evaluate([10,10,10,10,2,3]);
    expect(hand.rank).toBe(7);
    expect(hand.top).toBe(10);
    expect(hand.kickers).toEqual([3]);
  });
  it('recognises two triples as a full house, using the higher triple',()=>{
    const hand=evaluate([8,8,8,6,6,6]);
    expect(hand.rank).toBe(6);
    expect(hand.top).toBe(8);
    expect(hand.kickers).toEqual([6]);
  });
  it('breaks full-house and two-pair ties using the correct secondary values',()=>{
    expect(compare(evaluate([8,8,8,6,6]),evaluate([8,8,8,7,7]))).toBeLessThan(0);
    expect(compare(evaluate([9,9,5,5,2]),evaluate([9,9,5,5,3]))).toBeLessThan(0);
  });
  it('uses the higher straight when six cards contain two runs',()=>{
    const hand=evaluate([1,2,3,4,5,6]);
    expect(hand.rank).toBe(5);
    expect(hand.top).toBe(6);
  });
  it('breaks ties by kickers and identifies snipe targets exactly',()=>{
    expect(compare(evaluate([9,9,4,3,2]),evaluate([9,9,5,3,2]))).toBeLessThan(0);
    expect(keyOf(evaluate([7,7,2,3,4]))).toBe('2:7');
  });
  it('survives 10,000 seeded legal six-card deals with stable comparisons',()=>{
    let seed=0x5eed1234;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    for(let i=0;i<10000;i++){
      const deck=createDeck();
      for(let j=deck.length-1;j>0;j--){const k=Math.floor(random()*(j+1));[deck[j],deck[k]]=[deck[k],deck[j]];}
      const a=evaluate(deck.slice(0,6));
      const b=evaluate(deck.slice(6,12));
      const c=evaluate(deck.slice(12,18));
      expect(compare(a,a)).toBe(0);
      const ab=compare(a,b),ba=compare(b,a);
      expect(ab===0?ba===0:ab===-ba).toBe(true);
      if(compare(a,b)>=0&&compare(b,c)>=0) expect(compare(a,c)).toBeGreaterThanOrEqual(0);
      expect(a.rank).toBeGreaterThanOrEqual(1);
      expect(a.rank).toBeLessThanOrEqual(7);
    }
  });
  it('rejects malformed hands',()=>{
    expect(()=>evaluate([1,2,3,4])).toThrow();
    expect(()=>evaluate([1,2,3,4,11])).toThrow();
  });
});
