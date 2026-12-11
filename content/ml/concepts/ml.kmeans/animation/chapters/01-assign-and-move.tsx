'use client';
import { Arrow, Box, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   unassigned points muted · cluster 1 info · cluster 2 warning · cluster 3 success
 *   centroids are squares in their cluster's tone · the score readout accent
 * Numbers computed in Python (k-means by hand on these 15 points, k = 3).
 */

const PTS: readonly [number, number][] = [
  [2, 7.5], [1.4, 6.6], [2.6, 6.4], [1.8, 8.3], [3.0, 7.6],
  [7.0, 8.0], [7.8, 7.2], [6.4, 7.0], [7.4, 8.6], [8.3, 8.0],
  [5.0, 2.4], [4.2, 1.6], [5.8, 1.8], [4.6, 3.2], [5.6, 3.0],
];
const TONES: readonly Tone[] = ['info', 'warning', 'success'];

// centroids per step (data units) and assignment per step (-1 = none yet)
const CENT: Record<number, readonly (readonly [number, number])[]> = {
  1: [[1.4, 6.6], [2.6, 6.4], [7.8, 7.2]],
  3: [[1.73, 7.47], [4.4, 3.71], [7.38, 7.76]],
  5: [[2.16, 7.28], [5.04, 2.4], [7.38, 7.76]],
};
const FINAL = [0, 0, 0, 0, 0, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1];
const NONE = PTS.map(() => -1);
const ASSIGN: Record<number, readonly number[]> = { 0: NONE, 2: [0, 0, 1, 0, 1, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1], 4: FINAL };
const SCORE: Record<number, string> = { 0: '', 2: '125.7', 4: '23.5', 6: '11.7' };
const ROUND: Record<number, string> = { 0: '', 2: 'round 1', 4: 'round 2', 6: 'round 3' };

const U = 54;
const sx = (x: number) => 70 + x * U;
const sy = (y: number) => 720 - y * U;
const PX = 660;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cents = s >= 1 ? c.pick(CENT) : null;
  const assign = c.pick(ASSIGN);
  const card = s >= 8;
  const assigning = s === 2 || s === 4 || s === 6;
  const moving = s === 3 || s === 5;
  const prev = s === 3 ? CENT[1] : s === 5 ? CENT[3] : null;

  return (
    <>
      <SceneTitle sub="assign to the nearest centre, move the centre, repeat">k-means clustering</SceneTitle>

      <Place opacity={card ? 0.15 : 1}>
        {/* distance lines on assign steps: each point to its nearest centroid */}
        {cents &&
          PTS.map(([x, y], i) => {
            const k = assign[i]!;
            const ct = k >= 0 ? cents[k]! : null;
            return ct ? (
              <Arrow key={`l${i}`} from={[sx(x), sy(y)]} to={[sx(ct[0]), sy(ct[1])]} tone={TONES[k]} head="none" dashed width="hair" trim={[12, 18]} show={assigning} delay={0.2 + i * 0.04} />
            ) : null;
          })}

        {PTS.map(([x, y], i) => {
          const k = assign[i]!;
          const switched = s === 4 && (i === 2 || i === 4);
          return <Box key={i} x={sx(x)} y={sy(y)} w={22} h={22} radius={11} fill="solid" tone={k >= 0 ? TONES[k] : 'muted'} glow={switched} glowTone="info" delay={assigning ? 0.6 + i * 0.04 : 0} />;
        })}

        {/* trail from the old to the new centroid position */}
        {prev &&
          cents &&
          prev.map((p, k) => (
            <Arrow key={`t${k}`} from={[sx(p[0]), sy(p[1])]} to={[sx(cents[k]![0]), sy(cents[k]![1])]} tone={TONES[k]} dashed width="hair" trim={[6, 22]} show={Math.hypot(p[0] - cents[k]![0], p[1] - cents[k]![1]) > 0.2} delay={0.9} />
          ))}

        {cents &&
          cents.map((p, k) => (
            <Box key={`c${k}`} x={sx(p[0])} y={sy(p[1])} w={36} h={36} radius={5} fill="solid" tone={TONES[k]} label="+" labelSize="md" glow={moving || s === 1} glowTone={TONES[k]} from="scale" delay={k * 0.15} />
          ))}
      </Place>

      {/* right panel */}
      <Place show={!card}>
        <Label x={PX} y={190} anchor="start" size="md" mono tone="accent" show={s >= 1}>k = 3</Label>
        <Box x={PX + 18} y={250} w={30} h={30} radius={5} fill="solid" tone="muted" show={s >= 1} />
        <Label x={PX + 46} y={250} anchor="start" size="sm" show={s >= 1}>centroid (centre)</Label>
        <Label x={PX} y={330} anchor="start" size="sm" tone="muted" show={s >= 2}>{c.pick(ROUND)}</Label>
        <Label x={PX} y={375} anchor="start" size="sm" tone="muted" show={s >= 2}>total squared distance</Label>
        <Label x={PX} y={425} anchor="start" size="lg" mono tone="accent" show={s >= 2}>{c.pick(SCORE)}</Label>
        <Label x={PX} y={520} anchor="start" size="sm" wrap={320} show={s === 0}>15 points, no labels. Which ones belong together?</Label>
        <Label x={PX} y={520} anchor="start" size="sm" wrap={320} tone="muted" show={s === 1}>Start: 3 centroids on random points.</Label>
        <Label x={PX} y={520} anchor="start" size="sm" wrap={320} show={assigning && s < 6} delay={1}>Assign: each point joins its nearest centroid.</Label>
        <Label x={PX} y={520} anchor="start" size="sm" wrap={320} show={moving} delay={0.8}>Update: each centroid moves to the average of its points.</Label>
        <Label x={PX} y={520} anchor="start" size="sm" wrap={320} tone="success" weight={650} show={s >= 6 && s < 8} delay={1.2}>Nobody switched: converged.</Label>
        <Label x={PX} y={630} anchor="start" size="sm" wrap={320} tone="muted" show={s === 7}>Every round can only lower this score, so the loop always stops.</Label>
      </Place>

      {/* step 8: k-means vs kNN */}
      <Place show={card} delay={0.2}>
        <Box x={500} y={430} w={840} h={360} tone="ink" fill="surface" />
        <Label x={120} y={300} anchor="start" size="md" weight={650} tone="accent">k-means</Label>
        <Label x={120} y={350} anchor="start" size="sm" wrap={360}>unsupervised: no labels</Label>
        <Label x={120} y={400} anchor="start" size="sm" wrap={360}>k = number of groups</Label>
        <Label x={120} y={450} anchor="start" size="sm" wrap={400}>output: a group for every point</Label>
        <Label x={540} y={300} anchor="start" size="md" weight={650} tone="muted">kNN</Label>
        <Label x={540} y={350} anchor="start" size="sm" wrap={360}>supervised: labelled data</Label>
        <Label x={540} y={400} anchor="start" size="sm" wrap={360}>k = neighbours that vote</Label>
        <Label x={540} y={450} anchor="start" size="sm" wrap={400}>output: a predicted label</Label>
        <Label x={500} y={550} size="sm" tone="muted" wrap={760}>For k-means: you choose k, and scale features first.</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Assign and move',
  steps: [
    { caption: 'Fifteen customers, each a point with two features. There are no labels. **k-means** splits points like these into **k** groups of nearby points; here we ask for k = 3.', duration: 8500 },
    { caption: 'Start by dropping 3 **centroids**, the centres of the groups, on randomly chosen points. This start is deliberately bad: two centroids landed in the same corner.', duration: 8000 },
    { caption: '**Assign**: every point joins the group of its nearest centroid. Two top-left points sit closer to the orange centroid, so they go orange.', duration: 8500 },
    { caption: '**Update**: each centroid moves to the average position of its points. The orange centroid is pulled down towards the bottom group.', duration: 8000 },
    {
      caption: 'Assign again. The two top-left points are now nearer the blue centroid, so they **switch** to blue. The score drops from 125.7 to 23.5.',
      checkpoint: {
        prompt: 'The orange centroid has moved down. The two orange points at the top left are now closer to the blue centroid. What happens in the next assign step?',
        options: ['They stay orange: points never change group', 'They switch to blue', 'The orange centroid jumps back'],
        answer: 1,
        explanation: 'Every assign step starts fresh: each point joins whichever centroid is nearest right now.',
      },
      duration: 9000,
    },
    { caption: 'Update again. Each centroid settles in the middle of its group.', duration: 6000 },
    { caption: 'Assign once more: **no point switches**. The centroids would not move, so k-means has **converged** and stops.', duration: 8000 },
    { caption: 'The score is the **total squared distance** from each point to its centroid. Assigning and averaging can only lower it, so the loop always ends, though a different start could end somewhere else.', duration: 10000 },
    { caption: 'Do not confuse it with **kNN**. k-means is unsupervised and k counts groups; kNN is supervised and k counts labelled neighbours that vote on a prediction.', duration: 9000 },
    { caption: 'Interview answer: k-means places k centroids, assigns each point to the nearest, moves each centroid to the mean of its points, and repeats until nothing changes, minimising total squared distance.', duration: 9500 },
  ],
  Scene,
});
