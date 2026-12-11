'use client';
import { Arrow, Box, Label, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   point a ink · point b info · point c warning
 *   Euclidean (straight line) accent · Manhattan (city-block path) success · cosine (angle) danger
 */

const U = 60;
const OX = 100;
const OY = 640;
const sp = (x: number, y: number): Point => [OX + x * U, OY - y * U];
const A = [2, 1] as const;
const B = [6, 3] as const;
const C = [1, 2] as const;

/** A circular arc between two angles (degrees) around the origin, drawn as a bent arrow. */
function arc(r: number, d1: number, d2: number): { from: Point; to: Point; bend: number } {
  const p = (d: number): Point => sp(r * Math.cos((d * Math.PI) / 180), r * Math.sin((d * Math.PI) / 180));
  const from = p(d1);
  const to = p(d2);
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const len = Math.hypot(dx, dy);
  const sag = r * U * (1 - Math.cos((((d2 - d1) / 2) * Math.PI) / 180));
  const nx = -dy / len;
  const ny = dx / len;
  const mid = [(from[0] + to[0]) / 2 - OX, (from[1] + to[1]) / 2 - OY];
  const sign = nx * mid[0]! + ny * mid[1]! > 0 ? 1 : -1;
  return { from, to, bend: (sign * 2 * sag) / len };
}
const ANG_A = (Math.atan2(A[1], A[0]) * 180) / Math.PI;
const ANG_C = (Math.atan2(C[1], C[0]) * 180) / Math.PI;
const ARC = arc(1.6, ANG_A, ANG_C);

const RX = 520;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 6;
  const dimPlot = card ? 0.25 : 1;
  const showC = s >= 4 && !card;
  return (
    <>
      <SceneTitle sub="one number for how different two examples are">Distance metrics</SceneTitle>

      {/* grid and axes */}
      <Place opacity={dimPlot}>
        {[1, 2, 3, 4, 5, 6].map((g) => (
          <Arrow key={`v${g}`} from={sp(g, 0)} to={sp(g, 6)} tone="faint" head="none" width="hair" draw={false} />
        ))}
        {[1, 2, 3, 4, 5, 6].map((g) => (
          <Arrow key={`h${g}`} from={sp(0, g)} to={sp(6, g)} tone="faint" head="none" width="hair" draw={false} />
        ))}
        <Arrow from={sp(0, 0)} to={sp(6.6, 0)} tone="muted" draw={false} />
        <Arrow from={sp(0, 0)} to={sp(0, 6.6)} tone="muted" draw={false} />
        <Label x={OX + 6.6 * U} y={OY + 32} anchor="end" size="xs" tone="faint">feature 1 →</Label>
        <Label x={OX - 10} y={OY - 6.6 * U - 22} anchor="start" size="xs" tone="faint">feature 2</Label>
      </Place>

      {/* Euclidean: straight line, with the two legs as a hint */}
      <Arrow from={sp(...A)} to={sp(B[0], A[1])} tone="faint" head="none" dashed show={s === 1} delay={0.2} />
      <Arrow from={sp(B[0], A[1])} to={sp(...B)} tone="faint" head="none" dashed show={s === 1} delay={0.2} />
      <Arrow from={sp(...A)} to={sp(...B)} tone="accent" head="none" width="bold" trim={14} show={s === 1 || s === 2 || s === 5} delay={s === 1 ? 0.6 : 0} />

      {/* Manhattan: city-block path */}
      <Arrow from={sp(...A)} to={sp(B[0], A[1])} tone="success" head="none" width="bold" trim={[14, 0]} show={s === 2 || s === 5} delay={0.4} />
      <Arrow from={sp(B[0], A[1])} to={sp(...B)} tone="success" head="none" width="bold" trim={[0, 14]} show={s === 2 || s === 5} delay={0.4} />
      {s === 2 && <Travel key="walk" path={[sp(...A), sp(B[0], A[1]), sp(...B)]} tone="success" w={18} h={18} delay={1.2} duration={2} />}

      {/* cosine: vectors from the origin and the angle between them */}
      <Arrow from={sp(0, 0)} to={sp(...A)} tone="ink" trim={[0, 14]} show={s >= 3 && !card} />
      <Arrow from={sp(0, 0)} to={sp(...B)} tone="info" trim={[0, 14]} show={s >= 3 && !card} delay={0.3} />
      <Arrow from={sp(0, 0)} to={sp(...C)} tone="warning" trim={[0, 14]} show={s >= 5 && !card} />
      <Arrow from={ARC.from} to={ARC.to} bend={ARC.bend} tone="danger" head="none" width="bold" show={s >= 5 && !card} delay={0.5} />
      <Label x={sp(1.95, 1.75)[0]} y={sp(1.95, 1.75)[1]} size="xs" tone="danger" show={s >= 5 && !card} delay={0.7}>37°</Label>

      {/* the points */}
      <Place opacity={dimPlot}>
        <Box x={sp(...A)[0]} y={sp(...A)[1]} w={24} h={24} radius={12} tone="ink" fill="solid" />
        <Label x={sp(...A)[0] + 4} y={sp(...A)[1] + 34} size="sm" mono>a (2, 1)</Label>
        <Box x={sp(...B)[0]} y={sp(...B)[1]} w={24} h={24} radius={12} tone="info" fill="solid" />
        <Label x={sp(...B)[0] - 20} y={sp(...B)[1] - 32} size="sm" mono tone="info">b (6, 3)</Label>
      </Place>
      <Box x={sp(...C)[0]} y={sp(...C)[1]} w={24} h={24} radius={12} tone="warning" fill="solid" show={showC} />
      <Label x={sp(...C)[0] - 10} y={sp(...C)[1] - 32} size="sm" mono tone="warning" show={showC}>c (1, 2)</Label>

      {/* readouts */}
      <Label x={RX} y={250} anchor="start" size="sm" tone="muted" wrap={440} show={s === 0}>
        Each example is a vector of feature values, here two word counts.
      </Label>
      <Label x={RX} y={320} anchor="start" size="sm" tone="muted" wrap={440} show={s === 0} delay={0.4}>
        How far apart are a and b?
      </Label>
      <Label x={RX} y={260} anchor="start" size="md" weight={650} tone="accent" show={s === 1}>Euclidean</Label>
      <Label x={RX} y={320} anchor="start" size="sm" mono tone="accent" show={s === 1} delay={0.8}>√(4² + 2²) = 4.47</Label>
      <Label x={RX} y={380} anchor="start" size="sm" tone="muted" wrap={440} show={s === 1} delay={1}>the straight line, like a ruler</Label>
      <Label x={RX} y={260} anchor="start" size="md" weight={650} tone="success" show={s === 2}>Manhattan</Label>
      <Label x={RX} y={320} anchor="start" size="sm" mono tone="success" show={s === 2} delay={1}>|4| + |2| = 6</Label>
      <Label x={RX} y={380} anchor="start" size="sm" tone="muted" wrap={440} show={s === 2} delay={1.2}>walk along the axes, like city blocks</Label>
      <Label x={RX} y={260} anchor="start" size="md" weight={650} tone="danger" show={s === 3}>cosine</Label>
      <Label x={RX} y={320} anchor="start" size="sm" mono tone="danger" show={s === 3} delay={0.6}>cos(angle) = a·b / (|a| |b|)</Label>
      <Label x={RX} y={370} anchor="start" size="sm" mono tone="danger" show={s === 3} delay={0.9}>= 15 / 15 = 1 → distance 0</Label>
      <Label x={RX} y={440} anchor="start" size="sm" tone="muted" wrap={440} show={s === 3} delay={1.2}>b = 3 × a: same direction, only longer</Label>
      <Label x={RX} y={280} anchor="start" size="sm" tone="warning" wrap={440} show={s === 4}>
        Add c = (1, 2). Which is closer to a: b or c?
      </Label>

      <Table
        x={RX}
        y={250}
        columns={['to a', 'Euclid', 'Manh.', 'cosine']}
        colW={[100, 120, 110, 120]}
        rowH={56}
        rows={[
          ['b', '4.47', '6', '0.00'],
          ['c', '1.41', '2', '0.20'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'success', 3: 'danger' }}
        show={s === 5}
      />
      <Label x={RX} y={480} anchor="start" size="sm" tone="muted" wrap={450} show={s === 5} delay={0.6}>
        Euclid and Manhattan: c is closer. Cosine: b is closer.
      </Label>

      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={800} h={320} tone="ink" fill="surface" />
        <Label x={130} y={310} anchor="start" size="sm" tone="accent" weight={650}>Euclidean: default when amounts matter</Label>
        <Label x={130} y={370} anchor="start" size="sm" tone="success" weight={650}>Manhattan: one big difference counts less</Label>
        <Label x={130} y={430} anchor="start" size="sm" tone="danger" weight={650}>cosine: only direction matters (text, embeddings)</Label>
        <Label x={130} y={510} anchor="start" size="sm" tone="muted" wrap={720}>Scale the features first for Euclidean and Manhattan.</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to measure apart',
  steps: [
    { caption: 'Nearest-neighbour methods need one number for how different two examples are. Each example is a vector of features: here a = (2, 1) and b = (6, 3), say counts of two words in two articles.', duration: 9500 },
    { caption: '**Euclidean** distance is the straight line between them. The differences are 4 and 2, so the length is √(16 + 4) ≈ 4.47. Squaring makes one large difference dominate.', duration: 9000 },
    { caption: '**Manhattan** distance walks along the axes, like city blocks: 4 across plus 2 up is 6. It adds the differences without squaring them.', duration: 8500 },
    { caption: '**Cosine** looks only at the angle between the vectors drawn from the origin. Here b is exactly 3 × a, so the angle is zero: cosine similarity 1, cosine distance 1 − 1 = 0.', duration: 9500 },
    {
      caption: 'Add a third example, c = (1, 2).',
      duration: 5500,
    },
    { caption: 'The metrics **disagree**. By Euclidean and Manhattan distance c is closer. By cosine, b is identical in direction and c is 37° off, so b is closer. The question is whether length should matter.', checkpoint: { prompt: 'By cosine distance, which is closer to a: b or c?', options: ['c, it is nearer on the plot', 'b, it points the same way', 'They tie'], answer: 1, explanation: 'Cosine ignores length. b lies on the same line from the origin as a (angle 0), while c is 37° off.', }, duration: 10500 },
    { caption: 'Use Euclidean when amounts matter, Manhattan when one big difference should count less, and cosine when only direction matters, as with word counts or embeddings. Scale features first for the first two.', duration: 10000 },
    { caption: 'Interview answer: Euclidean is straight-line distance, Manhattan sums the per-axis differences, and cosine compares only the angle between vectors, ignoring their length.', duration: 8000 },
  ],
  Scene,
});
