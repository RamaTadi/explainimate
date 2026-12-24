'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { useAllProgress, useDomainProgress } from '@/lib/progress/useDomainProgress';
import type { PlaceEngine } from './engine';
import type { WorldId } from './worlds';

const TABS: Record<string, WorldId> = { '/': 'home', '/concepts': 'orbit', '/quiz': 'quiz', '/leaderboard': 'leaderboard', '/think': 'think' };
const SUBJECTS = new Set<string>(['python', 'sql', 'ml', 'dsa', 'genai', 'aws', 'data-engineering', 'core-cs', 'system-design'] satisfies WorldId[]);

/** The place behind a page. Lessons and forms have none: there the content is the picture. */
export function placeFor(path: string): WorldId | null {
  const p = path.length > 1 ? path.replace(/\/$/, '') : path;
  const domain = /^\/concepts\/([^/]+)$/.exec(p)?.[1];
  // Coding questions live in the place of their language.
  const subject = domain?.replace(/-coding$/, '');
  if (subject) return SUBJECTS.has(subject) ? (subject as WorldId) : 'orbit';
  return TABS[p] ?? null;
}

/** The 3D place behind the page. Decorative: hidden from assistive tech and never in the way of a tap. */
export function PlaceCanvas() {
  const id = placeFor(usePathname() ?? '/');
  const by = useDomainProgress(), all = useAllProgress();
  const p = (id && by.get(id)) || all, share = p.total ? p.seen / p.total : 0;
  // Home counts stars exactly. Elsewhere part of the light is always on, so that day one is beautiful too.
  const learned = id === 'home' ? share : 0.4 + 0.6 * Math.pow(share, 0.7);
  const ref = useRef<HTMLCanvasElement>(null);
  const engine = useRef<PlaceEngine | null>(null);
  const latest = useRef({ id, learned });
  latest.current = { id, learned };
  const wanted = id !== null;

  // Loaded on the first page that has a place, after the text; kept while moving between pages.
  useEffect(() => {
    if (!wanted || engine.current) return;
    let gone = false;
    const timer = window.setTimeout(() => {
      import('./engine')
        .then(({ PlaceEngine }) => {
          if (gone || !ref.current || engine.current) return;
          engine.current = new PlaceEngine(ref.current);
          engine.current.setLearned(latest.current.learned);
          engine.current.show(latest.current.id);
        })
        // No WebGL2: the CSS gradient on .place-canvas stays, nothing else changes.
        .catch(() => undefined);
    }, 60);
    return () => {
      gone = true;
      window.clearTimeout(timer);
    };
  }, [wanted]);
  useEffect(() => () => {
    engine.current?.destroy();
    engine.current = null;
  }, []);
  useEffect(() => engine.current?.show(id), [id]);
  useEffect(() => engine.current?.setLearned(learned), [learned]);

  return <canvas ref={ref} className="place-canvas" aria-hidden hidden={!id} />;
}
