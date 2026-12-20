import { useMemo, useState } from 'react';
import { engine } from '../../engine/engine';
import { useStore } from '../../store/AppStore';
import { rankColor } from '../format';

export function Hall() {
  const { hall } = useStore();
  const [sort, setSort] = useState<'new' | 'rank'>('new');
  const order = engine.content.ranks.map((r) => r.rank);
  const list = useMemo(
    () => [...hall].sort((a, b) => (sort === 'new' ? b.createdAt.localeCompare(a.createdAt) : order.indexOf(b.rank) - order.indexOf(a.rank) || b.score - a.score)),
    [hall, sort, order],
  );

  return (
    <section className="mx-auto max-w-[1240px] px-4 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Hall of Legends</h1>
          <p className="mt-2 text-moon-dim">{hall.length ? `${hall.length} legend${hall.length > 1 ? 's' : ''} engraved.` : 'No legends yet.'}</p>
        </div>
        {hall.length > 1 && (
          <label className="flex items-center gap-2 text-sm">
            Sort by
            <select id="hall-sort" value={sort} onChange={(e) => setSort(e.target.value as 'new' | 'rank')} className="min-h-11 rounded-lg border border-white/20 bg-night px-3 text-base">
              <option value="new">Newest</option>
              <option value="rank">Rank</option>
            </select>
          </label>
        )}
      </div>

      {hall.length === 0 ? (
        <div className="panel mt-8 p-10 text-center">
          <p className="text-lg">Your first legend is a few spins away.</p>
          <a href="#play" className="btn btn-primary mt-5 no-underline">Start forging</a>
        </div>
      ) : (
        <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((c) => (
            <li key={c.id}>
              <a href={`#legend-${c.id}`} className="panel block p-5 no-underline transition-transform hover:-translate-y-1" style={c.underdogLegend ? { boxShadow: '0 0 0 2px #f0bf45' } : undefined}>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm text-moon-dim">{c.title}</p>
                    <h2 className="mt-1 text-xl text-moon">{c.name}</h2>
                    <p className="mt-1 text-sm text-moon-dim">
                      {c.displayRace}
                      {c.noobie ? ' · Noobie' : ''}
                      {c.underdogLegend ? ' · Underdog Legend' : ''}
                    </p>
                  </div>
                  <span className="grid h-12 w-12 flex-none place-items-center rounded-full border-[3px] font-display font-extrabold text-moon" style={{ borderColor: rankColor(c.rank) }}>
                    {c.rank}
                  </span>
                </div>
                <p className="mt-4 text-[13px] text-moon-dim">
                  {c.score} power · {c.spins} spins · {new Date(c.createdAt).toLocaleDateString()}
                </p>
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
