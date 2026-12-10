'use client';
import { motion } from 'motion/react';
import { useEffect } from 'react';
import { animate, useMotionValue, useTransform } from 'motion/react';
import { Place, STROKE, SURFACE, fontSize, ink, useT, wash, type Point, type Tone } from './base';
import { useLessonClock } from '../clock';

export type NetKind = 'client' | 'server' | 'db' | 'cache' | 'lb' | 'queue' | 'cloud' | 'function' | 'storage' | 'user' | 'cpu' | 'thread';

function Glyph({ kind, s, tone }: { kind: NetKind; s: number; tone: Tone }) {
  const st = { fill: 'none', stroke: ink(tone), strokeWidth: STROKE.base, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  const k = s / 2;
  switch (kind) {
    case 'client':
      return (
        <g style={st}>
          <rect x={-k * 0.7} y={-k * 0.55} width={k * 1.4} height={k * 0.95} rx={4} />
          <path d={`M ${-k * 0.9} ${k * 0.6} H ${k * 0.9}`} />
        </g>
      );
    case 'server':
      return (
        <g style={st}>
          {[-0.55, -0.05, 0.45].map((o) => (
            <g key={o}>
              <rect x={-k * 0.65} y={k * o - k * 0.2} width={k * 1.3} height={k * 0.4} rx={4} />
              <circle cx={-k * 0.42} cy={k * o} r={2.5} style={{ fill: ink(tone) }} />
            </g>
          ))}
        </g>
      );
    case 'db':
    case 'storage':
      return (
        <g style={st}>
          <ellipse cx={0} cy={-k * 0.5} rx={k * 0.6} ry={k * 0.2} />
          <path d={`M ${-k * 0.6} ${-k * 0.5} V ${k * 0.5} A ${k * 0.6} ${k * 0.2} 0 0 0 ${k * 0.6} ${k * 0.5} V ${-k * 0.5}`} />
          <path d={`M ${-k * 0.6} 0 A ${k * 0.6} ${k * 0.2} 0 0 0 ${k * 0.6} 0`} />
        </g>
      );
    case 'cache':
      return (
        <g style={st}>
          <path d={`M ${k * 0.1} ${-k * 0.7} L ${-k * 0.4} ${k * 0.1} H ${k * 0.05} L ${-k * 0.1} ${k * 0.7} L ${k * 0.45} ${-k * 0.1} H ${-k * 0.02} Z`} />
        </g>
      );
    case 'lb':
      return (
        <g style={st}>
          <circle r={k * 0.22} />
          <path d={`M ${-k * 0.75} 0 H ${-k * 0.22} M ${k * 0.16} ${-k * 0.16} L ${k * 0.7} ${-k * 0.55} M ${k * 0.22} 0 H ${k * 0.75} M ${k * 0.16} ${k * 0.16} L ${k * 0.7} ${k * 0.55}`} />
        </g>
      );
    case 'queue':
      return (
        <g style={st}>
          {[-0.5, -0.1, 0.3].map((o) => (
            <rect key={o} x={k * o - k * 0.15} y={-k * 0.35} width={k * 0.3} height={k * 0.7} rx={3} />
          ))}
          <path d={`M ${k * 0.55} 0 H ${k * 0.85} M ${k * 0.72} -8 L ${k * 0.85} 0 L ${k * 0.72} 8`} />
        </g>
      );
    case 'cloud':
      return (
        <g style={st}>
          <path d={`M ${-k * 0.55} ${k * 0.35} A ${k * 0.3} ${k * 0.3} 0 0 1 ${-k * 0.5} ${-k * 0.2} A ${k * 0.4} ${k * 0.4} 0 0 1 ${k * 0.2} ${-k * 0.4} A ${k * 0.35} ${k * 0.35} 0 0 1 ${k * 0.6} ${k * 0.35} Z`} />
        </g>
      );
    case 'function':
      return (
        <g style={st}>
          <path d={`M ${k * 0.35} ${-k * 0.6} C ${-k * 0.05} ${-k * 0.65} ${0} ${-k * 0.2} ${-k * 0.05} ${0} S ${-k * 0.2} ${k * 0.65} ${-k * 0.5} ${k * 0.6} M ${-k * 0.4} ${-k * 0.1} H ${k * 0.3}`} />
        </g>
      );
    case 'user':
      return (
        <g style={st}>
          <circle cy={-k * 0.3} r={k * 0.25} />
          <path d={`M ${-k * 0.55} ${k * 0.6} A ${k * 0.55} ${k * 0.5} 0 0 1 ${k * 0.55} ${k * 0.6}`} />
        </g>
      );
    case 'cpu':
      return (
        <g style={st}>
          <rect x={-k * 0.45} y={-k * 0.45} width={k * 0.9} height={k * 0.9} rx={4} />
          <rect x={-k * 0.2} y={-k * 0.2} width={k * 0.4} height={k * 0.4} rx={2} />
          {[-0.25, 0, 0.25].map((o) => (
            <path key={o} d={`M ${k * o} ${-k * 0.45} V ${-k * 0.65} M ${k * o} ${k * 0.45} V ${k * 0.65} M ${-k * 0.45} ${k * o} H ${-k * 0.65} M ${k * 0.45} ${k * o} H ${k * 0.65}`} />
          ))}
        </g>
      );
    case 'thread':
      return (
        <g style={st}>
          <path d={`M ${-k * 0.6} ${-k * 0.3} C ${-k * 0.2} ${-k * 0.6} ${k * 0.2} ${0} ${k * 0.6} ${-k * 0.3} M ${-k * 0.6} ${k * 0.3} C ${-k * 0.2} ${0} ${k * 0.2} ${k * 0.6} ${k * 0.6} ${k * 0.3}`} />
        </g>
      );
  }
}

/**
 * A system-diagram node. `active` paints it accent ("look here"); `glow` keeps the
 * node's own `tone` and adds a halo plus a one-time ping, for role-coloured scenes
 * where every actor keeps its tone and brightness marks the key moment.
 */
export function NetNode({ kind, x, y, label, sub, tone = 'ink', size = 110, show = true, delay = 0, active, glow }: { kind: NetKind; x: number; y: number; label?: string; sub?: string; tone?: Tone; size?: number; show?: boolean; delay?: number; active?: boolean; glow?: boolean }) {
  const tn: Tone = active ? 'accent' : tone;
  return (
    <Place x={x} y={y} show={show} delay={delay} from="scale">
      {glow && <NodeGlow size={size} tone={tn} />}
      <rect x={-size / 2} y={-size / 2} width={size} height={size} rx={22} style={{ fill: active ? wash('accent') : glow ? `color-mix(in oklab, ${ink(tn)} 14%, ${SURFACE})` : SURFACE, stroke: ink(tn), strokeWidth: active ? STROKE.bold : STROKE.base }} />
      <Glyph kind={kind} s={size * 0.72} tone={tn} />
      {label && (
        <text y={size / 2 + 26} textAnchor="middle" style={{ fill: ink(), fontSize: fontSize('sm'), fontWeight: 560 }}>
          {label}
        </text>
      )}
      {sub && (
        <text y={size / 2 + 52} textAnchor="middle" className="mono" style={{ fill: ink('faint'), fontSize: fontSize('xs') }}>
          {sub}
        </text>
      )}
    </Place>
  );
}

function NodeGlow({ size, tone }: { size: number; tone: Tone }) {
  const { reduced, speed } = useLessonClock();
  const r = size / 2 + 12;
  return (
    <>
      <motion.rect initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: reduced ? 0 : 0.4 / speed }} x={-r} y={-r} width={2 * r} height={2 * r} rx={30} style={{ fill: wash(tone) }} />
      {!reduced && (
        <motion.rect
          initial={{ opacity: 0.9, scale: 1 }}
          animate={{ opacity: 0, scale: 1.35 }}
          transition={{ duration: 1.1 / speed, ease: 'easeOut' }}
          x={-r}
          y={-r}
          width={2 * r}
          height={2 * r}
          rx={30}
          style={{ fill: 'none', stroke: ink(tone), strokeWidth: STROKE.base }}
        />
      )}
    </>
  );
}

/** A packet/message travelling from `from` to `to`. `at` 0..1 is its position. */
export function Packet({ from, to, at = 1, label, tone = 'accent', show = true, delay = 0, w = 64, h = 34 }: { from: Point; to: Point; at?: number; label?: string; tone?: Tone; show?: boolean; delay?: number; w?: number; h?: number }) {
  const px = from[0] + (to[0] - from[0]) * at;
  const py = from[1] + (to[1] - from[1]) * at;
  const t = useT({ delay, duration: 'insight', ease: 'inOut' });
  return (
    <Place show={show} delay={delay} from="scale">
      <motion.g initial={{ x: from[0], y: from[1] }} animate={{ x: px, y: py }} transition={t}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} style={{ fill: ink(tone) }} />
        {label && (
          <text textAnchor="middle" className="mono" style={{ fill: 'var(--c-canvas)', fontSize: fontSize('xs'), fontWeight: 700 }}>
            {label}
          </text>
        )}
      </motion.g>
    </Place>
  );
}

/** Continuous flow along a line (marching dashes). Static under reduced motion. */
export function Flow({ from, to, tone = 'accent', show = true, delay = 0, speed = 1, bend = 0 }: { from: Point; to: Point; tone?: Tone; show?: boolean; delay?: number; speed?: number; bend?: number }) {
  const { reduced, speed: playSpeed } = useLessonClock();
  const offset = useMotionValue(0);
  useEffect(() => {
    if (reduced) return;
    const c = animate(offset, [0, -34], { duration: 1.2 / (speed * playSpeed), repeat: Infinity, ease: 'linear' });
    return () => c.stop();
  }, [reduced, speed, playSpeed, offset]);
  const dash = useTransform(offset, (o) => `${o}`);
  const [x1, y1] = from;
  const [x2, y2] = to;
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  const cx = (x1 + x2) / 2 + (-(y2 - y1) / len) * bend * len;
  const cy = (y1 + y2) / 2 + ((x2 - x1) / len) * bend * len;
  return (
    <Place show={show} delay={delay}>
      <motion.path d={`M ${x1} ${y1} Q ${cx} ${cy} ${x2} ${y2}`} style={{ fill: 'none', stroke: ink(tone), strokeWidth: STROKE.bold, strokeDasharray: '14 20', strokeDashoffset: dash, strokeLinecap: 'round' }} />
    </Place>
  );
}
