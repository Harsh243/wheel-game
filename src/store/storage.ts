// All saving goes through this file. It uses localStorage today; swap these functions
// for API calls to move to a backend later. Every read is wrapped so a blocked or full
// storage never breaks the game.
import type { RunState } from '../engine/engine';
import type { StatMap } from '../engine/engine';
import type { Rarity } from '../engine/schema';

export interface Settings {
  spinSpeed: 'slow' | 'normal' | 'fast';
  skipAnimation: boolean;
  reducedMotion: 'system' | 'on' | 'off';
  autoAdvance: boolean;
  showOdds: boolean;
  creatorMode: boolean;
  creatorVertical: boolean;
  parallax: boolean;
}

export interface Profile {
  name: string;
  undoPoints: number;
  charactersMade: number;
  bestRank: string | null;
  rarestPulls: { label: string; rarity: Rarity; wheel: string }[];
  achievements: string[];
  seenIntro: boolean;
}

export interface SavedCharacter {
  id: string;
  name: string;
  createdAt: string;
  seed: string;
  race: string;
  displayRace: string;
  title: string;
  rank: string;
  score: number;
  stats: StatMap;
  noobie: boolean;
  underdogLegend: boolean;
  spins: number;
  results: { wheel: string; label: string; rarity?: Rarity; note?: string }[];
}

export const defaultSettings: Settings = {
  spinSpeed: 'normal',
  skipAnimation: false,
  reducedMotion: 'system',
  autoAdvance: false,
  showOdds: false,
  creatorMode: false,
  creatorVertical: false,
  parallax: true,
};

export const defaultProfile: Profile = {
  name: 'Wanderer',
  undoPoints: 0,
  charactersMade: 0,
  bestRank: null,
  rarestPulls: [],
  achievements: [],
  seenIntro: false,
};

const KEYS = { settings: 'ff.settings', profile: 'ff.profile', hall: 'ff.hall', run: 'ff.run' } as const;

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const v = JSON.parse(raw);
    return typeof fallback === 'object' && !Array.isArray(fallback) && v ? { ...fallback, ...v } : v;
  } catch {
    return fallback;
  }
}
function write(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: the game keeps working in memory */
  }
}

export const storage = {
  loadSettings: () => read<Settings>(KEYS.settings, defaultSettings),
  saveSettings: (s: Settings) => write(KEYS.settings, s),
  loadProfile: () => read<Profile>(KEYS.profile, defaultProfile),
  saveProfile: (p: Profile) => write(KEYS.profile, p),
  loadHall: () => read<SavedCharacter[]>(KEYS.hall, []),
  saveHall: (h: SavedCharacter[]) => write(KEYS.hall, h),
  loadRun: () => read<RunState | null>(KEYS.run, null),
  saveRun: (r: RunState | null) => write(KEYS.run, r),
  exportAll: () => JSON.stringify({ settings: storage.loadSettings(), profile: storage.loadProfile(), hall: storage.loadHall() }, null, 2),
  importAll: (json: string) => {
    const d = JSON.parse(json);
    if (d.settings) write(KEYS.settings, d.settings);
    if (d.profile) write(KEYS.profile, d.profile);
    if (Array.isArray(d.hall)) write(KEYS.hall, d.hall);
  },
  clearAll: () => Object.values(KEYS).forEach((k) => write(k, null)),
};
