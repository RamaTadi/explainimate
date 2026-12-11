'use client';
import { Arrow, Box, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   known values ink · blanks and dropped rows danger · mean fill warning
 *   median fill success · missing flag info · stored fill value accent
 */

// Six customers' ages; two are blank (illustrative). Mean of the known four = 41.25, median = 30.
const AGES: (number | null)[] = [25, 31, null, 29, 80, null];
const MEAN = 41.25;
const MEDIAN = 30;

const ROW_Y = (i: number) => 240 + i * 66;
const COLS = [
  { key: 'age', title: 'age', x: 140 },
  { key: 'drop', title: 'drop rows', x: 310 },
  { key: 'mean', title: 'fill mean', x: 480 },
  { key: 'median', title: 'fill median', x: 650 },
  { key: 'flag', title: 'age_missing', x: 840 },
] as const;
const CW = 140;
const CH = 52;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rule = s === 5;

  const cell = (col: (typeof COLS)[number], i: number, show: boolean, delay = 0) => {
    const v = AGES[i];
    const blank = v === null;
    let label = blank ? '?' : String(v);
    let tone: Tone = blank ? 'danger' : 'ink';
    let fill: 'surface' | 'soft' = blank ? 'soft' : 'surface';
    let dashed = blank;
    let opacity = 1;
    if (col.key === 'drop' && blank) { label = 'dropped'; opacity = 0.45; }
    if (col.key === 'mean' && blank) { label = MEAN.toFixed(2); tone = 'warning'; dashed = false; }
    if (col.key === 'median' && blank) { label = String(MEDIAN); tone = 'success'; dashed = false; }
    if (col.key === 'flag') { label = blank ? '1' : '0'; tone = blank ? 'info' : 'muted'; fill = blank ? 'soft' : 'surface'; dashed = false; }
    if (col.key === 'age' && v === 80 && (s === 2 || s === 3)) tone = 'warning';
    return <Box key={`${col.key}${i}`} x={col.x} y={ROW_Y(i)} w={CW} h={CH} label={label} labelSize="sm" mono tone={tone} fill={fill} dashed={dashed} show={show && !rule} delay={delay + i * 0.06} opacity={opacity} />;
  };

  const colShown = { age: true, drop: s >= 1, mean: s >= 2, median: s >= 3, flag: s >= 4 };

  return (
    <>
      <SceneTitle sub="drop, fill, or flag">Handling missing values</SceneTitle>

      {COLS.map((col) => (
        <Label key={col.key} x={col.x} y={190} size="sm" mono weight={650} tone={col.key === 'age' ? 'ink' : col.key === 'drop' ? 'danger' : col.key === 'mean' ? 'warning' : col.key === 'median' ? 'success' : 'info'} show={colShown[col.key] && !rule}>
          {col.title}
        </Label>
      ))}
      {COLS.map((col) => AGES.map((_, i) => cell(col, i, colShown[col.key], col.key === 'age' ? 0 : 0.2)))}

      {/* the fill values travel into the blanks */}
      {s === 2 && [2, 5].map((i) => <Travel key={`m${i}`} path={[[480, 650], [480, ROW_Y(i)]]} label="41.25" tone="warning" w={110} delay={0.9 + (i === 5 ? 0.3 : 0)} duration={1.1} absorb />)}
      {s === 3 && [2, 5].map((i) => <Travel key={`d${i}`} path={[[650, 650], [650, ROW_Y(i)]]} label="30" tone="success" w={90} delay={0.9 + (i === 5 ? 0.3 : 0)} duration={1.1} absorb />)}

      <Label x={500} y={660} size="sm" tone="muted" wrap={860} show={s === 0}>
        Most models cannot do maths with a blank. Something must go in, or the row must go.
      </Label>
      <Label x={500} y={660} size="sm" tone="danger" wrap={860} show={s === 1}>
        Lost 2 of 6 rows. If older people skip the field, the rest are biased.
      </Label>
      <Label x={500} y={660} size="sm" tone="warning" wrap={860} show={s === 2} delay={2.1}>
        Mean of 25, 31, 29, 80 = 41.25: older than 3 of the 4 real customers.
      </Label>
      <Label x={500} y={660} size="sm" tone="success" wrap={860} show={s === 3} delay={2.1}>
        Median = middle of 25, 29, 31, 80 = 30. The 80 barely matters.
      </Label>
      <Label x={500} y={660} size="sm" tone="info" wrap={860} show={s === 4} delay={0.6}>
        The flag keeps a signal: being blank may itself predict something.
      </Label>

      {/* fit on training rows only */}
      <Place show={rule}>
        <Box x={210} y={330} w={300} h={110} label="training rows" sub="compute median = 30" labelSize="sm" tone="ink" fill="surface" />
        <Arrow from={[360, 330]} to={[420, 330]} tone="accent" />
        <Box x={540} y={330} w={210} h={110} label="stored: 30" labelSize="sm" mono tone="accent" fill="soft" glow />
        <Arrow from={[645, 330]} to={[705, 330]} tone="accent" delay={0.4} />
        <Box x={830} y={330} w={230} h={110} label="test + new rows" sub="fill blanks with 30" labelSize="sm" tone="ink" fill="surface" delay={0.4} />
        <Label x={500} y={500} size="sm" tone="danger" wrap={820} delay={0.9}>
          Never let test rows help pick the fill value: that leaks the test set into training.
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Fill the blanks',
  steps: [
    { caption: 'Six customers, and two ages are **blank**. Most models cannot do maths with a blank cell, so before training we must decide what to do with each one.', duration: 8500 },
    { caption: 'Option one: **drop the rows** with blanks. Simple, but a third of the data is gone. And if the blanks are not random, say older customers skip the field, the rows left behind no longer represent everyone.', duration: 11000 },
    { caption: 'Option two: **fill with the mean**, the average of the known ages. It comes out at 41.25, because the single 80-year-old drags it up. Filling a value in like this is called **imputation**.', duration: 10500 },
    {
      caption: 'Option three: **fill with the median**, the middle value once sorted. It is 30, right among the typical customers: one extreme value barely moves a median. That makes it the safer default.',
      checkpoint: {
        prompt: 'One customer is 80; the others are 25 to 31. Which fill value lands closer to a typical customer?',
        options: ['The mean', 'The median', 'They are the same'],
        answer: 1,
        explanation: 'The mean adds up every value, so the 80 pulls it to 41.25. The median only looks at the middle of the sorted list, so it stays at 30.',
      },
      duration: 10500,
    },
    { caption: 'Often add a **missing flag**: a new 0/1 column saying whether the value was blank. The blank itself can carry information, and the flag lets the model learn from it. Median plus flag is a common recipe.', duration: 11000 },
    { caption: 'One rule always holds: compute the fill value from the **training rows only**, store it, and reuse it for test rows and for new data later. Otherwise the test set leaks into training.', duration: 10500 },
    { caption: 'Interview answer: most models can\'t use blanks. Dropping rows loses data and can bias it; imputing keeps rows, with the median robust to outliers; a missing flag keeps the signal. Fit the fill value on training data only.', duration: 11000 },
  ],
  Scene,
});
