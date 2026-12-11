'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   points take their group's tone (one tone per group; new splits get a new tone)
 *   score curve and dots ink · the elbow accent · warnings warning
 * Scores computed in Python: best k-means result (every possible start tried) on these 15 points.
 */

const PTS: readonly [number, number][] = [
  [2, 7.5], [1.4, 6.6], [2.6, 6.4], [1.8, 8.3], [3.0, 7.6],
  [7.0, 8.0], [7.8, 7.2], [6.4, 7.0], [7.4, 8.6], [8.3, 8.0],
  [5.0, 2.4], [4.2, 1.6], [5.8, 1.8], [4.6, 3.2], [5.6, 3.0],
];
const SCORES: readonly [number, number][] = [[1, 168.0], [2, 80.4], [3, 11.7], [4, 9.6], [5, 7.7], [6, 6.0]];

const R = [5, 6, 7, 8, 9];
// group tone of every point for each k (stable colours: left blob info, bottom warning, right success)
function tones(k: number): Tone[] {
  const t: Tone[] = PTS.map(() => 'info');
  if (k >= 2) [10, 11, 12, 13, 14].forEach((i) => (t[i] = 'warning'));
  if (k >= 3) R.forEach((i) => (t[i] = 'success'));
  if (k >= 4) [1, 2].forEach((i) => (t[i] = 'danger'));
  if (k >= 5) t[7] = 'accent';
  if (k >= 6) t[11] = 'ink';
  return t;
}
const K: Record<number, number> = { 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 5: 6, 6: 3 };

const U = 48;
const sx = (x: number) => 60 + x * U;
const sy = (y: number) => 690 - y * U;
// chart frame
const CX = 580, CY = 250, CW = 360, CH = 320;
const cx = (k: number) => CX + ((k - 0.5) / 6) * CW;
const cy = (v: number) => CY + CH - (v / 200) * CH;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const k = c.pick(K);
  const shown = s >= 5 ? 6 : k;
  const t = tones(k);
  const card = s >= 7;
  const series = SCORES.slice(0, Math.max(1, shown));

  return (
    <>
      <SceneTitle sub="the score always falls; look for where it stops paying">Choosing k: the elbow</SceneTitle>

      <Place opacity={card ? 0.15 : 1}>
        {PTS.map(([x, y], i) => (
          <Box key={i} x={sx(x)} y={sy(y)} w={22} h={22} radius={11} fill="solid" tone={k === 0 ? 'muted' : t[i]} delay={0.1 + i * 0.03} />
        ))}
        <Label x={260} y={210} size="md" mono tone="ink" show={k > 0}>{`k = ${k}`}</Label>

        <LineChart x={CX} y={CY} w={CW} h={CH} xDomain={[0.5, 6.5]} yDomain={[0, 200]} series={[{ id: 'score', points: series, tone: 'muted' }]} yLabel="total squared distance" show={s >= 1} />
        {SCORES.map(([kk, v]) => (
          <Box key={`d${kk}`} x={cx(kk)} y={cy(v)} w={18} h={18} radius={9} fill="solid" tone={s >= 6 && kk === 3 ? 'accent' : 'ink'} glow={(kk === k && s < 5) || (s >= 6 && kk === 3)} show={s >= 1 && kk <= shown} delay={0.6} />
        ))}
        {SCORES.map(([kk, v]) => (
          <Label key={`v${kk}`} x={kk === 3 ? cx(kk) - 10 : cx(kk) + 14} y={cy(v) - 28} anchor={kk === 3 ? 'end' : 'start'} size="sm" mono tone="muted" show={s >= 1 && kk <= shown && (kk <= 3 || s === 4) && s < 6} delay={0.8}>{v.toFixed(1)}</Label>
        ))}
        {SCORES.map(([kk]) => (
          <Label key={`k${kk}`} x={cx(kk)} y={CY + CH + 34} size="sm" mono tone="faint" show={s >= 1}>{String(kk)}</Label>
        ))}
        <Label x={CX + CW} y={CY + CH + 74} anchor="end" size="sm" tone="faint" show={s >= 1}>number of groups k</Label>

        <Arrow from={[cx(3) + 120, cy(11.7) - 120]} to={[cx(3), cy(11.7)]} tone="accent" trim={[0, 18]} show={s === 6} delay={0.4} />
        <Label x={cx(3) + 120} y={cy(11.7) - 145} size="sm" tone="accent" weight={650} show={s === 6} delay={0.4}>the elbow: k = 3</Label>
      </Place>

      <Label x={260} y={700} size="sm" wrap={520} tone="muted" show={s === 0}>Any k gives an answer. Which k is right?</Label>
      <Label x={260} y={700} size="sm" wrap={520} tone="warning" show={s === 4} delay={1}>A real blob gets cut in two. Small gain.</Label>
      <Label x={260} y={700} size="sm" wrap={520} tone="warning" show={s === 5} delay={1}>More groups always lower the score.</Label>

      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={820} h={340} tone="ink" fill="surface" />
        <Label x={130} y={295} anchor="start" size="md" weight={650}>No clear elbow? Also check:</Label>
        <Label x={130} y={355} anchor="start" size="sm" wrap={740}>silhouette: is each point closer to its own group than to the next one?</Label>
        <Label x={130} y={415} anchor="start" size="sm" wrap={740}>stability: do the same groups come back on new samples?</Label>
        <Label x={130} y={475} anchor="start" size="sm" wrap={740}>usefulness: can the business act on this many groups?</Label>
        <Label x={130} y={545} anchor="start" size="sm" wrap={740} tone="warning">k-means always returns k groups, even when none are real.</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Find the elbow',
  steps: [
    { caption: 'k-means needs **k**, the number of groups, before it starts. Here are 15 points. Any k will produce an answer, so how do you pick one?', duration: 7500 },
    { caption: 'Try k = 1. Every point is in one group, far from the single centroid. The score, the **total squared distance** from each point to its centroid, is 168.', duration: 8500 },
    { caption: 'k = 2 splits off the bottom blob. The score halves to 80.4.', duration: 6000 },
    { caption: 'k = 3 gives each blob its own centroid. The score collapses to 11.7.', duration: 6500 },
    {
      caption: 'k = 4 has no fourth blob to find, so it cuts the left blob in two. The score only drops from 11.7 to **9.6**.',
      checkpoint: {
        prompt: 'There are only three real blobs. Going from k = 3 to k = 4, will the score drop a lot or a little?',
        options: ['A lot, like before', 'A little', 'It goes up'],
        answer: 1,
        explanation: 'The fourth centroid can only split a blob that was already tight, so the points get only slightly closer to their centres.',
      },
      duration: 8500,
    },
    { caption: 'Keep going: 7.7, then 6.0. The score **always** falls as k grows, and with one centroid per point it reaches zero. So the lowest score is never the answer.', duration: 9000 },
    { caption: 'Look at the shape instead. Steep drops while each group captures a real blob, then a flat tail. The bend, the **elbow**, marks where extra groups stop paying: k = 3.', duration: 9500 },
    { caption: 'Real curves are often smooth with no clear elbow. Then also check the **silhouette** score, stability on new samples, and whether the business can use that many groups. k-means will hand you k groups even if none are real.', duration: 11000 },
    { caption: 'Interview answer: the k-means score always drops as k grows, so plot it against k and pick the elbow where extra clusters stop paying off; confirm with silhouette, stability and usefulness.', duration: 9000 },
  ],
  Scene,
});
