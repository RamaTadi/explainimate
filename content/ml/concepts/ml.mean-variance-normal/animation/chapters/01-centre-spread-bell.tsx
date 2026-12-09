'use client';
import { Arrow, BarChart, Box, Brace, Label, LineChart, Pointer, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Number line 0..12; the outlier 41 is drawn off-scale at the right end.
const LX = 80;
const LU = 65;
const LY = 420;
const nx = (v: number) => LX + v * LU;

const DATA = [2, 4, 4, 4, 5, 5, 7, 9];
// Stack repeated values upwards.
const DOTS = DATA.map((v, i) => ({ v, k: DATA.slice(0, i).filter((u) => u === v).length, id: `d${i}` }));
const OUT_X = nx(12);

// 1,000 simulated heights (seeded): mean ≈ 170 cm, standard deviation ≈ 10 cm, 10 cm bins.
const BINS = ['130-140', '140-150', '150-160', '160-170', '170-180', '180-190', '190-200', '200-210'];
const COUNTS = [1, 27, 135, 345, 354, 116, 21, 1];
const BELL = Array.from({ length: 81 }, (_, i) => {
  const t = i / 10;
  const x = 130 + 10 * t;
  return [t, (10000 * Math.exp(-(((x - 170) / 10) ** 2) / 2)) / (10 * Math.sqrt(2 * Math.PI))] as const;
});
const HX = 100;
const HY = 200;
const HW = 800;
const HH = 340;

function Scene() {
  const c = useLessonClock();
  const line = c.during(0, 6);
  const outlier = c.during(6, 6);
  const mean = outlier ? 9 : 5;
  const median = outlier ? 5 : 4.5;
  const hist = c.at(7);
  const tone = (i: number): Tone | undefined => (c.at(9) ? (i === 3 || i === 4 ? 'accent' : i === 2 || i === 5 ? 'info' : undefined) : undefined);
  return (
    <>
      <SceneTitle sub="where the data sits, and how spread out it is">Mean, variance, normal</SceneTitle>

      {/* number line */}
      <Arrow from={[LX - 20, LY]} to={[nx(12.6), LY]} tone="faint" width="hair" head="none" show={line} draw={false} />
      {[0, 2, 4, 6, 8, 10].map((v) => (
        <Label key={v} x={nx(v)} y={LY + 30} size="xs" tone="faint" mono show={line}>
          {String(v)}
        </Label>
      ))}
      {DOTS.map((d) => (
        <Box key={d.id} x={nx(d.v)} y={LY - 22 - d.k * 30} w={22} h={22} radius={11} tone="ink" fill="solid" show={line} />
      ))}
      <Box x={OUT_X} y={LY - 22} w={22} h={22} radius={11} tone="danger" fill="solid" show={outlier} />
      <Label x={OUT_X} y={LY + 30} size="xs" tone="danger" mono weight={650} show={outlier}>
        41 (off scale)
      </Label>

      {/* deviations from the mean */}
      {DOTS.map((d) => (
        <Arrow key={`dev${d.id}`} from={[nx(5), LY - 22 - d.k * 30]} to={[nx(d.v), LY - 22 - d.k * 30]} tone="warning" head="none" width="hair" show={c.during(3, 3) && d.v !== 5} />
      ))}

      {/* mean and median markers */}
      <Pointer x={nx(mean)} y={LY + 50} dir="up" label={`mean ${mean}`} tone={outlier ? 'danger' : 'accent'} show={c.during(1, 6)} />
      <Pointer x={nx(median)} y={LY - 125} dir="down" label={`median ${median}`} tone="info" show={c.during(2, 2) || outlier} />

      {/* spread */}
      <Brace x1={nx(3)} x2={nx(7)} y={LY + 150} label="mean ± 1 std: 3 to 7" tone="success" show={c.during(4, 4)} />

      {/* side notes */}
      <Label x={60} y={160} anchor="start" size="sm" mono show={c.during(1, 1)}>
        mean = (2+4+4+4+5+5+7+9) / 8 = 40 / 8 = 5
      </Label>
      <Label x={60} y={160} anchor="start" size="sm" mono show={c.during(2, 2)}>
        sorted: 2 4 4 [4 5] 5 7 9 → median 4.5
      </Label>
      <Label x={60} y={160} anchor="start" size="sm" mono tone="warning" show={c.during(3, 3)}>
        squared distances: 9 1 1 1 0 0 4 16
      </Label>
      <Label x={60} y={200} anchor="start" size="sm" mono tone="warning" weight={650} show={c.during(3, 3)}>
        variance = 32 / 8 = 4
      </Label>
      <Label x={60} y={160} anchor="start" size="sm" mono tone="success" show={c.during(4, 4)}>
        standard deviation = √4 = 2
      </Label>
      <Label x={60} y={160} anchor="start" size="sm" mono tone="danger" show={outlier}>
        add 41: mean 5 → 9, median 4.5 → 5
      </Label>

      {/* histogram becoming a bell curve */}
      <BarChart bars={BINS.map((b, i) => ({ label: b, value: COUNTS[i] ?? 0, tone: tone(i) }))} x={HX} y={HY} w={HW} h={HH} max={400} yLabel="people per 10 cm bin" show={hist} />
      <LineChart series={[{ id: 'bell', points: BELL, tone: 'accent' }]} x={HX} y={HY} w={HW} h={HH} xDomain={[0, 8]} yDomain={[0, 400]} show={c.at(8)} />
      <Label x={HX} y={640} anchor="start" size="sm" tone="muted" show={c.during(7, 7)}>
        1,000 simulated heights in cm: mean 170, standard deviation 10
      </Label>
      <Label x={HX} y={640} anchor="start" size="sm" tone="accent" show={c.during(8, 8)}>
        the normal distribution: a symmetric bell around the mean
      </Label>
      <Box x={300} y={650} w={380} h={80} label="within 1 std: about 68%" sub="160–170 and 170–180 cm (70% here)" labelSize="sm" tone="accent" fill="soft" show={c.at(9)} />
      <Box x={710} y={650} w={380} h={80} label="within 2 std: about 95%" sub="150 to 190 cm (95% here)" labelSize="sm" tone="info" fill="soft" show={c.at(9)} />
    </>
  );
}

export default defineChapter({
  title: 'Centre, spread and the bell',
  steps: [
    { caption: 'Eight measurements on a number line: 2, 4, 4, 4, 5, 5, 7, 9. Two questions describe them: where is the middle, and how spread out are they?' },
    { caption: 'The **mean** (average) is the sum divided by the count: 40 / 8 = 5. It is the balance point of the dots.' },
    { caption: 'The **median** is the middle value once the data is sorted. With 8 values it sits halfway between the 4th and 5th: 4.5.' },
    { caption: 'For spread, measure each dot\'s distance from the mean, square it, and average: (9+1+1+1+0+0+4+16) / 8 = 4. That is the **variance**. Squaring makes every distance positive and punishes big ones.', duration: 10000 },
    { caption: 'Variance is in squared units, so we take its square root: the **standard deviation**, √4 = 2. Most of these dots sit within one standard deviation of the mean, between 3 and 7.', duration: 9000 },
    {
      caption: 'Now a typo sneaks in: someone records 41 instead of 4.1.',
      checkpoint: {
        prompt: 'Add the value 41. Which moves more: the mean or the median?',
        options: ['The mean', 'The median', 'They move the same amount'],
        answer: 0,
        explanation: 'The mean uses every value\'s size, so one huge value drags it; the median only cares about the middle position.',
      },
    },
    { caption: 'The mean jumps from 5 to **9**; the median only moves from 4.5 to 5. The median is **robust** to outliers; the mean is not. Variance, built on the mean, is hit even harder.', duration: 9000 },
    { caption: 'With lots of data we draw a histogram: how many values fall in each range. Here are 1,000 simulated heights with mean 170 cm and standard deviation 10 cm.' },
    { caption: 'Many natural measurements pile up like this: a symmetric bell centred on the mean. That shape is the **normal distribution**, and the mean and standard deviation fully describe it.', duration: 8000 },
    { caption: 'In a normal distribution about **68%** of values lie within 1 standard deviation of the mean and about **95%** within 2. Here: 70% and 95%.', duration: 8000 },
    { caption: 'The interview line: the mean is the average and is pulled by outliers; the median is the middle value and is robust. Variance is the average squared distance from the mean; standard deviation is its square root. A normal distribution is the bell curve, with about 68% within one standard deviation.' },
  ],
  Scene,
});
