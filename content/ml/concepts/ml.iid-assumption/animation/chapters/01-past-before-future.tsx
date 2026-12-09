'use client';
import { Arrow, BarChart, Box, Label, SceneTitle, defineChapter, useLessonClock, type Bar, type Tone } from '@/lesson';

// Illustrative daily sales for 20 days: an upward trend plus a weekend bump.
const SALES = [22, 25, 24, 27, 26, 36, 38, 30, 31, 33, 32, 35, 44, 46, 37, 39, 41, 40, 43, 52];
const SHUFFLED_TEST = new Set([3, 8, 12, 17]); // a random split (0-based day index)
const CX = 70;
const CW = 860;
const CY = 250;
const CH = 300;
const MAX = 55;
const gap = CW / SALES.length;
const barX = (i: number) => CX + i * gap + gap / 2;
const barTop = (i: number) => CY + CH - (SALES[i]! / MAX) * CH;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const split = c.pick<'none' | 'random' | 'time' | 'three'>({ 0: 'none', 2: 'random', 4: 'time', 6: 'three' });

  const tone = (i: number): Tone | undefined => {
    if (split === 'random') return SHUFFLED_TEST.has(i) ? 'info' : 'muted';
    if (split === 'time') return i >= 16 ? 'info' : 'muted';
    if (split === 'three') return i >= 16 ? 'info' : i >= 12 ? 'warning' : 'muted';
    return undefined;
  };
  const bars: Bar[] = SALES.map((v, i) => ({ label: String(i + 1), value: v, tone: tone(i) }));
  const cutX = CX + 16 * gap;
  const valX = CX + 12 * gap;

  return (
    <>
      <SceneTitle sub="when rows are not independent draws, a random split lies">The i.i.d. assumption</SceneTitle>

      <Label x={500} y={190} size="sm" wrap={900} show={c.during(0, 0)}>
        i.i.d. = independent and identically distributed: every row is a separate draw from the same population
      </Label>

      {!final && s >= 1 && s !== 5 && (
        <>
          <BarChart x={CX} y={CY} w={CW} h={CH} bars={bars} max={MAX} format={() => ''} yLabel="daily sales (day 1 → day 20)" />
        </>
      )}
      <Label x={500} y={650} size="sm" tone="warning" wrap={880} show={c.during(1, 1)}>
        Each day depends on the day before, and the trend keeps rising: not i.i.d.
      </Label>

      {/* legend */}
      <Box x={110} y={680} w={26} h={26} radius={6} fill="solid" tone="muted" show={s >= 2 && s <= 6 && s !== 5} />
      <Label x={135} y={680} anchor="start" size="sm" tone="muted" show={s >= 2 && s <= 6 && s !== 5}>
        train
      </Label>
      <Box x={260} y={680} w={26} h={26} radius={6} fill="solid" tone="warning" show={c.during(6, 6)} />
      <Label x={285} y={680} anchor="start" size="sm" tone="warning" show={c.during(6, 6)}>
        validation
      </Label>
      <Box x={460} y={680} w={26} h={26} radius={6} fill="solid" tone="info" show={s >= 2 && s <= 6 && s !== 5} />
      <Label x={485} y={680} anchor="start" size="sm" tone="info" show={s >= 2 && s <= 6 && s !== 5}>
        test
      </Label>

      {/* the leak */}
      <Arrow from={[barX(11), barTop(11) - 20]} to={[barX(12), barTop(12) - 14]} bend={-0.6} tone="danger" show={c.during(3, 3)} />
      <Arrow from={[barX(13), barTop(13) - 20]} to={[barX(12), barTop(12) - 14]} bend={0.6} tone="danger" show={c.during(3, 3)} />
      <Label x={barX(12)} y={CY - 60} size="sm" tone="danger" show={c.during(3, 3)}>
        neighbours in training: day 13 is easy to guess
      </Label>
      <Label x={500} y={620} size="sm" tone="danger" wrap={880} show={c.during(3, 3)}>
        Days 19 and 20, the future, are in training too. The score looks better than reality.
      </Label>

      {/* time cut-off */}
      <Box x={cutX} y={CY + CH / 2 - 10} w={5} h={CH + 60} radius={2} fill="solid" tone="accent" show={c.during(4, 4) || c.during(6, 6)} />
      <Label x={cutX} y={CY - 45} size="sm" tone="accent" show={c.during(4, 4) || c.during(6, 6)}>
        cut-off date
      </Label>
      <Label x={500} y={620} size="sm" tone="success" wrap={880} show={c.during(4, 4)}>
        Train on the past, test on the future: exactly what happens in production.
      </Label>
      <Box x={valX} y={CY + CH / 2 - 10} w={5} h={CH + 60} radius={2} fill="solid" tone="warning" show={c.during(6, 6)} />
      <Label x={500} y={620} size="sm" wrap={880} show={c.during(6, 6)}>
        Tune on the validation days, then check once on the test days. All in time order.
      </Label>

      {/* rule */}
      <Box x={500} y={400} w={820} h={190} fill="soft" tone="info" show={c.during(5, 5)} />
      <Label x={500} y={400} size="sm" wrap={760} lineHeight={1.5} show={c.during(5, 5)}>
        {'Also not i.i.d.: several rows per customer or patient.\nKeep each customer entirely in train or in test,\nor the model is graded on people it already knows.'}
      </Label>

      <Box x={500} y={330} w={800} h={150} fill="soft" tone="accent" show={final} />
      <Label x={500} y={330} size="md" wrap={740} show={final}>
        Split the way the model will be used: past to train, future to test
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        A random shuffle is only safe when rows really are independent draws.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Past before future',
  steps: [
    { caption: 'A random train/test split quietly assumes the rows are **i.i.d.**: **independent** (one row tells you nothing about another) and **identically distributed** (all drawn from the same population). Then any random half looks like any other.', duration: 11000 },
    { caption: 'Daily sales break that. Today is close to yesterday, and the trend keeps rising, so day 20 comes from a different level than day 1.', duration: 8000 },
    { caption: 'Shuffle the days and pick a random test set: days 4, 9, 13 and 18. The rest go to training.', duration: 6500 },
    {
      caption: 'Day 13 sits between training days 12 and 14, so it is easy to guess. And the training set contains days from the **future**. The test score is too optimistic: this is **leakage** across time.',
      checkpoint: {
        prompt: 'Test day 13 has training days 12 and 14 on either side, and training also includes days 19 and 20. Will the random-split score match real use, where you predict tomorrow?',
        options: ['Yes, a random split is always fair', 'No, it will look better than reality'],
        answer: 1,
        explanation: 'In real use you never know tomorrow’s neighbours or the future. The random split gives the model both.',
      },
      duration: 11000,
    },
    { caption: 'Fix: split by **time**. Everything before a cut-off date trains the model; everything after tests it. The test now looks like production: predicting days the model has never seen.', duration: 9000 },
    { caption: 'Time is not the only trap. If one customer has many rows, those rows are related too. Put each customer entirely in training or entirely in testing.', duration: 9000 },
    { caption: 'Need a validation set for tuning? Cut twice, still in time order: oldest days train, the next block validates, the newest block is the final test.', duration: 8500 },
    { caption: 'Interview answer: random splits assume independent, identically distributed rows. Time series are neither, so a shuffle leaks the future into training. Split by a cut-off date, training on the past and testing on the future.', duration: 10000 },
  ],
  Scene,
});
