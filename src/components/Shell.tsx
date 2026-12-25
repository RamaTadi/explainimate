'use client';
import Link from 'next/link';
import { BRAND_NAME, BRAND_SHORT } from '@/lib/brand';
import { usePathname } from 'next/navigation';
import type { CSSProperties, ReactNode } from 'react';
import { useProgress } from '@/lib/progress/context';
import { IconConcepts, IconLeaderboard, IconQuiz, IconThink, IconToday, IconUser } from './icons';
import { MotionToggle } from './MotionToggle';
import { ThemeToggle } from './ThemeToggle';

const NAV = [
  { href: '/today', label: 'Today', Icon: IconToday },
  { href: '/concepts', label: 'Concepts', Icon: IconConcepts },
  { href: '/quiz', label: 'Quiz', Icon: IconQuiz },
  { href: '/leaderboard', label: 'Leaderboard', Icon: IconLeaderboard },
  { href: '/think', label: 'Think', Icon: IconThink },
];

export function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 24 24" aria-hidden>
      <path d="M5 8h14" style={{ fill: 'none', stroke: 'var(--c-ink)', strokeWidth: 1.8, strokeLinecap: 'round' }} />
      <path d="M19 11.5C19 20 5 20 5 12.5M2.8 14.6L5 12l2.2 2.6" style={{ fill: 'none', stroke: 'var(--c-ink)', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }} />
      <circle cx="5" cy="8" r="2.4" style={{ fill: 'var(--c-ink)' }} />
      <circle cx="12" cy="8" r="2.4" style={{ fill: 'var(--c-ink)' }} />
      <circle cx="19" cy="8" r="2.6" style={{ fill: 'var(--c-accent)' }} />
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
            <span className="brand-name brand-full">{BRAND_NAME}</span>
            <span className="brand-name brand-short" aria-hidden>{BRAND_SHORT}</span>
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
