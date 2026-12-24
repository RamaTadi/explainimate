'use client';
import { useEffect } from 'react';
import { emitScene } from '@/scene/bus';

/** On a domain page, keeps that domain's plate raised in the 3D fan. */
export function PlateOf({ index }: { index: number }) {
  useEffect(() => {
    emitScene({ type: 'plate', index });
    return () => emitScene({ type: 'plate', index: null });
  }, [index]);
  return null;
}
