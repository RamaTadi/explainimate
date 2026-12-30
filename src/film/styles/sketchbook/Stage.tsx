'use client';
import type { StageProps } from '../../types';

export function Stage({ t }: StageProps) {
  return <div style={{ display: 'grid', placeItems: 'center', height: '100%', color: '#aaa' }}>Sketchbook placeholder · {t.toFixed(1)}s</div>;
}
