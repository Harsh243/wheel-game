// `npm run calibrate`: simulates 20,000 runs and prints rank cut-offs that match the
// target shares in ranks.json. Paste the printed minScore values into ranks.json.
import { it } from 'vitest';
import { engine } from './engine';
import { content } from './content';

it('prints calibrated rank thresholds', () => {
  const scores: number[] = [];
  for (let i = 0; i < 20000; i++) {
    let s = engine.startRun(`CAL-${i}`);
    while (!s.finished) s = engine.accept(engine.spin(s));
    scores.push(engine.score(s));
  }
  scores.sort((a, b) => a - b);
  let cum = 0;
  const out = content.ranks.map((r, i) => {
    const minScore = i === 0 ? 0 : scores[Math.min(scores.length - 1, Math.floor(cum * scores.length))];
    cum += r.target;
    return { rank: r.rank, minScore, target: r.target };
  });
  console.log(JSON.stringify({ ranks: out }, null, 2));
  console.log('score range', scores[0], '-', scores.at(-1), 'median', scores[scores.length >> 1]);
}, 120000);
