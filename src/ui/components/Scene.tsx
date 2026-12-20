// The 2.5D backdrop: flat SVG layers at different depths that drift a few pixels with the
// pointer. To use painted art later, replace each <svg> layer with an <img> of the same size
// and keep the `depth` values. Max movement is 12 px (PRD: Visual direction).
import { motion, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react';
import { useEffect, type ReactNode } from 'react';
import { useStore } from '../../store/AppStore';

const MAX_SHIFT = 12;

function Layer({ depth, x, y, children, className = '' }: { depth: number; x: MotionValue<number>; y: MotionValue<number>; children: ReactNode; className?: string }) {
  const tx = useTransform(x, (v) => v * depth * MAX_SHIFT);
  const ty = useTransform(y, (v) => v * depth * MAX_SHIFT * 0.6);
  return (
    <motion.div className={`absolute inset-[-24px] ${className}`} style={{ x: tx, y: ty }}>
      {children}
    </motion.div>
  );
}

const stars = Array.from({ length: 90 }, (_, i) => {
  const a = Math.sin(i * 12.9898) * 43758.5453;
  const b = Math.sin(i * 78.233) * 12345.6789;
  return { x: (a - Math.floor(a)) * 1600, y: (b - Math.floor(b)) * 520, r: 0.6 + ((i * 7) % 5) * 0.35, o: 0.35 + ((i * 3) % 6) * 0.1 };
});

export function Scene({ variant = 'castle' }: { variant?: 'castle' | 'forge' }) {
  const { settings, reducedMotion } = useStore();
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 40, damping: 18 });
  const y = useSpring(rawY, { stiffness: 40, damping: 18 });
  const moving = settings.parallax && !reducedMotion;

  useEffect(() => {
    if (!moving) {
      rawX.set(0);
      rawY.set(0);
      return;
    }
    const on = (e: PointerEvent) => {
      rawX.set((e.clientX / window.innerWidth) * 2 - 1);
      rawY.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    window.addEventListener('pointermove', on);
    return () => window.removeEventListener('pointermove', on);
  }, [moving, rawX, rawY]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden" style={{ opacity: settings.creatorMode ? 0.2 : 1 }}>
      <div className="absolute inset-0" style={{ background: 'radial-gradient(120% 80% at 70% 0%, #3a2a78 0%, #1d1540 45%, #120c24 100%)' }} />
      <Layer depth={0.15} x={x} y={y}>
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
          {stars.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#ece8f6" opacity={s.o} />
          ))}
          <circle cx="1220" cy="170" r="120" fill="#f4eede" opacity="0.06" />
          <circle cx="1220" cy="170" r="62" fill="#f1ead8" opacity="0.9" />
          <circle cx="1200" cy="155" r="10" fill="#d9cfb8" opacity="0.6" />
          <circle cx="1240" cy="190" r="7" fill="#d9cfb8" opacity="0.5" />
        </svg>
      </Layer>
      <Layer depth={0.35} x={x} y={y}>
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
          <path d="M0 640 L180 470 L300 560 L470 380 L640 560 L780 450 L960 600 L1130 420 L1290 560 L1450 460 L1600 560 L1600 900 L0 900Z" fill="#2b2160" />
        </svg>
      </Layer>
      <Layer depth={0.6} x={x} y={y}>
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
          {variant === 'castle' ? (
            <g fill="#20184a">
              <path d="M0 720 Q400 640 800 700 T1600 690 L1600 900 L0 900Z" />
              <rect x="1040" y="470" width="44" height="230" />
              <path d="M1032 470 L1062 410 L1092 470Z" />
              <rect x="1100" y="530" width="120" height="170" />
              <rect x="1230" y="500" width="40" height="200" />
              <path d="M1224 500 L1250 448 L1276 500Z" />
              <rect x="1128" y="590" width="16" height="26" fill="#ffb36b" opacity="0.8" />
              <rect x="1176" y="570" width="16" height="26" fill="#ffb36b" opacity="0.6" />
            </g>
          ) : (
            <g fill="#20184a">
              <path d="M0 700 Q500 620 900 690 T1600 680 L1600 900 L0 900Z" />
              <path d="M260 700 L300 560 L420 560 L460 700Z" />
              <circle cx="360" cy="600" r="22" fill="#ff7a59" opacity="0.55" />
            </g>
          )}
        </svg>
      </Layer>
      <Layer depth={0.8} x={x} y={y}>
        <div className="absolute inset-x-0 bottom-0 h-[38%]" style={{ background: 'linear-gradient(180deg, transparent, rgb(185 178 211 / .10) 45%, rgb(21 15 41 / .9))' }} />
      </Layer>
      <Layer depth={1} x={x} y={y}>
        <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMax slice" className="h-full w-full">
          <path d="M0 900 L0 760 Q60 700 120 780 Q170 840 240 820 L300 900Z" fill="#0f0a1f" />
          <path d="M1600 900 L1600 740 Q1540 690 1480 770 Q1430 830 1360 815 L1300 900Z" fill="#0f0a1f" />
        </svg>
      </Layer>
    </div>
  );
}
