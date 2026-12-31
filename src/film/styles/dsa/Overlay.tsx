import type { CSSProperties } from 'react';
import { C, clamp, outBack, outCubic, posterOn, seg, smooth } from './ease';
import { inkPaths, inkWidth, wrap } from './hand';
import { Monitor, Strip, Tape } from './Monitor';
import type { SegmentScene } from './segment';
import { SEGMENTS } from './segments';

/* Everything made of paper: the sheet between segments, the opening poster, the pinned heading and the caption note. Fixed 1280 x 720 space. */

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

const HEAD = [C.rust, C.plum, C.teal, C.sage, C.ochre];

/** Words of a title on up to three lines, at the biggest size that fits the box. */
function fit(title: string, maxW: number, maxH: number, max: number) {
  const words = title.split(' ');
  let best = { size: 0, lines: [title] };
  for (let cut = 0; cut < 1 << (words.length - 1); cut++) {
    const lines = [words[0]!];
    for (let i = 1; i < words.length; i++) if (cut & (1 << (i - 1))) lines.push(words[i]!); else lines[lines.length - 1] += ` ${words[i]}`;
    if (lines.length > 3) continue;
    const size = Math.min(max, maxH / (lines.length * 0.98), (maxW * 100) / Math.max(...lines.map((l) => inkWidth(l, 100))));
    if (size > best.size) best = { size, lines };
  }
  return best;
}

/** One sheet of paper that covers the change of segment, or waits calmly while the next one loads. */
function Sheet({ index, y, p, note }: { index: number; y: number; p: number; note: string }) {
  const { size, lines } = fit(SEGMENTS[index]!.meta.title, 980, 300, 150);
  const say = inkWidth(note, 46);
  return (
    <div style={abs({ left: -30, top: -30, width: 1340, height: 780, ...paper, transform: `translateY(${y * 800}px)` })}>
      <div style={abs({ inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' })}>
        <div style={{ width: say, marginBottom: 26 }}><Hand s={note} size={46} c="#b8690c" /></div>
        {lines.map((l) => <div key={l} style={{ height: size * 1.02 }}><Hand s={l} size={size} p={p} w={0.115} c={index % 2 ? '#1f7d76' : '#bb3d20'} /></div>)}
        <div style={{ display: 'flex', gap: 9, marginTop: 44 }}>
          {SEGMENTS.map((s, i) => <i key={s.meta.id} style={{ width: 21, height: 21, borderRadius: '46% 54% 50% 50%', border: `2.5px solid ${C.ink}`, background: i < index ? C.sage : i === index ? C.rust : '#ead7b2', transform: i === index ? 'scale(1.45)' : undefined }} />)}
        </div>
      </div>
    </div>
  );
}

export function Overlay({ t, index, scene, failed, width, height, reducedMotion }: { t: number; index: number; scene?: SegmentScene; failed: boolean; width: number; height: number; reducedMotion: boolean }) {
  const small = width < 620;
  const mid = small ? 640 : 888;
  const meta = SEGMENTS[index]!.meta;
  const programs = scene?.program ?? [];
  const intro = scene ? posterOn(t, programs.length > 0) : 0;
  const drift = reducedMotion ? 0 : Math.sin(t * 0.8) * 0.35;
  const more = index < SEGMENTS.length - 1;
  const rise = more ? smooth(seg(t, meta.duration - 0.6, meta.duration - 0.05)) : 0;
  const leave = index ? smooth(seg(t, 0.35, 1.05)) : 1;
  // the first poster is already half written on frame one; later ones start as the sheet lifts
  const w = index ? t - 0.6 : t + 0.8;
  const poster = fit(meta.title, 392, 300, 150);
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 720, transform: `scale(${width / 1280}, ${height / 720})`, transformOrigin: '0 0', pointerEvents: 'none', textAlign: 'left', color: C.ink }}>
      <div style={abs({ inset: 0, background: 'radial-gradient(ellipse at 56% 46%, rgba(255,226,170,0.10) 0%, transparent 48%, rgba(112,42,18,0.42) 100%)' })} />

      {small ? <Strip t={t} programs={programs} /> : <Monitor t={t} programs={programs} />}

      {intro > 0 && (
        <div style={abs({ left: 58, top: 92, width: 500, height: 520, ...paper, transform: `translateY(${(1 - intro) * -720}px) rotate(${-3 + drift + (1 - intro) * 10}deg)` })}>
          <Pin x={34} y={30} c={C.rust} /><Pin x={466} y={30} c={C.teal} />
          <div style={abs({ left: 50, top: 40 })}><Hand s={`part ${index + 1} of ${SEGMENTS.length}`} size={small ? 40 : 34} c="#b8690c" /></div>
          <div style={abs({ left: 48, top: 92, height: 310, display: 'flex', flexDirection: 'column', justifyContent: 'center' })}>
            {poster.lines.map((s, i) => <div key={s} style={{ height: poster.size * 0.98 }}><Hand s={s} size={poster.size} p={seg(w, i * 0.55, 0.9 + i * 0.55)} w={0.12} c={i ? C.ink : '#bb3d20'} /></div>)}
          </div>
          <div style={abs({ left: 46, top: 412 })}><Swipe w={390} p={outCubic(seg(w, 1.5, 2.1))} c={HEAD[index % 5]!} h={18} /></div>
          <div style={abs({ left: 50, top: 456 })}><Hand s={meta.tagline} size={Math.min(small ? 42 : 38, (400 * 38) / inkWidth(meta.tagline, 38))} p={seg(w, 1.7, 2.5)} /></div>
        </div>
      )}

      {scene?.titles.map(([a, b, s], i) => {
        const o = Math.min(outBack(seg(t, a, a + 0.5)), 1 - smooth(seg(t, b - 0.35, b)));
        if (o <= 0) return null;
        const size = small ? 64 : 48;
        const w = inkWidth(s, size);
        const full = w + (small ? 104 : 96), h = small ? 100 : 84;
        return (
          <div key={a} style={abs({ left: mid - full / 2, top: small ? 12 : 22, width: full, height: h, ...paper, transform: `translateY(${(1 - o) * -150}px) rotate(${(i % 2 ? 0.8 : -0.8) + drift * 0.5}deg)` })}>
            <Pin x={22} y={20} c={HEAD[(i + index) % 5]!} /><Pin x={full - 22} y={20} c={HEAD[(i + index) % 5]!} />
            <div style={abs({ left: small ? 48 : 44, top: small ? 18 : 14 })}><Hand s={s} size={size} p={seg(t, a + 0.15, a + 1.1)} w={0.115} /></div>
            <div style={abs({ left: small ? 50 : 46, top: h - 24 })}><Swipe w={w} p={outCubic(seg(t, a + 0.8, a + 1.4))} c={HEAD[(i + index) % 5]!} h={small ? 11 : 9} /></div>
          </div>
        );
      })}

      {scene?.captions.map(([a, b, s], i) => {
        const o = Math.min(outCubic(seg(t, a, a + 0.3)), 1 - seg(t, b - 0.2, b));
        if (o <= 0) return null;
        const size = small ? 50 : 36;
        const lines = wrap(s, size, small ? 1130 : 570);
        const total = lines.reduce((m, l) => m + l.length, 0);
        const w = Math.max(...lines.map((l) => inkWidth(l, size))) + 64, h = lines.length * size * 1.16 + 26;
        let from = 0;
        return (
          <div key={a} style={abs({ left: (small ? mid : mid - 30) - w / 2, top: (small ? 602 : 692) - h, width: w, height: h, ...paper, background: `linear-gradient(170deg, #fff2c9, #fbdf9f)`, opacity: clamp(o), transform: `translateY(${(1 - o) * 14}px) rotate(${i % 2 ? 0.5 : -0.5}deg)` })}>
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

      {!scene ? <Sheet index={index} y={0} p={1} note={failed ? 'this part could not load' : 'getting the next part ready...'} />
        : rise > 0 ? <Sheet index={index + 1} y={1.02 - rise * 1.02} p={seg(t, meta.duration - 0.45, meta.duration)} note={`part ${index + 2} of ${SEGMENTS.length}`} />
          : leave < 1 ? <Sheet index={index} y={-leave * 1.04} p={1} note={`part ${index + 1} of ${SEGMENTS.length}`} /> : null}
    </div>
  );
}
