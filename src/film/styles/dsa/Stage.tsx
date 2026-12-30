'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { StageProps } from '../../types';
import { checkSegment } from './check';
import { C } from './ease';
import { threadFade, threadFrom, threadOn } from './Monitor';
import { Overlay } from './Overlay';
import type { SegmentScene } from './segment';
import { SEGMENTS } from './segments';
import { locate } from './timeline';
import type { World } from './world';

const NONE: ReadonlyMap<number, SegmentScene> = new Map();
const whenIdle = (f: () => void) => ('requestIdleCallback' in window ? window.requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 1200));

/** The film's one stage: finds the segment for t, keeps it and its neighbours built, and draws one frame per change of t or size. */
export function Stage({ t, width, height, reducedMotion }: StageProps) {
  const host = useRef<HTMLDivElement>(null);
  const thread = useRef<SVGGElement>(null);
  const [world, setWorld] = useState<World | null>(null);
  const [noGl, setNoGl] = useState(false);
  const [scenes, setScenes] = useState(NONE);
  const [failed, setFailed] = useState<number | null>(null);
  const { index, local } = locate(t);
  const meta = SEGMENTS[index]!.meta;
  const scene = scenes.get(index);
  const label = meta.notes.filter((n) => n.at <= local).pop()?.title ?? meta.title;

  useEffect(() => {
    let dead = false;
    let w: World | null = null;
    // a fresh canvas per mount: a disposed WebGL context cannot be reused
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    host.current?.appendChild(canvas);
    import('./world').then((m) => {
      if (dead) return;
      w = new m.World(canvas);
      setWorld(w);
    }).catch((e) => { console.error(e); if (!dead) setNoGl(true); });
    return () => {
      dead = true;
      w?.dispose();
      canvas.remove();
      setWorld(null);
      setScenes(NONE);
    };
  }, []);

  useEffect(() => {
    if (!world) return;
    let live = true;
    const get = async (i: number) => {
      const entry = SEGMENTS[i];
      if (!entry) return;
      try {
        const m = await entry.load();
        if (!live) return;
        if (process.env.NODE_ENV !== 'production') checkSegment(entry.meta, m.scene).forEach((b) => console.warn(`[segment ${entry.meta.id}] ${b}`));
        world.build(i, m.scene);
        world.keep([index - 1, index, index + 1]);
        setScenes(world.ready());
      } catch (e) {
        console.error(`Segment ${entry.meta.id} could not load`, e);
        if (live) setFailed(i);
      }
    };
    setFailed(null);
    // a short wait, so dragging the scrubber across chapters does not build each one on the way
    const timer = setTimeout(() => { void get(index).then(() => { if (live) whenIdle(() => { if (live) void get(index + 1); }); }); }, 60);
    return () => { live = false; clearTimeout(timer); };
  }, [world, index]);

  useLayoutEffect(() => { world?.resize(width, height); }, [world, width, height]);
  useLayoutEffect(() => {
    const programs = scene?.program ?? [];
    const spot = scene ? world?.render(index, local, reducedMotion) ?? null : null;
    const g = thread.current;
    if (!g) return;
    const from = width < 620 ? null : threadFrom(local, programs);
    const p = threadOn(local, programs);
    g.style.opacity = spot && from && p > 0 ? String(threadFade(local, programs)) : '0';
    if (!spot || !from) return;
    const x = spot.x * 1280, y = spot.y * 720;
    const reach = Math.max(60, (x - from.x) * 0.45);
    const d = `M${from.x} ${from.y} C${from.x + reach} ${from.y} ${x - reach} ${y - 30} ${x} ${y}`;
    const [halo, line] = g.querySelectorAll('path');
    halo?.setAttribute('d', d);
    line?.setAttribute('d', d);
    halo?.setAttribute('stroke-dashoffset', String(1 - p));
    const end = g.querySelector('circle');
    end?.setAttribute('cx', String(x));
    end?.setAttribute('cy', String(y));
    end?.setAttribute('r', String(p > 0.9 ? 9 : 0));
    line?.setAttribute('opacity', p > 0.9 ? '1' : '0');
  }, [world, scene, index, local, width, height, reducedMotion]);

  return (
    <div role="img" aria-label={`Clay animation: ${label}`} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.air }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      <svg viewBox="0 0 1280 720" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} aria-hidden>
        <g ref={thread} fill="none" strokeLinecap="round" style={{ opacity: 0 }}>
          <path stroke={C.ink} strokeWidth={7} pathLength={1} strokeDasharray="1 1" />
          <path stroke={C.ochre} strokeWidth={3} strokeDasharray="9 8" />
          <circle fill={C.ochre} stroke={C.ink} strokeWidth={4} />
        </g>
      </svg>
      <Overlay t={local} index={index} scene={scene} failed={failed === index} width={width} height={height} reducedMotion={reducedMotion} />
      {noGl && <p style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', margin: 0, padding: 24, background: C.air, color: C.ink, textAlign: 'center' }}>This film needs 3D graphics (WebGL), which this browser has switched off. The notes still tell the whole story.</p>}
    </div>
  );
}
