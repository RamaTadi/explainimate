import type { CSSProperties, ReactNode } from 'react';

/* Titles, captions and code drawn as crisp HTML in a fixed 1280 x 720 space, on top of the 3D canvas. */

const T = { white: '#f1f3f8', grey: '#aab1c0', blue: '#8dbdff', amber: '#ffc864', purple: '#c4a3ff', mint: '#6ee9b0', coral: '#ff9285' };
const MONO = "ui-monospace, 'SF Mono', Menlo, Consolas, monospace";
const SANS = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';

const cl = (x: number) => Math.max(0, Math.min(1, x));
const ez = (x: number) => 1 - (1 - cl(x)) ** 3;
const vis = (t: number, a: number, b: number, f = 0.45) => Math.min(ez((t - a) / f), ez((b - t) / f));

const TINT: Record<string, string> = { b: T.blue, a: T.amber, p: T.purple, m: T.mint, c: T.coral, g: T.grey };
/** "{m:text}" colours a run of text. */
const rich = (s: string): ReactNode[] =>
  s.split(/(\{[a-z]:[^}]*\})/).map((p, i) => {
    const m = /^\{([a-z]):([^}]*)\}$/.exec(p);
    return m ? <span key={i} style={{ color: TINT[m[1]!] }}>{m[2]}</span> : p;
  });

const TITLES: [number, number, string][] = [
  [4.2, 14.6, 'Every tap uses data structures'],
  [15.6, 39.6, 'RAM: one long row of boxes'],
  [40.6, 64.6, 'Arrays: items side by side'],
  [65.6, 89.6, 'Growing without breaking'],
  [90.6, 114.6, 'Linked lists: follow the pointers'],
  [115.6, 124.4, 'Stack: last in, first out'],
  [125, 134.6, 'Queue: first in, first out'],
  [135.6, 154.6, 'Hash maps: jump to the answer'],
  [155.6, 163.8, 'Trees: things that branch'],
  [164, 169.6, 'Graphs: connected dots'],
  [170.6, 180.5, 'Big-O: how the work grows'],
];

const CAPTIONS: [number, number, string][] = [
  [4.2, 7, 'Searching your {b:contacts}…'],
  [7, 9.4, '…hitting {a:undo}…'],
  [9.4, 11.8, '…or finding a {m:route} on a map.'],
  [11.8, 14.7, 'It is all boxes, arrows and a few good ideas.'],
  [15.8, 18.4, 'Your running apps keep their data here.'],
  [18.4, 21.8, 'Every box has a number: its {p:address}.'],
  [21.8, 24.6, 'One box holds one {a:byte}. Look inside…'],
  [24.6, 29, '8 {a:bits}, each a 0 or a 1. Together they spell “a”.'],
  [29, 33, 'A whole number usually fills {p:4 boxes} in a row.'],
  [33, 36, 'So the next number starts {p:4 addresses later}.'],
  [36, 39.7, '40 open browser tabs? That is a lot of boxes filled.'],
  [40.8, 44.6, 'An array keeps its items in {a:neighbouring} boxes.'],
  [44.6, 47.4, 'Evenly spaced, so finding one is simple maths.'],
  [47.4, 51.4, 'Item 5? Jump straight there.'],
  [51.4, 55.3, 'Item 2? Exactly the same effort.'],
  [55.8, 59, 'A photo is a huge array of {a:pixels}.'],
  [59, 61.2, 'Near the start…'],
  [61.2, 64.7, '…or far along: {m:the same tiny time}.'],
  [65.8, 68.6, 'This array has room for exactly 4 items.'],
  [68.6, 71.2, 'A fifth one arrives. {c:No space!}'],
  [71.2, 73.4, 'So we ask for a row {m:twice as big}…'],
  [73.4, 77.2, '…and copy every item across.'],
  [77.2, 80, 'Now there is room to spare.'],
  [80.6, 85.4, '{c:Copying} is slow, but it happens {m:rarely}.'],
  [85.4, 87.7, 'Averaged out, each add stays {m:cheap}.'],
  [87.7, 89.7, 'So an endless feed can keep {m:growing cheaply}.'],
  [90.8, 93.2, 'These items can live {b:anywhere} in memory.'],
  [93.2, 97, 'Each one holds a {p:pointer}: the address of the next.'],
  [97, 106.4, 'To reach item 5 you must walk {a:every link}.'],
  [106.8, 111, 'But adding at the front takes {m:one new link}.'],
  [111, 114.7, 'A playlist is a chain too: each song knows the next.'],
  [115.8, 120.8, 'Every edit you make goes on {m:top} of the pile.'],
  [120.8, 124.5, 'Undo removes the {m:newest} one first.'],
  [125.2, 129.4, 'Whoever joins first is served first.'],
  [129.4, 134.7, 'Printers and food-delivery orders work like this.'],
  [135.8, 138.6, 'Eight numbered {b:buckets} and one clever machine.'],
  [138.6, 143, 'A {p:hash function} turns a name into a bucket number.'],
  [143, 147.4, 'Every name gets its own spot.'],
  [147.4, 150.4, 'Looking for alice? {m:No searching.} Just go to 6.'],
  [150.4, 154.7, 'That is how login finds you among {m:millions}.'],
  [155.8, 157.6, 'Folders inside folders make a tree.'],
  [157.6, 160.9, '{a:Depth-first}: go deep, then turn back.'],
  [160.9, 163.8, '{m:Breadth-first}: spread out level by level.'],
  [163.9, 166.2, 'Join the dots freely and you get a graph.'],
  [166.2, 169.7, 'Your map app hunts for the {a:best route}.'],
  [170.6, 174.6, '{m:O(1)} stays flat, {a:O(n)} climbs, {c:O(n²)} explodes.'],
  [174.6, 177.8, 'Next: sorting, {b:dynamic programming}, bit tricks…'],
  [177.8, 180.5, '…slowly, one picture at a time.'],
];

const panel: CSSProperties = {
  position: 'absolute', background: 'rgba(20,22,29,0.88)', border: '2px solid rgba(241,243,248,0.85)', borderRadius: 16,
  boxShadow: '0 18px 40px rgba(0,0,0,0.35)', fontFamily: MONO, whiteSpace: 'pre',
};

function Code({ lines, on, active, k, size = 27 }: { lines: string[]; on: number; active?: number; k: number; size?: number }) {
  if (on <= 0) return null;
  return (
    <div style={{ ...panel, right: 44, top: 40, padding: '16px 24px', fontSize: size * k, lineHeight: 1.5, color: T.white, opacity: on, transform: `translateY(${(1 - on) * -18}px)` }}>
      {lines.map((l, i) => (
        <div key={i} style={{ margin: '0 -12px', padding: '0 12px', borderRadius: 8, background: active === i ? 'rgba(125,180,255,0.2)' : 'transparent' }}>{rich(l)}</div>
      ))}
    </div>
  );
}

function Badge({ big, small, color, on, k }: { big: string; small: string; color: string; on: number; k: number }) {
  if (on <= 0) return null;
  return (
    <div style={{ position: 'absolute', right: 48, top: 34, textAlign: 'right', color, opacity: on, transform: `scale(${0.8 + 0.2 * on})`, transformOrigin: '100% 0', textShadow: '0 4px 24px rgba(0,0,0,0.6)' }}>
      <div style={{ font: `700 ${76 * Math.min(k, 1.1)}px/1 ${SANS}`, letterSpacing: '-0.02em' }}>{big}</div>
      <div style={{ font: `600 ${28 * k}px/1.3 ${SANS}` }}>{small}</div>
    </div>
  );
}

export function Overlay({ t, width, height }: { t: number; width: number; height: number }) {
  // on phones the text grows a little so it stays readable
  const k = width < 560 ? 1.26 : 1;
  const intro = Math.min(1, ez((3.8 - t) / 0.7));
  const steps = Math.min(4, Math.max(0, Math.floor((t - 97.2) / 1.9)));
  const len = t < 78.2 ? 4 : 5;
  const cap = t < 72.4 ? 4 : 8;
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: 1280, height: 720, transform: `scale(${width / 1280}, ${height / 720})`, transformOrigin: '0 0', pointerEvents: 'none', fontFamily: SANS, color: T.white, textAlign: 'left' }}>
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(12,13,18,0.35) 100%)' }} />

      {intro > 0 && (
        <div style={{ position: 'absolute', left: 72, top: 196, opacity: intro, transform: `translateX(${(1 - intro) * -40}px)` }}>
          <div style={{ width: 84, height: 10, borderRadius: 5, background: T.amber, marginBottom: 26 }} />
          <div style={{ fontSize: 100, fontWeight: 750, lineHeight: 1.02, letterSpacing: '-0.03em' }}>DSA,<br />the big<br />picture</div>
          <div style={{ fontSize: 34 * k, fontWeight: 500, color: T.grey, marginTop: 24 }}>A tour in three minutes</div>
        </div>
      )}

      {TITLES.map(([a, b, s]) => {
        const o = vis(t, a, b);
        return o > 0 && (
          <div key={a} style={{ position: 'absolute', left: 48, top: 38, maxWidth: 800, fontSize: 38 * k, fontWeight: 700, lineHeight: 1.12, letterSpacing: '-0.02em', opacity: o, transform: `translateY(${(1 - o) * -14}px)`, textShadow: '0 2px 18px rgba(0,0,0,0.6)' }}>{s}</div>
        );
      })}

      {CAPTIONS.map(([a, b, s]) => {
        const o = vis(t, a, b, 0.3);
        return o > 0 && (
          <div key={a} style={{ position: 'absolute', left: 0, right: 0, bottom: 30, display: 'flex', justifyContent: 'center', opacity: o }}>
            <div style={{ maxWidth: 1190, padding: '10px 26px 13px', borderRadius: 18, background: 'rgba(18,20,27,0.82)', fontSize: 33 * k, fontWeight: 550, lineHeight: 1.25, textAlign: 'center', textWrap: 'balance', transform: `translateY(${(1 - o) * 10}px)` }}>{rich(s)}</div>
          </div>
        );
      })}

      <Badge big="1 byte" small="= 8 bits" color={T.amber} on={vis(t, 24.4, 28.6)} k={k} />
      <Code k={k} on={vis(t, 46.4, 55.2)} active={t > 47.6 ? 1 : 0} lines={[
        'address = start + {b:i} × size',
        t < 47.6 ? ' ' : t < 51.6 ? '{p:$120}    = 100 + {b:5} × 4' : '{p:$108}    = 100 + {b:2} × 4',
      ]} />
      <Badge big="O(1)" small="constant time" color={T.mint} on={vis(t, 61.8, 64.7)} k={k} />

      <Code k={k} size={25} on={vis(t, 69.6, 79.6)} active={t < 71 ? 0 : t < 77.2 ? 1 : t < 78.2 ? 2 : 3} lines={[
        '{p:if} length == capacity:',
        '    {a:resize}()  {g:# double}',
        'arr[length] = {b:9}',
        `length += 1  {g:→ ${len}/${cap}}`,
      ]} />
      <Badge big="O(1)" small="amortized = on average" color={T.mint} on={vis(t, 86.6, 89.7)} k={k} />
      {vis(t, 81, 86.4) > 0 && (
        <div style={{ position: 'absolute', right: 48, top: 46, textAlign: 'right', opacity: vis(t, 81, 86.4), fontSize: 31 * k, fontWeight: 600, lineHeight: 1.3 }}>
          16 adds in a row<br /><span style={{ color: T.grey }}>bar height = writes</span>
        </div>
      )}

      <Badge big={`${steps}`} small={steps === 1 ? 'link walked' : 'links walked'} color={T.amber} on={vis(t, 97, 104.6)} k={k} />
      <Badge big="O(n)" small="grows with length" color={T.coral} on={vis(t, 104.6, 106.8)} k={k} />
      <Badge big="O(1)" small="add at the front" color={T.mint} on={vis(t, 109, 111.6)} k={k} />

      <Code k={k} on={vis(t, 147.8, 150.8)} lines={['hash({a:"alice"}) = {m:6}']} />
      <Badge big="O(1)" small="on average" color={T.mint} on={vis(t, 150.8, 154.7)} k={k} />
    </div>
  );
}
