// Helpers that turn engine state into things the UI shows.
import { engine, type RunState, type Slice } from '../engine/engine';
import { STAT_IDS } from '../engine/schema';
import type { CardData } from './components/CharacterCard';

export function runToCard(s: RunState, name?: string): CardData {
  const fin = engine.finalStats(s);
  const stats: CardData['stats'] = {};
  for (const id of STAT_IDS) if (s.statBase[id] !== undefined) stats[id] = fin[id];
  const results = s.done.map((id) => ({ wheel: engine.wheel(id).title, label: s.results[id].label, rarity: s.results[id].rarity }));
  const sum = s.finished ? engine.summary(s) : null;
  return {
    name,
    race: s.raceName,
    displayRace: s.displayRace,
    title: s.results.title?.label,
    rank: sum?.rank,
    score: sum?.score,
    stats,
    results,
    noobie: s.noobie,
    underdogLegend: sum?.underdogLegend,
    seed: s.seed,
  };
}

/** What a slice will do if accepted, shown before the player decides. */
export function previewSlice(s: RunState, slice: Slice): { note?: string; changes: string[] } {
  const w = engine.wheel(s.current!.wheelId);
  const changes: string[] = [];
  const fmt = (stats?: Partial<Record<string, number>>) => {
    for (const [k, v] of Object.entries(stats ?? {})) if (v) changes.push(`${engine.statTitles[k as keyof typeof engine.statTitles]} ${v > 0 ? '+' : ''}${v}`);
  };
  if (w.type === 'pool') {
    const e = engine.content.pools[w.pool!].find((x) => x.name === slice.label);
    fmt(e?.stats);
    if (w.scaleByTakeover && changes.length) changes.push('scaled by Takeover %');
    if (e?.tags?.includes('joke')) changes.push('+1 Fate Shard (joke)');
    if (e?.tags?.includes('cursed')) changes.push('+1 Fate Shard (cursed)');
    return { note: e?.note, changes };
  }
  if (w.type === 'race') {
    const r = engine.content.races.find((x) => x.name === slice.label);
    if (r) {
      changes.push(`Stat floor: tier ${r.floor}`);
      fmt(r.biases);
    }
    return { note: r ? `${r.archetype}. ${r.flavor}${r.underdog ? ' Underdog race.' : ''}` : undefined, changes };
  }
  if (w.type === 'stat') return { note: `Tier ${slice.tier} of 12 · ${engine.content.stats.tierRanges[(slice.tier ?? 1) - 1]}`, changes };
  if (w.type === 'mastery') return { note: `Mastery tier ${slice.tier} of 12`, changes };
  if (w.type === 'fateCheck') return { note: slice.outcome === 'noobie' ? 'Stat wheels tilt low. The comeback path opens.' : 'A normal run, like any other bloodline.', changes };
  if (w.type === 'awakening') {
    const map = { devour: 'Your two lowest stats re-spin, 3 tiers higher at least.', evolution: 'You evolve: every stat +2 and a new race power.', fizzle: 'No awakening. +1 Fate Shard.' } as const;
    return { note: slice.outcome ? map[slice.outcome as keyof typeof map] : undefined, changes };
  }
  if (w.type === 'takeover') return { note: 'Mutation and possession effects apply at this strength.', changes };
  return { changes };
}
