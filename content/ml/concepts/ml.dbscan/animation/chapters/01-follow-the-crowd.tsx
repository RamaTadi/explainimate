'use client';
import { Arrow, Box, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   unexamined points muted · the eps circle accent · core points solid, border points soft
 *   cluster 1 (crescent) info · cluster 2 (blob) success · noise danger
 * Core / border / noise computed in Python (eps = 0.95, minPts = 3).
 */

type Kind = 'core' | 'border' | 'noise';
const PTS: readonly { x: number; y: number; kind: Kind; cl: number }[] = [
  [5.92, 4.18, 'border', 0], [5.55, 4.72, 'core', 0], [5.06, 5.15, 'core', 0], [4.48, 5.45, 'core', 0], [3.84, 5.59, 'core', 0], [3.19, 5.57, 'core', 0],
  [2.57, 5.39, 'core', 0], [2.01, 5.05, 'core', 0], [1.55, 4.59, 'core', 0], [1.21, 4.03, 'core', 0], [1.03, 3.41, 'border', 0],
  [7.4, 3.0, 'core', 1], [7.9, 3.4, 'core', 1], [7.0, 3.5, 'core', 1], [7.6, 2.5, 'core', 1], [8.1, 2.8, 'core', 1], [7.3, 3.9, 'core', 1], [8.4, 3.6, 'core', 1],
  [8.9, 4.2, 'border', 1], [5.6, 1.2, 'noise', -1], [9.3, 6.4, 'noise', -1], [1.4, 1.3, 'noise', -1],
].map(([x, y, kind, cl]) => ({ x: x as number, y: y as number, kind: kind as Kind, cl: cl as number }));

const EPS = 0.95;
const CL: readonly Tone[] = ['info', 'success'];
const U = 58;
const sx = (x: number) => 50 + x * U;
const sy = (y: number) => 700 - y * U;
const dist = (a: number, b: number) => Math.hypot(PTS[a]!.x - PTS[b]!.x, PTS[a]!.y - PTS[b]!.y);
const inCircle = (c: number) => PTS.map((_, i) => i).filter((i) => dist(c, i) <= EPS);

// links between core points that are within eps: the chain that grows a cluster
const LINKS: [number, number][] = [];
PTS.forEach((p, i) => PTS.forEach((q, j) => { if (i < j && p.kind === 'core' && dist(i, j) <= EPS) LINKS.push([i, j]); }));

// step -> the point whose eps circle is examined
const FOCUS: Record<number, number> = { 1: 12, 2: 18, 3: 19 };
const VERDICT: Record<number, [string, Tone]> = { 1: ['core: dense', 'ink'], 2: ['border: a core point is in reach', 'muted'], 3: ['noise: alone', 'danger'] };
const PX = 650;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const focus = FOCUS[s];
  const inside = focus !== undefined ? inCircle(focus) : [];
  const classified = s >= 4;
  const grown = s >= 5;
  const card = s >= 7;

  const toneOf = (i: number): Tone => {
    const p = PTS[i]!;
    if (!classified) return 'muted';
    if (p.kind === 'noise') return 'danger';
    return grown ? CL[p.cl]! : p.kind === 'core' ? 'ink' : 'muted';
  };

  return (
    <>
      <SceneTitle sub="clusters are crowded regions; lonely points are noise">DBSCAN: density-based clustering</SceneTitle>

      <Place opacity={card ? 0.15 : 1}>
        {/* chain of core-to-core links */}
        {LINKS.map(([a, b], n) => (
          <Arrow key={`k${a}-${b}`} from={[sx(PTS[a]!.x), sy(PTS[a]!.y)]} to={[sx(PTS[b]!.x), sy(PTS[b]!.y)]} head="none" tone={CL[PTS[a]!.cl]} width="base" show={grown} delay={0.2 + n * 0.12} draw />
        ))}

        {focus !== undefined && (
          <Box key="eps" x={sx(PTS[focus]!.x)} y={sy(PTS[focus]!.y)} w={2 * EPS * U} h={2 * EPS * U} radius={1000} tone="accent" fill="soft" dashed from="scale" />
        )}

        {PTS.map((p, i) => {
          const hit = inside.includes(i);
          const soft = classified && p.kind === 'border';
          return <Box key={i} x={sx(p.x)} y={sy(p.y)} w={22} h={22} radius={11} fill={soft ? 'soft' : 'solid'} tone={hit ? 'accent' : toneOf(i)} glow={hit} delay={classified && !grown ? i * 0.03 : grown ? 0.4 + i * 0.05 : 0.4} />;
        })}
        {[19, 20, 21].map((i) => (
          <Label key={`n${i}`} x={sx(PTS[i]!.x)} y={sy(PTS[i]!.y) + 36} size="sm" tone="danger" show={s >= 4}>noise</Label>
        ))}
      </Place>

      {/* right panel */}
      <Place show={!card}>
        <Box x={PX + 22} y={200} w={44} h={44} radius={1000} tone="accent" fill="soft" dashed />
        <Label x={PX + 60} y={200} anchor="start" size="sm" mono>eps = circle radius</Label>
        <Label x={PX} y={260} anchor="start" size="sm" mono>minPts = 3</Label>
        <Label x={PX} y={325} anchor="start" size="sm" tone="muted" wrap={320}>(points in the circle, itself included)</Label>
        {focus !== undefined && (
          <>
            <Label x={PX} y={400} anchor="start" size="lg" mono tone="accent" delay={0.6}>{`${inside.length} in circle`}</Label>
            <Label x={PX} y={460} anchor="start" size="sm" weight={650} wrap={320} tone={VERDICT[s]![1]} delay={1}>{VERDICT[s]![0]}</Label>
          </>
        )}
        <Label x={PX} y={400} anchor="start" size="sm" wrap={320} show={s === 0}>No k. Just two settings.</Label>
        <Place show={s === 4}>
          <Box x={PX + 12} y={400} w={22} h={22} radius={11} fill="solid" tone="ink" />
          <Label x={PX + 40} y={400} anchor="start" size="sm">core</Label>
          <Box x={PX + 12} y={450} w={22} h={22} radius={11} fill="soft" tone="muted" />
          <Label x={PX + 40} y={450} anchor="start" size="sm">border</Label>
          <Box x={PX + 12} y={500} w={22} h={22} radius={11} fill="solid" tone="danger" />
          <Label x={PX + 40} y={500} anchor="start" size="sm">noise</Label>
        </Place>
        <Label x={PX} y={420} anchor="start" size="sm" wrap={320} show={s === 5} delay={1.5}>Core points in reach of each other chain into one cluster.</Label>
        <Label x={PX} y={420} anchor="start" size="sm" wrap={320} tone="success" show={s === 6}>2 clusters, any shape, 3 noise points. Nobody chose k.</Label>
      </Place>

      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={820} h={340} tone="ink" fill="surface" />
        <Label x={130} y={295} anchor="start" size="md" weight={650}>vs k-means</Label>
        <Label x={130} y={350} anchor="start" size="sm" wrap={740} tone="success">no k; any shape; outliers become noise</Label>
        <Label x={130} y={420} anchor="start" size="md" weight={650}>limits</Label>
        <Label x={130} y={475} anchor="start" size="sm" wrap={740} tone="warning">eps and minPts must be tuned; results swing with eps</Label>
        <Label x={130} y={525} anchor="start" size="sm" wrap={740} tone="warning">one eps cannot fit clusters of very different density</Label>
        <Label x={130} y={575} anchor="start" size="sm" wrap={740} tone="muted">scale features first; struggles with many features</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Follow the crowd',
  steps: [
    { caption: 'A crescent, a blob and a few stray points. **DBSCAN** (density-based spatial clustering of applications with noise) treats a cluster as a **crowded region**. It needs two settings: a radius **eps** and a count **minPts**, here 3.', duration: 10500 },
    { caption: 'Draw the eps circle around a point in the blob and count: 7 points, itself included. That is at least minPts, so it is a **core point**: it sits somewhere dense.', duration: 9000 },
    { caption: 'At the blob\'s edge, the circle holds only 2 points: not dense. But a core point lies inside it, so this is a **border point**. It can join a cluster but not spread it.', duration: 9500 },
    {
      caption: 'This lonely point has only itself in its circle, and no core point within reach. It is **noise**: it belongs to no cluster.',
      checkpoint: {
        prompt: 'The circle around this lonely point holds only the point itself, and no core point is within eps. What does DBSCAN call it?',
        options: ['A core point', 'A border point', 'Noise'],
        answer: 2,
        explanation: 'It is not dense itself and no dense point can reach it, so it joins no cluster.',
      },
      duration: 8000,
    },
    { caption: 'Do this for every point: solid points are core, pale points are border, red points are noise.', duration: 7000 },
    { caption: 'Now grow clusters. Start at any core point; every core point within eps joins and passes the cluster on. The chain runs along the whole crescent, then stops where the crowd ends.', duration: 11000 },
    { caption: 'Result: two clusters, one curved and one round, plus three noise points. Nobody chose the number of clusters, and k-means would have cut the crescent with a straight line.', duration: 9500 },
    { caption: 'Trade-offs: eps and minPts must be tuned and the result can swing with eps; one eps cannot fit clusters of very different density; and since distances drive it, scale features first.', duration: 10000 },
    { caption: 'Interview answer: DBSCAN calls a point core if at least minPts points lie within eps, chains connected core points into clusters, and labels sparse points as noise. Any shape, no k, but sensitive to eps.', duration: 9500 },
  ],
  Scene,
});
