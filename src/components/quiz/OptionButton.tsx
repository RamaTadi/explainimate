'use client';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { emitScene } from '@/scene/bus';

interface Props {
  picked: boolean;
  /** Set once the answer is revealed: how this option turned out. */
  outcome: 'right' | 'wrong' | 'dim' | null;
  onPick: () => void;
  mark: ReactNode;
  children: ReactNode;
}

const moving = () => document.documentElement.dataset.motion !== 'off';

/**
 * A quiz option that behaves like a physical key. Picking it presses it in,
 * tilts it towards the finger and sends one ring out from the touch point. That
 * response is identical for every option, so it never hints at the answer. Only
 * after the reveal do right and wrong move differently (see motion.css).
 */
export function OptionButton({ picked, outcome, onPick, mark, children }: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const [ring, setRing] = useState<{ x: number; y: number; n: number } | null>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const wasPicked = useRef(false);
  const wasRevealed = useRef(!!outcome);

  // Runs for taps and for the 1-4 keys, which have no touch point and use the centre.
  useEffect(() => {
    if (picked && !wasPicked.current && !outcome && ref.current) {
      const el = ref.current, b = el.getBoundingClientRect();
      const x = touch.current?.x ?? b.width / 2, y = touch.current?.y ?? b.height / 2;
      touch.current = null;
      emitScene({ type: 'tap', x: b.left + x, y: b.top + y });
      if (moving()) {
        setRing((r) => ({ x, y, n: (r?.n ?? 0) + 1 }));
        const ry = (x / b.width - 0.5) * 10, rx = (0.5 - y / b.height) * 10;
        el.animate(
          [
            { transform: 'perspective(700px) translateZ(0) rotateX(0) rotateY(0)' },
            { transform: `perspective(700px) translateZ(-18px) rotateX(${rx}deg) rotateY(${ry}deg)`, offset: 0.35 },
            { transform: 'perspective(700px) translateZ(0) rotateX(0) rotateY(0)' },
          ],
          { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' },
        );
      }
    }
    wasPicked.current = picked;
  }, [picked, outcome]);

  useEffect(() => {
    if (outcome && !wasRevealed.current && ref.current) {
      const el = ref.current, b = el.getBoundingClientRect();
      if (picked) emitScene({ type: 'reveal', correct: outcome === 'right', x: b.left + b.width / 2, y: b.top + b.height / 2 });
    }
    wasRevealed.current = !!outcome;
  }, [outcome, picked]);

  const cls = outcome ? { right: 'is-right', wrong: 'is-wrong', dim: 'is-dim' }[outcome] : picked ? 'is-picked' : '';
  return (
    <button
      ref={ref}
      role="radio"
      aria-checked={picked}
      disabled={!!outcome}
      className={`quiz-option ${cls}`}
      onClick={(e) => {
        // Keyboard activation reports no pointer position (detail is 0).
        const b = e.currentTarget.getBoundingClientRect();
        touch.current = e.detail ? { x: e.clientX - b.left, y: e.clientY - b.top } : null;
        onPick();
      }}
    >
      {ring && !outcome && <span key={ring.n} className="quiz-ring" style={{ left: ring.x, top: ring.y }} aria-hidden />}
      <span className="quiz-key">{mark}</span>
      {children}
    </button>
  );
}
