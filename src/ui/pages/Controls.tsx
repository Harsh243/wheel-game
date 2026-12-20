// Settings page (route #controls).
import { useState, type ReactNode } from 'react';
import { useStore } from '../../store/AppStore';
import { storage, type Settings } from '../../store/storage';
import { Dialog } from '../components/Dialog';

function Row({ id, title, text, children }: { id: string; title: string; text: string; children: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 py-4 last:border-0">
      <div className="max-w-prose">
        <label htmlFor={id} className="font-semibold">{title}</label>
        <p className="text-sm text-moon-dim">{text}</p>
      </div>
      {children}
    </div>
  );
}

function Toggle({ id, on, set }: { id: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <button
      id={id}
      role="switch"
      aria-checked={on}
      onClick={() => set(!on)}
      className={`relative h-8 w-14 flex-none rounded-full transition-colors ${on ? 'bg-ember' : 'bg-white/20'}`}
    >
      <span className={`absolute top-1 h-6 w-6 rounded-full bg-white transition-[left] ${on ? 'left-7' : 'left-1'}`} />
    </button>
  );
}

export function Controls() {
  const { settings, setSettings, reload } = useStore();
  const [dlg, setDlg] = useState<null | 'export' | 'import' | 'clear'>(null);
  const [text, setText] = useState('');
  const [msg, setMsg] = useState('');
  const t = (k: keyof Settings) => (v: boolean) => setSettings({ [k]: v } as Partial<Settings>);
  const select = 'min-h-11 rounded-lg border border-white/20 bg-night px-3 text-base';

  return (
    <section className="mx-auto max-w-[820px] px-4 py-12">
      <h1 className="text-4xl">Settings</h1>

      <div className="panel mt-8 px-6 py-2">
        <h2 className="pt-4 text-xl">Spinning</h2>
        <Row id="set-speed" title="Spin speed" text="How long each wheel takes to settle.">
          <select id="set-speed" className={select} value={settings.spinSpeed} onChange={(e) => setSettings({ spinSpeed: e.target.value as Settings['spinSpeed'] })}>
            <option value="slow">Slow (4 s)</option>
            <option value="normal">Normal (3 s)</option>
            <option value="fast">Fast (2 s)</option>
          </select>
        </Row>
        <Row id="set-skip" title="Skip spin animation" text="Show the result right away.">
          <Toggle id="set-skip" on={settings.skipAnimation} set={t('skipAnimation')} />
        </Row>
        <Row id="set-auto" title="Auto-advance" text="Start the next spin automatically after you accept a result. Off by default.">
          <Toggle id="set-auto" on={settings.autoAdvance} set={t('autoAdvance')} />
        </Row>
        <Row id="set-odds" title="Show odds by default" text="Open the odds list under every wheel.">
          <Toggle id="set-odds" on={settings.showOdds} set={t('showOdds')} />
        </Row>
      </div>

      <div className="panel mt-6 px-6 py-2">
        <h2 className="pt-4 text-xl">Motion and display</h2>
        <Row id="set-motion" title="Reduced motion" text="System follows your device setting. On shortens spins and stops the background moving.">
          <select id="set-motion" className={select} value={settings.reducedMotion} onChange={(e) => setSettings({ reducedMotion: e.target.value as Settings['reducedMotion'] })}>
            <option value="system">System</option>
            <option value="on">On</option>
            <option value="off">Off</option>
          </select>
        </Row>
        <Row id="set-parallax" title="Background depth" text="Let the 2.5D background layers drift with your pointer.">
          <Toggle id="set-parallax" on={settings.parallax} set={t('parallax')} />
        </Row>
      </div>

      <div className="panel mt-6 px-6 py-2">
        <h2 className="pt-4 text-xl">Creator Mode</h2>
        <Row id="set-creator" title="Creator Mode" text="For recording: dims the backdrop, hides side panels and enlarges the wheel and results.">
          <Toggle id="set-creator" on={settings.creatorMode} set={t('creatorMode')} />
        </Row>
        <Row id="set-vertical" title="Vertical layout" text="Narrow 9:16 column for Reels and Shorts. Works with Creator Mode.">
          <Toggle id="set-vertical" on={settings.creatorVertical} set={t('creatorVertical')} />
        </Row>
      </div>

      <div className="panel mt-6 px-6 py-5">
        <h2 className="text-xl">Your data</h2>
        <p className="mt-1 text-sm text-moon-dim">Everything is saved in this browser only.</p>
        <div className="mt-4 flex flex-wrap gap-3">
          <button className="btn btn-ghost" onClick={() => { setText(storage.exportAll()); setDlg('export'); setMsg(''); }}>Export</button>
          <button className="btn btn-ghost" onClick={() => { setText(''); setDlg('import'); setMsg(''); }}>Import</button>
          <button className="btn btn-ghost" onClick={() => setDlg('clear')}>Clear all data</button>
        </div>
        {msg && <p className="mt-3 text-sm text-legendary">{msg}</p>}
      </div>

      <Dialog open={dlg === 'export'} title="Export your data" onClose={() => setDlg(null)}>
        <p className="text-sm text-moon-dim">Copy this text and keep it somewhere safe.</p>
        <textarea id="export-text" readOnly value={text} className="mt-3 h-48 w-full rounded-lg border border-white/20 bg-night p-3 font-mono text-[13px]" />
        <div className="mt-4 flex gap-3">
          <button className="btn btn-primary" onClick={async () => { try { await navigator.clipboard.writeText(text); setMsg('Copied to clipboard.'); } catch { setMsg('Select the text and copy it.'); } setDlg(null); }}>Copy</button>
          <button className="btn btn-ghost" onClick={() => setDlg(null)}>Close</button>
        </div>
      </Dialog>

      <Dialog open={dlg === 'import'} title="Import data" onClose={() => setDlg(null)}>
        <p className="text-sm text-moon-dim">Paste exported text. This replaces your settings, profile and Hall.</p>
        <textarea id="import-text" value={text} onChange={(e) => setText(e.target.value)} className="mt-3 h-48 w-full rounded-lg border border-white/20 bg-night p-3 font-mono text-[13px]" />
        <div className="mt-4 flex gap-3">
          <button className="btn btn-primary" onClick={() => { try { storage.importAll(text); reload(); setMsg('Data imported.'); setDlg(null); } catch { setMsg('That text could not be read.'); setDlg(null); } }}>Import</button>
          <button className="btn btn-ghost" onClick={() => setDlg(null)}>Cancel</button>
        </div>
      </Dialog>

      <Dialog open={dlg === 'clear'} title="Clear all data?" onClose={() => setDlg(null)}>
        <p className="text-moon-dim">This deletes your settings, profile, UP balance, saved legends and the current run in this browser. It cannot be undone.</p>
        <div className="mt-5 flex gap-3">
          <button className="btn btn-primary" onClick={() => { storage.clearAll(); reload(); setMsg('All data cleared.'); setDlg(null); }}>Clear everything</button>
          <button className="btn btn-ghost" onClick={() => setDlg(null)}>Cancel</button>
        </div>
      </Dialog>
    </section>
  );
}
