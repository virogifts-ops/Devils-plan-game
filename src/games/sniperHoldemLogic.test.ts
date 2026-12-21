import { describe, expect, it } from 'vitest';
import { compare, evaluate, keyOf } from './sniperHoldemLogic';

describe('Sniper Hold’em hand evaluator',()=>{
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
  it('uses the higher straight when six cards contain two runs',()=>{
    const hand=evaluate([1,2,3,4,5,6]);
    expect(hand.rank).toBe(5);
    expect(hand.top).toBe(6);
  });
  it('breaks ties by kickers and identifies snipe targets exactly',()=>{
    expect(compare(evaluate([9,9,4,3,2]),evaluate([9,9,5,3,2]))).toBeLessThan(0);
    expect(keyOf(evaluate([7,7,2,3,4]))).toBe('2:7');
  });
  it('rejects malformed hands',()=>{
    expect(()=>evaluate([1,2,3,4])).toThrow();
    expect(()=>evaluate([1,2,3,4,11])).toThrow();
  });
});
