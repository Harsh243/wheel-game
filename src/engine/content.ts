// Loads and validates every file in src/content. All game data flows through here.
import { z } from 'zod';
import configJson from '../content/config.json';
import statsJson from '../content/stats.json';
import racesJson from '../content/races.json';
import poolsJson from '../content/pools.json';
import wheelsJson from '../content/wheels.json';
import rulesJson from '../content/rules.json';
import ranksJson from '../content/ranks.json';
import { Config, Stats, Race, PoolEntry, WheelDef, Rule, Ranks, Condition } from './schema';

function parse<T>(file: string, schema: z.ZodType<T>, data: unknown): T {
  const res = schema.safeParse(data);
  if (!res.success) {
    const issues = res.error.issues.map((i) => `  - ${i.path.join('.')}: ${i.message}`).join('\n');
    throw new Error(`Invalid content in src/content/${file}:\n${issues}`);
  }
  return res.data;
}

export function loadContent() {
  const config = parse('config.json', Config, configJson);
  const stats = parse('stats.json', Stats, statsJson);
  const races = parse('races.json', z.object({ races: z.array(Race).min(1) }), racesJson).races;
  const { _help: _ignored, ...rawPools } = poolsJson as Record<string, unknown>;
  const pools = parse('pools.json', z.record(z.string(), z.array(PoolEntry).min(2)), rawPools);
  const wheels = parse('wheels.json', z.object({ wheels: z.array(WheelDef) }), wheelsJson).wheels;
  const rules = parse('rules.json', z.object({ rules: z.array(Rule) }), rulesJson).rules;
  const ranks = parse('ranks.json', Ranks, ranksJson).ranks;

  // Cross-file checks: a typo in an id should fail loudly, not silently do nothing.
  const errors: string[] = [];
  const wheelIds = new Set(wheels.map((w) => w.id));
  const rankNames = new Set(ranks.map((r) => r.rank));
  for (const w of wheels) {
    if (w.type === 'pool' && (!w.pool || !pools[w.pool])) errors.push(`wheels.json: wheel "${w.id}" points to missing pool "${w.pool}"`);
    if (w.type === 'stat' && !w.stat) errors.push(`wheels.json: stat wheel "${w.id}" needs "stat"`);
    if (w.kind === 'bonus' && w.priority === undefined) errors.push(`wheels.json: bonus wheel "${w.id}" needs a priority`);
  }
  const checkCond = (c: Condition, ruleId: string) => {
    if ('all' in c) c.all.forEach((x) => checkCond(x, ruleId));
    else if ('any' in c) c.any.forEach((x) => checkCond(x, ruleId));
    else if ('not' in c) checkCond(c.not, ruleId);
    else if ('done' in c && !wheelIds.has(c.done)) errors.push(`rules.json: rule "${ruleId}" uses unknown wheel "${c.done}"`);
    else if ('unlocked' in c && !wheelIds.has(c.unlocked)) errors.push(`rules.json: rule "${ruleId}" uses unknown wheel "${c.unlocked}"`);
    else if ('tier' in c && !wheelIds.has(c.tier)) errors.push(`rules.json: rule "${ruleId}" uses unknown wheel "${c.tier}"`);
    else if ('projectedRankAtLeast' in c && !rankNames.has(c.projectedRankAtLeast)) errors.push(`rules.json: rule "${ruleId}" uses unknown rank "${c.projectedRankAtLeast}"`);
  };
  for (const r of rules) {
    checkCond(r.when, r.id);
    for (const a of r.then) if ('unlock' in a && !wheelIds.has(a.unlock)) errors.push(`rules.json: rule "${r.id}" unlocks unknown wheel "${a.unlock}"`);
  }
  if (new Set(rules.map((r) => r.id)).size !== rules.length) errors.push('rules.json: rule ids must be unique');
  for (const key of ['normal', 'noobie'] as const) {
    const sum = config.statWeights[key].reduce((a, b) => a + b, 0);
    if (Math.abs(sum - 100) > 0.01) errors.push(`config.json: statWeights.${key} must add up to 100 (now ${sum})`);
  }
  if (errors.length) throw new Error('Content errors:\n' + errors.map((e) => '  - ' + e).join('\n'));

  return { config, stats, races, pools, wheels, rules, ranks };
}

export type Content = ReturnType<typeof loadContent>;
export const content: Content = loadContent();
