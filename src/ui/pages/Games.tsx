// Games catalog. Add a new game by adding an entry here and a page for it.
const games = [
  { id: 'wheel', title: 'Spin the Wheel', status: 'live', text: 'Build an original character in 10 to 18 spins of fair, branching wheels.', href: '#play', meta: '2 to 5 minutes · solo' },
  { id: 'clash', title: 'Legend Clash', status: 'soon', text: 'Pit two saved legends against each other and let their stats and powers decide.', meta: 'Coming later' },
  { id: 'seed', title: 'Shared Seed', status: 'soon', text: 'Everyone spins the same seed. Compare how your choices to re-spin changed the outcome.', meta: 'Coming later' },
];

export function Games() {
  return (
    <section className="mx-auto max-w-[1240px] px-4 py-12">
      <h1 className="text-4xl">Games</h1>
      <p className="mt-3 max-w-prose text-moon-dim">One game to start, with more on the way. Your saved legends will carry over into future games.</p>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {games.map((g) => (
          <article key={g.id} className={`panel flex flex-col p-6 ${g.status === 'soon' ? 'opacity-70' : ''}`}>
            <div className="mb-5 grid aspect-[16/9] place-items-center rounded-xl bg-night-3/70">
              <svg viewBox="0 0 120 70" className="h-24" aria-hidden>
                {g.id === 'wheel' ? (
                  <g transform="translate(60 36)">
                    {Array.from({ length: 8 }, (_, i) => (
                      <path key={i} d="M0 0 L0 -30 A30 30 0 0 1 21.2 -21.2Z" transform={`rotate(${i * 45})`} fill={['#5b9cf0', '#b07cf5', '#f0bf45', '#a3a8b6'][i % 4]} opacity=".85" />
                    ))}
                    <circle r="8" fill="#150f29" stroke="#f0bf45" />
                    <path d="M0 -40 L-5 -32 L5 -32Z" fill="#ff7a59" />
                  </g>
                ) : g.id === 'clash' ? (
                  <g stroke="#ece8f6" strokeWidth="4" strokeLinecap="round">
                    <path d="M35 60 L80 15" />
                    <path d="M85 60 L40 15" />
                  </g>
                ) : (
                  <g fill="none" stroke="#ece8f6" strokeWidth="3">
                    <circle cx="60" cy="35" r="22" />
                    <path d="M60 13 C 45 30, 75 40, 60 57" />
                  </g>
                )}
              </svg>
            </div>
            <h2 className="text-2xl">{g.title}</h2>
            <p className="mt-2 flex-1 text-moon-dim">{g.text}</p>
            <p className="mt-3 text-sm text-moon-dim">{g.meta}</p>
            {g.href ? (
              <a href={g.href} className="btn btn-primary mt-5 no-underline">Play</a>
            ) : (
              <span className="btn btn-ghost mt-5 cursor-default">Coming later</span>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}
