'use client';
import { useEffect } from 'react';

const TARGETS = 'a.card-link, a.list-item';
const MAX_DEG = 4;

/**
 * Cards and list rows that are links tip towards the finger while held. One
 * listener for the whole app; it only watches, so taps and scrolling are
 * untouched. Mount once, in the root layout.
 */
export function PressTilt() {
  useEffect(() => {
    const press = (e: PointerEvent) => {
      if (e.button !== 0 || document.documentElement.dataset.motion === 'off') return;
      const el = e.target instanceof Element ? e.target.closest<HTMLElement>(TARGETS) : null;
      if (!el) return;
      const b = el.getBoundingClientRect();
      const ry = ((e.clientX - b.left) / b.width - 0.5) * 2 * MAX_DEG;
      const rx = (0.5 - (e.clientY - b.top) / b.height) * 2 * MAX_DEG;
      const tilt = el.animate([{ transform: `perspective(700px) translateZ(-6px) rotateX(${rx}deg) rotateY(${ry}deg)` }], {
        duration: 160,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      });
      const back = () => {
        tilt.onfinish = () => tilt.cancel();
        tilt.reverse();
      };
      const release = (up: PointerEvent) => {
        removeEventListener('pointerup', release);
        removeEventListener('pointercancel', release);
        // A quick tap still shows the whole tilt; a scroll lets go at once.
        if (up.type === 'pointerup' && tilt.playState === 'running') tilt.onfinish = back;
        else back();
      };
      addEventListener('pointerup', release);
      addEventListener('pointercancel', release);
    };
    document.addEventListener('pointerdown', press, { passive: true });
    return () => document.removeEventListener('pointerdown', press);
  }, []);
  return null;
}
