import Link from 'next/link';
import type { ReactNode } from 'react';
import { SceneSlot } from '@/scene/SceneCanvas';

interface Props {
  title: ReactNode;
  eyebrow?: ReactNode;
  /** The page one level up. */
  back?: { href: string; label: string };
  icon?: ReactNode;
  /** One short line at most. */
  lede?: ReactNode;
  /** One control at the right of the title (below it on phones). */
  aside?: ReactNode;
  /** A row of chips, buttons or progress under the title. */
  children?: ReactNode;
}

/** The header of every page: compact, on the page colour, with the page's landscape faintly behind it. Content starts right below. */
export function PageHeader({ title, eyebrow, back, icon, lede, aside, children }: Props) {
  return (
    <header className="page-head">
      <SceneSlot />
      {back && (
        <Link className="page-back" href={back.href}>
          <span aria-hidden>‹</span> {back.label}
        </Link>
      )}
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <div className="page-title">
        {icon && <span className="monogram">{icon}</span>}
        <h1 className="h1">{title}</h1>
        {aside && <div className="page-aside">{aside}</div>}
      </div>
      {lede && <p className="lede">{lede}</p>}
      {children && <div className="page-controls">{children}</div>}
    </header>
  );
}
