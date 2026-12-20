// The fair wheel. Slice size = chance of landing. The engine picks the result first;
// this component only animates to it.
import { animate, motion, useMotionValue } from 'motion/react';
import { useEffect, useMemo, useRef } from 'react';
import type { Slice } from '../../engine/engine';
import { rarityColor, rarityIcon } from '../format';

interface Props {
  slices: Slice[];
  landed: number | null;
  /** Changes every time a new spin starts (also for re-spins). */
  spinKey: string;
  durationMs: number;
  instant: boolean;
  onSettled: () => void;
  size?: number;
}

const R = 200;
const fills = ['#2b2156', '#352a69', '#241b4b', '#3d3178'];

function arc(a0: number, a1: number, r: number) {
  const p = (a: number) => [Math.cos(((a - 90) * Math.PI) / 180) * r, Math.sin(((a - 90) * Math.PI) / 180) * r];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M0 0 L${x0} ${y0} A${r} ${r} 0 ${large} 1 ${x1} ${y1}Z`;
}

function rim(a0: number, a1: number, r: number) {
  const p = (a: number) => [Math.cos(((a - 90) * Math.PI) / 180) * r, Math.sin(((a - 90) * Math.PI) / 180) * r];
  const [x0, y0] = p(a0);
  const [x1, y1] = p(a1);
  return `M${x0} ${y0} A${r} ${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1} ${y1}`;
}

export function Wheel({ slices, landed, spinKey, durationMs, instant, onSettled }: Props) {
  const rotation = useMotionValue(0);
  const settledFor = useRef<string | null>(null);

  const geo = useMemo(() => {
    const total = slices.reduce((a, s) => a + s.weight, 0);
    let a = 0;
    return slices.map((s, i) => {
      const span = (s.weight / total) * 360;
      const g = { s, i, a0: a, a1: a + span, span };
      a += span;
      return g;
    });
  }, [slices]);

  // New wheel: reset rotation without animating.
  const wheelKey = slices.map((s) => s.key).join('|');
  useEffect(() => {
    rotation.set(0);
    settledFor.current = null;
  }, [wheelKey, rotation]);

  useEffect(() => {
    if (landed === null || settledFor.current === spinKey) return;
    const g = geo[landed];
    if (!g) return;
    // Land somewhere inside the slice, not always dead centre, so it feels physical.
    const frac = 0.25 + ((spinKey.length * 37 + landed * 11) % 50) / 100;
    const theta = g.a0 + g.span * frac;
    const current = rotation.get();
    const base = current - (((current % 360) + 360) % 360);
    const target = base + 360 * (instant ? 0 : 6) + (360 - theta);
    if (instant) {
      rotation.set(target);
      settledFor.current = spinKey;
      onSettled();
      return;
    }
    const ctl = animate(rotation, target, { duration: durationMs / 1000, ease: [0.12, 0.7, 0.16, 1] });
    ctl.then(() => {
      settledFor.current = spinKey;
      onSettled();
    });
    return () => ctl.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spinKey, landed]);

  return (
    <div className="relative mx-auto aspect-square w-full max-w-[460px]">
      <svg viewBox={`${-R - 14} ${-R - 14} ${2 * R + 28} ${2 * R + 28}`} className="h-full w-full drop-shadow-[0_24px_48px_rgba(0,0,0,.45)]" role="img" aria-label={`Wheel with ${slices.length} slices`}>
        <circle r={R + 10} fill="#120c24" stroke="#f0bf45" strokeOpacity="0.55" strokeWidth="3" />
        <motion.g style={{ rotate: rotation }}>
          {geo.map(({ s, i, a0, a1, span }) => {
            const mid = a0 + span / 2;
            const svgA = mid - 90;
            const show = span >= 9;
            const text = s.label.length > 17 ? s.label.slice(0, 16) + '…' : s.label;
            const fontSize = Math.max(11, Math.min(17, span * 0.75, 260 / Math.max(6, text.length)));
            const edge = s.rarity ? rarityColor[s.rarity] : '#b9b2d3';
            const isWin = landed === i;
            return (
              <g key={s.key + i}>
                <path d={arc(a0, a1, R)} fill={fills[i % fills.length]} stroke="#150f29" strokeWidth="1.5" />
                <path d={arc(a0, a1, R)} fill={edge} opacity={s.rarity === 'legendary' || s.rarity === 'mythic' ? 0.28 : 0.1} />
                <path d={rim(a0 + Math.min(0.8, span / 4), a1 - Math.min(0.8, span / 4), R - 4)} fill="none" stroke={edge} strokeWidth="6" strokeOpacity="0.95" />
                {show ? (
                  <text
                    transform={`rotate(${svgA}) translate(${R * 0.6} 0)`}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={isWin ? '#ffffff' : '#ece8f6'}
                    fontSize={fontSize}
                    fontWeight={600}
                    style={{ fontFamily: 'var(--font-sans)' }}
                  >
                    {s.rarity && span > 20 ? `${rarityIcon[s.rarity]} ` : ''}
                    {text}
                  </text>
                ) : (
                  <circle cx={Math.cos((svgA * Math.PI) / 180) * R * 0.86} cy={Math.sin((svgA * Math.PI) / 180) * R * 0.86} r="3.5" fill={edge} />
                )}
              </g>
            );
          })}
        </motion.g>
        <circle r={R * 0.2} fill="#150f29" stroke="#f0bf45" strokeOpacity="0.7" strokeWidth="2" />
        <text textAnchor="middle" dominantBaseline="middle" fill="#f0bf45" fontSize="15" style={{ fontFamily: 'var(--font-display)', letterSpacing: '0.12em' }}>
          FATE
        </text>
      </svg>
      {/* Pointer */}
      <svg viewBox="0 0 40 44" className="absolute left-1/2 top-[-6px] h-11 w-10 -translate-x-1/2 drop-shadow-[0_4px_8px_rgba(0,0,0,.5)]" aria-hidden>
        <path d="M20 42 L4 6 Q20 -2 36 6Z" fill="#ff7a59" stroke="#150f29" strokeWidth="2" />
      </svg>
    </div>
  );
}
