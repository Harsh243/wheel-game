import type { Rarity } from '../engine/schema';

export const rarityColor: Record<Rarity, string> = {
  common: 'var(--color-common)',
  rare: 'var(--color-rare)',
  epic: 'var(--color-epic)',
  legendary: 'var(--color-legendary)',
  mythic: 'var(--color-mythic)',
};

/** Shape icons so rarity never relies on colour alone (PRD: Accessibility). */
export const rarityIcon: Record<Rarity, string> = {
  common: '○',
  rare: '◆',
  epic: '✦',
  legendary: '★',
  mythic: '✺',
};

export const rarityName = (r?: Rarity) => (r ? r[0].toUpperCase() + r.slice(1) : '');

export const rankColor = (rank: string) =>
  rank.startsWith('SSS') ? 'var(--color-mythic)' : rank.startsWith('S') ? 'var(--color-legendary)' : rank === 'A' ? 'var(--color-epic)' : rank === 'B' || rank === 'C' ? 'var(--color-rare)' : 'var(--color-common)';

export const pct = (w: number, total: number) => {
  const p = (w / total) * 100;
  return p >= 10 ? `${Math.round(p)}%` : p >= 1 ? `${p.toFixed(1)}%` : `${p.toFixed(2)}%`;
};
