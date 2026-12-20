// Spin the Wheel: the main game screen.
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { engine, type RunState } from '../../engine/engine';
import { RARITIES, type Rarity } from '../../engine/schema';
import { useStore } from '../../store/AppStore';
import { storage, type SavedCharacter } from '../../store/storage';
import { CharacterCard } from '../components/CharacterCard';
import { Dialog } from '../components/Dialog';
import { Wheel } from '../components/Wheel';
import { pct, rankColor, rarityColor, rarityIcon, rarityName } from '../format';
import { go } from '../router';
import { previewSlice, runToCard } from '../runView';

type Phase = 'ready' | 'spinning' | 'landed';
const cfg = engine.content.config;
const durations = { slow: 4200, normal: cfg.spinDurationMs, fast: 2000 };

declare global {
  interface Window {
    claude?: { hot?: { snapshot: (fn: () => unknown) => void; ready?: (fn: (d: unknown) => void) => void; data?: unknown } };
  }
}

export function Play() {
  const { settings, reducedMotion, profile, setProfile, addCharacter } = useStore();
  const [run, setRun] = useState<RunState>(() => storage.loadRun() ?? engine.startRun());
  const [phase, setPhase] = useState<Phase>(() => (run.current?.landed != null ? 'landed' : 'ready'));
  const [spinKey, setSpinKey] = useState('init');
  const [logMark, setLogMark] = useState(run.log.length);
  const [confirm, setConfirm] = useState<null | 'respin' | 'rewind' | 'abandon'>(null);
  const [name, setName] = useState('');
  const [saved, setSaved] = useState<SavedCharacter | null>(null);
  const [showOdds, setShowOdds] = useState(settings.showOdds);
  const autoTimer = useRef<number | null>(null);

  useEffect(() => storage.saveRun(saved ? null : run), [run, saved]);
  useEffect(() => {
    window.claude?.hot?.snapshot(() => ({ run }));
  }, [run]);
  useEffect(() => () => {
    if (autoTimer.current) clearTimeout(autoTimer.current);
  }, []);

  const cur = run.current;
  const wheelDef = cur ? engine.wheel(cur.wheelId) : null;
  const landedSlice = cur && cur.landed !== null ? cur.slices[cur.landed] : null;
  const planned = engine.totalPlanned(run);
  const instant = settings.skipAnimation;
  const duration = reducedMotion ? 900 : durations[settings.spinSpeed];

  const doSpin = useCallback(() => {
    setRun((r) => {
      if (!r.current || r.current.landed !== null) return r;
      const next = engine.spin(r);
      setSpinKey(`${next.seed}-${next.done.length}-${next.current!.respins}-${Date.now()}`);
      setPhase('spinning');
      return next;
    });
  }, []);

  const doAccept = useCallback(() => {
    setRun((r) => {
      if (!r.current || r.current.landed === null) return r;
      setLogMark(r.log.length);
      const next = engine.accept(r);
      setPhase('ready');
      if (!next.finished && settings.autoAdvance) autoTimer.current = window.setTimeout(doSpin, 900);
      return next;
    });
  }, [settings.autoAdvance, doSpin]);

  const doRespin = () => {
    setConfirm(null);
    setRun((r) => {
      const next = engine.respin(r);
      if (next === r) return r;
      setSpinKey(`${next.seed}-${next.done.length}-${next.current!.respins}-${Date.now()}`);
      setPhase('spinning');
      return next;
    });
  };

  const doRewind = () => {
    setConfirm(null);
    if (profile.undoPoints < cfg.undoPoints.rewindCost || !engine.canRewind(run)) return;
    setProfile((p) => ({ ...p, undoPoints: p.undoPoints - cfg.undoPoints.rewindCost }));
    const next = engine.rewind(run);
    setLogMark(next.log.length - 1);
    setRun(next);
    setPhase('ready');
  };

  const newRun = () => {
    const r = engine.startRun();
    setRun(r);
    setLogMark(0);
    setSaved(null);
    setName('');
    setPhase('ready');
    setConfirm(null);
  };

  // Keyboard: Space spins, Enter accepts.
  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || confirm) return;
      if (e.code === 'Space' && phase === 'ready' && cur) {
        e.preventDefault();
        doSpin();
      } else if (e.key === 'Enter' && phase === 'landed' && t.tagName !== 'BUTTON') {
        e.preventDefault();
        doAccept();
      }
    };
    window.addEventListener('keydown', on);
    return () => window.removeEventListener('keydown', on);
  }, [phase, cur, confirm, doSpin, doAccept]);

  const saveCharacter = () => {
    const sum = engine.summary(run);
    const card = runToCard(run);
    const c: SavedCharacter = {
      id: `${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`,
      name: name.trim().slice(0, 40) || 'Unnamed legend',
      createdAt: new Date().toISOString(),
      seed: run.seed,
      race: run.raceName ?? '',
      displayRace: run.displayRace ?? '',
      title: run.results.title?.label ?? '',
      rank: sum.rank,
      score: sum.score,
      stats: sum.stats,
      noobie: run.noobie,
      underdogLegend: sum.underdogLegend,
      spins: sum.spins,
      results: run.done.map((id) => ({ wheel: engine.wheel(id).title, label: run.results[id].label, rarity: run.results[id].rarity, note: run.results[id].note })),
    };
    addCharacter(c);
    const rankOrder = engine.content.ranks.map((r) => r.rank);
    setProfile((p) => {
      const pulls = [...p.rarestPulls, ...card.results.filter((r) => r.rarity === 'legendary' || r.rarity === 'mythic').map((r) => ({ label: r.label, rarity: r.rarity as Rarity, wheel: r.wheel }))]
        .sort((a, b) => RARITIES.indexOf(b.rarity) - RARITIES.indexOf(a.rarity))
        .slice(0, 6);
      const ach = new Set(p.achievements);
      ach.add('first-legend');
      if (sum.underdogLegend) ach.add('underdog-legend');
      if (sum.spins >= cfg.maxSpins) ach.add('epic-run');
      if (run.done.includes('apex')) ach.add('apex');
      if (run.noobie) ach.add('noobie');
      if (card.results.some((r) => r.rarity === 'mythic')) ach.add('mythic');
      return {
        ...p,
        charactersMade: p.charactersMade + 1,
        bestRank: !p.bestRank || rankOrder.indexOf(sum.rank) > rankOrder.indexOf(p.bestRank) ? sum.rank : p.bestRank,
        undoPoints: Math.min(cfg.undoPoints.max, p.undoPoints + sum.upEarned),
        rarestPulls: pulls,
        achievements: [...ach],
      };
    });
    setSaved(c);
    storage.saveRun(null);
  };

  const newLog = run.log.slice(logMark).filter((l) => l.kind !== 'result');
  const odds = useMemo(() => {
    if (!cur) return [];
    const total = cur.slices.reduce((a, s) => a + s.weight, 0);
    return cur.slices.map((s) => ({ ...s, p: pct(s.weight, total) })).sort((a, b) => b.weight - a.weight);
  }, [cur]);

  const creator = settings.creatorMode;
  const summary = run.finished ? engine.summary(run) : null;

  // ---------- finished ----------
  if (run.finished && summary) {
    return (
      <section className="mx-auto grid max-w-[1100px] gap-8 px-4 py-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-start">
        <motion.div initial={reducedMotion ? false : { rotateY: 90, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} transition={{ duration: 0.8, ease: 'easeOut' }} style={{ perspective: 1000 }}>
          <CharacterCard data={runToCard(run, saved?.name || name || undefined)} />
        </motion.div>
        <div>
          <p className="font-semibold text-ember">Entity manifested in {summary.spins} spins</p>
          <h1 className="mt-2 text-4xl md:text-5xl">
            Rank <span style={{ color: rankColor(summary.rank) }}>{summary.rank}</span>
          </h1>
          <p className="mt-3 max-w-prose text-moon-dim">
            {summary.score} power. {summary.underdogLegend ? 'Underdog Legend: a Noobie who awakened and rose to S rank. ' : ''}
            {summary.upEarned > 0 ? `You earn ${summary.upEarned} UP (Undo Point shards).` : 'Reach rank S or higher to earn UP (Undo Point shards).'}
            {run.rewindsUsed > 0 && summary.upEarned >= 0 ? ' A rewind was used, so this run earns 1 UP less.' : ''}
          </p>
          {!saved ? (
            <form
              className="mt-6 grid gap-3"
              onSubmit={(e) => {
                e.preventDefault();
                saveCharacter();
              }}
            >
              <label htmlFor="legend-name" className="font-semibold">
                Give your legend a name
              </label>
              <input
                id="legend-name"
                value={name}
                maxLength={40}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Kaelen the Void-Touched"
                className="min-h-12 rounded-xl border border-white/20 bg-night px-4 text-base text-moon"
                autoComplete="off"
              />
              <div className="flex flex-wrap gap-3">
                <button type="submit" className="btn btn-primary">Engrave in the Hall</button>
                <button type="button" className="btn btn-ghost" onClick={newRun}>Discard and forge another</button>
              </div>
            </form>
          ) : (
            <div className="mt-6 flex flex-wrap gap-3">
              <button className="btn btn-primary" onClick={newRun}>Forge another</button>
              <button className="btn btn-ghost" onClick={() => go(`legend-${saved.id}`)}>View in the Hall</button>
            </div>
          )}
        </div>
      </section>
    );
  }

  // ---------- in a run ----------
  const preview = landedSlice ? previewSlice(run, landedSlice) : null;
  const respinCost = engine.respinCost(run);
  const rewindOk = engine.canRewind(run) && profile.undoPoints >= cfg.undoPoints.rewindCost && phase === 'ready';

  return (
    <section className={`mx-auto px-4 py-6 ${creator && settings.creatorVertical ? 'max-w-[480px]' : 'max-w-[1240px]'}`}>
      <div className={`grid gap-6 ${creator ? '' : 'lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]'}`}>
        <div className="panel p-5 md:p-7">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-ember">
                Spin {run.done.length + 1} of {planned}
                {wheelDef?.kind === 'bonus' ? ' · Bonus wheel' : ''}
              </p>
              <h1 className={`mt-1 ${creator ? 'text-5xl' : 'text-3xl md:text-4xl'}`}>{wheelDef?.title}</h1>
              {!creator && <p className="mt-2 max-w-prose text-moon-dim">{wheelDef?.blurb}</p>}
            </div>
            <div className="flex gap-4 text-sm">
              <span title="Fate Shards: re-spin the result on screen">
                <span className="text-epic">✦</span> {run.shards} Fate Shards
              </span>
            </div>
          </div>

          <div className="mt-6">
            {cur && (
              <Wheel
                slices={cur.slices}
                landed={cur.landed}
                spinKey={spinKey}
                durationMs={duration}
                instant={instant}
                onSettled={() => setPhase((p) => (p === 'spinning' ? 'landed' : p))}
              />
            )}
          </div>

          <div className="mt-6 min-h-[132px]" aria-live="polite">
            <AnimatePresence mode="wait">
              {phase === 'landed' && landedSlice ? (
                <motion.div key={spinKey} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="text-center">
                  <p className="text-sm font-semibold" style={{ color: landedSlice.rarity ? rarityColor[landedSlice.rarity] : undefined }}>
                    {landedSlice.rarity ? `${rarityIcon[landedSlice.rarity]} ${rarityName(landedSlice.rarity)}` : 'Result'}
                  </p>
                  <p className={`mt-1 font-display font-bold ${creator ? 'text-5xl' : 'text-3xl'}`}>{landedSlice.label}</p>
                  {preview?.note && <p className="mx-auto mt-2 max-w-prose text-moon-dim">{preview.note}</p>}
                  {preview && preview.changes.length > 0 && <p className="mt-1 text-sm text-moon">{preview.changes.join(' · ')}</p>}
                </motion.div>
              ) : (
                <motion.p key="hint" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="pt-6 text-center text-moon-dim">
                  {phase === 'spinning' ? 'The wheel turns…' : 'Press Spin or the Space key.'}
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-4 flex flex-wrap justify-center gap-3">
            {phase !== 'landed' ? (
              <button className="btn btn-primary min-w-44 text-lg" onClick={doSpin} disabled={phase === 'spinning' || !cur}>
                {phase === 'spinning' ? 'Spinning…' : 'Spin'}
              </button>
            ) : (
              <>
                <button className="btn btn-primary min-w-44 text-lg" onClick={doAccept}>
                  Accept
                </button>
                <button className="btn btn-ghost" onClick={() => setConfirm('respin')} disabled={!engine.canRespin(run)} title={`Costs ${respinCost} Fate Shard${respinCost > 1 ? 's' : ''}`}>
                  Re-spin · {respinCost} ✦
                </button>
              </>
            )}
            {!creator && (
              <button className="btn btn-ghost" onClick={() => setConfirm('rewind')} disabled={!rewindOk} title="Undo the last accepted spin">
                Rewind · {cfg.undoPoints.rewindCost} UP
              </button>
            )}
          </div>

          {!creator && (
            <div className="mt-5 border-t border-white/10 pt-4">
              <button className="text-sm font-semibold text-moon-dim underline-offset-4 hover:text-moon hover:underline" onClick={() => setShowOdds((v) => !v)} aria-expanded={showOdds}>
                {showOdds ? 'Hide odds' : 'Show odds for this wheel'}
              </button>
              {showOdds && (
                <ul className="mt-3 grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2">
                  {odds.map((o) => (
                    <li key={o.key} className="flex justify-between gap-3">
                      <span>
                        {o.rarity && <span style={{ color: rarityColor[o.rarity] }}>{rarityIcon[o.rarity]} </span>}
                        {o.label}
                      </span>
                      <span className="tabular-nums text-moon-dim">{o.p}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {creator && newLog.length > 0 && <p className="mt-4 text-center text-lg text-moon-dim">{newLog.at(-1)?.text}</p>}
        </div>

        {!creator && (
          <aside className="grid content-start gap-5">
            <CharacterCard data={runToCard(run)} />

            <div className="panel p-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg">Fate Momentum</h2>
                <span className="text-sm text-moon-dim">
                  {run.momentum} / {cfg.momentum.max}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-8 gap-1" aria-hidden>
                {Array.from({ length: cfg.momentum.max }, (_, i) => (
                  <div key={i} className="h-2.5 rounded-full" style={{ background: i < run.momentum ? 'var(--color-legendary)' : 'rgb(236 232 246 / .12)' }} />
                ))}
              </div>
              <p className="mt-2 text-sm text-moon-dim">
                Each bonus wheel unlocked raises the odds of Epic, Legendary and Mythic results. {run.momentum < cfg.momentum.mythicMinMomentum ? `Mythic slices appear at ${cfg.momentum.mythicMinMomentum}.` : 'Mythic slices are now on the wheels.'}
              </p>
            </div>

            {newLog.length > 0 && (
              <div className="panel p-5" aria-live="polite">
                <h2 className="text-lg">Fate reacts</h2>
                <ul className="mt-2 grid gap-1.5 text-[15px]">
                  {newLog.map((l, i) => (
                    <li key={i} className={l.kind === 'unlock' ? 'text-legendary' : l.kind === 'skip' ? 'text-moon-dim' : l.kind === 'shard' ? 'text-epic' : 'text-moon'}>
                      {l.text}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="panel p-5">
              <h2 className="text-lg">Up next</h2>
              <ol className="mt-2 flex flex-wrap gap-2 text-sm">
                {engine.upcoming(run).map((w) => (
                  <li key={w.id} className={`rounded-full px-3 py-1 ${w.kind === 'bonus' ? 'border border-dashed border-legendary/60 text-legendary' : 'bg-white/8 text-moon-dim'}`}>
                    {w.title}
                  </li>
                ))}
                {engine.upcoming(run).length === 0 && <li className="text-moon-dim">Final spin</li>}
              </ol>
            </div>

            <details className="panel p-5">
              <summary className="cursor-pointer text-lg font-display">Story log</summary>
              <ol className="mt-3 grid max-h-72 gap-1 overflow-y-auto text-sm text-moon-dim">
                {run.log.map((l, i) => (
                  <li key={i} className={l.kind === 'result' ? 'text-moon' : ''}>
                    {l.text}
                  </li>
                ))}
              </ol>
            </details>

            <div className="flex flex-wrap gap-3 text-sm">
              <span className="text-moon-dim">Seed {run.seed}</span>
              <button className="text-moon-dim underline underline-offset-4 hover:text-moon" onClick={() => setConfirm('abandon')}>
                Abandon run
              </button>
            </div>
          </aside>
        )}
      </div>

      <Dialog open={confirm === 'respin'} title="Re-spin this wheel?" onClose={() => setConfirm(null)}>
        <p className="text-moon-dim">
          Costs {respinCost} Fate Shard{respinCost > 1 ? 's' : ''}. You have {run.shards}, so {run.shards - respinCost} remain. The new result is random and may be worse than {landedSlice?.label}.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn btn-primary" onClick={doRespin}>Re-spin</button>
          <button className="btn btn-ghost" onClick={() => setConfirm(null)}>Keep {landedSlice?.label}</button>
        </div>
      </Dialog>

      <Dialog open={confirm === 'rewind'} title="Rewind the last spin?" onClose={() => setConfirm(null)}>
        <p className="text-moon-dim">
          Costs {cfg.undoPoints.rewindCost} UP. You have {profile.undoPoints}, so {profile.undoPoints - cfg.undoPoints.rewindCost} remain. Your last accepted spin ({run.done.length ? engine.wheel(run.done.at(-1)!).title : ''}) is undone and spun again with a fresh, random result. You can rewind once per run, and this run will earn 1 UP less.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn btn-primary" onClick={doRewind}>Rewind</button>
          <button className="btn btn-ghost" onClick={() => setConfirm(null)}>Cancel</button>
        </div>
      </Dialog>

      <Dialog open={confirm === 'abandon'} title="Abandon this run?" onClose={() => setConfirm(null)}>
        <p className="text-moon-dim">This character is lost and a new run starts. Fate Shards from this run are lost too.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn btn-primary" onClick={newRun}>Abandon and restart</button>
          <button className="btn btn-ghost" onClick={() => setConfirm(null)}>Keep playing</button>
        </div>
      </Dialog>
    </section>
  );
}
