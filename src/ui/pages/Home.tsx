import { useMemo } from 'react';
import { engine } from '../../engine/engine';
import { CharacterCard } from '../components/CharacterCard';
import { runToCard } from '../runView';

// A real run played out from a fixed seed, so the sample card always shows true game output.
function sampleRun() {
  let s = engine.startRun('MOON-RIVER');
  while (!s.finished) s = engine.accept(engine.spin(s));
  return s;
}

const steps = [
  { n: '1', title: 'Spin', text: 'Each wheel shows exactly what can land. Bigger slice, bigger chance.' },
  { n: '2', title: 'Fate reacts', text: 'Results unlock bonus wheels: a Martialist with a blade may wake an enchantment.' },
  { n: '3', title: 'Become a legend', text: 'After 10 to 18 spins your character gets a rank from F to SSS and a place in the Hall.' },
];

const features = [
  { title: 'Honest wheels', text: 'No hidden rolls. Open the odds on any wheel and see every slice’s chance.' },
  { title: 'The Underdog path', text: 'Slimes, Goblins and Gnomes may start as Noobies, with a rare Awakening that can turn them into rulers.' },
  { title: 'The epic 18th spin', text: 'Unlock every bonus wheel and the Apex Force wheel appears. Most runs never see it.' },
  { title: 'Earned, never bought', text: 'Fate Shards re-spin a result. Undo Points rewind a spin. Both are earned in play only.' },
];

export function Home() {
  const card = useMemo(() => runToCard(sampleRun(), 'Mirelle of the Low Road'), []);
  return (
    <>
      <section className="mx-auto grid min-h-[78vh] max-w-[1240px] items-center gap-10 px-4 py-14 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <div>
          <p className="font-semibold text-ember">A character generator you play</p>
          <h1 className="mt-3 text-4xl md:text-[52px]">Forge a legend, one spin at a time</h1>
          <p className="mt-5 max-w-[34rem] text-[17px] text-moon-dim">
            Spin fair wheels for race, backstory, stats, weapons and powers. Every result can open new wheels, so no two characters are built the same way.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#play" className="btn btn-primary text-lg no-underline">Start forging</a>
            <a href="#hall" className="btn btn-ghost no-underline">Visit the Hall of Legends</a>
          </div>
        </div>
        <div className="mx-auto w-full max-w-[400px] rotate-[1.5deg]">
          <CharacterCard data={card} />
          <p className="mt-3 text-center text-[13px] text-moon-dim">A real sample run from seed MOON-RIVER</p>
        </div>
      </section>

      <section className="border-y border-white/10 bg-[rgb(21_15_41/.82)]">
        <div className="mx-auto max-w-[1240px] px-4 py-14">
          <h2 className="text-3xl">How it works</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {steps.map((s) => (
              <li key={s.n} className="flex gap-4">
                <span className="grid h-11 w-11 flex-none place-items-center rounded-full border-2 border-legendary font-display text-lg font-bold text-legendary">{s.n}</span>
                <div>
                  <h3 className="text-xl">{s.title}</h3>
                  <p className="mt-1 text-moon-dim">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-[1240px] px-4 py-14">
        <h2 className="text-3xl">Built to be fair and fun</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {features.map((f) => (
            <div key={f.title} className="panel p-6">
              <h3 className="text-xl">{f.title}</h3>
              <p className="mt-2 text-moon-dim">{f.text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
