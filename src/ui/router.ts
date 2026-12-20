// Tiny hash router. Routes are plain names (#home, #play, #legend-abc123) so links can be
// bookmarked and shared on any static host.
import { useEffect, useState } from 'react';

export type Route =
  | { page: 'home' }
  | { page: 'games' }
  | { page: 'play' }
  | { page: 'hall' }
  | { page: 'legend'; id: string }
  | { page: 'profile' }
  | { page: 'controls' };

export function parseHash(hash: string): Route {
  const h = hash.replace(/^#/, '');
  if (h.startsWith('legend-')) return { page: 'legend', id: h.slice(7) };
  if (h === 'games' || h === 'play' || h === 'hall' || h === 'profile' || h === 'controls') return { page: h };
  return { page: 'home' };
}

export function go(name: string) {
  if (location.hash === `#${name}`) return;
  location.hash = name;
  window.scrollTo({ top: 0 });
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(location.hash));
  useEffect(() => {
    const on = () => setRoute(parseHash(location.hash));
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  return route;
}
