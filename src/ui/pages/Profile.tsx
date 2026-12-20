import { engine } from '../../engine/engine';
import { useStore } from '../../store/AppStore';
import { rankColor, rarityColor, rarityIcon } from '../format';

// Achievement ids are awarded in Play.tsx when a legend is saved.
const achievements = [
  { id: 'first-legend', title: 'First Legend', text: 'Engrave your first character in the Hall.' },
  { id: 'noobie', title: 'Humble Beginnings', text: 'Finish a run as a Noobie.' },
  { id: 'underdog-legend', title: 'Underdog Legend', text: 'Awaken as a Noobie and still reach rank S.' },
  { id: 'apex', title: 'The 18th Spin', text: 'Unlock an Apex Force.' },
  { id: 'epic-run', title: 'Epic Run', text: 'Finish a run with all 18 spins.' },
  { id: 'mythic', title: 'Touched by Myth', text: 'Land any Mythic result.' },
];

export function Profile() {
  const { profile, setProfile, hall } = useStore();
  const cfg = engine.content.config.undoPoints;
  return (
    <section className="mx-auto max-w-[1100px] px-4 py-12">
      <h1 className="text-4xl">Profile</h1>
      <div className="mt-8 grid gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="panel p-6">
          <label htmlFor="profile-name" className="font-semibold">Display name</label>
          <input
            id="profile-name"
            value={profile.name}
            maxLength={30}
            onChange={(e) => setProfile({ name: e.target.value })}
            className="mt-2 min-h-12 w-full rounded-xl border border-white/20 bg-night px-4 text-base"
          />
          <dl className="mt-6 grid grid-cols-3 gap-4 text-center">
            <div>
              <dt className="text-sm text-moon-dim">Legends</dt>
              <dd className="mt-1 font-display text-3xl font-bold">{hall.length}</dd>
            </div>
            <div>
              <dt className="text-sm text-moon-dim">Best rank</dt>
              <dd className="mt-1 font-display text-3xl font-bold" style={{ color: profile.bestRank ? rankColor(profile.bestRank) : undefined }}>
                {profile.bestRank ?? '—'}
              </dd>
            </div>
            <div>
              <dt className="text-sm text-moon-dim">UP</dt>
              <dd className="mt-1 font-display text-3xl font-bold text-legendary">
                {profile.undoPoints}
                <span className="text-base text-moon-dim">/{cfg.max}</span>
              </dd>
            </div>
          </dl>
          <p className="mt-5 text-sm text-moon-dim">
            UP (Undo Point shards) rewind one spin per run for {cfg.rewindCost} UP. Earn them by finishing legends: rank S gives 1, SS gives 2, SSS gives 3, and an Underdog Legend adds {cfg.underdogLegendBonus}.
          </p>
        </div>

        <div className="panel p-6">
          <h2 className="text-2xl">Rarest pulls</h2>
          {profile.rarestPulls.length ? (
            <ul className="mt-4 grid gap-2">
              {profile.rarestPulls.map((p, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span>
                    <span style={{ color: rarityColor[p.rarity] }}>{rarityIcon[p.rarity]} </span>
                    {p.label}
                  </span>
                  <span className="text-sm text-moon-dim">{p.wheel}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-moon-dim">Legendary and Mythic results you save will show here.</p>
          )}
        </div>
      </div>

      <h2 className="mt-12 text-2xl">Achievements</h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {achievements.map((a) => {
          const got = profile.achievements.includes(a.id);
          return (
            <li key={a.id} className={`panel p-5 ${got ? '' : 'opacity-55'}`}>
              <p className="text-sm font-semibold" style={{ color: got ? 'var(--color-legendary)' : undefined }}>
                {got ? '★ Earned' : '○ Not yet'}
              </p>
              <h3 className="mt-1 text-lg">{a.title}</h3>
              <p className="mt-1 text-sm text-moon-dim">{a.text}</p>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
