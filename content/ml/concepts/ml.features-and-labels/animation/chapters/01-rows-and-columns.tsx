'use client';
import { Arrow, Box, Brace, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const TX = 80;
const TY = 210;
const RH = 56;
const BASE_COLS = ['size_m2', 'bedrooms', 'km_station', 'price'];
const BASE_W = [170, 160, 190, 170];
const ROWS = [
  [120, 3, 0.8, '310,000'],
  [65, 1, 2.5, '180,000'],
  [90, 2, 1.2, '245,000'],
] as const;
const LEAK_ROWS = [
  [120, 3, 0.8, '310,000', 12],
  [65, 1, 2.5, '180,000', 41],
  [90, 2, 1.2, '245,000', 23],
] as const;

const edge = (widths: readonly number[], i: number) => TX + widths.slice(0, i).reduce((a, b) => a + b, 0);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const leak = s === 6;
  const widths = leak ? [150, 140, 170, 150, 230] : BASE_W;
  const cols: Record<number, Tone> = {};
  if (s === 2 || s === 4) [0, 1, 2].forEach((i) => (cols[i] = 'info'));
  if (s === 3 || s === 4 || s === 7) cols[3] = 'success';
  if (s === 7) [0, 1, 2].forEach((i) => (cols[i] = 'info'));
  if (leak) cols[4] = 'danger';
  const featEnd = edge(widths, 3);
  return (
    <>
      <SceneTitle sub="a dataset is a table">Features, labels and examples</SceneTitle>

      <Table
        x={TX}
        y={TY}
        columns={leak ? [...BASE_COLS, 'days_on_market'] : BASE_COLS}
        colW={widths}
        rowH={RH}
        rows={leak ? LEAK_ROWS : ROWS}
        rowKeys={['a', 'b', 'c']}
        highlightRows={s === 1 || s === 7 ? { 0: 'accent' } : {}}
        highlightCols={cols}
        show={s !== 5}
      />

      {/* one row = one example */}
      <Label x={TX + 700} y={TY + RH * 1.5} anchor="start" size="sm" tone="accent" weight={650} show={s === 1}>
        ← one example
      </Label>
      <Label x={TX + 700} y={TY + RH * 1.5 + 34} anchor="start" size="xs" tone="faint" show={s === 1}>
        (one house)
      </Label>

      {/* features / label braces */}
      <Brace x1={TX + 6} x2={featEnd - 6} y={TY - 10} flip tone="info" label="features (X): what the model reads" show={(s >= 2 && s <= 4) || s === 7} />
      <Brace x1={featEnd + 6} x2={edge(widths, 4) - 6} y={TY + RH * 4 + 10} tone="success" label="label (y)" show={(s >= 3 && s <= 4) || s === 7} />

      {/* prediction time */}
      <Table x={TX} y={540} label="a new house, at prediction time" columns={BASE_COLS} colW={BASE_W} rowH={RH} rows={[[100, 2, '1.0', '?']]} highlightCols={{ 3: 'accent' }} show={s === 4} />
      <Label x={TX + 700} y={540 + RH * 1.5} anchor="start" size="sm" tone="accent" weight={650} wrap={200} show={s === 4}>
        ← unknown: to predict
      </Label>

      {/* spam checkpoint */}
      <Table
        x={TX}
        y={TY}
        label="emails"
        columns={['words', 'sender', 'is_spam']}
        colW={[330, 240, 150]}
        rowH={RH}
        rows={[
          ['"You won a prize"', 'unknown', 'yes'],
          ['"Lunch at 1?"', 'colleague', 'no'],
          ['"Verify your bank"', 'unknown', 'yes'],
        ]}
        highlightCols={{ 0: 'info', 1: 'info', 2: 'success' }}
        show={s === 5}
      />
      <Label x={TX + 620} y={TY + RH * 4 + 50} size="sm" tone="success" weight={650} show={s === 5}>
        label: spam or not
      </Label>

      {/* leakage */}
      <Arrow from={[edge(widths, 4) + 115, 540]} to={[edge(widths, 4) + 115, TY + RH * 4 + 8]} tone="danger" show={leak} />
      <Box x={620} y={590} w={600} h={92} tone="danger" fill="soft" label="known only after the house sells" sub="so it cannot be a feature: this is leakage" labelSize="sm" show={leak} />

      <Label x={500} y={640} size="sm" tone="accent" weight={650} wrap={880} show={s === 7}>
        row = example · X = features · y = label
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rows, features and the label',
  steps: [
    { caption: 'Supervised learning data is a **table**. Here each line describes one house: its size, bedrooms, distance to the station, and the price it sold for.', duration: 8000 },
    { caption: 'One row is one **example**: one house, with everything we know about it.', duration: 6000 },
    { caption: 'The input columns are the **features**: what the model reads to make its guess. Together they are called `X`.', duration: 7500 },
    { caption: 'The column the model must learn to predict is the **label**, also called the target, written `y`. Each row of `X` lines up with one value of `y`.', duration: 8500 },
    { caption: 'Training uses many rows with both features and labels. Later, a **new house** arrives with features only. Its price is exactly what we do not know, so the model predicts it.', duration: 9500 },
    {
      caption: 'For a spam filter, each email is an example, its words and sender are features, and **spam or not** is the label.',
      checkpoint: {
        prompt: 'A spam filter learns from emails people have marked. What is the label?',
        options: ['The words in the email', 'Whether it is spam', 'Who sent it'],
        answer: 1,
        explanation: 'The label is the answer to predict. Words and sender are features the model reads.',
      },
      duration: 7500,
    },
    {
      caption: '"Days on the market" is closely tied to price, but it is only known **after** the sale. A feature must be known at prediction time. Using it anyway is called **leakage**: the answer leaks into the inputs, and the model looks great in testing but fails in real use.',
      duration: 12000,
    },
    { caption: 'The interview line: each **row** is an example, the columns the model reads are **features** (`X`), and the column it predicts is the **label** (`y`). Every feature must be available at the moment you predict.', duration: 10000 },
  ],
  Scene,
});
