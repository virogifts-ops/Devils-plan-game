import { describe, expect, it } from 'vitest';
import { generateHalloween, playRound, targetsNeeded, validAction } from './index';

describe('Halloween Monster combat targeting', () => {
  it('requires two targets for Dual Swords, not necessarily two monsters', () => {
    const state = generateHalloween(4227, 6);
    expect(targetsNeeded(state, 'dual')).toBe(2);
    expect(validAction(state, { weapon: 'dual', targets: [0], playerTargets: [1] })).toBe(true);
    expect(validAction(state, { weapon: 'dual', targets: [0] })).toBe(false);
  });

  it('lets Dual Swords hit a monster and a rival in the same action', () => {
    const state = generateHalloween(4227, 6);
    const next = playRound(state, { weapon: 'dual', targets: [0], playerTargets: [1] });
    expect(next).not.toBe(state);
    expect(next.vp[1]).toBe(6);
    expect(next.log.some(line => line.includes('strikes Rival A'))).toBe(true);
  });

  it('lets the unlimited Dagger target a rival player', () => {
    const state = generateHalloween(4227, 6);
    const next = playRound(state, { weapon: 'dagger', targets: [], playerTargets: [2] });
    expect(next.vp[2]).toBe(5);
    expect(next.log.some(line => line.includes('strikes Rival B'))).toBe(true);
  });

  it('does not allow targeting yourself or using player targets with other weapons', () => {
    const state = generateHalloween(4227, 6);
    expect(validAction(state, { weapon: 'dagger', targets: [], playerTargets: [0] })).toBe(false);
    expect(validAction(state, { weapon: 'grenade', targets: [0], playerTargets: [1] })).toBe(false);
  });
});
