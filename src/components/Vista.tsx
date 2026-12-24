import type { ReactNode } from 'react';

/**
 * The opening view of a page: a heading over its 3D place, and optionally a
 * `foot` at the bottom edge. Text here is always light, because every place is
 * dark behind it, whichever theme the rest of the page uses.
 */
export function Vista({ children, foot, tall }: { children: ReactNode; foot?: ReactNode; tall?: boolean }) {
  return (
    <header className="vista" data-theme="dark" data-tall={tall || undefined}>
      <div className="vista-copy">{children}</div>
      {foot && <div className="vista-foot">{foot}</div>}
    </header>
  );
}

/** The rest of the page: a solid sheet that slides up over the place while scrolling. */
export function Sheet({ children }: { children: ReactNode }) {
  return <div className="page-sheet stack-lg">{children}</div>;
}
