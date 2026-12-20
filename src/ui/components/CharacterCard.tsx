// The character card: fills in live during a run, and is the saved card in the Hall.
import { STAT_IDS, type Rarity } from '../../engine/schema';
import { engine, type StatMap } from '../../engine/engine';
import { rankColor, rarityColor, rarityIcon } from '../format';

export interface CardData {
  name?: string;
  race?: string | null;
  displayRace?: string | null;
  title?: string;
  rank?: string;
  score?: number;
  stats: Partial<StatMap>;
  results: { wheel: string; label: string; rarity?: Rarity }[];
  noobie?: boolean;
  underdogLegend?: boolean;
  seed?: string;
}

export function CharacterCard({ data, compact = false }: { data: CardData; compact?: boolean }) {
  const gold = data.underdogLegend;
  const extras = data.results.filter((r) => !['Race', 'Title', 'Strength', 'Durability', 'Speed', 'IQ', 'Fighting Skill'].includes(r.wheel));
  return (
    <article
      className="relative overflow-hidden rounded-[22px] p-5 text-night"
      style={{
        background: 'linear-gradient(165deg, #f4f1fb 0%, #e2dcf0 100%)',
        boxShadow: gold ? '0 0 0 3px #f0bf45, 0 18px 40px rgba(0,0,0,.35)' : '0 18px 40px rgba(0,0,0,.35)',
      }}
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#5a4f80]">{data.title || 'Title pending'}</p>
          <h3 className="mt-1 text-2xl text-[#1b1336]">{data.name || 'Unnamed legend'}</h3>
          <p className="mt-1 text-[15px] text-[#3c335f]">
            {data.displayRace || data.race || 'Race pending'}
            {data.displayRace && data.race && data.displayRace !== data.race ? ` (was ${data.race})` : ''}
            {data.noobie ? ' · Noobie' : ''}
          </p>
        </div>
        {data.rank && (
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-4 font-display text-xl font-extrabold" style={{ borderColor: rankColor(data.rank), color: '#1b1336' }}>
            {data.rank}
          </div>
        )}
      </div>

      <dl className="mt-4 grid gap-2">
        {STAT_IDS.map((id) => {
          const t = data.stats[id];
          return (
            <div key={id} className="grid grid-cols-[92px_1fr_auto] items-center gap-2 text-sm">
              <dt className="font-semibold text-[#3c335f]">{engine.statTitles[id]}</dt>
              <dd className="h-2.5 overflow-hidden rounded-full bg-[#cfc7e4]">
                <div className="h-full rounded-full bg-[#5b3fc4] transition-[width] duration-500" style={{ width: `${((t ?? 0) / 12) * 100}%` }} />
              </dd>
              <dd className="w-[104px] text-right text-[13px] text-[#1b1336]">{t ? engine.statLabels[id][t - 1] : '—'}</dd>
            </div>
          );
        })}
      </dl>

      {!compact && extras.length > 0 && (
        <ul className="mt-4 grid gap-1.5 border-t border-[#c9c0e0] pt-3 text-sm">
          {extras.map((r) => (
            <li key={r.wheel} className="flex justify-between gap-3">
              <span className="text-[#5a4f80]">{r.wheel}</span>
              <span className="text-right font-semibold text-[#1b1336]">
                {r.rarity && <span style={{ color: rarityColor[r.rarity], textShadow: '0 0 1px #1b1336' }}>{rarityIcon[r.rarity]} </span>}
                {r.label}
              </span>
            </li>
          ))}
        </ul>
      )}
      {data.seed && <p className="mt-3 text-[13px] text-[#5a4f80]">Seed {data.seed}{data.score !== undefined ? ` · ${data.score} power` : ''}</p>}
    </article>
  );
}
