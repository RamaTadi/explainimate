import type { CSSProperties } from 'react';
import { C, clamp, lerp, outBack, outCubic, seg, sideOn, smooth } from './ease';
import { inkPaths, inkWidth, wrap } from './hand';
import { Monitor, Strip, Tape } from './Monitor';
import { CAPTIONS, TITLES } from './program';

/* Everything made of paper: the opening poster, the pinned chapter heading and the caption note. Fixed 1280 x 720 space. */

const abs = (s: CSSProperties): CSSProperties => ({ position: 'absolute', ...s });

/** Marker lettering that writes itself (p 0..1), sized in stage units. */
function Hand({ s, size, p = 1, w = 0.105, c }: { s: string; size: number; p?: number; w?: number; c?: string }) {
  const width = inkWidth(s, size) + size * 0.2;
  return (
    <svg width={width} height={size * 1.05} viewBox={`${-size * 0.1} ${-size * 0.78} ${width} ${size * 1.05}`} style={{ display: 'block', overflow: 'visible' }} aria-hidden>
      {inkPaths(s, p, size, c).map((k) => <path key={k.c} d={k.d} fill="none" stroke={k.c} strokeWidth={size * w} strokeLinecap="round" strokeLinejoin="round" />)}
    </svg>
  );
}

/** A clay push-pin. */
const Pin = ({ x, y, c }: { x: number; y: number; c: string }) => (
  <i style={abs({ left: x - 12, top: y - 12, width: 24, height: 24, borderRadius: '50%', background: `radial-gradient(circle at 35% 30%, #fff3d9 0 10%, ${c} 42%)`, border: `2.5px solid ${C.ink}`, boxShadow: '3px 6px 5px rgba(59,24,12,0.4)' })} />
);

const paper: CSSProperties = { background: `radial-gradient(ellipse at 30% 20%, #fffaea, ${C.paper} 55%, #f6e2bd)`, boxShadow: '0 14px 26px rgba(80,34,16,0.34)', borderRadius: 5 };
const Swipe = ({ w, p, c, h = 12 }: { w: number; p: number; c: string; h?: number }) => (
  <svg width={w} height={h * 2} style={{ display: 'block', overflow: 'visible' }} aria-hidden>
    <path d={`M4 ${h} Q${w * 0.3} ${h * 0.3} ${w * 0.6} ${h} T${w - 6} ${h * 0.7}`} fill="none" stroke={c} strokeWidth={h * 0.8} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} opacity={p > 0 ? 1 : 0} />
  </svg>
);

const HEAD = [C.rust, C.plum, C.teal, C.sage, C.plum, C.rust, C.teal, C.plum, C.sage, C.ochre, C.rust];

export function Overlay({ t, width, height, reducedMotion }: { t: number; width: number; height: number; reducedMotion: boolean }) {
  const small = width < 620;
  const mid = small ? 640 : lerp(640, 888, sideOn(t));
  const intro = 1 - smooth(seg(t, 3.3, 4.1));
  const drift = reducedMotion ? 0 : Math.sin(t * 0.8) * 0.35;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 720, transform: `scale(${width / 1280}, ${height / 720})`, transformOrigin: '0 0', pointerEvents: 'none', textAlign: 'left', color: C.ink }}>
      <div style={abs({ inset: 0, background: 'radial-gradient(ellipse at 56% 46%, rgba(255,226,170,0.10) 0%, transparent 48%, rgba(112,42,18,0.42) 100%)' })} />

      {small ? <Strip t={t} /> : <Monitor t={t} />}

      {intro > 0 && (
        <div style={abs({ left: 58, top: 92, width: 500, height: 520, ...paper, transform: `translateY(${(1 - intro) * -720}px) rotate(${-3 + drift + (1 - intro) * 10}deg)` })}>
          <Pin x={34} y={30} c={C.rust} /><Pin x={466} y={30} c={C.teal} />
          <div style={abs({ left: 48, top: 48 })}>
            {['DSA,', 'the big', 'picture'].map((s, i) => <div key={s} style={{ height: 122 }}><Hand s={s} size={i ? 132 : 150} p={seg(t, -0.9 + i * 0.7, 0.1 + i * 0.7)} w={0.12} c={i ? C.ink : '#bb3d20'} /></div>)}
          </div>
          <div style={abs({ left: 46, top: 412 })}><Swipe w={390} p={outCubic(seg(t, 1.5, 2.2))} c={C.ochre} h={18} /></div>
          <div style={abs({ left: 50, top: 456 })}><Hand s="a tour in three minutes" size={small ? 42 : 38} p={seg(t, 1.7, 2.7)} /></div>
        </div>
      )}

      {TITLES.map(([a, b, s], i) => {
        const o = Math.min(outBack(seg(t, a, a + 0.5)), 1 - smooth(seg(t, b - 0.35, b)));
        if (o <= 0) return null;
        const size = small ? 64 : 48;
        const w = inkWidth(s, size);
        const full = w + (small ? 104 : 96), h = small ? 100 : 84;
        return (
          <div key={a} style={abs({ left: mid - full / 2, top: small ? 12 : 22, width: full, height: h, ...paper, transform: `translateY(${(1 - o) * -150}px) rotate(${(i % 2 ? 0.8 : -0.8) + drift * 0.5}deg)` })}>
            <Pin x={22} y={20} c={HEAD[i]!} /><Pin x={full - 22} y={20} c={HEAD[i]!} />
            <div style={abs({ left: small ? 48 : 44, top: small ? 18 : 14 })}><Hand s={s} size={size} p={seg(t, a + 0.15, a + 1.1)} w={0.115} /></div>
            <div style={abs({ left: small ? 50 : 46, top: h - 24 })}><Swipe w={w} p={outCubic(seg(t, a + 0.8, a + 1.4))} c={HEAD[i]!} h={small ? 11 : 9} /></div>
          </div>
        );
      })}

      {CAPTIONS.map(([a, b, s], i) => {
        const o = Math.min(outCubic(seg(t, a, a + 0.3)), 1 - seg(t, b - 0.2, b));
        if (o <= 0) return null;
        const size = small ? 50 : 36;
        const lines = wrap(s, size, small ? 1130 : 570);
        const total = lines.reduce((m, l) => m + l.length, 0);
        const w = Math.max(...lines.map((l) => inkWidth(l, size))) + 64, h = lines.length * size * 1.16 + 26;
        let from = 0;
        return (
          <div key={a} style={abs({ left: (small ? mid : mid - 30 * sideOn(t)) - w / 2, top: (small ? 602 : 692) - h, width: w, height: h, ...paper, background: `linear-gradient(170deg, #fff2c9, #fbdf9f)`, opacity: clamp(o), transform: `translateY(${(1 - o) * 14}px) rotate(${i % 2 ? 0.5 : -0.5}deg)` })}>
            <Tape x={w / 2 - 44} y={-15} r={i % 2 ? 2 : -3} c={[C.teal, C.blush, C.sage][i % 3]!} w={88} />
            <div style={abs({ left: 0, right: 0, top: 17 })}>
              {lines.map((l) => {
                const s0 = from / total; from += l.length;
                return <div key={l} style={{ height: size * 1.16, display: 'grid', justifyContent: 'center' }}><Hand s={l} size={size} p={seg(t, a + s0 * 0.8, a + (from / total) * 0.8)} /></div>;
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
