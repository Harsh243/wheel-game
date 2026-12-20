// Zod schemas for everything in src/content. If an edit to a JSON file breaks a rule here,
// the app (and `npm test`) fails with a message naming the file and the field.
import { z } from 'zod';

export const RARITIES = ['common', 'rare', 'epic', 'legendary', 'mythic'] as const;
export const Rarity = z.enum(RARITIES);
export type Rarity = z.infer<typeof Rarity>;

export const STAT_IDS = ['strength', 'durability', 'speed', 'iq', 'fighting'] as const;
export const StatId = z.enum(STAT_IDS);
export type StatId = z.infer<typeof StatId>;

const StatChanges = z.partialRecord(StatId, z.number().int().min(-5).max(5));
const FAMILIES = ['mortal', 'trickster', 'nature', 'brute', 'arcane', 'shadow', 'machine', 'spirit', 'infernal', 'celestial', 'draconic', 'void'] as const;
export const Family = z.enum(FAMILIES);

export const PoolEntry = z.object({
  name: z.string().min(1),
  rarity: Rarity,
  stats: StatChanges.optional(),
  shards: z.number().int().optional(),
  tags: z.array(z.string()).optional(),
  boost: z.array(Family).optional(),
  requires: z.array(z.string()).optional(),
  note: z.string().optional(),
});
export type PoolEntry = z.infer<typeof PoolEntry>;

export const Race = z.object({
  name: z.string(),
  rarity: Rarity,
  floor: z.number().int().min(1).max(12),
  biases: StatChanges,
  family: Family,
  archetype: z.string(),
  flavor: z.string(),
  underdog: z.boolean().optional(),
  evolvedForm: z.string().optional(),
  tags: z.array(z.string()).optional(),
}).refine((r) => !r.underdog || r.evolvedForm, { message: 'underdog races need an evolvedForm' });
export type Race = z.infer<typeof Race>;

export const WheelDef = z.object({
  id: z.string(),
  title: z.string(),
  kind: z.enum(['core', 'bonus']),
  priority: z.number().optional(),
  reserved: z.boolean().optional(),
  phase: z.enum(['origin', 'body', 'arsenal', 'destiny']),
  type: z.enum(['race', 'pool', 'stat', 'fateCheck', 'takeover', 'awakening', 'mastery']),
  pool: z.string().optional(),
  stat: StatId.optional(),
  centerOn: z.array(StatId).optional(),
  scaleByTakeover: z.boolean().optional(),
  blurb: z.string(),
});
export type WheelDef = z.infer<typeof WheelDef>;

export type Condition =
  | { all: Condition[] }
  | { any: Condition[] }
  | { not: Condition }
  | { tag: string }
  | { done: string }
  | { unlocked: string }
  | { stat: z.infer<typeof StatId>; atLeast?: number; atMost?: number }
  | { tier: string; atLeast: number }
  | { value: string; atLeast: number }
  | { momentumAtLeast: number }
  | { projectedRankAtLeast: string };

export const Condition: z.ZodType<Condition> = z.lazy(() =>
  z.union([
    z.object({ all: z.array(Condition) }).strict(),
    z.object({ any: z.array(Condition) }).strict(),
    z.object({ not: Condition }).strict(),
    z.object({ tag: z.string() }).strict(),
    z.object({ done: z.string() }).strict(),
    z.object({ unlocked: z.string() }).strict(),
    z.object({ stat: StatId, atLeast: z.number().optional(), atMost: z.number().optional() }).strict(),
    z.object({ tier: z.string(), atLeast: z.number() }).strict(),
    z.object({ value: z.string(), atLeast: z.number() }).strict(),
    z.object({ momentumAtLeast: z.number() }).strict(),
    z.object({ projectedRankAtLeast: z.string() }).strict(),
  ]),
);

export const Action = z.union([
  z.object({ unlock: z.string() }).strict(),
  z.object({ addTag: z.string() }).strict(),
  z.object({ shards: z.number().int() }).strict(),
]);
export type Action = z.infer<typeof Action>;

export const Rule = z.object({
  id: z.string(),
  when: Condition,
  chance: z.number().min(0).max(1).optional(),
  then: z.array(Action).min(1),
  reason: z.string(),
});
export type Rule = z.infer<typeof Rule>;

const weights12 = z.array(z.number().min(0)).length(12);

export const Config = z.object({
  maxSpins: z.number().int(),
  bonusSlots: z.number().int(),
  slices: z.object({ min: z.number().int(), max: z.number().int() }),
  rarityWeights: z.record(Rarity, z.number()),
  rarityPoints: z.record(Rarity, z.number()),
  momentum: z.object({
    max: z.number(),
    boostPerPoint: z.object({ epic: z.number(), legendary: z.number(), mythic: z.number() }),
    mythicMinMomentum: z.number(),
  }),
  familyBoost: z.number(),
  statWeights: z.object({ normal: weights12, noobie: weights12 }),
  masterySpread: z.number(),
  fateShards: z.object({
    highTier: z.object({ fromTier: z.number(), toTier: z.number(), amount: z.number() }),
    topTier: z.object({ tier: z.number(), amount: z.number() }),
    underdogGrit: z.object({ maxTier: z.number(), amount: z.number() }),
    cursedOrJoke: z.number(),
    respinCost: z.object({ core: z.number(), bonus: z.number() }),
  }),
  undoPoints: z.object({
    max: z.number(),
    rewindCost: z.number(),
    rewindsPerRun: z.number(),
    rewardByRank: z.record(z.string(), z.number()),
    underdogLegendBonus: z.number(),
    rewindPenalty: z.number(),
  }),
  awakening: z.object({
    baseChance: z.number(),
    perLowStat: z.number(),
    lowStatMaxTier: z.number(),
    backstoryBonus: z.number(),
    backstoryTag: z.string(),
    devourFloorBonus: z.number(),
    evolutionStatBonus: z.number(),
  }),
  scoring: z.object({ apexPoints: z.number(), masteryFromTier: z.number() }),
  spinDurationMs: z.number(),
});
export type Config = z.infer<typeof Config>;

export const Stats = z.object({
  tierRanges: z.array(z.string()).length(12),
  stats: z.array(z.object({ id: StatId, title: z.string(), labels: z.array(z.string()).length(12) })).length(5),
});

export const Ranks = z.object({
  ranks: z.array(z.object({ rank: z.string(), minScore: z.number(), target: z.number() })).min(2),
});
