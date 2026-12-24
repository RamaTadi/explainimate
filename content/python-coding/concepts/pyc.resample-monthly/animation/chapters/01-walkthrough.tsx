'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: readings info / warning by month · the month being averaged accent · empty month and its mistake danger · result success
 */

const CODE = 'df["date"] = pd.to_datetime(df["date"])\nby_date = df.set_index("date")["temp"]\nmonthly = by_date.resample("MS").mean()';
const READ: [string, number, number][] = [
  ['2024-01-05', 4, 0],
  ['2024-01-20', 6, 0],
  ['2024-02-10', 7, 1],
  ['2024-02-24', 11, 1],
  ['2024-04-03', 14, 3],
  ['2024-04-18', 18, 3],
];
const MONTHS = ['2024-01-01', '2024-02-01', '2024-03-01', '2024-04-01'];
const MEAN = ['5.0', '9.0', 'NaN', '16.0'];
const TONES: Tone[] = ['info', 'warning', 'danger', 'info'];
const TY = 325;
const H = 50;
const BX = 385;
const BY = 325;
const BH = 78;
const by = (m: number) => BY + 25 + m * 88 + 15;
const slotX = (k: number) => 605 + k * 78;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const dates = s >= 1;
  const sorted = s >= 3;
  const done = c.pick({ 0: 0, 4: 2, 5: 3, 6: 4 });
  const prev = c.pick({ 0: 0, 5: 2, 6: 3, 7: 4 });
  const group = s === 7;
  const zero = s === 8;
  const tint: Record<number, Tone> = {};
  if (dates && s < 7) READ.forEach((r, i) => { if (s >= 3) tint[i] = TONES[r[2]]!; });
  const count = [0, 0, 0, 0];

  return (
    <>
      <SceneTitle sub="one value per calendar month">Monthly averages with resample</SceneTitle>
      <CodeBlock x={40} y={125} w={640} lineH={38} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [1], 2: [2], 3: [3], 7: [], 8: [3], 9: [] })} />

      <Table label={s >= 2 ? 'by_date' : 'df'} columns={['date', 'temp']} colW={[180, 90]} rowH={H} x={40} y={TY + 15} rows={READ.map((r) => [r[0], r[1]])} highlightRows={tint} highlightCols={s === 1 ? { 0: 'accent' } : s === 2 ? { 0: 'accent' } : {}} dimRows={s >= 7 ? [0, 1, 2, 3, 4, 5] : []} />
      <Label key={`k${s}`} x={BX} y={440} anchor="start" size="sm" tone="muted" wrap={540} show={s <= 2} delay={0.4}>
        {s === 0 ? 'The dates are still text, and March has no reading.' : s === 1 ? 'text becomes real dates: pandas now knows days, months and years' : 'the dates become the row labels, called the index'}
      </Label>

      {MONTHS.map((m, i) => {
        const missing = group && i === 2;
        const t: Tone = s === 9 ? (i === 2 ? 'muted' : 'success') : TONES[i]!;
        return (
          <g key={m}>
            <Box x={BX + 288} y={by(i)} w={576} h={BH} tone={i === 2 && s >= 5 && s < 9 ? 'danger' : 'faint'} dashed={i === 2} fill="none" show={sorted && !missing} delay={s === 3 ? 0.2 + i * 0.12 : 0} />
            <Label x={BX + 18} y={by(i)} anchor="start" size="sm" mono tone="muted" show={sorted && !missing} delay={s === 3 ? 0.2 + i * 0.12 : 0}>{m}</Label>
            <Label x={BX + 490} y={by(i)} size="md" mono weight={700} tone={t} show={i < done && !missing && !(zero && i === 2)} delay={i >= prev ? 1 : 0}>{MEAN[i]!}</Label>
          </g>
        );
      })}
      {sorted && READ.map((r, i) => {
        const k = count[r[2]]!++;
        return <Travel key={i} path={[[238, TY + 15 + H * (i + 1.5)], [slotX(k), by(r[2])]]} label={String(r[1])} tone={TONES[r[2]]!} delay={0.8 + i * 0.12} duration={1.1} />;
      })}
      <Label x={BX + 490} y={BY - 22} size="sm" mono tone="muted" show={s >= 4}>mean</Label>
      <Label x={BX + 230} y={by(2)} anchor="start" size="sm" tone="danger" show={s === 5 || s === 6} delay={0.3}>no readings</Label>
      <Label x={BX + 230} y={by(2)} anchor="start" size="sm" weight={650} tone="danger" show={group} delay={0.5}>March is gone</Label>
      <Label x={BX + 490} y={by(2)} size="md" mono weight={700} tone="danger" show={zero} delay={0.6}>0 ✗</Label>
      <Label x={BX + 170} y={by(2)} anchor="start" size="sm" tone="danger" show={zero} delay={1}>not measured at all</Label>
      <Label x={700} y={162} anchor="start" size="sm" mono tone="danger" wrap={260} show={group}>with groupby: only three rows</Label>
    </>
  );
}

export default defineChapter({
  title: 'Monthly averages with resample',
  steps: [
    { caption: 'Six temperature readings on uneven dates. We want **one average per calendar month**.' },
    { caption: '`to_datetime` turns the text into real dates. Only then can pandas tell which month a reading belongs to.', duration: 6500 },
    { caption: '`set_index` makes the dates the row labels, called the **index**. `resample` looks there for the time.', duration: 6500 },
    { caption: '`resample("MS")` lays out equal stretches of the calendar, one per month. MS means **month start**. Every reading moves into its month.', duration: 8500 },
    { caption: '`mean()` averages each month: (4 + 6) / 2 = 5 for January, (7 + 11) / 2 = 9 for February.', duration: 7000 },
    {
      caption: 'March has no readings, but it keeps its place. An average of nothing is `NaN`, the marker for a **missing number**.',
      duration: 7500,
      checkpoint: {
        prompt: 'There is no reading in March. What does resample("MS").mean() return for it?',
        options: ['No row for March', '0', 'A row with NaN'],
        answer: 2,
        explanation: 'resample covers every month from the first to the last date, and the mean of no values is missing.',
      },
    },
    { caption: 'April: (14 + 18) / 2 = 16.', duration: 4500 },
    { caption: 'Compare with `groupby` on the month: it only builds groups that have rows, so March **disappears** without a warning.', duration: 7500 },
    { caption: 'And don’t fill the gap with 0. Nobody measured zero degrees. Leave `NaN`, or estimate the value and say that you did.', duration: 7500 },
    { caption: 'In the interview: real dates, set as index, `resample` by month, `mean()`. Mention that empty months stay **visible**.' },
  ],
  Scene,
});
