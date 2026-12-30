'use client';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { StageProps } from '../../types';
import { Overlay } from './Overlay';
import type { World } from './world';

/** 3D canvas plus a crisp HTML text layer. Draws one frame whenever t or the size changes; nothing runs while paused. */
export function Stage({ t, width, height, reducedMotion }: StageProps) {
  const host = useRef<HTMLDivElement>(null);
  const [world, setWorld] = useState<World | null>(null);
  const [failed, setFailed] = useState(false);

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
    }).catch(() => { if (!dead) setFailed(true); });
    return () => {
      dead = true;
      w?.dispose();
      canvas.remove();
      setWorld(null);
    };
  }, []);

  useLayoutEffect(() => { world?.resize(width, height); }, [world, width, height]);
  useLayoutEffect(() => { world?.render(t, reducedMotion); }, [world, t, width, height, reducedMotion]);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#1b1d24' }}>
      <div ref={host} style={{ position: 'absolute', inset: 0 }} />
      <Overlay t={t} width={width} height={height} />
      {failed && <p style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', margin: 0, padding: 24, color: '#aab1c0', textAlign: 'center' }}>This style needs 3D graphics (WebGL), which this browser has switched off.</p>}
    </div>
  );
}
