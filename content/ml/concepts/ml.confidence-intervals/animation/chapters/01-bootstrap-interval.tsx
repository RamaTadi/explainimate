'use client';
import { Fragment } from 'react';
import { Arrow, BarChart, Box, Cells, Label, Pointer, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   original sample ink · resamples info · bootstrap means warning (in flight)
 *   the 95% interval accent · an interval that misses danger · true value success
 * Simulated data (seeded): 20 delivery times in minutes, 2,000 bootstrap resamples of the mean.
 */

const DATA = [15, 16, 17, 17, 19, 19, 20, 21, 21, 21, 24, 26, 28, 28, 29, 30, 31, 33, 37, 49];
// Three of the resamples (drawn with replacement), shown sorted; their means.
const RESAMPLES = [
  { vals: [15, 15, 17, 19, 19, 19, 21, 21, 24, 26, 28, 28, 29, 29, 30, 37, 37, 37, 37, 37], mean: '26.25' },
  { vals: [15, 17, 17, 17, 19, 19, 19, 19, 24, 28, 28, 28, 30, 30, 33, 33, 37, 49, 49, 49], mean: '28.0' },
  { vals: [15, 15, 16, 16, 17, 17, 19, 20, 20, 20, 20, 21, 21, 21, 28, 28, 29, 31, 33, 49], mean: '22.8' },
];
// Histogram of the 2,000 bootstrap means, 1-minute bins starting at 19.
const BINS = [2, 12, 65, 206, 309, 418, 404, 295, 157, 83, 37, 7, 4, 1];
const LO = 21.75; // 2.5th percentile of the bootstrap means
const HI = 28.95; // 97.5th percentile
// 20 simulated repeat studies (same population, true mean 28.8): each one's 95% interval.
const TRUE_MEAN = 28.8;
const STUDIES: readonly (readonly [number, number])[] = [[24.9, 35.1], [21.1, 33.1], [23.3, 32.1], [24.4, 34.2], [23.0, 31.9], [26.7, 37.3], [25.0, 34.1], [25.4, 33.8], [25.6, 34.4], [25.1, 34.4], [24.0, 31.1], [23.8, 32.0], [21.9, 27.7], [22.9, 31.3], [23.2, 32.3], [24.6, 35.3], [26.2, 34.7], [24.8, 34.6], [24.3, 35.5], [22.5, 33.8]];

const CELL = 40;
const GAP = 2;
const CX = 60;
const HX = 100;
const HY = 330;
const HW = 800;
const HH = 260;
const bx = (v: number) => HX + ((v - 19) / BINS.length) * HW; // minute → stage x on the histogram
const ix = (v: number) => 120 + (v - 18) * 32; // minute → stage x for the study intervals

function Scene() {
  const c = useLessonClock();
  const resample = c.pick<number>({ 0: -1, 1: 0, 2: 2, 3: -1 });
  const hist = c.during(3, 4) || c.during(6, 6);
  const marked = c.during(4, 4) || c.during(6, 6);
  const studies = c.during(5, 5);
  const binTone = (i: number): Tone | undefined => (marked && 19 + i >= 22 && 19 + i <= 28 ? 'accent' : undefined);

  return (
    <>
      <SceneTitle sub="how far off could our average be?">Confidence intervals</SceneTitle>

      {/* the one sample we have */}
      <Cells values={DATA} x={CX} y={180} cell={CELL} gap={GAP} label="our sample: 20 delivery times (min)" indices={false} show={c.during(0, 2)} stagger={0.02} />
      <Label x={900} y={138} anchor="end" size="sm" mono weight={650} show={c.during(0, 2)}>
        mean 25.05
      </Label>
      <Label x={500} y={420} size="md" tone="muted" wrap={760} show={c.during(0, 0)} delay={0.6}>
        The true average of ALL deliveries is unknown. How sure are we about 25?
      </Label>

      {/* resamples */}
      {resample >= 0 &&
        RESAMPLES.slice(0, resample + 1).map((r, i) => (
          <Fragment key={i}>
            <Cells values={r.vals} x={CX} y={320 + i * 70} cell={CELL} gap={GAP} indices={false} highlight={Object.fromEntries(r.vals.map((v, k) => [k, 'info' as Tone]).filter(([k]) => r.vals.indexOf(r.vals[k as number]!) !== (k as number)))} show stagger={0.02} delay={0.2} />
            <Travel key={`t${i}`} path={[[cellX(CX, 19, CELL, GAP) + 40, 320 + i * 70], [950, 320 + i * 70]]} label={r.mean} tone="warning" w={84} duration={0.8} delay={1.2} />
          </Fragment>
        ))}
      <Label x={60} y={275} anchor="start" size="sm" tone="info" show={c.during(1, 2)}>
        resample: draw 20 values with replacement (repeats tinted)
      </Label>

      {/* histogram of bootstrap means */}
      <BarChart bars={BINS.map((v, i) => ({ label: String(19 + i), value: v, tone: binTone(i) }))} x={HX} y={HY} w={HW} h={HH} max={520} yLabel="2,000 bootstrap means, per 1-minute bin" show={hist} />
      <Label x={500} y={660} size="xs" tone="faint" show={hist && !marked}>
        mean delivery time of a resample (minutes)
      </Label>
      <Pointer x={bx(LO)} y={HY + HH + 50} dir="up" label="21.8" tone="accent" show={marked} delay={0.3} />
      <Pointer x={bx(HI)} y={HY + HH + 50} dir="up" label="29.0" tone="accent" show={marked} delay={0.3} />
      <Arrow from={[bx(LO), 250]} to={[bx(HI), 250]} head="both" tone="accent" width="bold" label="middle 95%" show={marked} delay={0.6} />
      <Label x={bx(LO) - 20} y={250} anchor="end" size="xs" tone="muted" show={marked} delay={0.6}>
        2.5% cut off
      </Label>
      <Label x={bx(HI) + 20} y={250} anchor="start" size="xs" tone="muted" show={marked} delay={0.6}>
        2.5% cut off
      </Label>
      <Box x={500} y={172} w={560} h={56} tone="accent" fill="soft" label="95% CI: 21.8 to 29.0 minutes" labelSize="sm" show={c.during(6, 6)} glow />

      {/* what 95% means: repeat the whole study */}
      {studies && (
        <>
          <Label x={60} y={170} anchor="start" size="sm" tone="muted">
            20 repeat studies (simulated), each with its own 95% interval
          </Label>
          <Arrow from={[ix(TRUE_MEAN), 200]} to={[ix(TRUE_MEAN), 640]} head="none" dashed tone="success" width="base" />
          <Label x={ix(TRUE_MEAN)} y={665} size="sm" tone="success">
            true mean
          </Label>
          {STUDIES.map(([a, b], i) => {
            const miss = TRUE_MEAN < a || TRUE_MEAN > b;
            return <Arrow key={i} from={[ix(a), 215 + i * 21]} to={[ix(b), 215 + i * 21]} head="none" tone={miss ? 'danger' : 'accent'} width={miss ? 'bold' : 'base'} delay={0.1 * i} draw />;
          })}
          <Label x={770} y={467} anchor="start" size="sm" tone="danger" delay={2.2}>
            ← 1 of 20 misses
          </Label>
        </>
      )}

      {/* any metric */}
      {c.during(7, 7) && (
        <>
          <Box x={500} y={260} w={820} h={90} tone="ink" fill="surface" label="1. resample the rows with replacement" sub="same size as the original data" labelSize="sm" />
          <Box x={500} y={380} w={820} h={90} tone="warning" fill="soft" label="2. recompute the metric" sub="mean, median, 90th percentile, conversion rate, a model's AUC…" labelSize="sm" delay={0.3} />
          <Box x={500} y={500} w={820} h={90} tone="accent" fill="soft" label="3. repeat ~1,000+ times, keep the middle 95%" sub="more data → a narrower interval" labelSize="sm" delay={0.6} />
        </>
      )}

      <Box x={500} y={400} w={840} h={220} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={355} size="md" weight={650} wrap={760} show={c.at(8)}>
        A 95% CI: a range built by a method that captures the true value 95% of the time
      </Label>
      <Label x={500} y={445} size="sm" tone="muted" wrap={760} show={c.at(8)} delay={0.2}>
        Bootstrap: resample, recompute the metric, keep the middle 95%.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A range, not a single number',
  steps: [
    { caption: 'We timed 20 deliveries; their mean is **25.05 minutes**. But a different 20 deliveries would give a different mean. How far from the true average of all deliveries could ours be?', duration: 10000 },
    { caption: 'We cannot rerun the world, so we reuse our data. A **bootstrap resample** draws 20 values from our sample **with replacement**: some values repeat, some are left out. Its mean here: 26.25.', duration: 11000 },
    { caption: 'Each resample gives a slightly different mean: 28.0, then 22.8. The spread of these means shows how much the mean wobbles from sample to sample.', duration: 9000 },
    { caption: 'Repeat 2,000 times and draw a histogram of the 2,000 means. It is centred near 25 and spreads a few minutes either way.', duration: 8500 },
    {
      caption: 'Cut 2.5% off each end and keep the middle 95%: from **21.8 to 29.0 minutes**. That range is a **95% confidence interval** (CI) for the mean delivery time.',
      checkpoint: {
        prompt: 'Which part of the 2,000 bootstrap means gives the 95% confidence interval?',
        options: ['The lowest to the highest mean', 'The middle 95%: cut 2.5% off each end', 'The mean plus or minus 95%'],
        answer: 1,
        explanation: 'The interval keeps the middle 95% of the resampled statistic, dropping the most extreme 2.5% on each side.',
      },
      duration: 10500,
    },
    { caption: 'What does "95%" mean? Imagine 20 teams each running the same study and building their own interval. About 95% of such intervals contain the true mean; here **one in twenty misses**. The true value is fixed; the interval is what varies.', duration: 13000 },
    { caption: 'So our interval, 21.8 to 29.0 minutes, was made by a method that captures the true mean 95% of the time. Report it next to the 25.05: it says how much to trust that number.', duration: 10000 },
    { caption: 'The bootstrap works for **any metric**, not only the mean: resample the rows, recompute the median, a conversion rate or a model\'s score, repeat, keep the middle 95%. More data gives a narrower interval.', duration: 11000 },
    { caption: 'Interview answer: a 95% confidence interval comes from a method that captures the true value in 95% of repeated studies. With the bootstrap you resample the data with replacement, recompute the metric many times, and keep the middle 95%.', duration: 11500 },
  ],
  Scene,
});
