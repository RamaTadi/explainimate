'use client';
import { Arrow, Box, Label, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   unclustered points muted · group 1 info · group 2 warning · group 3 success
 *   centroids are squares in their group's tone · the straight border muted, dashed
 *   wrongly grabbed points glow danger · the fix success
 * All results computed in Python (k-means, best of every start unless stated).
 */

type P = readonly [number, number];
const G: readonly Tone[] = ['info', 'warning', 'success'];

// two interlocking crescents, 9 points each; k-means (k = 2) splits them left / right
const MOONS: readonly P[] = [
  [6.5, 3.2], [6.27, 4.35], [5.62, 5.32], [4.65, 5.97], [3.5, 6.2], [2.35, 5.97], [1.38, 5.32], [0.73, 4.35], [0.5, 3.2],
  [3.5, 5.0], [3.73, 3.85], [4.38, 2.88], [5.35, 2.23], [6.5, 2.0], [7.65, 2.23], [8.62, 2.88], [9.27, 3.85], [9.5, 5.0],
];
const MOON_KM = [1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1];
const MOON_C: readonly P[] = [[2.75, 4.75], [7.25, 3.45]];

// a big spread-out group (18 points) and a small tight one (5 points)
const UNEQ: readonly P[] = [
  [3.0, 4.5], [4.05, 4.83], [3.24, 5.57], [2.19, 5.25], [1.95, 4.17], [2.76, 3.43], [3.81, 3.75], [5.2, 5.18], [4.48, 6.26], [3.29, 6.78], [2.01, 6.58], [1.05, 5.72],
  [0.7, 4.47], [1.08, 3.23], [2.07, 2.39], [3.36, 2.23], [4.53, 2.78], [5.22, 3.88], [7.35, 4.5], [7.04, 4.93], [6.54, 4.76], [6.54, 4.24], [7.04, 4.07],
];
const UNEQ_KM = UNEQ.map((_, i) => (i >= 18 || [7, 8, 16, 17].includes(i) ? 1 : 0));
const UNEQ_C: readonly P[] = [[2.47, 4.49], [5.99, 4.51]];
const STOLEN = [7, 8, 16, 17];

// three blobs, two different starts
const BLOBS: readonly P[] = [
  [2, 7.5], [1.4, 6.6], [2.6, 6.4], [1.8, 8.3], [3.0, 7.6],
  [7.0, 8.0], [7.8, 7.2], [6.4, 7.0], [7.4, 8.6], [8.3, 8.0],
  [5.0, 2.4], [4.2, 1.6], [5.8, 1.8], [4.6, 3.2], [5.6, 3.0],
];
const GOOD = [0, 0, 0, 0, 0, 2, 2, 2, 2, 2, 1, 1, 1, 1, 1];
const GOOD_C: readonly P[] = [[2.16, 7.28], [5.04, 2.4], [7.38, 7.76]];
const BAD = [0, 1, 1, 0, 0, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2];
const BAD_C: readonly P[] = [[2.27, 7.8], [2.0, 6.5], [6.21, 5.08]];

// straight border: perpendicular bisector of two centroids, clipped to a length
function border(a: P, b: P, half: number): [P, P] {
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const n = Math.hypot(dx, dy);
  const px = -dy / n, py = dx / n;
  return [[mx - px * half, my - py * half], [mx + px * half, my + py * half]];
}

const PX = 700;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const moons = s <= 2;
  const uneq = s === 3 || s === 4;
  const starts = s === 5 || s === 6;

  // moon frame
  const mx = (x: number) => 60 + x * 58;
  const my = (y: number) => 700 - y * 62;
  // unequal frame
  const ux = (x: number) => 60 + x * 72;
  const uy = (y: number) => 720 - y * 72;
  // start frames (two mini plots)
  const bx = (o: number) => (x: number) => o + x * 30;
  const by = (y: number) => 640 - y * 36;

  const mb = border(MOON_C[0]!, MOON_C[1]!, 2.6);
  const ub = border(UNEQ_C[0]!, UNEQ_C[1]!, 2.6);

  const mini = (o: number, assign: readonly number[], cents: readonly P[], title: string, score: string, bad: boolean) => (
    <>
      <Label x={o + 125} y={250} size="sm" weight={650} tone={bad ? 'danger' : 'success'}>{title}</Label>
      {BLOBS.map(([x, y], i) => (
        <Box key={`${o}-${i}`} x={bx(o)(x)} y={by(y)} w={16} h={16} radius={8} fill="solid" tone={G[assign[i]!]} delay={0.2 + i * 0.03} />
      ))}
      {cents.map(([x, y], k) => (
        <Box key={`${o}-c${k}`} x={bx(o)(x)} y={by(y)} w={24} h={24} radius={4} fill="solid" tone={G[k]} label="+" labelSize="sm" glow={bad && k < 2} glowTone="danger" delay={0.8} />
      ))}
      <Label x={o + 125} y={640} size="sm" mono tone={bad ? 'danger' : 'success'} delay={1}>{`score ${score}`}</Label>
    </>
  );

  return (
    <>
      <SceneTitle sub="straight borders, round-blob assumption, lucky starts">When k-means fails</SceneTitle>

      {/* crescents */}
      <Place show={moons}>
        {MOONS.map(([x, y], i) => (
          <Box key={`m${i}`} x={mx(x)} y={my(y)} w={20} h={20} radius={10} fill="solid" tone={s === 0 ? 'muted' : G[MOON_KM[i]!]} glow={s === 2 && (i === 1 || i === 10)} glowTone="danger" delay={s === 1 ? 0.8 + i * 0.03 : 0} />
        ))}
        {MOON_C.map(([x, y], k) => (
          <Box key={`mc${k}`} x={mx(x)} y={my(y)} w={30} h={30} radius={5} fill="solid" tone={G[k]} label="+" labelSize="sm" show={s >= 1} from="scale" delay={0.4} />
        ))}
        <Arrow from={[mx(mb[0][0]), my(mb[0][1])]} to={[mx(mb[1][0]), my(mb[1][1])]} head="none" dashed tone="muted" show={s >= 1} delay={1.2} draw />
      </Place>

      {/* unequal sizes */}
      <Place show={uneq}>
        {UNEQ.map(([x, y], i) => (
          <Box key={`u${i}`} x={ux(x)} y={uy(y)} w={20} h={20} radius={10} fill="solid" tone={G[UNEQ_KM[i]!]} glow={s === 4 && STOLEN.includes(i)} glowTone="danger" delay={0.1 + i * 0.02} />
        ))}
        {UNEQ_C.map(([x, y], k) => (
          <Box key={`uc${k}`} x={ux(x)} y={uy(y)} w={30} h={30} radius={5} fill="solid" tone={G[k]} label="+" labelSize="sm" delay={0.5} />
        ))}
        <Arrow from={[ux(ub[0][0]), uy(ub[0][1])]} to={[ux(ub[1][0]), uy(ub[1][1])]} head="none" dashed tone="muted" delay={0.9} draw />
      </Place>

      {/* two starts */}
      <Place show={starts}>
        {mini(60, GOOD, GOOD_C, 'start A: spread out', '11.7', false)}
        {mini(360, BAD, BAD_C, 'start B: bunched', '95.1', true)}
      </Place>

      {/* right-hand notes */}
      <Place show={!card}>
        <Label x={PX} y={260} anchor="start" size="sm" wrap={280} show={s === 0}>Two crescents. Your eye sees two groups.</Label>
        <Label x={PX} y={260} anchor="start" size="sm" wrap={280} show={s === 1} delay={1.4}>k-means cuts straight across both.</Label>
        <Label x={PX} y={260} anchor="start" size="sm" wrap={280} show={s === 2}>Each point joins its nearest centre, so the border is a straight line halfway between them.</Label>
        <Label x={PX} y={260} anchor="start" size="sm" wrap={280} show={s === 3}>One big spread-out group, one small tight group.</Label>
        <Label x={PX} y={260} anchor="start" size="sm" wrap={280} tone="danger" show={s === 4}>The halfway border falls inside the big group. The small group steals 4 of its points.</Label>
        <Label x={PX} y={260} anchor="start" size="sm" wrap={280} show={s === 5}>Same data, same k = 3, two different starting positions.</Label>
        <Label x={PX} y={260} anchor="start" size="sm" wrap={280} tone="success" show={s === 6}>Fix: run many random starts and keep the lowest score.</Label>
        <Label x={PX} y={420} anchor="start" size="sm" wrap={280} tone="muted" show={s === 6} delay={0.6}>k-means++ also helps: it spreads the first centres far apart.</Label>
      </Place>

      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={820} h={340} tone="ink" fill="surface" />
        <Label x={130} y={295} anchor="start" size="md" weight={650}>k-means assumes round blobs of similar size</Label>
        <Label x={130} y={360} anchor="start" size="sm" wrap={740}>many random starts (k-means++), keep the lowest score</Label>
        <Label x={130} y={420} anchor="start" size="sm" wrap={740}>scale features so no unit dominates the distance</Label>
        <Label x={130} y={480} anchor="start" size="sm" wrap={740}>odd shapes, uneven density or noise: use DBSCAN</Label>
        <Label x={130} y={545} anchor="start" size="sm" wrap={740} tone="muted">outliers drag centres, so check for them first</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Straight borders, lucky starts',
  steps: [
    { caption: 'Two interlocking crescents. Anyone looking at them sees two groups. Run **k-means** with k = 2 and see what it finds.', duration: 7000 },
    {
      caption: 'k-means cuts **straight across** both crescents. Each group gets half of one crescent and half of the other.',
      checkpoint: {
        prompt: 'k-means with k = 2 on two interlocking crescents. What will it find?',
        options: ['The two crescents', 'A straight cut that mixes both crescents', 'One group with everything'],
        answer: 1,
        explanation: 'k-means can only separate groups with a straight border between two centres, and no straight line separates these crescents.',
      },
      duration: 8000,
    },
    { caption: 'Why: every point joins its **nearest centroid**, so the border between two groups is always a straight line exactly halfway between the centroids. k-means silently assumes **round blobs**.', duration: 10000 },
    { caption: 'Second case: a big, spread-out group next to a small, tight group.', duration: 5500 },
    { caption: 'The halfway border sits **inside** the big group, so the small group steals four of its edge points. k-means also assumes groups of **similar size**.', duration: 9000 },
    { caption: 'Third case: three clear blobs, k = 3, two different random starts. Start A spreads the centroids out. Start B puts two centroids in the same blob.', duration: 9500 },
    { caption: 'Start B gets **stuck**: k-means only improves its current answer, so it ends with a split blob and two merged ones, score 95.1 against 11.7. The fix: **run many random starts** and keep the lowest score.', duration: 11000 },
    { caption: 'In practice: use many starts with **k-means++**, scale the features, check for outliers, and switch to a density-based method like DBSCAN for odd shapes or uneven density.', duration: 9500 },
    { caption: 'Interview answer: k-means draws straight borders halfway between centroids, so it assumes round, similar-sized clusters, and a bad start can trap it; run many starts with k-means++ and keep the lowest score.', duration: 9500 },
  ],
  Scene,
});
