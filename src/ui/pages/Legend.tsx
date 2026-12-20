import { useState } from 'react';
import { useStore } from '../../store/AppStore';
import { CharacterCard } from '../components/CharacterCard';
import { Dialog } from '../components/Dialog';
import { rarityColor, rarityIcon, rarityName } from '../format';
import { go } from '../router';

export function Legend({ id }: { id: string }) {
  const { hall, removeCharacter } = useStore();
  const [confirm, setConfirm] = useState(false);
  const [copied, setCopied] = useState(false);
  const c = hall.find((x) => x.id === id);

  if (!c)
    return (
      <section className="mx-auto max-w-[800px] px-4 py-16 text-center">
        <h1 className="text-3xl">Legend not found</h1>
        <p className="mt-3 text-moon-dim">It may have been deleted, or it was saved in another browser.</p>
        <a href="#hall" className="btn btn-primary mt-6 no-underline">Back to the Hall</a>
      </section>
    );

  const copySeed = async () => {
    try {
      await navigator.clipboard.writeText(c.seed);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className="mx-auto grid max-w-[1100px] gap-8 px-4 py-10 md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] md:items-start">
      <div>
        <a href="#hall" className="text-sm text-moon-dim underline underline-offset-4">← Hall of Legends</a>
        <div className="mt-4">
          <CharacterCard data={{ ...c, results: c.results }} />
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button className="btn btn-ghost" onClick={copySeed}>{copied ? 'Seed copied' : `Copy seed ${c.seed}`}</button>
          <button className="btn btn-ghost" onClick={() => setConfirm(true)}>Delete</button>
        </div>
      </div>
      <div className="panel p-6">
        <h1 className="text-3xl">How {c.name} was forged</h1>
        <p className="mt-2 text-moon-dim">
          {c.spins} spins on {new Date(c.createdAt).toLocaleDateString()} · {c.score} power
        </p>
        <ol className="mt-5 grid gap-3">
          {c.results.map((r, i) => (
            <li key={i} className="grid grid-cols-[28px_1fr] gap-3">
              <span className="text-right text-sm tabular-nums text-moon-dim">{i + 1}</span>
              <div>
                <p className="text-sm text-moon-dim">{r.wheel}</p>
                <p className="font-semibold">
                  {r.rarity && (
                    <span style={{ color: rarityColor[r.rarity] }} title={rarityName(r.rarity)}>
                      {rarityIcon[r.rarity]}{' '}
                    </span>
                  )}
                  {r.label}
                </p>
                {r.note && <p className="text-sm text-moon-dim">{r.note}</p>}
              </div>
            </li>
          ))}
        </ol>
      </div>
      <Dialog open={confirm} title={`Delete ${c.name}?`} onClose={() => setConfirm(false)}>
        <p className="text-moon-dim">This removes the legend from the Hall in this browser. It cannot be undone.</p>
        <div className="mt-5 flex gap-3">
          <button
            className="btn btn-primary"
            onClick={() => {
              removeCharacter(c.id);
              go('hall');
            }}
          >
            Delete
          </button>
          <button className="btn btn-ghost" onClick={() => setConfirm(false)}>Keep</button>
        </div>
      </Dialog>
    </section>
  );
}
