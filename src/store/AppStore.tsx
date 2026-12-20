// Shared app state (settings, profile, Hall of Legends) as a React context.
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { storage, type Profile, type SavedCharacter, type Settings } from './storage';

interface Store {
  settings: Settings;
  setSettings: (patch: Partial<Settings>) => void;
  profile: Profile;
  setProfile: (patch: Partial<Profile> | ((p: Profile) => Profile)) => void;
  hall: SavedCharacter[];
  addCharacter: (c: SavedCharacter) => void;
  removeCharacter: (id: string) => void;
  reload: () => void;
  reducedMotion: boolean;
}

const Ctx = createContext<Store | null>(null);

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [settings, setS] = useState(storage.loadSettings);
  const [profile, setP] = useState(storage.loadProfile);
  const [hall, setH] = useState(storage.loadHall);
  const [systemReduced, setSystemReduced] = useState(() => {
    try {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      const on = () => setSystemReduced(mq.matches);
      mq.addEventListener('change', on);
      return () => mq.removeEventListener('change', on);
    } catch {
      return undefined;
    }
  }, []);

  useEffect(() => storage.saveSettings(settings), [settings]);
  useEffect(() => storage.saveProfile(profile), [profile]);
  useEffect(() => storage.saveHall(hall), [hall]);

  const value = useMemo<Store>(() => {
    const reducedMotion = settings.reducedMotion === 'on' || (settings.reducedMotion === 'system' && systemReduced);
    return {
      settings,
      setSettings: (patch) => setS((s) => ({ ...s, ...patch })),
      profile,
      setProfile: (patch) => setP((p) => (typeof patch === 'function' ? patch(p) : { ...p, ...patch })),
      hall,
      addCharacter: (c) => setH((h) => [c, ...h]),
      removeCharacter: (id) => setH((h) => h.filter((x) => x.id !== id)),
      reload: () => {
        setS(storage.loadSettings());
        setP(storage.loadProfile());
        setH(storage.loadHall());
      },
      reducedMotion,
    };
  }, [settings, profile, hall, systemReduced]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore must be used inside AppStoreProvider');
  return s;
}
