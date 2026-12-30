import type { CSSProperties, ReactNode } from 'react';
import { C, cl, eo, pop, ss, win } from './ease';
import { COSTS } from './costs';
import { INTRO_CHAPTERS } from '../../intro-script';

/** Crisp text layer over the 3D scene, laid out in a fixed 1280 x 720 space. Everything is a pure function of t. */
const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
const SANS = 'system-ui, -apple-system, sans-serif';

const TITLES: [number, number, string][] = [
  [15.4, 39.4, 'RAM: a long row of numbered boxes'],
  [40.6, 64.4, 'Arrays: items side by side'],
  [65.6, 89.4, 'Dynamic arrays: room to grow'],
  [90.6, 114.4, 'Linked lists: follow the light'],
  [115.6, 124.8, 'Stack: last in, first out'],
  [125.6, 134.4, 'Queue: first in, first out'],
  [135.6, 154.4, 'Hash maps: jump to the answer'],
  [155.6, 162.4, 'Trees: things that branch'],
  [162.9, 169.4, 'Graphs: everything connects'],
  [170.5, 176.4, 'Big-O: how the work grows'],
];

/** `{m:word}` colours a phrase: m mint, a amber, p purple, b blue, c coral. */
const CAPTIONS: [number, number, string][] = [
  [5, 9.6, 'Every tap on your phone is a {a:data-structure} problem'],
  [9.8, 12.3, 'A {b:data structure} is a way to arrange information'],
  [12.3, 15, 'An {a:algorithm} is the step-by-step recipe that uses it'],
  [15.6, 19.7, 'Each box holds one {b:byte}. Its number is its {p:address}'],
  [19.8, 26.3, 'Look inside one box: 8 {p:bits}, each a single 0 or 1'],
  [26.5, 34, 'A whole number usually fills {p:4 boxes} in a row'],
  [34.3, 39.6, 'Every open browser tab {a:fills more boxes}'],
  [40.6, 44, 'An {b:array} keeps its items in neighbouring boxes'],
  [44, 48.8, 'Evenly spaced, so every step is exactly {p:+4}'],
  [48.9, 55.4, 'One multiplication, then jump {m:straight there}'],
  [55.7, 59.6, 'A photo is a huge array of pixels'],
  [59.7, 64.6, 'Pixel 1,000,000 costs the {m:same} as pixel 3'],
  [65.6, 70.4, 'An array starts with a fixed amount of room'],
  [70.5, 73, 'Full! There is {c:no slot} for one more'],
  [73.1, 79.6, 'So: open an area {m:twice as big} and copy everything across'],
  [80.2, 85.7, 'Most pushes write once. A few pay for a {c:big copy}'],
  [85.9, 89.6, 'Spread out, each push stays cheap: {m:amortized O(1)}'],
  [90.6, 94, 'Here each item can live {p:anywhere} in memory'],
  [94, 98.4, 'It carries a {p:pointer}: the address of the next item'],
  [98.5, 103.6, 'A new first song? Just link it in. {m:Instant}'],
  [103.8, 110.2, 'But to reach a song, you walk {a:one link at a time}'],
  [110.4, 114.6, 'Item 500 means about 500 hops: {c:O(n)}'],
  [115.7, 121, 'Each action docks on {b:top} of the last one'],
  [121.1, 124.9, 'Undo takes back the {c:newest} action first'],
  [125.8, 129.4, 'A queue is a line: whoever came first goes first'],
  [129.5, 134.6, 'Printers, music and food orders all wait like this'],
  [135.6, 139.7, 'A {p:hash function} pulls any key toward one number'],
  [139.8, 143.5, 'That number says {a:exactly which box} to use'],
  [143.6, 149.2, 'A different key usually lands in a different box'],
  [149.3, 154.6, 'Logging in among millions? {m:No searching}, just jump'],
  [155.6, 158.2, 'Folders inside folders make a {b:tree}'],
  [158.3, 162.4, '{a:Depth-first}: go deep, then turn back'],
  [162.9, 165, 'Drop the "top" and you get a {b:graph}'],
  [165, 169.6, '{m:Breadth-first}: spread out one level at a time'],
  [170.6, 173.3, '{m:O(1)} stays flat, {a:O(n)} climbs in a line'],
  [173.3, 176.2, 'and {c:O(n²)} explodes'],
];

/** Chapter names fly past between stops, so titles and captions wait until the camera lands. */
const FLIGHTS = INTRO_CHAPTERS.filter((c) => c.at > 0);
const settle = (rows: [number, number, string][]): [number, number, string][] => rows.map(([a, b, s]) => {
  const near = FLIGHTS.find((c) => a >= c.at && a < c.at + 1.1), next = FLIGHTS.find((c) => b > c.at - 0.6 && b <= c.at);
  return [near ? near.at + 1.1 : a, next ? next.at - 0.6 : b, s];
});
const LINES = settle(CAPTIONS), HEADS = settle(TITLES);
const TONE: Record<string, string> = { m: C.mint, a: C.amber, p: C.purple, b: C.blue, c: C.coral };

function Caption({ t, size }: { t: number; size: number }) {
  const c = LINES.find(([a, b]) => t >= a && t < b); if (!c) return null;
  const [a, b, text] = c, out = 1 - ss(b - 0.35, b, t); let n = 0;
  const parts = text.split(/(\{\w:[^}]+\})/).filter(Boolean);
  const word = (w: string, color: string | undefined, key: string) => { const s = a + n++ * 0.07, k = eo(s, s + 0.45, t); return <span key={key} style={{ display: 'inline-block', whiteSpace: 'pre', color, opacity: k, transform: `translateY(${(1 - k) * 14}px)` }}>{w}</span>; };
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, bottom: 26, height: 100, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: out }}>
      <div style={{ textAlign: 'center', fontSize: size, lineHeight: 1.22, fontWeight: 550, color: C.ink, textShadow: '0 2px 14px #050716, 0 0 4px #050716' }}>
        {parts.map((p, i) => { const m = /^\{(\w):([^}]+)\}$/.exec(p); const col = m ? TONE[m[1] ?? ''] : undefined; return (m?.[2] ?? p).split(/(?<= )/).map((w, j) => word(w, col, `${i}-${j}`)); })}
      </div>
    </div>
  );
}

function Chip({ children, style }: { children: ReactNode; style?: CSSProperties }) {
  return <div style={{ position: 'absolute', padding: '10px 22px', borderRadius: 16, background: 'rgba(12,16,44,.72)', border: '2px solid rgba(160,180,255,.45)', boxShadow: '0 0 34px rgba(90,120,255,.28)', fontFamily: MONO, fontWeight: 600, whiteSpace: 'pre', color: C.ink, ...style }}>{children}</div>;
}
const S = ({ c, children }: { c: string; children: ReactNode }) => <span style={{ color: c }}>{children}</span>;

function Badge({ t, a, b, big, small, color, m }: { t: number; a: number; b: number; big: string; small: string; color: string; m: number }) {
  const o = win(t, a, b, 0.4); if (o < 0.01) return null;
  return (
    <div style={{ position: 'absolute', right: 48, top: 24, textAlign: 'right', opacity: o, transform: `scale(${0.7 + 0.3 * pop(a, a + 0.6, t)})`, transformOrigin: '100% 0', color, textShadow: `0 0 34px ${color}88, 0 2px 12px #050716` }}>
      <div style={{ fontSize: 62 * (m > 1 ? 1.1 : 1), fontWeight: 750, lineHeight: 1 }}>{big}</div>
      <div style={{ fontSize: 27 * m, fontWeight: 600, marginTop: 4 }}>{small}</div>
    </div>
  );
}

export function Overlay({ t, scale, compact }: { t: number; scale: number; compact: boolean }) {
  const m = compact ? 1.3 : 1, title = HEADS.find(([a, b]) => t >= a && t < b);
  const hook = win(t, 0.5, 4.9, 0.7), letters = 'DSA, the big picture';
  // dynamic array counters
  const len = 3 * ss(66.9, 68.2, t) + ss(69.8, 70, t), len8 = t > 78.4 ? 5 : Math.round(len), cap = t > 74.6 ? 8 : 4;
  const pushes = Math.max(0, Math.min(16, Math.floor((t - 80.8) / 0.27) + 1)), writes = COSTS.slice(0, pushes).reduce((s, c) => s + c, 0);
  const hops = Math.max(0, Math.min(5, Math.floor((t - 104.2) / 1.05 + 0.28))), hop500 = Math.floor(500 * Math.pow(cl((t - 110.8) / 3.6), 1.7));
  const f1 = win(t, 48.9, 55.4), f2 = ss(49.8, 50.3, t), f3 = ss(50.9, 51.4, t);
  const job = [{ s: 135.6, k: 'alice', v: 5 }, { s: 143.6, k: 'brad', v: 2 }, { s: 149.3, k: 'alice', v: 5 }].filter((j) => t >= j.s).pop();
  const done = job ? t > job.s + 4.2 : false, end = ss(176.4, 177.2, t);
  return (
    <div aria-hidden style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 720, transform: `scale(${scale})`, transformOrigin: '0 0', fontFamily: SANS, color: C.ink, pointerEvents: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(5,7,22,.72) 0%, rgba(5,7,22,0) 21%, rgba(5,7,22,0) 83%, rgba(5,7,22,.82) 100%), radial-gradient(ellipse at 50% 50%, rgba(5,7,22,0) 58%, rgba(3,4,14,.55) 100%)' }} />

      {hook > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: hook, textAlign: 'center', paddingTop: 168 }}>
          <div style={{ fontSize: 104, fontWeight: 760, letterSpacing: '-0.02em', textShadow: '0 0 60px rgba(150,180,255,.6), 0 4px 24px #050716' }}>
            {[...letters].map((ch, i) => { const k = eo(0.5 + i * 0.05, 1.5 + i * 0.05, t); return <span key={i} style={{ display: 'inline-block', whiteSpace: 'pre', opacity: k, transform: `translateY(${(1 - k) * 34}px)` }}>{ch}</span>; })}
          </div>
          <div style={{ fontSize: 36 * (compact ? 1.12 : 1), color: '#cdd6ff', marginTop: 16, opacity: ss(1.9, 2.7, t), textShadow: '0 2px 14px #050716' }}>Data structures and algorithms, seen from space</div>
        </div>
      )}

      {FLIGHTS.map((c) => {
        const o = win(t, c.at - 0.65, c.at + 1.15, 0.55); if (o < 0.01) return null; const k = cl((t - c.at + 0.65) / 1.8);
        return <div key={c.at} style={{ position: 'absolute', inset: 0, display: 'grid', placeContent: 'center', opacity: o, fontSize: 92, fontWeight: 760, letterSpacing: `${-0.02 + 0.05 * k}em`, whiteSpace: 'nowrap', transform: `scale(${0.86 + 0.26 * k})`, textShadow: '0 0 60px rgba(150,180,255,.75), 0 4px 24px #050716' }}>{c.label}</div>;
      })}

      {title && (
        <div style={{ position: 'absolute', left: 48, top: 30, fontSize: 44 * (compact ? 1.08 : 1), fontWeight: 720, letterSpacing: '-0.01em', opacity: win(t, title[0], title[1], 0.5), transform: `translateX(${(1 - eo(title[0], title[0] + 0.8, t)) * -40}px)`, textShadow: '0 2px 18px #050716' }}>{title[2]}</div>
      )}

      {f1 > 0.01 && (
        <Chip style={{ left: 0, right: 0, margin: '0 auto', width: 'max-content', top: 104, opacity: f1, fontSize: compact ? 39 : 36 }}>
          address = <S c={C.purple}>start</S> + <S c={C.blue}>i</S> × <S c={C.amber}>size</S><span style={{ opacity: f2 }}> = <S c={C.purple}>$40</S> + <S c={C.blue}>4</S>×<S c={C.amber}>4</S></span><span style={{ opacity: f3 }}> = <S c={C.mint}>$56</S></span>
        </Chip>
      )}
      <Badge t={t} a={53.4} b={55.6} big="O(1)" small="" color={C.mint} m={m} />
      <Badge t={t} a={61.6} b={64.5} big="O(1)" small="any size, same time" color={C.mint} m={m} />

      {win(t, 66.4, 79.6) > 0.01 && (
        <div style={{ position: 'absolute', right: 48, top: 34, fontFamily: MONO, fontSize: 32 * (compact ? 1.12 : 1), fontWeight: 600, opacity: win(t, 66.4, 79.6), color: C.dim, textShadow: '0 2px 12px #050716' }}>
          length <S c={len8 >= cap ? C.coral : C.ink}>{len8}</S>  ·  room <S c={cap === 8 ? C.mint : C.ink}>{cap}</S>
        </div>
      )}
      {win(t, 80.8, 89.5) > 0.01 && (
        <div style={{ position: 'absolute', left: 48, top: 104, fontSize: 32 * (compact ? 1.15 : 1), fontWeight: 600, color: C.dim, opacity: win(t, 80.8, 89.5), textShadow: '0 2px 12px #050716' }}>
          <S c={C.ink}>{writes}</S> writes ÷ <S c={C.ink}>{pushes}</S> pushes <span style={{ opacity: ss(85.6, 86.1, t), color: C.amber }}>≈ {(31 / 16).toFixed(1)} each</span>
        </div>
      )}
      <Badge t={t} a={86.4} b={89.6} big="O(1)" small="on average" color={C.mint} m={m} />

      <Badge t={t} a={100.4} b={103.7} big="O(1)" small="add at the front" color={C.mint} m={m} />
      <Badge t={t} a={104} b={110.3} big={String(hops)} small={hops === 1 ? 'hop' : 'hops'} color={C.amber} m={m} />
      <Badge t={t} a={110.7} b={114.6} big={String(hop500)} small="hops, and counting" color={C.coral} m={m} />

      {win(t, 121.2, 124.8, 0.3) > 0.01 && (
        <div style={{ position: 'absolute', right: 60, top: 150, display: 'flex', gap: 14, alignItems: 'center', opacity: win(t, 121.2, 124.8, 0.3), fontSize: 38, fontWeight: 650 }}>
          {['Ctrl', 'Z'].map((key, i) => { const down = Math.max(win(t, 121.45, 121.85, 0.12), win(t, 122.95, 123.35, 0.12)); return <span key={key} style={{ order: i * 2, padding: '12px 24px', borderRadius: 14, background: `linear-gradient(180deg,#39427c,#1c2352)`, border: `2px solid ${down > 0.4 ? C.coral : '#8c9be0'}`, boxShadow: `0 ${8 - down * 7}px 0 #0d1130, 0 0 ${20 + down * 30}px ${down > 0.4 ? C.coral : '#4d63d8'}66`, transform: `translateY(${down * 7}px)` }}>{key}</span>; })}
          <span style={{ order: 1, color: C.dim }}>+</span>
        </div>
      )}

      {job && t < 154.6 && (
        <Chip style={{ right: 48, top: 24, fontSize: 36, opacity: win(t, job.s, 154.6, 0.35), borderColor: done ? C.mint : 'rgba(196,155,255,.6)' }}>
          <S c={C.purple}>hash</S>(<S c={C.amber}>&quot;{job.k}&quot;</S>) = <S c={done ? C.mint : C.dim}>{done ? job.v : Math.floor(t * 14) % 8}</S>
        </Chip>
      )}
      {win(t, 152.4, 154.6, 0.4) > 0.01 && <div style={{ position: 'absolute', right: 56, top: 112, fontSize: 34 * m, fontWeight: 700, color: C.mint, opacity: win(t, 152.4, 154.6, 0.4), textShadow: `0 0 28px ${C.mint}77, 0 2px 12px #050716` }}>about O(1)</div>}

      {end > 0.01 && (
        <div style={{ position: 'absolute', inset: 0, opacity: end, background: 'rgba(5,7,22,.62)', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 30 }}>
          <div style={{ fontSize: 76, fontWeight: 760, letterSpacing: '-0.02em', textShadow: '0 0 60px rgba(150,180,255,.6)' }}>The journey starts here</div>
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', whiteSpace: 'nowrap' }}>
            {([['Sorting', C.blue], ['Searching', C.mint], ['Dynamic programming', C.amber], ['Bit tricks', C.pink]] as const).map(([w, c], i) => { const k = pop(177 + i * 0.25, 177.6 + i * 0.25, t); return <span key={w} style={{ padding: '14px 26px', borderRadius: 99, fontSize: 36, fontWeight: 620, color: c, border: `2px solid ${c}`, background: 'rgba(12,16,44,.7)', boxShadow: `0 0 30px ${c}44`, opacity: cl(k), transform: `scale(${k})` }}>{w}</span>; })}
          </div>
        </div>
      )}
      <Caption t={t} size={33 * (compact ? 1.24 : 1)} />
    </div>
  );
}
