'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, Sweep, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   data points ink · the centre (mean) muted · the candidate axis and projections accent
 *   PC1 accent once found · PC2 info · the dropped wobble danger
 * Numbers computed in Python: PC1 lies at 30 degrees, variance 4.84 of a total 5.15 (94%); PC2 0.30 (6%).
 */

const PTS: readonly [number, number][] = [
  [5.87, 3.66], [6.52, 4.53], [5.07, 3.2], [2.82, 2.98], [4.38, 3.2], [2.37, 3.08], [5.39, 4.89], [9.13, 6.99], [4.67, 2.44],
  [3.68, 3.3], [6.67, 5.55], [6.25, 5.4], [6.05, 4.05], [2.78, 2.78], [5.5, 4.11], [7.5, 5.5], [1.12, 2.88], [4.23, 3.44],
];
const MEAN: readonly [number, number] = [5.0, 4.0];
const TOTAL = 5.15;

const U = 60;
const sx = (x: number) => 60 + x * U;
const sy = (y: number) => 760 - y * U;
const unit = (deg: number) => [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)] as const;
const along = (p: readonly [number, number], u: readonly [number, number]) => (p[0] - MEAN[0]) * u[0] + (p[1] - MEAN[1]) * u[1];
const proj = (p: readonly [number, number], u: readonly [number, number]) => {
  const t = along(p, u);
  return [MEAN[0] + t * u[0], MEAN[1] + t * u[1]] as const;
};
const variance = (u: readonly [number, number]) => PTS.reduce((a, p) => a + along(p, u) ** 2, 0) / PTS.length;
const axisEnds = (deg: number, len: number) => {
  const u = unit(deg);
  return [[sx(MEAN[0] - len * u[0]), sy(MEAN[1] - len * u[1])], [sx(MEAN[0] + len * u[0]), sy(MEAN[1] + len * u[1])]] as const;
};

const ANGLES: Record<number, number[]> = { 2: [110], 3: [110, 30], 4: [30] };
const PX = 690;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const flat = s >= 6;
  const pc1 = unit(30);
  const pc2 = axisEnds(120, 1.6);

  return (
    <>
      <SceneTitle sub="new axes along the directions of greatest spread">PCA: principal component analysis</SceneTitle>

      <Place opacity={card ? 0.15 : 1}>
        <Label x={340} y={740} size="sm" tone="faint">feature 1</Label>
        <Label x={40} y={300} anchor="start" size="sm" tone="faint">feature 2</Label>

        <Sweep values={s >= 2 ? c.pick(ANGLES) : [110]} duration={3.2} delay={0.4} ease="inOut" show={s >= 2}>
          {(deg) => {
            const u = unit(deg);
            const ends = axisEnds(deg, Math.min(5.2, 3.3 / Math.abs(u[1])));
            const v = variance(u);
            const found = s >= 4;
            return (
              <>
                <Arrow from={ends[0]} to={ends[1]} head="none" tone="accent" width="bold" />
                {s <= 4 &&
                  PTS.map((p, i) => {
                    const q = proj(p, u);
                    return <Arrow key={`c${i}`} from={[sx(p[0]), sy(p[1])]} to={[sx(q[0]), sy(q[1])]} head="none" tone="faint" dashed width="hair" />;
                  })}
                {!flat &&
                  PTS.map((p, i) => {
                    const q = proj(p, u);
                    return <Box key={`q${i}`} x={sx(q[0])} y={sy(q[1])} w={12} h={12} radius={6} fill="solid" tone="accent" />;
                  })}
                <Label x={ends[1][0] - 6} y={ends[1][1] + 40} anchor="end" size="sm" weight={650} tone="accent" show={found}>PC1</Label>
                <Place show={!card}>
                  <Label x={PX} y={360} anchor="start" size="sm" tone="muted">spread along this line</Label>
                  <Label x={PX} y={410} anchor="start" size="lg" mono tone="accent">{`${v.toFixed(2)} of ${TOTAL.toFixed(2)}`}</Label>
                  <Meter x={PX} y={460} w={280} value={v / TOTAL} tone="accent" duration={0.01} />
                  <Label x={PX} y={510} anchor="start" size="sm" mono tone={found ? 'accent' : 'muted'}>{`${Math.round((100 * v) / TOTAL)}% of the variance`}</Label>
                </Place>
              </>
            );
          }}
        </Sweep>

        {/* PC2 */}
        <Arrow from={pc2[0]} to={pc2[1]} head="none" tone="info" width="bold" show={s === 5 || s === 6} draw />
        <Label x={pc2[1][0] - 14} y={pc2[1][1] - 20} anchor="end" size="sm" weight={650} tone="info" show={s === 5 || s === 6}>PC2</Label>

        {PTS.map((p, i) => {
          const q = proj(p, pc1);
          const at = flat ? q : p;
          return <Box key={i} x={sx(at[0])} y={sy(at[1])} w={20} h={20} radius={10} fill="solid" tone={flat ? 'accent' : 'ink'} delay={flat ? 0.3 + i * 0.04 : 0} />;
        })}
        <Box x={sx(MEAN[0])} y={sy(MEAN[1])} w={26} h={26} radius={4} fill="surface" tone="muted" label="+" labelSize="sm" show={s >= 1} from="scale" />
      </Place>

      <Place show={!card}>
        <Label x={PX} y={230} anchor="start" size="sm" wrap={290} show={s === 0}>Two features that move together: a tilted, stretched cloud.</Label>
        <Label x={PX} y={230} anchor="start" size="sm" wrap={290} show={s === 1}>Centre: the average point. Measure everything from here.</Label>
        <Label x={PX} y={230} anchor="start" size="sm" wrap={290} show={s === 2 || s === 3}>Drop each point onto the line and measure the spread.</Label>
        <Label x={PX} y={230} anchor="start" size="sm" wrap={290} tone="accent" show={s === 4}>Widest spread: the first principal component.</Label>
        <Label x={PX} y={230} anchor="start" size="sm" wrap={290} tone="info" show={s === 5}>PC2: perpendicular, the leftover spread, 6%.</Label>
        <Label x={PX} y={230} anchor="start" size="sm" wrap={290} show={s === 6}>Keep only PC1: each point is now one number.</Label>
      </Place>

      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={820} h={340} tone="ink" fill="surface" />
        <Label x={130} y={295} anchor="start" size="md" weight={650}>Why and how to use PCA</Label>
        <Label x={130} y={355} anchor="start" size="sm" wrap={740} tone="success">fewer features: faster, less noise, plots in 2D</Label>
        <Label x={130} y={410} anchor="start" size="sm" wrap={740} tone="success">keep components until most variance is explained</Label>
        <Label x={130} y={470} anchor="start" size="sm" wrap={740} tone="warning">scale features first: PCA chases variance</Label>
        <Label x={130} y={525} anchor="start" size="sm" wrap={740} tone="warning">new features are mixtures: harder to explain</Label>
        <Label x={130} y={580} anchor="start" size="sm" wrap={740} tone="muted">straight-line directions only; ignores labels</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Find the widest spread',
  steps: [
    { caption: 'Two features that move together, like floor area and number of rooms. The points form a tilted, stretched cloud. Could one number per point describe it almost as well as two?', duration: 9000 },
    { caption: '**PCA** (principal component analysis) starts by **centring** the data: measure every point from the average point, marked with a plus.', duration: 7500 },
    { caption: 'Try a line through the centre. Drop every point straight onto it and measure how spread out the dropped points are: their **variance**. Across the cloud, the spread is tiny: 0.44 of a total 5.15.', duration: 11000 },
    {
      caption: 'Rotate the line. The spread grows as the line turns towards the cloud\'s long side, and peaks at **4.84**.',
      checkpoint: {
        prompt: 'As the line rotates, which direction will give the dropped points the biggest spread?',
        options: ['Across the cloud, its short side', 'Along the cloud, its long side', 'Every direction gives the same spread'],
        answer: 1,
        explanation: 'The points are stretched along the long side, so dropping them onto a line in that direction keeps them far apart.',
      },
      duration: 9000,
    },
    { caption: 'That direction is the **first principal component**, PC1. It keeps 4.84 of 5.15, so it **explains 94%** of the variance. That share is its **explained variance**.', duration: 10000 },
    { caption: '**PC2** is perpendicular to PC1 and captures the spread that is left: the small sideways wobble, 6%. With more features, more components follow, each perpendicular to the ones before.', duration: 10000 },
    { caption: 'Now keep only PC1. Every point slides onto the line and is described by **one number** instead of two, while 94% of the variance survives.', duration: 9000 },
    { caption: 'PCA gives fewer features: faster models, less noise, 2D plots. Scale features first, since PCA chases variance. The new features are mixtures, so they are harder to explain, and PCA ignores the labels.', duration: 11000 },
    { caption: 'Interview answer: PCA finds perpendicular directions ordered by how much variance they capture. Keep the first few components that explain most of the variance; scale features first.', duration: 8500 },
  ],
  Scene,
});
