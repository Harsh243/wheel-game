# AI guide for Fate Forge

Read this before changing anything. It tells you where things live and how to change them safely.

## Golden rules

1. **Game content is data.** Races, wheel entries, rules, odds and ranks live in `src/content/*.json`. Change those files, not the engine, whenever you can.
2. **Run `npm test` after every change.** The tests check that content parses, odds add up, every run lasts 10 to 18 spins, and the economy works.
3. **The engine (`src/engine/`) has no React and no DOM.** Keep it that way. UI code lives in `src/ui/`.
4. **Wheels must stay honest.** The slice size shown is the chance of landing. Never add hidden rolls that the wheel does not show. Chance-based rules must say their chance in their `reason` text.
5. **Nothing can be bought.** Do not add purchases, streak pressure, countdown timers or near-miss teasing.

## Where things are

| What | File |
| --- | --- |
| Tuning numbers (rarity weights, Momentum, stat weights, shards, UP) | `src/content/config.json` |
| Stat names and the 12 tier labels | `src/content/stats.json` |
| Races (floor, biases, family, Underdog, evolved form) | `src/content/races.json` |
| Entries for every pool wheel (backstory, weapons, titles...) | `src/content/pools.json` |
| Wheel order, type, bonus priority | `src/content/wheels.json` |
| Unlock rules | `src/content/rules.json` |
| Rank cut-offs | `src/content/ranks.json` |
| Validation of all the above | `src/engine/schema.ts`, `src/engine/content.ts` |
| Game logic | `src/engine/engine.ts` |
| Saving (localStorage) | `src/store/storage.ts` |
| Pages | `src/ui/pages/*.tsx` |
| Wheel drawing | `src/ui/components/Wheel.tsx` |
| 2.5D background layers | `src/ui/components/Scene.tsx` |
| Colours and fonts | `src/index.css` (`@theme` block) |

## Common tasks

**Add a weapon (or any pool entry).** Add an object to the right array in `pools.json`:
`{ "name": "Spork of Destiny", "rarity": "rare", "stats": { "fighting": 1 }, "tags": ["joke"] }`.
Optional fields: `boost` (race families that see it 3x more), `requires` (tags the character needs), `note`, `shards`.

**Add a race.** Add to `races.json`. Underdog races need `"underdog": true` and an `evolvedForm`.

**Add a rule.** Add to `rules.json`:
```json
{ "id": "my-rule", "when": { "all": [{ "done": "weapon" }, { "tag": "family:void" }] }, "then": [{ "unlock": "extraPower" }], "reason": "The void hums through your weapon." }
```
Conditions: `tag`, `done`, `unlocked`, `stat` + `atLeast`/`atMost`, `tier` + `atLeast`, `value` + `atLeast`, `momentumAtLeast`, `projectedRankAtLeast`, `all`, `any`, `not`. Actions: `unlock`, `addTag`, `shards`. Add `"chance": 0.3` for a once-only roll and say the chance in `reason`.

**Add a new wheel.** Add it to `wheels.json` in the place it should run, as `kind: "bonus"` with a `priority`, then add a rule that unlocks it. A new `type` needs code in `buildSlices` and `apply` in `engine.ts`.

**Re-balance ranks** after changing odds: `npm run calibrate`, then copy the printed `minScore` values into `ranks.json`. `npx vite-node scripts/simulate.ts` prints run-length and Apex stats.

## Tags the engine sets

`race:<Name>`, `family:<family>`, `underdog`, `noobie`, `gifted`, `awakened`, `evolved`, `possessed80`, plus any tags from races and pool entries (`opensMutation`, `grantsPower`, `possessed`, `awakeningBoost`, `joke`, `cursed`, `godTier`).
