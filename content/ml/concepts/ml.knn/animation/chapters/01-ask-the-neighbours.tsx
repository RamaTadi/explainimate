'use client';
import { Arrow, Box, Label, Place, SceneTitle, Sweep, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   class A points info · class B points warning · the new point and the search circle accent
 *   captured neighbours glow in their own class tone · verdict success
 */

type Cls = 'A' | 'B';
// Training points placed around the new point at (5, 5): distance and angle (degrees).
const RAW: readonly [Cls, number, number][] = [
  ['B', 1.0, 30], ['A', 1.4, 160], ['A', 1.7, 250], ['B', 2.3, 80], ['A', 2.6, 200], ['B', 3.2, 20],
  ['A', 3.5, 130], ['B', 3.8, 330], ['B', 4.0, 60], ['A', 4.2, 230], ['A', 4.4, 180], ['A', 4.7, 285],
];
const Q = [5, 5] as const;
const PTS = RAW.map(([cls, d, deg], i) => ({ id: i, cls, d, x: Q[0] + d * Math.cos((deg * Math.PI) / 180), y: Q[1] + d * Math.sin((deg * Math.PI) / 180) }));
const TONE: Record<Cls, Tone> = { A: 'info', B: 'warning' };

const U = 52;
const sx = (x: number) => 80 + x * U;
const sy = (y: number) => 700 - y * U;
const QX = sx(Q[0]);
const QY = sy(Q[1]);

// search radius (data units) and k per step: just past the k-th nearest distance
const RADIUS: Record<number, number[]> = { 0: [0], 2: [0, 1.2], 3: [1.2], 4: [1.2, 2.0], 5: [2.0, 2.9], 6: [2.9, 4.95], 7: [2.0] };
const K: Record<number, number> = { 0: 0, 2: 1, 3: 3, 5: 5, 6: 12, 7: 3 };

function votes(r: number) {
  const inside = PTS.filter((p) => p.d <= r);
  const a = inside.filter((p) => p.cls === 'A').length;
  return { a, b: inside.length - a, n: inside.length };
}

const PX = 650;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const radii = c.pick(RADIUS);
  const k = c.pick(K);
  const card = s >= 7;

  return (
    <>
      <SceneTitle sub="predict from the closest labelled points">k-nearest neighbours</SceneTitle>

      {/* legend */}
      <Box x={PX + 20} y={175} w={22} h={22} radius={11} tone="info" fill="solid" show={!card} />
      <Label x={PX + 42} y={175} anchor="start" size="sm" show={!card}>class A</Label>
      <Box x={PX + 190} y={175} w={22} h={22} radius={11} tone="warning" fill="solid" show={!card} />
      <Label x={PX + 212} y={175} anchor="start" size="sm" show={!card}>class B</Label>

      {/* step 1: distances to every stored point */}
      {PTS.map((p) => (
        <Arrow key={`d${p.id}`} from={[QX, QY]} to={[sx(p.x), sy(p.y)]} tone="faint" head="none" dashed trim={[20, 14]} width="hair" show={s === 1} delay={0.3 + p.id * 0.08} />
      ))}

      <Sweep values={radii} duration={s === 6 ? 2.6 : 1.8} delay={0.5} ease="out">
        {(r) => {
          const v = votes(r);
          const winner: Cls | null = v.n < k ? null : v.a > v.b ? 'A' : 'B';
          return (
            <>
              <Box x={QX} y={QY} w={2 * r * U} h={2 * r * U} radius={1000} tone="accent" fill="soft" dashed show={r > 0.05} opacity={card ? 0.3 : 1} />
              {PTS.map((p) => {
                const caught = p.d <= r;
                return (
                  <Box key={p.id} x={sx(p.x)} y={sy(p.y)} w={24} h={24} radius={12} tone={TONE[p.cls]} fill="solid" glow={caught && !card} glowTone={TONE[p.cls]} opacity={card ? 0.3 : caught || r < 0.05 ? 1 : 0.55} />
                );
              })}
              <Box x={QX} y={QY} w={40} h={40} radius={20} tone="accent" fill="solid" label="?" labelSize="sm" opacity={card ? 0.3 : 1} />

              <Place show={s >= 2 && !card}>
                <Label x={PX} y={260} anchor="start" size="lg" mono tone="accent">{`k = ${k}`}</Label>
                <Label x={PX} y={330} anchor="start" size="sm" mono tone="info">{`A votes: ${v.a}`}</Label>
                <Label x={PX} y={375} anchor="start" size="sm" mono tone="warning">{`B votes: ${v.b}`}</Label>
                <Box x={PX + 150} y={460} w={300} h={80} label={winner ? `predict ${winner}` : 'counting votes…'} labelSize="md" tone={winner ? TONE[winner] : 'muted'} fill="soft" glow={s === 4 && winner === 'A'} glowTone="info" />
              </Place>
            </>
          );
        }}
      </Sweep>

      <Label x={PX} y={300} anchor="start" size="sm" tone="muted" wrap={330} show={s === 0}>
        Training is just storing these labelled points.
      </Label>
      <Label x={PX} y={300} anchor="start" size="sm" tone="muted" wrap={330} show={s === 1}>
        Measure the distance from the new point to every stored point.
      </Label>
      <Label x={PX} y={570} anchor="start" size="sm" tone="muted" wrap={330} show={s === 2} delay={2}>
        One nearby point decides everything.
      </Label>
      <Label x={PX} y={570} anchor="start" size="sm" tone="accent" wrap={330} show={s === 3}>
        Grow the circle to the 3 nearest. Who wins?
      </Label>
      <Label x={PX} y={570} anchor="start" size="sm" tone="info" wrap={330} show={s === 4} delay={2}>
        The answer flipped from B to A.
      </Label>
      <Label x={PX} y={570} anchor="start" size="sm" tone="muted" wrap={330} show={s === 6} delay={3}>
        k = all points: always the majority class
      </Label>

      {/* step 7: choosing k */}
      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={760} h={330} tone="ink" fill="surface" />
        <Label x={150} y={300} anchor="start" size="sm" tone="warning" weight={650}>small k: follows single noisy points (overfits)</Label>
        <Label x={150} y={360} anchor="start" size="sm" tone="info" weight={650}>large k: blurs towards the majority (underfits)</Label>
        <Label x={150} y={430} anchor="start" size="sm" tone="success">pick k by validation score; odd k avoids ties</Label>
        <Label x={150} y={490} anchor="start" size="sm" tone="muted">scale features first: distance mixes their units</Label>
        <Label x={150} y={550} anchor="start" size="sm" tone="muted">every prediction scans all stored points</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Ask the neighbours',
  steps: [
    { caption: 'Each dot is a training point with two features and a label, class A or class B. A new point arrives with no label. **k-nearest neighbours (kNN)** has no training step: it simply keeps all these points.', duration: 9500 },
    { caption: 'To predict, kNN measures the distance from the new point to **every** stored point, usually the straight-line distance.', duration: 7000 },
    { caption: 'With **k = 1**, grow a circle until it holds one point. The single nearest neighbour is class B, so the prediction is B.', duration: 8000 },
    {
      caption: 'Now use **k = 3**: grow the circle until it holds the three nearest points, and let them vote.',
      duration: 6000,
    },
    { caption: 'The circle now holds one B and two A points. The majority wins, so kNN predicts **A**. Same data, different k, different answer.', checkpoint: { prompt: 'The next two nearest points are both class A. What does k = 3 predict?', options: ['B, the nearest point wins', 'A, by 2 votes to 1', 'A tie'], answer: 1, explanation: 'Every neighbour gets one vote. Two A votes beat one B vote, so the prediction flips to A.', }, duration: 8500 },
    { caption: 'With **k = 5** the circle holds three A and two B points: still A. A larger k averages over a wider area, so one odd point matters less.', duration: 8500 },
    { caption: 'Push k to all 12 points and the vote is always 7 to 5 for A, wherever the new point is. The model just predicts the most common class: it **underfits**.', duration: 9000 },
    { caption: 'So k trades noise against blur. Small k overfits, large k underfits; choose k by its score on validation data. Scale the features first, and remember every prediction compares against all stored points.', duration: 10000 },
    { caption: 'Interview answer: kNN stores the training data and predicts from the k closest points, a majority vote for classification or an average for regression. Small k overfits, large k underfits; pick k by validation.', duration: 9500 },
  ],
  Scene,
});
