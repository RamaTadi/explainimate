'use client';
import Link from 'next/link';
import { BRAND_NAME } from '@/lib/brand';
import { usePathname } from 'next/navigation';
import type { CSSProperties, ReactNode } from 'react';
import { useProgress } from '@/lib/progress/context';
import { IconConcepts, IconFilm, IconLeaderboard, IconQuiz, IconThink, IconToday, IconUser } from './icons';
import { MotionToggle } from './MotionToggle';
import { ThemeToggle } from './ThemeToggle';

const NAV = [
  { href: '/today', label: 'Today', Icon: IconToday },
  { href: '/concepts', label: 'Concepts', Icon: IconConcepts },
  { href: '/film', label: 'In-depth', Icon: IconFilm },
  { href: '/quiz', label: 'Quiz', Icon: IconQuiz },
  { href: '/leaderboard', label: 'Leaderboard', Icon: IconLeaderboard },
  { href: '/think', label: 'Think', Icon: IconThink },
];

export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 24 24" aria-hidden>
      <path d="M5 17.5h14" style={{ fill: 'none', stroke: 'var(--c-ink)', strokeWidth: 2.2, strokeLinecap: 'round' }} />
      <path d="M19 14V8.8Q19 5.5 15.7 5.5H8.3Q5 5.5 5 8.8V10.5" style={{ fill: 'none', stroke: 'var(--c-ink)', strokeWidth: 2.2, strokeLinecap: 'round', strokeLinejoin: 'round' }} />
      <path d="M1.9 10.2h6.2L5 14.6z" style={{ fill: 'var(--c-ink)', stroke: 'var(--c-ink)', strokeWidth: 1, strokeLinejoin: 'round' }} />
      <circle cx="5" cy="18" r="3" style={{ fill: 'var(--c-ink)' }} />
      <circle cx="12" cy="18" r="3" style={{ fill: 'var(--c-ink)' }} />
      <circle cx="19" cy="18" r="3.2" style={{ fill: 'var(--c-accent)' }} />
    </svg>
  );
}

export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname() ?? '/';
  const { user, ready, syncError, clearSyncError } = useProgress();
  const activeIndex = NAV.findIndex((n) => path === n.href || path.startsWith(n.href + '/'));
  const active = (href: string) => path === href || path.startsWith(href + '/');
  return (
    <div className="shell">
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand" aria-label={`${BRAND_NAME} home`}>
            <BrandMark />
            <span className="brand-name">{BRAND_NAME}</span>
          </Link>
          <nav className="nav" aria-label="Main">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={active(n.href) ? 'page' : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="topbar-right">
            <MotionToggle />
            <ThemeToggle />
            <Link href="/account" className="mode-chip" aria-label="Account">
              {!ready ? '…' : user ? (
                <>
                  <strong>{user.username}</strong>
                </>
              ) : (
                <>
                  <IconUser width={13} height={13} style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  Guest
                </>
              )}
            </Link>
          </div>
        </div>
      </header>
      <main className="main" id="main">
        {syncError && (
          <div className="notice row" role="alert" style={{ marginBottom: 16 }}>
            <span>{syncError}</span>
            <span className="spacer" />
            <button className="btn btn-sm" onClick={clearSyncError}>
              Dismiss
            </button>
          </div>
        )}
        {children}
      </main>
      <nav className="tabbar" aria-label="Main" data-active={activeIndex} style={{ '--tab': Math.max(0, activeIndex) } as CSSProperties}>
        <span className="tab-puck" aria-hidden />
        {NAV.map(({ href, label, Icon }) => (
          <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}>
            <Icon />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
