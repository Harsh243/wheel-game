import type { Route } from '../router';
import { useStore } from '../../store/AppStore';

const links: { page: Route['page']; label: string; hash: string }[] = [
  { page: 'home', label: 'Home', hash: 'home' },
  { page: 'games', label: 'Games', hash: 'games' },
  { page: 'hall', label: 'Hall of Legends', hash: 'hall' },
  { page: 'profile', label: 'Profile', hash: 'profile' },
  { page: 'controls', label: 'Settings', hash: 'controls' },
];

export function Nav({ route }: { route: Route }) {
  const { profile } = useStore();
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-[rgb(21_15_41/.78)] backdrop-blur-md">
      <nav className="mx-auto flex max-w-[1240px] flex-wrap items-center gap-x-6 gap-y-1 px-4 py-2" aria-label="Main">
        <a href="#home" className="flex items-center gap-2 py-2 font-display text-xl font-bold text-moon no-underline">
          <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
            <circle cx="16" cy="16" r="13" fill="none" stroke="#f0bf45" strokeWidth="2.5" />
            <path d="M16 3 L16 29 M3 16 L29 16 M7 7 L25 25 M25 7 L7 25" stroke="#f0bf45" strokeWidth="1.2" opacity=".6" />
            <path d="M16 1 L12 8 L20 8Z" fill="#ff7a59" />
          </svg>
          Fate Forge
        </a>
        <ul className="scroll flex flex-1 gap-1 overflow-x-auto">
          {links.map((l) => {
            const active = route.page === l.page || (l.page === 'games' && route.page === 'play') || (l.page === 'hall' && route.page === 'legend');
            return (
              <li key={l.page} className="flex-none">
                <a
                  href={`#${l.hash}`}
                  aria-current={active ? 'page' : undefined}
                  className={`block rounded-lg px-3 py-2.5 text-[15px] font-medium no-underline ${active ? 'bg-white/10 text-moon' : 'text-moon-dim hover:text-moon'}`}
                >
                  {l.label}
                </a>
              </li>
            );
          })}
        </ul>
        <span className="hidden text-sm text-moon-dim sm:block" title="Undo Point shards">
          <span className="text-legendary">⟲</span> {profile.undoPoints} UP
        </span>
      </nav>
    </header>
  );
}
