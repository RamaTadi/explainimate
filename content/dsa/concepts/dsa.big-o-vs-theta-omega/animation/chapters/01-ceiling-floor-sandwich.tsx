'use client';
import { Box, Label, LineChart, Place, SceneTitle, Table, defineChapter, useLessonClock, type Series } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the step count f(n) = 2n + 5     ink
 *   upper bound (Big-O, ceiling)     danger
 *   lower bound (Big-Omega, floor)   info
 *   tight bound (Big-Theta)          success
 *   the loose ceiling n²             warning (dashed)
 */

const XMAX = 20;
const YMAX = 65;
const CH = { x: 100, y: 170, w: 500, h: 430 };
const sx = (n: number) => CH.x + (n / XMAX) * CH.w;
const sy = (v: number) => CH.y + CH.h - (v / YMAX) * CH.h;

const line = (f: (n: number) => number): (readonly [number, number])[] => [
  [0, f(0)],
  [XMAX, f(XMAX)],
];
const sq: (readonly [number, number])[] = [];
for (let n = 0; n * n <= YMAX; n += 0.25) sq.push([n, n * n]);
sq.push([Math.sqrt(YMAX), YMAX]);

const F: Series = { id: 'f', points: line((n) => 2 * n + 5), tone: 'ink', label: '2n + 5' };
const UP: Series = { id: 'up', points: line((n) => 3 * n), tone: 'danger', label: '3n' };
const LO: Series = { id: 'lo', points: line((n) => n), tone: 'info', label: 'n' };
const SQ: Series = { id: 'sq', points: sq, tone: 'warning', dashed: true };

const PX = 690;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chart = s <= 4;
  const series: Series[] = [F, ...(s >= 1 ? [UP] : []), ...(s >= 2 ? [LO] : []), ...(s >= 4 ? [SQ] : [])];

  return (
    <>
      <SceneTitle sub="a ceiling, a floor, and a tight fit">O, Ω and Θ</SceneTitle>

      <Place show={chart}>
        <LineChart x={CH.x} y={CH.y} w={CH.w} h={CH.h} xDomain={[0, XMAX]} yDomain={[0, YMAX]} xLabel="n" series={series} />
        <Label x={40} y={190} anchor="start" size="xs" tone="faint">steps</Label>

        {/* where the ceiling starts to hold: 3n = 2n + 5 at n = 5 */}
        <Box x={sx(5)} y={sy(15)} w={18} h={18} radius={9} tone="danger" fill="solid" show={s >= 1} delay={1} />
        <Label x={sx(5) + 16} y={sy(15) + 34} anchor="start" size="xs" mono tone="danger" show={s >= 1} delay={1}>from n = 5</Label>
        <Label x={sx(Math.sqrt(YMAX)) + 8} y={CH.y - 14} anchor="start" size="xs" mono weight={650} tone="warning" show={s >= 4} delay={0.8}>n²</Label>

        <Label x={PX} y={210} anchor="start" size="sm" weight={650} tone="ink">f(n) = 2n + 5 steps</Label>
        <Box x={PX + 145} y={300} w={290} h={84} tone="danger" fill={s === 1 ? 'soft' : 'surface'} show={s >= 1} glow={s === 1} glowTone="danger" />
        <Label x={PX + 18} y={284} anchor="start" size="sm" mono weight={650} tone="danger" show={s >= 1}>O(n): ceiling</Label>
        <Label x={PX + 18} y={318} anchor="start" size="xs" tone="muted" show={s >= 1}>below 3n from n = 5 on</Label>
        <Box x={PX + 145} y={404} w={290} h={84} tone="info" fill={s === 2 ? 'soft' : 'surface'} show={s >= 2} glow={s === 2} glowTone="info" />
        <Label x={PX + 18} y={388} anchor="start" size="sm" mono weight={650} tone="info" show={s >= 2}>Ω(n): floor</Label>
        <Label x={PX + 18} y={422} anchor="start" size="xs" tone="muted" show={s >= 2}>always above n</Label>
        <Box x={PX + 145} y={508} w={290} h={84} tone="success" fill={s === 3 ? 'soft' : 'surface'} show={s >= 3} glow={s === 3} glowTone="success" />
        <Label x={PX + 18} y={492} anchor="start" size="sm" mono weight={650} tone="success" show={s >= 3}>Θ(n): both</Label>
        <Label x={PX + 18} y={526} anchor="start" size="xs" tone="muted" show={s >= 3}>between n and 3n</Label>
        <Box x={PX + 145} y={612} w={290} h={84} tone="warning" fill="soft" show={s >= 4} glow glowTone="warning" />
        <Label x={PX + 18} y={596} anchor="start" size="sm" mono weight={650} tone="warning" show={s >= 4}>O(n²): true, loose</Label>
        <Label x={PX + 18} y={630} anchor="start" size="xs" tone="muted" show={s >= 4}>a higher ceiling says less</Label>
      </Place>

      {/* cases vs bounds */}
      <Place show={s >= 5}>
        <Label x={120} y={190} anchor="start" size="sm" tone="muted">linear search: a case picks the input, a bound describes its growth</Label>
        <Table
          x={120}
          y={240}
          colW={[370, 150, 220]}
          rowH={62}
          columns={['case (which input)', 'steps', 'tight bound']}
          rows={[
            ['best: target first', '1', 'Θ(1)'],
            ['worst: target missing', 'n', 'Θ(n)'],
            ['all inputs', '1 … n', 'O(n), Ω(1)'],
          ]}
          highlightRows={{ 0: 'success', 1: 'danger', 2: 'info' }}
        />
        <Box x={500} y={560} w={640} h={70} label="Big-O ≠ worst case: every case has its own bounds" labelSize="sm" tone="accent" fill="soft" glow delay={0.8} />
        <Label x={500} y={660} size="sm" tone="muted" delay={1.4} show={s === 5}>
          everyday "Big-O" usually means: worst case, tight bound
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Ceiling, floor and sandwich',
  steps: [
    { caption: 'Say an algorithm takes exactly **2n + 5** steps on an input of size n. We want to describe its growth with a simple function, like n, from above, from below, or both.', duration: 8500 },
    { caption: '**Big-O** is a **ceiling**. From n = 5 on, 2n + 5 stays below 3n. Ignoring the constant 3, f grows no faster than n: it is **O(n)**.', duration: 9000 },
    { caption: '**Big-Omega**, written Ω, is a **floor**. 2n + 5 is always above n, so f grows at least as fast as n: it is **Ω(n)**.', duration: 8500 },
    { caption: '**Big-Theta**, written Θ, means both at once. f is squeezed between n and 3n, so it grows exactly like n up to constants: **Θ(n)**, a **tight** bound.', duration: 9500 },
    {
      caption: 'Yes: n² is an even higher ceiling, so 2n + 5 is also **O(n²)**. True, but loose: it says much less. Θ is the precise statement because it pins the shape from both sides.',
      duration: 10000,
      checkpoint: {
        prompt: 'Is 2n + 5 also O(n²)?',
        options: ['Yes, n² is a valid (loose) ceiling', 'No, it is only O(n)', 'Only if n is small'],
        answer: 0,
        explanation: 'Big-O is just an upper bound. n² stays above 2n + 5 for all n from 4 on, so the statement is true, only less informative than Θ(n).',
      },
    },
    { caption: 'Bounds are not cases. A **case** picks which input; a **bound** describes how that cost grows. Linear search is Θ(1) in its best case and Θ(n) in its worst; over all inputs it is O(n) and Ω(1). So "Big-O means worst case" is a mix-up.', duration: 12500 },
    { caption: 'Interview answer: Big-O is an upper bound, Big-Omega a lower bound, Big-Theta a tight bound, both at once. 2n + 5 is Θ(n) and also O(n²), true but loose. Cases are separate: linear search is Θ(1) best case and Θ(n) worst case.', duration: 11000 },
  ],
  Scene,
});
