'use client';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { emitScene } from '@/scene/bus';

/** A domain card that brings its own plate forward in the 3D fan while it is pointed at or focused. */
export function PlateLink({ index, children, ...rest }: { index: number; href: string; className: string; children: ReactNode }) {
  const point = (on: boolean) => () => emitScene({ type: 'plate', index: on ? index : null });
  return (
    <Link {...rest} onPointerEnter={point(true)} onPointerLeave={point(false)} onFocus={point(true)} onBlur={point(false)}>
      {children}
    </Link>
  );
}
