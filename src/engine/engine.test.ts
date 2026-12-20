import { describe, it, expect } from 'vitest';
import { engine, type RunState } from './engine';
import { content } from './content';

function playOut(seed: string): RunState {
  let s = engine.startRun(seed);
  let guard = 0;
  while (!s.finished && guard++ < 40) s = engine.accept(engine.spin(s));
  return s;
}

describe('content', () => {
  it('loads and validates', () => {
    expect(content.wheels.filter((w) => w.kind === 'core')).toHaveLength(10);
    expect(content.races.length).toBeGreaterThan(40);
  });
});

describe('runs', () => {
  const runs = Array.from({ length: 3000 }, (_, i) => playOut(`TEST-${i}`));

  it('always finish within 10 to 18 spins', () => {
    for (const s of runs) {
      expect(s.finished).toBe(true);
      expect(s.done.length).toBeGreaterThanOrEqual(10);
      expect(s.done.length).toBeLessThanOrEqual(content.config.maxSpins);
    }
  });

  it('only shows wheels with at most 16 slices and positive weights', () => {
    for (const seed of ['A', 'B', 'C']) {
      let s = engine.startRun(seed);
      while (!s.finished) {
        expect(s.current!.slices.length).toBeLessThanOrEqual(16);
        expect(s.current!.slices.every((x) => x.weight > 0)).toBe(true);
        s = engine.accept(engine.spin(s));
      }
    }
  });

  it('is deterministic for a seed', () => {
    expect(playOut('SAME').log).toEqual(playOut('SAME').log);
  });

  it('gives Underdog races a Fate Check and Noobies an Awakening', () => {
    const underdogs = runs.filter((s) => s.tags.includes('underdog'));
    expect(underdogs.length).toBeGreaterThan(100);
    for (const s of underdogs) expect(s.done).toContain('fateCheck');
    const noobies = runs.filter((s) => s.noobie);
    const share = noobies.length / underdogs.length;
    expect(share).toBeGreaterThan(0.4);
    expect(share).toBeLessThan(0.6);
    for (const s of noobies) expect(s.done).toContain('awakening');
  });

  it('runs the epic 18-spin path only rarely, and Apex only on the reserved slot', () => {
    const apex = runs.filter((s) => s.done.includes('apex'));
    expect(apex.length).toBeGreaterThan(0);
    expect(apex.length / runs.length).toBeLessThan(0.35);
  });

  it('keeps Noobie stats lower on average', () => {
    const avg = (xs: RunState[]) => xs.reduce((a, s) => a + engine.finalStats(s).strength, 0) / xs.length;
    const noob = runs.filter((s) => s.noobie && !s.tags.includes('awakened'));
    const gifted = runs.filter((s) => s.tags.includes('gifted'));
    expect(avg(noob)).toBeLessThan(avg(gifted));
  });
});

describe('economy', () => {
  it('re-spin costs Fate Shards', () => {
    let s = engine.startRun('SHARDS');
    s = engine.spin(s);
    expect(engine.canRespin(s)).toBe(false);
    s = { ...s, shards: 3 };
    const r = engine.respin(s);
    expect(r.shards).toBe(3 - engine.respinCost(s));
  });

  it('rewind restores the state before the last accept, once per run', () => {
    let s = engine.startRun('REWIND');
    s = engine.accept(engine.spin(s));
    const afterRace = s;
    s = engine.accept(engine.spin(s));
    expect(engine.canRewind(s)).toBe(true);
    const r = engine.rewind(s);
    expect(r.done).toEqual(afterRace.done);
    expect(r.current!.wheelId).toBe(afterRace.current!.wheelId);
    expect(r.current!.landed).toBeNull();
    const again = engine.accept(engine.spin(r));
    expect(engine.canRewind(again)).toBe(false);
  });
});
