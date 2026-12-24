'use client';
import { Cells, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: first Friday info · second Friday warning · the value being read accent · rows that pass success · rows that fail and the mistake danger
 */

const CODE = 'd = orders["order_date"].dt\nfri = orders[(d.quarter == 1) & (d.dayofweek == 4)]\nweek = fri["order_date"].dt.isocalendar().week\nresult = fri.assign(week=week).groupby(\n    ["order_date", "week"], as_index=False\n)["amount"].mean()';
type Row = [date: string, amount: number, quarter: number, day: string, week: number];
const ORDERS: Row[] = [
  ['2024-01-05', 40, 1, '4 Fri', 1],
  ['2024-01-05', 60, 1, '4 Fri', 1],
  ['2024-01-10', 90, 1, '2 Wed', 0],
  ['2024-01-12', 30, 1, '4 Fri', 2],
  ['2024-01-12', 50, 1, '4 Fri', 2],
  ['2024-04-05', 70, 2, '4 Fri', 0],
];
const keep = (r: Row) => r[2] === 1 && r[3] === '4 Fri';
const FRI = ORDERS.filter(keep);
const LX = 40;
const TY = 405;
const RH = 45;
const RX = 590;
const rowY = (i: number) => TY + RH * (i + 1.5);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const filtered = s >= 4;
  const rows = filtered ? FRI : ORDERS;
  const tint: Record<number, Tone> = {};
  rows.forEach((r, i) => {
    if (s === 3) tint[i] = keep(r) ? 'success' : 'danger';
    if (s === 5) tint[i] = i < 2 ? 'info' : 'warning';
  });
  const note = c.pick<[string, Tone]>({
    0: ['Only Fridays in January, February or March count.', 'muted'],
    1: ['January to March is quarter 1. April is in quarter 2.', 'accent'],
    2: ['Monday is 0, so Friday is 4.', 'accent'],
    3: ['10 January is a Wednesday. 5 April is a Friday, but in quarter 2.', 'danger'],
    4: ['Four orders are left. Each gets its week number.', 'accent'],
    5: ['', 'muted'],
    7: ['Filter the dates, group by date, take the mean.', 'success'],
  });

  return (
    <>
      <SceneTitle sub="January to March, one row per Friday">Average order value on Fridays</SceneTitle>
      <CodeBlock x={40} y={125} w={820} lineH={33} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [1, 2], 3: [2], 4: [3], 5: [4, 5, 6], 6: [2], 7: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table
        label={filtered ? 'fri' : 'orders'}
        columns={s === 0 ? ['order_date', 'amount'] : filtered ? ['order_date', 'amount', 'week'] : ['order_date', 'amount', 'quarter', 'dayofweek']}
        colW={filtered ? [170, 100, 90] : [170, 100, 100, 130]}
        rowH={RH}
        x={LX}
        y={TY}
        rows={rows.map((r) => [r[0], r[1]])}
        rowKeys={rows.map((r) => ORDERS.indexOf(r))}
        highlightRows={tint}
        show={!trap}
      />
      {ORDERS.map((r, i) => (
        <Label key={`q${i}`} x={LX + 284} y={rowY(i)} anchor="start" size="sm" mono tone={s === 3 && r[2] !== 1 ? 'danger' : 'ink'} show={c.during(1, 3)} delay={s === 1 ? 0.4 + i * 0.15 : 0}>{String(r[2])}</Label>
      ))}
      {ORDERS.map((r, i) => (
        <Label key={`d${i}`} x={LX + 384} y={rowY(i)} anchor="start" size="sm" mono tone={s === 3 && r[3] !== '4 Fri' ? 'danger' : 'ink'} show={c.during(2, 3)} delay={s === 2 ? 0.4 + i * 0.15 : 0}>{r[3]}</Label>
      ))}
      {FRI.map((r, i) => (
        <Label key={`w${i}`} x={LX + 284} y={rowY(i)} anchor="start" size="sm" mono show={filtered && !trap} delay={s === 4 ? 1 + i * 0.2 : 0}>{String(r[4])}</Label>
      ))}

      <Table label="result" columns={['order_date', 'week', 'amount']} colW={[170, 80, 110]} rowH={RH} x={RX} y={TY} rows={[['2024-01-05', 1, '50.0'], ['2024-01-12', 2, '40.0']]} highlightRows={s === 7 ? { 0: 'success', 1: 'success' } : { 0: 'info', 1: 'warning' }} show={s === 5 || s === 7} delay={s === 5 ? 1.6 : 0} />
      {s === 5 && FRI.map((r, i) => (
        <Travel key={i} path={[[LX + 220, rowY(i)], [RX + 290, rowY(i < 2 ? 0 : 1)]]} label={String(r[1])} tone={i < 2 ? 'info' : 'warning'} delay={0.4 + i * 0.12} duration={1.2} absorb />
      ))}
      <Label x={RX} y={rowY(2) + 25} anchor="start" size="sm" tone="info" show={s === 5} delay={2}>(40 + 60) / 2 = 50</Label>
      <Label x={RX} y={rowY(3) + 15} anchor="start" size="sm" tone="warning" show={s === 5} delay={2.3}>(30 + 50) / 2 = 40</Label>

      <Label key={`n${s}`} x={s === 0 ? 400 : 590} y={s === 7 ? rowY(3) : 530} anchor="start" size="sm" weight={650} tone={note[1]} wrap={350} show={!trap && s !== 5} delay={0.5}>{note[0]}</Label>

      <Cells values={['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']} x={60} y={500} cell={92} label="dayofweek" highlight={{ 4: 'success', 5: 'danger' }} show={trap} />
      <Label x={60} y={640} anchor="start" size="sm" tone="danger" weight={650} show={trap} delay={0.8}>d.dayofweek == 5 picks Saturdays, and there is no error</Label>
    </>
  );
}

export default defineChapter({
  title: 'Average order value for each Friday in the first quarter',
  steps: [
    { caption: 'Six orders in a pandas **DataFrame**, a table with named columns. For each Friday in January to March we want the **average amount** and the week number.' },
    { caption: '`.dt` reads parts of a date for the whole column at once. `d.quarter` says which quarter of the year each order belongs to.' },
    { caption: '`d.dayofweek` gives the weekday as a number. Counting starts at **Monday = 0**, so Friday is 4.' },
    {
      caption: 'A row stays only if **both** tests are true. `&` means "and". Two rows fail, each for a different reason.',
      checkpoint: {
        prompt: 'The order of 5 April was placed on a Friday. Does it stay?',
        options: ['Yes, it is a Friday', 'No, April is in quarter 2', 'No, it is the only order that day'],
        answer: 1,
        explanation: 'Both tests must be true. The weekday is right, but the quarter is not.',
      },
    },
    { caption: 'Four orders are left. `isocalendar().week` adds the week number of the year: week 1 and week 2.' },
    { caption: '`groupby` puts orders with the same date together, and `mean()` averages their amounts. 5 January gives **50**, 12 January gives **40**.', duration: 8500 },
    { caption: 'A trap: many people expect Friday to be 5. In pandas 5 is **Saturday**. You get the wrong days, or an empty table, and no error.' },
    { caption: 'In the interview: filter to quarter 1 **and** weekday 4, group by date, take the mean. Mention that the column must hold real dates, not text.' },
  ],
  Scene,
});
