'use client';
import { useRef, useState } from 'react';
import { useProgress } from '@/lib/progress/context';
import { isProgressExport } from '@/lib/progress/types';
import type { ThemePref } from '@/design/theme';

export function SettingsPanel() {
  const { ready, settings, saveSettings, store, mode, reload, cards } = useProgress();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  if (!ready || !store) return <p className="muted">Loading…</p>;

  const doExport = async () => {
    const data = await store.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `explainimate-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    setMsg({ ok: true, text: `Exported ${data.cards.length} card(s) and ${data.reviews.length} review(s).` });
  };
  const doImport = async (f: File) => {
    try {
      const data: unknown = JSON.parse(await f.text());
      if (!isProgressExport(data)) throw new Error('That file is not a Backward Propagation progress export.');
      const r = await store.importAll(data);
      await reload();
      setMsg({ ok: true, text: `Imported ${r.cardsWritten} card(s), ${r.reviewsWritten} review(s), ${r.lessonsWritten} lesson position(s). Newer progress always wins; nothing was deleted.` });
    } catch (e) {
      setMsg({ ok: false, text: (e as Error).message });
    }
  };

  return (
    <div className="review-shell stack-lg">
      <header>
        <p className="eyebrow">Settings</p>
        <h1 className="h1">Preferences</h1>
        <p className="lede">Saved {mode === 'guest' ? 'in this browser (guest mode)' : 'to your account'}.</p>
      </header>
      <section className="card stack">
        <h2 className="h3">Theme</h2>
        <div className="seg" role="group" aria-label="Theme">
          {(['dark', 'light', 'system'] as ThemePref[]).map((t) => (
            <button key={t} aria-pressed={settings.theme === t} onClick={() => void saveSettings({ theme: t })}>
              {t[0]!.toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>
      </section>
      <section className="card stack">
        <h2 className="h3">Daily new items</h2>
        <p className="small muted" style={{ margin: 0 }}>
          How many new concepts and questions Today introduces per day. Reviews are never capped — FSRS schedules them when you’re about to forget.
        </p>
        <div className="row">
          <input type="range" min={0} max={50} step={1} value={settings.dailyNewCap} onChange={(e) => void saveSettings({ dailyNewCap: Number(e.target.value) })} style={{ flex: 1, accentColor: 'var(--c-accent)' }} aria-label="Daily new items" />
          <strong style={{ width: 40, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{settings.dailyNewCap}</strong>
        </div>
      </section>
      <section className="card stack">
        <h2 className="h3">Your data</h2>
        <p className="small muted" style={{ margin: 0 }}>
          {cards.size} card(s) of progress. Export a JSON backup any time; import merges it (the most recent review of each item wins).
        </p>
        <div className="row">
          <button className="btn" onClick={() => void doExport()}>
            Export progress (.json)
          </button>
          <button className="btn" onClick={() => fileRef.current?.click()}>
            Import progress…
          </button>
          <input ref={fileRef} type="file" accept="application/json,.json" hidden onChange={(e) => e.target.files?.[0] && void doImport(e.target.files[0])} />
        </div>
        {msg && <div className={`notice ${msg.ok ? 'notice-success' : 'notice-danger'}`}>{msg.text}</div>}
      </section>
    </div>
  );
}
