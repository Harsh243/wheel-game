// The game engine. Pure functions over a plain-JSON RunState, so a run can be saved,
// restored, rewound and tested. No React or DOM in this file.
import { content as defaultContent, type Content } from './content';
import { Rng, hashSeed, randomSeedCode } from './rng';
import { STAT_IDS, type Condition, type PoolEntry, type Rarity, type StatId, type WheelDef, type Race } from './schema';

export type StatMap = Record<StatId, number>;

export interface Slice {
  key: string;
  label: string;
  weight: number;
  rarity?: Rarity;
  tier?: number;
  value?: number;
  outcome?: 'gifted' | 'noobie' | 'devour' | 'evolution' | 'fizzle';
}

export interface Result {
  wheelId: string;
  label: string;
  rarity?: Rarity;
  tier?: number;
  value?: number;
  note?: string;
  statChanges: Partial<StatMap>;
  shards: number;
}

export interface LogEntry {
  kind: 'result' | 'unlock' | 'skip' | 'shard' | 'info';
  text: string;
  wheelId?: string;
}

export interface CurrentWheel {
  wheelId: string;
  slices: Slice[];
  landed: number | null;
  respins: number;
}

export interface RunState {
  version: 1;
  seed: string;
  rng: number;
  done: string[];
  results: Record<string, Result>;
  unlocked: string[];
  skipped: string[];
  firedRules: string[];
  tags: string[];
  raceName: string | null;
  displayRace: string | null;
  noobie: boolean;
  statBase: Partial<StatMap>;
  statMods: StatMap;
  scaledPending: StatMap;
  shards: number;
  momentum: number;
  log: LogEntry[];
  current: CurrentWheel | null;
  previous: Omit<RunState, 'previous'> | null;
  rewindsUsed: number;
  finished: boolean;
}

const zeroStats = (): StatMap => ({ strength: 0, durability: 0, speed: 0, iq: 0, fighting: 0 });
const clampTier = (t: number) => Math.max(1, Math.min(12, t));

export function createEngine(c: Content = defaultContent) {
  const { config, stats, races, pools, wheels, rules, ranks } = c;
  const wheelById = new Map(wheels.map((w) => [w.id, w]));
  const raceByName = new Map(races.map((r) => [r.name, r]));
  const statLabels = Object.fromEntries(stats.stats.map((s) => [s.id, s.labels])) as Record<StatId, string[]>;
  const statTitles = Object.fromEntries(stats.stats.map((s) => [s.id, s.title])) as Record<StatId, string>;

  const wheel = (id: string): WheelDef => {
    const w = wheelById.get(id);
    if (!w) throw new Error(`Unknown wheel ${id}`);
    return w;
  };
  const race = (s: RunState): Race | undefined => (s.raceName ? raceByName.get(s.raceName) : undefined);
  const hasTag = (s: RunState, t: string) => s.tags.includes(t);
  const addTags = (s: RunState, tags: string[] = []) => tags.forEach((t) => !hasTag(s, t) && s.tags.push(t));

  // ---------- weights ----------
  function rarityWeight(s: RunState, rarity: Rarity, mythicAlways = false): number {
    if (rarity === 'mythic' && !mythicAlways && s.momentum < config.momentum.mythicMinMomentum) return 0;
    const base = config.rarityWeights[rarity];
    const boost = rarity === 'common' || rarity === 'rare' ? 0 : config.momentum.boostPerPoint[rarity];
    return base * (1 + boost * s.momentum);
  }

  function sample<T>(rng: Rng, items: T[], weights: number[]): number[] {
    const idx = items.map((_, i) => i).filter((i) => weights[i] > 0);
    if (idx.length <= config.slices.max) return idx;
    const n = config.slices.min + Math.floor(rng.next() * (config.slices.max - config.slices.min + 1));
    const pool = [...idx];
    const picked: number[] = [];
    while (picked.length < n && pool.length) {
      const k = rng.weighted(pool.map((i) => weights[i]));
      picked.push(pool[k]);
      pool.splice(k, 1);
    }
    return picked.sort((a, b) => a - b);
  }

  function statFloor(s: RunState, stat: StatId): number {
    const r = race(s);
    return clampTier((r?.floor ?? 1) + (r?.biases[stat] ?? 0));
  }

  function tierSlices(labels: string[], weights: number[], floor: number): Slice[] {
    const out: Slice[] = [];
    for (let t = floor; t <= 12; t++) {
      if (weights[t - 1] > 0) out.push({ key: `t${t}`, label: labels[t - 1], weight: weights[t - 1], tier: t });
    }
    return out;
  }

  // ---------- slices for each wheel type ----------
  function buildSlices(s: RunState, w: WheelDef, rng: Rng): Slice[] {
    switch (w.type) {
      case 'race': {
        const weights = races.map((r) => rarityWeight(s, r.rarity, true));
        return sample(rng, races, weights).map((i) => ({ key: races[i].name, label: races[i].name, weight: weights[i], rarity: races[i].rarity }));
      }
      case 'pool': {
        const entries = pools[w.pool!];
        const fam = race(s)?.family;
        const weights = entries.map((e) => {
          if (e.requires && !e.requires.every((t) => hasTag(s, t))) return 0;
          const boost = fam && e.boost?.includes(fam) ? config.familyBoost : 1;
          return rarityWeight(s, e.rarity) * boost;
        });
        return sample(rng, entries, weights).map((i) => ({ key: entries[i].name, label: entries[i].name, weight: weights[i], rarity: entries[i].rarity }));
      }
      case 'stat': {
        const weights = s.noobie ? config.statWeights.noobie : config.statWeights.normal;
        return tierSlices(statLabels[w.stat!], weights, statFloor(s, w.stat!));
      }
      case 'fateCheck':
        return [
          { key: 'gifted', label: 'Born Gifted', weight: 50, outcome: 'gifted', rarity: 'epic' },
          { key: 'noobie', label: 'Noobie', weight: 50, outcome: 'noobie', rarity: 'common' },
        ];
      case 'takeover':
        return Array.from({ length: 11 }, (_, i) => ({ key: `p${i * 10}`, label: `${i * 10}%`, weight: 1, value: i * 10 }));
      case 'awakening': {
        const chance = awakeningChance(s);
        return [
          { key: 'devour', label: 'Devour', weight: chance / 2, outcome: 'devour', rarity: 'legendary' },
          { key: 'evolution', label: 'Evolution', weight: chance / 2, outcome: 'evolution', rarity: 'mythic' },
          { key: 'fizzle', label: 'Fizzle', weight: 1 - chance, outcome: 'fizzle', rarity: 'common' },
        ];
      }
      case 'mastery': {
        const fin = finalStats(s);
        const ids = w.centerOn ?? ['fighting'];
        const center = Math.round(ids.reduce((a, id) => a + fin[id], 0) / ids.length);
        const sd = config.masterySpread;
        const weights = Array.from({ length: 12 }, (_, i) => {
          const v = Math.exp(-((i + 1 - center) ** 2) / (2 * sd * sd));
          return v < 0.02 ? 0 : Math.round(v * 1000) / 10;
        });
        return tierSlices(statLabels.fighting, weights, 1);
      }
    }
  }

  function awakeningChance(s: RunState): number {
    const a = config.awakening;
    const low = STAT_IDS.filter((id) => (s.statBase[id] ?? 12) <= a.lowStatMaxTier).length;
    const bonus = hasTag(s, a.backstoryTag) ? a.backstoryBonus : 0;
    return Math.min(0.95, a.baseChance + low * a.perLowStat + bonus);
  }

  // ---------- queue ----------
  function nextWheelId(s: RunState): string | null {
    for (const w of wheels) {
      if (s.done.includes(w.id) || s.skipped.includes(w.id)) continue;
      if (w.kind === 'core' || s.unlocked.includes(w.id)) return w.id;
    }
    return null;
  }

  /** Wheels still to come, in order (for the Up next panel). */
  function upcoming(s: RunState): WheelDef[] {
    return wheels.filter(
      (w) => !s.done.includes(w.id) && !s.skipped.includes(w.id) && w.id !== s.current?.wheelId && (w.kind === 'core' || s.unlocked.includes(w.id)),
    );
  }

  function totalPlanned(s: RunState): number {
    return s.done.length + upcoming(s).length + (s.current ? 1 : 0);
  }

  function prepare(s: RunState) {
    const id = nextWheelId(s);
    if (!id) {
      s.current = null;
      s.finished = true;
      return;
    }
    const rng = new Rng(s.rng);
    s.current = { wheelId: id, slices: buildSlices(s, wheel(id), rng), landed: null, respins: 0 };
    s.rng = rng.state;
  }

  function tryUnlock(s: RunState, id: string, reason: string) {
    if (s.done.includes(id) || s.unlocked.includes(id) || s.skipped.includes(id)) return;
    const w = wheel(id);
    const bump = () => {
      s.unlocked.push(id);
      s.momentum = Math.min(config.momentum.max, s.momentum + 1);
      s.log.push({ kind: 'unlock', text: `${w.title} unlocked. ${reason}`, wheelId: id });
    };
    if (w.reserved) return bump();
    const active = s.unlocked.filter((u) => !wheel(u).reserved && !s.skipped.includes(u));
    if (active.length < config.bonusSlots) return bump();
    const replaceable = active.filter((u) => !s.done.includes(u) && s.current?.wheelId !== u).map(wheel);
    replaceable.sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0));
    const lowest = replaceable[0];
    if (lowest && (lowest.priority ?? 0) < (w.priority ?? 0)) {
      s.skipped.push(lowest.id);
      s.log.push({ kind: 'skip', text: `No room left in fate: ${lowest.title} gives way to ${w.title}.`, wheelId: lowest.id });
      bump();
    } else {
      s.skipped.push(id);
      s.log.push({ kind: 'skip', text: `${w.title} wanted in, but all bonus slots are taken.`, wheelId: id });
    }
  }

  // ---------- rules ----------
  function check(s: RunState, c: Condition): boolean {
    if ('all' in c) return c.all.every((x) => check(s, x));
    if ('any' in c) return c.any.some((x) => check(s, x));
    if ('not' in c) return !check(s, c.not);
    if ('tag' in c) return hasTag(s, c.tag);
    if ('done' in c) return s.done.includes(c.done);
    if ('unlocked' in c) return s.unlocked.includes(c.unlocked) || s.done.includes(c.unlocked);
    if ('stat' in c) {
      if (s.statBase[c.stat] === undefined) return false;
      const v = finalStats(s)[c.stat];
      return (c.atLeast === undefined || v >= c.atLeast) && (c.atMost === undefined || v <= c.atMost);
    }
    if ('tier' in c) return (s.results[c.tier]?.tier ?? 0) >= c.atLeast;
    if ('value' in c) return (s.results[c.value]?.value ?? -1) >= c.atLeast;
    if ('momentumAtLeast' in c) return s.momentum >= c.momentumAtLeast;
    if ('projectedRankAtLeast' in c) {
      const want = ranks.findIndex((r) => r.rank === c.projectedRankAtLeast);
      return ranks.findIndex((r) => r.rank === rankFor(score(s))) >= want;
    }
    return false;
  }

  function runRules(s: RunState, rng: Rng) {
    let changed = true;
    while (changed) {
      changed = false;
      for (const r of rules) {
        if (s.firedRules.includes(r.id) || !check(s, r.when)) continue;
        s.firedRules.push(r.id);
        changed = true;
        if (r.chance !== undefined && rng.next() >= r.chance) {
          s.log.push({ kind: 'info', text: `${r.reason} Not this time.` });
          continue;
        }
        for (const a of r.then) {
          if ('unlock' in a) tryUnlock(s, a.unlock, r.reason);
          else if ('addTag' in a) {
            addTags(s, [a.addTag]);
            s.log.push({ kind: 'info', text: r.reason });
          } else if ('shards' in a) gainShards(s, a.shards, r.reason);
        }
      }
    }
  }

  function gainShards(s: RunState, n: number, why: string) {
    if (n <= 0) return 0;
    s.shards += n;
    s.log.push({ kind: 'shard', text: `+${n} Fate Shard${n > 1 ? 's' : ''}: ${why}` });
    return n;
  }

  // ---------- applying a result ----------
  function applyEntry(s: RunState, w: WheelDef, e: PoolEntry, res: Result) {
    const ch = e.stats ?? {};
    for (const id of STAT_IDS) {
      const d = ch[id];
      if (!d) continue;
      if (w.scaleByTakeover) s.scaledPending[id] += d;
      else s.statMods[id] += d;
      res.statChanges[id] = d;
    }
    addTags(s, e.tags);
    res.note = e.note;
    if (e.tags?.some((t) => t === 'joke' || t === 'cursed')) res.shards += gainShards(s, config.fateShards.cursedOrJoke, `${e.name} is ${e.tags.includes('cursed') ? 'cursed' : 'a joke'}, fate compensates you`);
    if (e.shards) res.shards += gainShards(s, e.shards, e.name);
  }

  function apply(s: RunState, w: WheelDef, slice: Slice, rng: Rng): Result {
    const res: Result = { wheelId: w.id, label: slice.label, rarity: slice.rarity, tier: slice.tier, value: slice.value, statChanges: {}, shards: 0 };
    switch (w.type) {
      case 'race': {
        const r = raceByName.get(slice.label)!;
        s.raceName = r.name;
        s.displayRace = r.name;
        addTags(s, [`race:${r.name}`, `family:${r.family}`, ...(r.tags ?? []), ...(r.underdog ? ['underdog'] : [])]);
        res.note = `${r.archetype}. ${r.flavor}`;
        break;
      }
      case 'pool': {
        const e = pools[w.pool!].find((x) => x.name === slice.label)!;
        applyEntry(s, w, e, res);
        break;
      }
      case 'stat': {
        const stat = w.stat!;
        const t = slice.tier!;
        s.statBase[stat] = t;
        const fs = config.fateShards;
        if (t >= fs.highTier.fromTier && t <= fs.highTier.toTier) res.shards += gainShards(s, fs.highTier.amount, `${statTitles[stat]} reached tier ${t}`);
        if (t >= fs.topTier.tier) res.shards += gainShards(s, fs.topTier.amount, `${statTitles[stat]} is Omniversal`);
        if (s.noobie && t <= fs.underdogGrit.maxTier) res.shards += gainShards(s, fs.underdogGrit.amount, 'Underdog Grit');
        break;
      }
      case 'fateCheck':
        s.noobie = slice.outcome === 'noobie';
        addTags(s, [s.noobie ? 'noobie' : 'gifted']);
        res.note = s.noobie ? 'Stat wheels tilt low, but the comeback path opens.' : 'Your stats spin like any other bloodline.';
        break;
      case 'takeover': {
        const pct = slice.value! / 100;
        for (const id of STAT_IDS) {
          const d = Math.round(s.scaledPending[id] * pct);
          if (d) {
            s.statMods[id] += d;
            res.statChanges[id] = d;
          }
        }
        s.scaledPending = zeroStats();
        res.note = slice.value! >= 80 ? 'The other one is mostly in charge.' : slice.value! <= 20 ? 'You are still mostly you.' : 'You share the wheel.';
        break;
      }
      case 'awakening': {
        if (slice.outcome === 'devour') {
          const fin = finalStats(s);
          const lowest = [...STAT_IDS].sort((a, b) => fin[a] - fin[b]).slice(0, 2);
          const notes: string[] = [];
          for (const id of lowest) {
            const old = s.statBase[id] ?? 1;
            const floor = clampTier(old + config.awakening.devourFloorBonus);
            const sl = tierSlices(statLabels[id], config.statWeights.normal, floor);
            const pick = sl[rng.weighted(sl.map((x) => x.weight))];
            s.statBase[id] = pick.tier!;
            res.statChanges[id] = pick.tier! - old;
            notes.push(`${statTitles[id]} ${statLabels[id][old - 1]} to ${pick.label}`);
          }
          addTags(s, ['awakened']);
          res.note = `You devour your own limits: ${notes.join(', ')}.`;
        } else if (slice.outcome === 'evolution') {
          const r = race(s);
          s.displayRace = r?.evolvedForm ?? s.displayRace;
          for (const id of STAT_IDS) {
            s.statMods[id] += config.awakening.evolutionStatBonus;
            res.statChanges[id] = config.awakening.evolutionStatBonus;
          }
          addTags(s, ['awakened', 'evolved']);
          res.note = `You evolve into a ${s.displayRace}.`;
        } else {
          res.shards += gainShards(s, 1, 'fate owes you one');
          res.note = 'Not today. The road stays long.';
        }
        break;
      }
      case 'mastery':
        break;
    }
    return res;
  }

  // ---------- public API ----------
  function startRun(seed: string = randomSeedCode()): RunState {
    const s: RunState = {
      version: 1, seed, rng: hashSeed(seed), done: [], results: {}, unlocked: [], skipped: [], firedRules: [], tags: [],
      raceName: null, displayRace: null, noobie: false, statBase: {}, statMods: zeroStats(), scaledPending: zeroStats(),
      shards: 0, momentum: 0, log: [], current: null, previous: null, rewindsUsed: 0, finished: false,
    };
    prepare(s);
    return s;
  }

  function spin(prev: RunState): RunState {
    const s = structuredClone(prev);
    if (!s.current || s.current.landed !== null) return s;
    const rng = new Rng(s.rng);
    s.current.landed = rng.weighted(s.current.slices.map((x) => x.weight));
    s.rng = rng.state;
    return s;
  }

  function respinCost(s: RunState): number {
    if (!s.current) return 0;
    return wheel(s.current.wheelId).kind === 'core' ? config.fateShards.respinCost.core : config.fateShards.respinCost.bonus;
  }
  const canRespin = (s: RunState) => !!s.current && s.current.landed !== null && s.shards >= respinCost(s);

  function respin(prev: RunState): RunState {
    if (!canRespin(prev)) return prev;
    const s = structuredClone(prev);
    const cost = respinCost(s);
    s.shards -= cost;
    const old = s.current!.slices[s.current!.landed!].label;
    s.log.push({ kind: 'shard', text: `-${cost} Fate Shard${cost > 1 ? 's' : ''}: re-spun ${wheel(s.current!.wheelId).title} (was ${old})` });
    s.current!.landed = null;
    s.current!.respins++;
    return spin(s);
  }

  function accept(prev: RunState): RunState {
    if (!prev.current || prev.current.landed === null) return prev;
    const { previous: _drop, ...snapshot } = structuredClone(prev);
    const s = structuredClone(prev);
    s.previous = snapshot;
    const cur = s.current!;
    const w = wheel(cur.wheelId);
    const slice = cur.slices[cur.landed!];
    const rng = new Rng(s.rng);
    const res = apply(s, w, slice, rng);
    s.results[w.id] = res;
    s.done.push(w.id);
    s.log.push({ kind: 'result', text: `${w.title}: ${res.label}${res.rarity ? ` (${res.rarity})` : ''}`, wheelId: w.id });
    s.current = null;
    runRules(s, rng);
    s.rng = rng.state;
    prepare(s);
    return s;
  }

  const canRewind = (s: RunState) => !!s.previous && s.rewindsUsed < config.undoPoints.rewindsPerRun;

  /** Undo the last accepted spin. Randomness is NOT restored, so the re-spin is a fresh draw. */
  function rewind(prev: RunState): RunState {
    if (!canRewind(prev)) return prev;
    const s = structuredClone(prev.previous!) as RunState;
    const undone = prev.done.at(-1);
    s.previous = null;
    s.rng = prev.rng;
    s.rewindsUsed = prev.rewindsUsed + 1;
    s.finished = false;
    s.log.push({ kind: 'info', text: `Time folds back: ${undone ? wheel(undone).title : 'the last spin'} is undone.` });
    if (s.current) {
      s.current.landed = null;
      const rng = new Rng(s.rng);
      s.current.slices = buildSlices(s, wheel(s.current.wheelId), rng);
      s.rng = rng.state;
    }
    return s;
  }

  function finalStats(s: RunState): StatMap {
    const out = zeroStats();
    const takeoverDone = s.done.includes('takeover');
    for (const id of STAT_IDS) {
      const pending = takeoverDone ? 0 : Math.round(s.scaledPending[id] * 0.5);
      out[id] = clampTier((s.statBase[id] ?? statFloor(s, id)) + s.statMods[id] + pending);
    }
    return out;
  }

  function score(s: RunState): number {
    const fin = finalStats(s);
    let total = STAT_IDS.reduce((a, id) => a + (s.statBase[id] !== undefined ? fin[id] : 0), 0);
    for (const [id, r] of Object.entries(s.results)) {
      const w = wheel(id);
      if (w.type === 'mastery') total += Math.max(0, (r.tier ?? 0) - config.scoring.masteryFromTier + 1);
      if (w.type !== 'pool' && w.type !== 'race') continue;
      const pts = r.rarity ? config.rarityPoints[r.rarity] : 0;
      total += id === 'weakness' ? -pts : pts;
      if (id === 'apex') total += config.scoring.apexPoints;
    }
    return total;
  }

  function rankFor(points: number): string {
    let rank = ranks[0].rank;
    for (const r of ranks) if (points >= r.minScore) rank = r.rank;
    return rank;
  }

  function summary(s: RunState) {
    const pts = score(s);
    const rank = rankFor(pts);
    const sIdx = ranks.findIndex((r) => r.rank === 'S');
    const underdogLegend = s.noobie && hasTag(s, 'awakened') && ranks.findIndex((r) => r.rank === rank) >= sIdx;
    const up = config.undoPoints;
    let upEarned = (up.rewardByRank[rank] ?? 0) + (underdogLegend ? up.underdogLegendBonus : 0);
    if (s.rewindsUsed > 0) upEarned = Math.max(0, upEarned - up.rewindPenalty);
    return { score: pts, rank, underdogLegend, upEarned, stats: finalStats(s), spins: s.done.length };
  }

  return {
    content: c, wheel, wheels, statLabels, statTitles, startRun, spin, respin, respinCost, canRespin, accept, rewind, canRewind,
    finalStats, score, rankFor, summary, upcoming, totalPlanned, awakeningChance, race: (s: RunState) => race(s),
  };
}

export type Engine = ReturnType<typeof createEngine>;
export const engine = createEngine();
