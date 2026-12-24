'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Roles: info = the mean, accent = the standard deviation and the normal range, danger = the outlier.
const QUERY = `WITH stats AS (
  SELECT AVG(amount) AS mean,
    STDDEV(amount) AS sd
  FROM payments
)
SELECT id, amount
FROM payments CROSS JOIN stats
WHERE ABS(amount - mean) > 2 * sd;`;

/** id, amount, distance from the mean (60), stack level on the number line */
const PAYMENTS = [
  [1, 48, 12, 0],
  [2, 52, 8, 0],
  [3, 50, 10, 0],
  [4, 46, 14, 0],
  [5, 54, 6, 0],
  [6, 50, 10, 1],
  [7, 120, 60, 0],
] as const;
const MEAN = 60;
const LOW = 6.83;
const HIGH = 113.17;
const SD = 26.58;

const TX = 650;
const TY = 112;
const RH = 38;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const LINE_Y = 640;
const px = (v: number) => 70 + v * 6.6;
const dotY = (level: number) => LINE_Y - 14 - level * 18;
const DROP: Point[][] = PAYMENTS.map((p, i) => [[TX + 115, rowY(i)], [px(p[1]), dotY(p[3])]]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const withDistance = s >= 4 && s !== 7;
  const tint: Record<number, Tone> = {};
  if (s === 6) PAYMENTS.forEach((_, i) => (tint[i] = i === 6 ? 'danger' : 'success'));
  if (s === 7) tint[6] = 'danger';

  return (
    <>
      <SceneTitle>Payments far from the average</SceneTitle>
      <CodeBlock x={40} y={90} w={580} lineH={34} lang="sql" code={QUERY} focus highlight={c.pick<number[]>({ 0: [], 2: [2], 3: [3], 4: [7], 5: [8], 7: [2, 3], 8: [6, 8] })} />

      <Table
        label={s === 8 ? 'result' : 'payments'}
        columns={withDistance && s !== 8 ? ['id', 'amount', 'from mean'] : ['id', 'amount']}
        rows={s === 8 ? [[7, 120]] : PAYMENTS.map((p) => (withDistance ? [p[0], p[1], ''] : [p[0], p[1]]))}
        rowKeys={s === 8 ? [7] : PAYMENTS.map((p) => p[0])}
        x={TX}
        y={TY}
        rowH={RH}
        colW={withDistance && s !== 8 ? [60, 110, 140] : [60, 110]}
        highlightRows={s === 8 ? { 0: 'danger' } : tint}
      />
      {PAYMENTS.map((p, i) => (
        <Label key={p[0]} x={TX + 184} y={rowY(i)} anchor="start" size="sm" mono weight={700} tone={i === 6 ? 'danger' : 'ink'} show={c.during(4, 6)} delay={s === 4 ? 0.4 + i * 0.2 : 0}>
          {String(p[2])}
        </Label>
      ))}

      <Box x={(px(LOW) + px(HIGH)) / 2} y={LINE_Y - 45} w={px(HIGH) - px(LOW)} h={90} tone="accent" fill="soft" show={c.during(5, 6) || s === 8} radius={6} />
      <Label x={px(LOW)} y={LINE_Y - 112} size="sm" mono tone="accent" show={c.during(5, 6) || s === 8}>
        6.83
      </Label>
      <Label x={px(HIGH)} y={LINE_Y - 112} size="sm" mono tone="accent" show={c.during(5, 6) || s === 8}>
        113.17
      </Label>
      <Arrow from={[px(0), LINE_Y]} to={[px(134), LINE_Y]} tone="muted" draw={false} />
      {[0, 50, 100].map((v) => (
        <Label key={v} x={px(v)} y={LINE_Y + 26} size="xs" mono tone="muted">
          {String(v)}
        </Label>
      ))}
      <Label x={px(134)} y={LINE_Y + 26} anchor="end" size="xs" tone="muted">
        amount
      </Label>

      {PAYMENTS.map((p, i) => (
        <Box key={p[0]} x={px(p[1])} y={dotY(p[3])} w={14} h={14} radius={7} tone={i === 6 ? 'danger' : 'ink'} fill="solid" show={s >= 1} opacity={s === 7 && i === 6 ? 0.25 : 1} delay={s === 1 ? 1.15 + i * 0.12 : 0} />
      ))}
      {s === 1 && PAYMENTS.map((p, i) => <Travel key={p[0]} path={DROP[i]!} label={String(p[1])} tone={i === 6 ? 'danger' : 'muted'} delay={0.2 + i * 0.12} duration={0.95} absorb />)}

      <Arrow from={[px(MEAN), LINE_Y - 92]} to={[px(MEAN), LINE_Y]} tone="info" head="none" width="bold" show={s >= 2 && s !== 7} />
      <Label x={px(MEAN)} y={LINE_Y - 112} size="sm" weight={650} tone="info" show={s >= 2 && s !== 7}>
        mean 60
      </Label>
      <Arrow from={[px(MEAN), LINE_Y - 62]} to={[px(MEAN + SD), LINE_Y - 62]} tone="accent" head="both" show={s === 3} delay={0.4} />
      <Label x={px(MEAN + SD) + 14} y={LINE_Y - 62} anchor="start" size="sm" weight={650} tone="accent" show={s === 3} delay={0.4}>
        1 sd = 26.58
      </Label>

      <Arrow from={[px(50), LINE_Y - 92]} to={[px(50), LINE_Y]} tone="info" head="none" width="bold" show={s === 7} delay={0.4} />
      <Label x={px(50)} y={LINE_Y - 112} size="sm" weight={650} tone="info" show={s === 7} delay={0.4}>
        mean 50, sd 2.83
      </Label>

      <Label key={s} x={500} y={712} size="sm" weight={650} tone={s === 6 || s === 7 || s === 8 ? 'danger' : 'accent'}>
        {c.pick<string>({
          0: 'Goal: find the payments that are unusually far from the rest',
          1: 'Six payments sit close together, one is far away',
          2: 'mean = sum of amounts ÷ number of payments = 420 ÷ 7',
          3: 'sd = how far a payment usually is from the mean',
          4: 'ABS drops the minus sign: 48 is 12 away from 60',
          5: 'Normal range: 60 − 2 × 26.58 to 60 + 2 × 26.58',
          6: 'Only 60 is more than 53.17',
          7: 'Without payment 7 the numbers look very different',
          8: 'Payment 7 is the outlier',
        })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Find payments more than two standard deviations from the mean',
  steps: [
    { caption: 'Seven payments. Most look alike, but one does not. We want a rule that finds the unusual one, called an **outlier**.' },
    { caption: 'Put the amounts on a number line. Six of them are between 46 and 54. Payment 7 is at 120.' },
    { caption: 'The small query `stats` runs first. `AVG` gives the **mean**, the ordinary average: 60.' },
    { caption: '`STDDEV` gives the **standard deviation** (sd): roughly how far a payment usually lies from the mean. Here it is about 26.58.' },
    { caption: '`CROSS JOIN` puts the one-row `stats` next to every payment. Now each row can work out its own **distance from the mean**.' },
    { caption: 'Two standard deviations on each side of the mean give a normal range, from 6.83 to 113.17. Anything outside is unusual.' },
    {
      caption: '`WHERE` keeps distances above 2 × 26.58, which is 53.17. Only payment 7, with a distance of 60, passes.',
      duration: 8000,
      checkpoint: {
        prompt: 'Two standard deviations are 53.17. Which payment is further than that from the mean?',
        options: ['Payment 4 (distance 14)', 'Payment 7 (distance 60)', 'Both'],
        answer: 1,
        explanation: 'Only 60 is more than 53.17, so only payment 7 is returned.',
      },
    },
    { caption: 'Be careful: the outlier **pulls the numbers towards itself**. Without it the mean is 50 and the sd only 2.83. In small data, one huge value can hide a smaller outlier.', duration: 10000 },
    { caption: 'The result is payment 7. Say it as: *compute mean and standard deviation once, then keep rows more than two of them away*.' },
  ],
  Scene,
});
