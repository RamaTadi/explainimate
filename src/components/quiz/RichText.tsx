import type { ReactNode } from 'react';

function inline(s: string): ReactNode[] {
  return s.split(/(`[^`\n]+`)/g).map((p, i) => (p.length > 2 && p.startsWith('`') && p.endsWith('`') ? <code key={i}>{p.slice(1, -1)}</code> : <span key={i}>{p}</span>));
}

/** Renders `inline code` and ```fenced``` blocks; everything else is plain text (never HTML). */
export function RichText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(```[a-zA-Z]*\n[\s\S]*?```)/g);
  return (
    <div className={className} style={{ whiteSpace: 'pre-wrap' }}>
      {parts.map((p, i) => {
        const m = /^```[a-zA-Z]*\n([\s\S]*?)\n?```$/.exec(p);
        if (m) return <pre key={i} className="codepre quiz-code">{m[1]}</pre>;
        return <span key={i}>{inline(p)}</span>;
      })}
    </div>
  );
}
