'use client';
import { useId, useState, type ReactNode } from 'react';

/** Active recall: commit to an answer (typed or in your head) BEFORE revealing. */
export function Attempt({ revealed, onReveal, children, placeholder = 'Type your answer, or answer out loud — then reveal.' }: { revealed: boolean; onReveal: () => void; children?: ReactNode; placeholder?: string }) {
  const [text, setText] = useState('');
  const id = useId();
  return (
    <div className="stack">
      <div className="field">
        <label htmlFor={id} className="sr-only">
          Your answer
        </label>
        <textarea id={id} className="textarea" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} readOnly={revealed} rows={3} />
      </div>
      {!revealed ? (
        <button className="btn btn-primary" onClick={onReveal} style={{ width: '100%' }}>
          Reveal answer
        </button>
      ) : (
        <div className="unfold">{children}</div>
      )}
    </div>
  );
}
