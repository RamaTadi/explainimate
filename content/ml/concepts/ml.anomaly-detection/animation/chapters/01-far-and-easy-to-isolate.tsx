'use client';
import { Arrow, Box, Label, LineChart, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   normal data ink / muted · the anomaly and the flag zone danger · random cuts accent
 *   the point being isolated glows in its own tone · the crowd point info
 * Illustrative payments (mean 50, standard deviation 15). Isolation cuts checked in Python;
 * averages (1.7 vs 6.2 cuts) from 5,000 random isolation trees on these 15 points.
 */

// ---- part 1: z-score on payment amounts ----
const MEAN = 50, SD = 15;
const CX = 90, CY = 260, CW = 820, CH = 260;
const ax = (v: number) => CX + (v / 140) * CW;
const pdf = (v: number) => Math.exp(-0.5 * ((v - MEAN) / SD) ** 2);
const CURVE = Array.from({ length: 71 }, (_, i) => [i * 2, pdf(i * 2)] as const);
const PAY = [29, 38, 45, 48, 52, 55, 61, 65, 70, 128];

// ---- part 2: isolation forest ----
const PTS: readonly [number, number][] = [
  [3.0, 3.2], [3.6, 3.9], [2.6, 4.1], [4.2, 3.1], [3.3, 4.6], [4.0, 4.4], [2.4, 3.0], [3.8, 2.5], [4.6, 3.8], [2.9, 2.4],
  [3.4, 3.5], [4.4, 4.9], [2.2, 3.7], [3.1, 5.1], [8.4, 7.4],
];
const OUT = 14, MID = 10;
const sx = (x: number) => 110 + x * 62;
const sy = (y: number) => 730 - y * 62;
const F = { x0: 1.8, x1: 9.0, y0: 1.8, y1: 8.0 };
type Cut = { v: boolean; at: number; from: number; to: number };
// cuts (v = vertical line at x = at, spanning y from..to) and the target's cell after each cut
const OUT_CUTS: Cut[] = [{ v: true, at: 4.2, from: F.y0, to: F.y1 }, { v: false, at: 6.1, from: 4.2, to: F.x1 }];
const MID_CUTS: Cut[] = [
  { v: true, at: 5.5, from: F.y0, to: F.y1 }, { v: false, at: 4.3, from: F.x0, to: 5.5 }, { v: true, at: 2.8, from: F.y0, to: 4.3 },
  { v: false, at: 2.8, from: 2.8, to: 5.5 }, { v: true, at: 3.9, from: 2.8, to: 4.3 }, { v: false, at: 3.7, from: 2.8, to: 3.9 }, { v: true, at: 3.2, from: 2.8, to: 3.7 },
];
const MID_CELL = [3.2, 3.9, 2.8, 3.7];
const OUT_CELL = [4.2, F.x1, 6.1, F.y1];

function cutLine(k: Cut) {
  return k.v ? ([[sx(k.at), sy(k.from)], [sx(k.at), sy(k.to)]] as const) : ([[sx(k.from), sy(k.at)], [sx(k.to), sy(k.at)]] as const);
}

const PX = 720;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const zpart = s <= 3;
  const iso = s >= 4 && s <= 6;
  const card = s >= 7;
  const cuts = s === 4 ? OUT_CUTS : s === 5 ? MID_CUTS : [];
  const cell = s === 4 ? OUT_CELL : s === 5 ? MID_CELL : null;
  const target = s === 4 ? OUT : s === 5 ? MID : -1;

  return (
    <>
      <SceneTitle sub="learn what normal looks like, flag what does not fit">Anomaly detection</SceneTitle>

      {/* part 1: bell curve and z-score */}
      <Place show={zpart}>
        <Box x={(ax(95) + ax(140)) / 2} y={CY + CH / 2} w={ax(140) - ax(95)} h={CH} radius={4} fill="soft" tone="danger" show={s >= 2} />
        <LineChart x={CX} y={CY} w={CW} h={CH} xDomain={[0, 140]} yDomain={[0, 1.05]} series={[{ id: 'bell', points: CURVE, tone: 'muted' }]} />
        <Arrow from={[ax(MEAN), CY]} to={[ax(MEAN), CY + CH]} head="none" dashed tone="muted" width="hair" show={s >= 1} />
        {[-3, -2, -1, 0, 1, 2, 3, 4, 5].map((z) => (
          <Label key={`z${z}`} x={ax(MEAN + z * SD)} y={CY + CH + 70} size="sm" mono tone={Math.abs(z) >= 3 ? 'danger' : 'muted'} show={s >= 1} delay={0.2 + (z + 3) * 0.05}>{z > 0 ? `+${z}` : String(z)}</Label>
        ))}
        <Label x={CX - 20} y={CY + CH + 70} anchor="end" size="sm" tone="faint" show={s >= 1}>z</Label>
        {PAY.map((v, i) => {
          const odd = v === 128;
          return <Box key={`p${i}`} x={ax(v)} y={CY + CH + 24} w={20} h={20} radius={10} fill="solid" tone={odd && s >= 2 ? 'danger' : 'ink'} glow={odd && s >= 2} glowTone="danger" delay={0.1 + i * 0.05} />;
        })}
        <Label x={ax(128)} y={CY + CH - 60} size="sm" mono tone="danger" weight={650} show={s >= 2} delay={0.6}>z = 5.2</Label>
        <Label x={ax(128)} y={CY + CH - 25} size="sm" tone="danger" show={s >= 2} delay={0.8}>flag</Label>
        <Label x={500} y={200} size="sm" tone="muted" show={s === 0}>payment amounts: mean 50, standard deviation 15 (illustrative)</Label>
        <Label x={500} y={200} size="sm" mono tone="ink" show={s === 1}>z = (value − mean) / standard deviation</Label>
        <Label x={500} y={200} size="sm" mono tone="danger" show={s === 2}>(128 − 50) / 15 = 5.2  &gt;  3</Label>
        <Label x={500} y={200} size="sm" tone="warning" wrap={820} show={s === 3}>One feature at a time, and it assumes a bell shape.</Label>
      </Place>

      {/* part 2: isolation forest */}
      <Place show={iso}>
        {cell && <Box key={`cell${s}`} x={(sx(cell[0]!) + sx(cell[1]!)) / 2} y={(sy(cell[2]!) + sy(cell[3]!)) / 2} w={sx(cell[1]!) - sx(cell[0]!)} h={sy(cell[2]!) - sy(cell[3]!)} radius={2} fill="soft" tone={s === 4 ? 'danger' : 'info'} delay={0.6 + cuts.length * 0.55} />}
        <Box x={(sx(F.x0) + sx(F.x1)) / 2} y={(sy(F.y0) + sy(F.y1)) / 2} w={sx(F.x1) - sx(F.x0)} h={sy(F.y0) - sy(F.y1)} radius={4} fill="none" tone="faint" />
        {cuts.map((k, i) => {
          const [a, b] = cutLine(k);
          return <Arrow key={`k${s}-${i}`} from={a} to={b} head="none" tone="accent" width="base" draw delay={0.4 + i * 0.55} />;
        })}
        {PTS.map(([x, y], i) => {
          const tone: Tone = i === OUT ? 'danger' : i === target ? 'info' : 'muted';
          return <Box key={`i${i}`} x={sx(x)} y={sy(y)} w={20} h={20} radius={10} fill="solid" tone={tone} glow={i === target} glowTone={tone} />;
        })}
      </Place>
      <Place show={iso}>
        <Label x={PX} y={240} anchor="start" size="sm" wrap={260} show={s === 4}>Random cuts. Keep cutting the side that holds the red point.</Label>
        <Label x={PX} y={240} anchor="start" size="sm" wrap={260} show={s === 5}>Now isolate a point inside the crowd.</Label>
        <Label x={PX} y={360} anchor="start" size="lg" mono tone={s === 4 ? 'danger' : 'info'} show={s === 4 || s === 5} delay={0.6 + cuts.length * 0.55}>{`${cuts.length} cuts`}</Label>
        <Place show={s === 6}>
          <Label x={PX} y={240} anchor="start" size="sm" wrap={260}>Average over many random trees:</Label>
          <Label x={PX} y={330} anchor="start" size="md" mono tone="danger">outlier 1.7</Label>
          <Label x={PX} y={390} anchor="start" size="md" mono tone="info">crowd 6.2</Label>
          <Label x={PX} y={470} anchor="start" size="sm" wrap={260} weight={650}>Fewer cuts = more anomalous.</Label>
        </Place>
      </Place>

      <Place show={card} delay={0.2}>
        <Box x={500} y={420} w={840} h={360} tone="ink" fill="surface" />
        <Label x={120} y={290} anchor="start" size="md" weight={650}>Fraud with few labels</Label>
        <Label x={120} y={350} anchor="start" size="sm" wrap={760}>score every case without labels; rank by anomaly score</Label>
        <Label x={120} y={410} anchor="start" size="sm" wrap={760}>set the threshold by how many alerts reviewers can check</Label>
        <Label x={120} y={470} anchor="start" size="sm" wrap={760}>use the few labels to check how many top alerts are real</Label>
        <Label x={120} y={530} anchor="start" size="sm" wrap={760} tone="warning">expect false alarms: odd is not always fraud</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Far out, quickly isolated',
  steps: [
    { caption: 'An **anomaly** is a point that does not fit the normal pattern: a fraudulent payment, a failing sensor. These illustrative payments average 50, with a standard deviation of 15, and follow a bell curve.', duration: 10000 },
    { caption: 'The **z-score** counts how many standard deviations a value sits from the mean: z = (value − mean) / standard deviation. On a bell curve almost every value lands between −3 and +3.', duration: 10000 },
    {
      caption: 'A payment of 128 has z = (128 − 50) / 15 = **5.2**. Beyond the usual |z| > 3 rule, so it is flagged.',
      checkpoint: {
        prompt: 'Mean 50, standard deviation 15. Flag anything with |z| > 3. Is a payment of 128 flagged?',
        options: ['No, it is under twice the mean', 'Yes, z is about 5.2', 'Only if it is also labelled fraud'],
        answer: 1,
        explanation: '(128 − 50) / 15 = 5.2 standard deviations above the mean, well past 3. No label is needed.',
      },
      duration: 8500,
    },
    { caption: 'The z-score is simple and easy to explain, but it checks **one feature at a time** and assumes a bell shape. Fraud is often normal on each feature yet odd in combination.', duration: 9500 },
    { caption: 'An **isolation forest** uses many features at once. Anomalies are few and different, so they are easy to cut off. Make random cuts, each time keeping the side with the red point: it is alone after **2 cuts**.', duration: 11000 },
    { caption: 'A point in the middle of the crowd is harder: every cut leaves neighbours beside it, and it takes **7 cuts** to isolate.', duration: 9000 },
    { caption: 'Repeat with many random trees and average. Here the outlier needs about 1.7 cuts and a crowd point about 6.2. **Fewer cuts means more anomalous**: that is the anomaly score.', duration: 10000 },
    { caption: 'With few fraud labels: score every case, set the threshold by how many alerts reviewers can check, use the labels you have to measure how many top alerts are real, and expect false alarms.', duration: 10500 },
    { caption: 'Interview answer: model normal behaviour and flag what does not fit. A z-score flags values beyond about 3 standard deviations; an isolation forest flags points random cuts isolate quickly. Tune the threshold to the review budget.', duration: 10000 },
  ],
  Scene,
});
