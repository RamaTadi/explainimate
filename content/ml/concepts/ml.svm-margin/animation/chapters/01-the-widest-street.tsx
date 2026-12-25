'use client';
import { Arrow, Box, Label, Meter, SceneTitle, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   class A points info · class B points warning
 *   a candidate line under test ink · the maximum-margin line and its street accent
 *   support vectors glow in their class tone · the new point success
 */

type Cls = 'A' | 'B';
const PTS: { id: string; cls: Cls; x: number; y: number }[] = [
  { id: 'a1', cls: 'A', x: 2, y: 2 }, { id: 'a2', cls: 'A', x: 3, y: 1.5 }, { id: 'a3', cls: 'A', x: 1.5, y: 3.5 },
  { id: 'a4', cls: 'A', x: 3, y: 3.2 }, { id: 'a5', cls: 'A', x: 4.2, y: 2.2 }, { id: 'a6', cls: 'A', x: 2.2, y: 5 },
  { id: 'b1', cls: 'B', x: 6, y: 6.5 }, { id: 'b2', cls: 'B', x: 7, y: 5.5 }, { id: 'b3', cls: 'B', x: 5.5, y: 8 },
  { id: 'b4', cls: 'B', x: 7.8, y: 7.5 }, { id: 'b5', cls: 'B', x: 8, y: 4.2 }, { id: 'b6', cls: 'B', x: 6.8, y: 8.4 },
];
// non-support points nudged in step 6 (they stay outside the street)
const MOVED: Record<string, [number, number]> = { a1: [1, 1], a3: [0.8, 4.4], b4: [9, 8.5], b5: [8.8, 3.4] };
const TONE: Record<Cls, Tone> = { A: 'info', B: 'warning' };
const NEW = [5.2, 3.2] as const;

// A line is n·p = b with unit normal n at angle th (degrees).
interface Line { th: number; b: number }
const L1: Line = { th: 0, b: 4.5 };
const L2: Line = { th: 65, b: 6.6 };
const BEST: Line = { th: 35.6, b: 6.68 }; // found by brute-force search over angle and offset
const nrm = (l: Line) => [Math.cos((l.th * Math.PI) / 180), Math.sin((l.th * Math.PI) / 180)] as const;
const proj = (l: Line, x: number, y: number) => nrm(l)[0] * x + nrm(l)[1] * y;
const dist = (l: Line, x: number, y: number) => Math.abs(proj(l, x, y) - l.b);
const margin = (l: Line) => Math.min(...PTS.map((p) => dist(l, p.x, p.y)));

const U = 46;
const sp = (x: number, y: number): Point => [80 + x * U, 690 - y * U];

/** Segment of the line n·p = c clipped to the 0..10 plot square. */
function seg(l: Line, c: number): [Point, Point] {
  const [nx, ny] = nrm(l);
  const p0 = [nx * c, ny * c];
  const d = [-ny, nx];
  let lo = -1e9;
  let hi = 1e9;
  for (const k of [0, 1] as const) {
    if (Math.abs(d[k]!) < 1e-9) continue;
    const t1 = (0 - p0[k]!) / d[k]!;
    const t2 = (10 - p0[k]!) / d[k]!;
    lo = Math.max(lo, Math.min(t1, t2));
    hi = Math.min(hi, Math.max(t1, t2));
  }
  return [sp(p0[0]! + d[0]! * lo, p0[1]! + d[1]! * lo), sp(p0[0]! + d[0]! * hi, p0[1]! + d[1]! * hi)];
}

function Street({ l, tone, show }: { l: Line; tone: Tone; show: boolean }) {
  const m = margin(l);
  const [a, b] = seg(l, l.b);
  const [a1, b1] = seg(l, l.b - m);
  const [a2, b2] = seg(l, l.b + m);
  return (
    <>
      <Arrow from={a1} to={b1} tone={tone} head="none" dashed width="hair" show={show} delay={0.6} draw={false} />
      <Arrow from={a2} to={b2} tone={tone} head="none" dashed width="hair" show={show} delay={0.6} draw={false} />
      <Arrow from={a} to={b} tone={tone} head="none" width="bold" show={show} />
    </>
  );
}

const RX = 590;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const m1 = margin(L1);
  const m2 = margin(L2);
  const mb = margin(BEST);
  const isSupport = (x: number, y: number) => Math.abs(dist(BEST, x, y) - mb) < 0.02;
  const moved = s >= 6;
  return (
    <>
      <SceneTitle sub="of all separating lines, keep the one with the widest gap">Maximum-margin classifier</SceneTitle>

      {/* plot frame */}
      <Arrow from={sp(0, 0)} to={sp(10, 0)} tone="faint" head="none" draw={false} />
      <Arrow from={sp(0, 0)} to={sp(0, 10)} tone="faint" head="none" draw={false} />
      <Label x={sp(10, 0)[0]} y={sp(10, 0)[1] + 30} anchor="end" size="xs" tone="faint">feature 1 →</Label>
      <Label x={sp(0, 10)[0]} y={sp(0, 10)[1] - 20} anchor="start" size="xs" tone="faint">feature 2</Label>

      <Street l={L1} tone="ink" show={s === 1 || s === 3 || s === 7} />
      <Street l={L2} tone="ink" show={s === 2 || s === 3} />
      <Street l={BEST} tone="accent" show={s >= 4} />

      {PTS.map((p) => {
        const [x, y] = moved && MOVED[p.id] ? MOVED[p.id]! : [p.x, p.y];
        const sv = s >= 5 && isSupport(p.x, p.y);
        return <Box key={p.id} x={sp(x, y)[0]} y={sp(x, y)[1]} w={24} h={24} radius={12} tone={TONE[p.cls]} fill="solid" glow={sv} glowTone={TONE[p.cls]} opacity={s >= 5 && !sv && s < 8 ? 0.55 : 1} />;
      })}
      <Label x={sp(4.2, 2.2)[0] + 18} y={sp(4.2, 2.2)[1] + 30} anchor="start" size="xs" tone="info" show={s === 5} delay={0.4}>support vector</Label>
      <Label x={sp(6, 6.5)[0] - 18} y={sp(6, 6.5)[1] - 26} anchor="end" size="xs" tone="warning" show={s === 5} delay={0.5}>support vector</Label>
      <Label x={sp(2.2, 5)[0] - 10} y={sp(2.2, 5)[1] - 28} size="xs" tone="info" show={s === 5} delay={0.6}>support vector</Label>

      {/* the new point */}
      <Box x={sp(...NEW)[0]} y={sp(...NEW)[1]} w={30} h={30} radius={15} tone="success" fill="soft" label="?" labelSize="sm" show={s === 7} />

      {/* legend */}
      <Box x={RX + 12} y={175} w={22} h={22} radius={11} tone="info" fill="solid" />
      <Label x={RX + 34} y={175} anchor="start" size="sm">class A</Label>
      <Box x={RX + 182} y={175} w={22} h={22} radius={11} tone="warning" fill="solid" />
      <Label x={RX + 204} y={175} anchor="start" size="sm">class B</Label>

      {/* margins compared */}
      <Meter x={RX} y={290} w={360} value={m1 / 2.2} tone="muted" label="line 1 margin" valueLabel={m1.toFixed(2)} show={s >= 1 && s <= 5} delay={0.8} />
      <Meter x={RX} y={370} w={360} value={m2 / 2.2} tone="muted" label="line 2 margin" valueLabel={m2.toFixed(2)} show={s >= 2 && s <= 5} delay={0.8} />
      <Meter x={RX} y={450} w={360} value={mb / 2.2} tone="accent" label="widest margin" valueLabel={mb.toFixed(2)} show={s >= 4 && s <= 5} delay={0.8} duration={1.6} />
      <Label x={RX} y={540} anchor="start" size="sm" tone="muted" wrap={370} show={s === 0}>
        Many lines split these classes perfectly. Which one?
      </Label>
      <Label x={RX} y={540} anchor="start" size="sm" tone="muted" wrap={370} show={s === 1} delay={1}>
        It hugs class A: 0.30 to the nearest point.
      </Label>
      <Label x={RX} y={540} anchor="start" size="sm" tone="muted" wrap={370} show={s === 2} delay={1}>
        Better: 0.59 to the nearest point.
      </Label>
      <Label x={RX} y={540} anchor="start" size="sm" tone="accent" wrap={370} show={s === 4} delay={1.6}>
        The widest empty street: 1.98 on each side.
      </Label>
      <Label x={RX} y={540} anchor="start" size="sm" wrap={370} show={s === 5} delay={0.6}>
        Three points touch the street. They alone fix the line.
      </Label>
      <Label x={RX} y={330} anchor="start" size="sm" wrap={370} show={s === 6} delay={0.6}>
        Other points moved. The line did not.
      </Label>
      <Label x={RX} y={410} anchor="start" size="sm" tone="muted" wrap={370} show={s === 6} delay={0.9}>
        Logistic regression would shift: it uses every point.
      </Label>
      <Label x={RX} y={330} anchor="start" size="sm" wrap={370} show={s === 7}>
        A new point arrives.
      </Label>
      <Label x={RX} y={400} anchor="start" size="sm" tone="muted" wrap={370} show={s === 7} delay={0.5}>
        line 1 (hugging A): class B
      </Label>
      <Label x={RX} y={450} anchor="start" size="sm" tone="accent" wrap={370} show={s === 7} delay={0.8}>
        maximum margin: class A, like its neighbours
      </Label>
      <Label x={RX} y={380} anchor="start" size="sm" wrap={370} show={s === 8}>
        widest margin → most room for new points to wobble
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The widest street',
  steps: [
    { caption: 'Two classes, two features. Many straight lines separate them perfectly; each gets every training point right. A **support vector machine (SVM)** needs a rule to choose one.', duration: 9000 },
    { caption: 'Line 1 separates the classes, but it passes just 0.30 units from a class A point. That gap to the nearest point, on either side, is the line\'s **margin**.', duration: 9000 },
    { caption: 'Line 2 also separates them, with a margin of 0.59: a wider empty street between the classes.', duration: 7000 },
    {
      caption: 'Both lines have 100% training accuracy.',
      duration: 5000,
    },
    { caption: 'The SVM picks the line with the **maximum margin**: the widest empty street, with the boundary down its middle. Here the street is almost 2 units wide on each side.', checkpoint: { prompt: 'What should decide between lines that all fit the training data perfectly?', options: ['The one that passes closest to most points', 'The one with the widest gap to both classes', 'Any of them, they are equally good'], answer: 1, explanation: 'New points land a little away from the training points. A line with a wide gap on both sides leaves the most room for that.', }, duration: 9500 },
    { caption: 'Three points sit exactly on the edges of the street. They are the **support vectors**: they hold the street in place.', duration: 8000 },
    { caption: 'Move the other points anywhere outside the street and the line does not move at all. Only the support vectors matter. Logistic regression is different: its line is fitted using every point.', duration: 10000 },
    { caption: 'A new point arrives near class A. Line 1, hugging class A, calls it B. The maximum-margin line calls it A, like its neighbours. The wide margin leaves room for new data to wobble.', duration: 10500 },
    { caption: 'Interview answer: an SVM chooses the separating line, or hyperplane, with the widest margin to the nearest points of each class. Those points are the support vectors; they alone define the boundary.', duration: 9500 },
  ],
  Scene,
});
