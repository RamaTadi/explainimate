'use client';
import { useEffect, useState } from 'react';
import { applyMotion } from '@/design/theme';
import { IconMotion } from './icons';

/** Turns the moving 3D background and effects off (a still picture stays) or back on. */
export function MotionToggle() {
  const [on, setOn] = useState(true);
  useEffect(() => setOn(document.documentElement.dataset.motion !== 'off'), []);
  return (
    <button
      className="btn btn-icon btn-ghost motion-toggle"
      aria-pressed={on}
      aria-label="Background motion"
      title={on ? 'Turn background motion off' : 'Turn background motion on'}
      onClick={() => {
        applyMotion(!on);
        setOn(!on);
      }}
    >
      <IconMotion off={!on} />
    </button>
  );
}
