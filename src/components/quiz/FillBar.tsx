'use client';
import { useEffect, useRef, useState } from 'react';

/** A progress bar that fills from zero the first time it is seen (motion.css). */
export function FillBar({ value }: { value: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => {
      if (!e?.isIntersecting) return;
      watch.disconnect();
      setSeen(true);
    });
    if (ref.current) watch.observe(ref.current);
    return () => watch.disconnect();
  }, []);
  return (
    <div ref={ref} className="meter fill-bar" data-seen={seen || undefined} aria-hidden>
      <span style={{ width: `${value * 100}%` }} />
    </div>
  );
}
