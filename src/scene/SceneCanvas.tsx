'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { emitScene } from './bus';
import type { SceneEngine, SceneId, View } from './engine';

/** Only Today: every other page has a place instead (src/places). */
const viewFor = (path: string): View | null => (path === '/today' || path.startsWith('/today/') ? { id: 'today', still: false } : null);

/** The sunrise behind Today. Decorative: hidden from assistive tech and never in the way of a tap. */
export function SceneCanvas() {
  const path = usePathname() ?? '/';
  const ref = useRef<HTMLCanvasElement>(null);
  const engine = useRef<SceneEngine | null>(null);
  const view = viewFor(path);
  const latest = useRef(view);
  latest.current = view;

  const wanted = !!view;
  useEffect(() => {
    if (!wanted) return;
    let gone = false;
    const start = () =>
      import('./engine')
        .then(({ SceneEngine }) => {
          if (gone || !ref.current) return;
          engine.current = new SceneEngine(ref.current);
          if (latest.current) engine.current.show(latest.current);
          ref.current.dataset.ready = 'true';
        })
        // No WebGL2: the CSS gradient on .scene-canvas stays, nothing else changes.
        .catch(() => undefined);
    // Text first, scenery second.
    const id = window.setTimeout(start, 60);
    return () => {
      gone = true;
      window.clearTimeout(id);
      engine.current?.destroy();
      engine.current = null;
    };
  }, [wanted]);

  useEffect(() => {
    const v = viewFor(path);
    if (v) engine.current?.show(v);
  }, [path]);

  return <canvas ref={ref} className="scene-canvas" aria-hidden hidden={!view} />;
}

/** Space in a page header where the scene may be bright. Sized in CSS by variant. */
export function SceneSlot({ kind }: { kind: SceneId }) {
  return <div className="scene-slot" data-scene-slot data-kind={kind} aria-hidden />;
}

/** While `on`, the background holds still so nothing competes with reading or answering. */
export function useSceneFocus(on: boolean): void {
  useEffect(() => {
    emitScene({ type: 'focus', on });
    return () => emitScene({ type: 'focus', on: false });
  }, [on]);
}
