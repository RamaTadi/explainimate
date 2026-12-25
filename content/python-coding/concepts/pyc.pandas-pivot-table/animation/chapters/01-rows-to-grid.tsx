'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: rows being placed accent · months (rows of the grid) info · products (columns) warning · finished grid success · wrong average danger
 */

const CODE = 'wide = df.pivot_table(\n    index="month",\n    columns="product",\n    values="sales",\n    aggfunc="sum",\n    fill_value=0)';
type Row = [month: string, product: string, sales: number];
const ROWS: Row[] = [['2024-01', 'pen', 10], ['2024-01', 'mug', 4], ['2024-02', 'pen', 7], ['2024-02', 'mug', 6], ['2024-01', 'pen', 5], ['2024-03', 'pen', 9]];
const MONTHS = ['2024-01', '2024-02', '2024-03'];
const PRODUCTS = ['mug', 'pen'];
const LX = 40;
const LY = 412;
const RH = 45;
const rowY = (i: number) => LY + RH * (i + 1.5);
const GX = 590;
const GY = 330;
const GW = [150, 115, 115];
const CX = [GX + 150 + 57, GX + 265 + 57];
const headY = GY + 32;
const gy = (m: number) => GY + 64 + 72 * m + 36;
/** Rows that have a cell of their own. */
const SINGLE = [1, 2, 3, 5];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 6;
  const end = s >= 7;
  const cell = (i: number): [number, number] => [CX[PRODUCTS.indexOf(ROWS[i]![1])]!, gy(MONTHS.indexOf(ROWS[i]![0]))];
  const hl: Record<number, Tone> = s === 3 ? { 1: 'accent', 2: 'accent', 3: 'accent', 5: 'accent' } : s === 4 ? { 0: 'accent', 4: 'accent' } : trap ? { 0: 'danger', 4: 'danger' } : {};
  const tone: Tone = end ? 'success' : 'ink';

  return (
    <>
      <SceneTitle sub="one row per month, one column per product">Pivot a sales table</SceneTitle>
      <CodeBlock x={40} y={125} w={450} lineH={36} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3], 3: [4], 4: [5], 5: [6], 6: [5], 7: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Table label="df" columns={['month', 'product', 'sales']} colW={[160, 130, 110]} rowH={RH} x={LX} y={LY} rows={ROWS} highlightRows={hl} highlightCols={s === 1 ? { 0: 'info' } : s === 2 ? { 1: 'warning' } : {}} dimRows={s === 3 ? [0, 4] : s === 4 || trap ? SINGLE : s === 5 ? [0, 1, 2, 3, 4, 5] : []} />

      <Label x={GX} y={GY - 28} anchor="start" size="sm" mono tone={trap ? 'danger' : end ? 'success' : 'muted'} show={s >= 1}>{trap ? 'without aggfunc' : 'wide'}</Label>
      {/* grid: month labels, product headers, cells */}
      {MONTHS.map((m, r) => <Box key={m} x={GX + 72} y={gy(r)} w={138} h={60} label={m} labelSize="sm" mono tone="info" fill="soft" show={s >= 1} delay={s === 1 ? 1.2 + r * 0.3 : 0} />)}
      {PRODUCTS.map((p, k) => <Box key={p} x={CX[k]!} y={headY} w={105} h={50} label={p} labelSize="sm" mono tone="warning" fill="soft" show={s >= 2} delay={s === 2 ? 1.2 + k * 0.3 : 0} />)}
      {MONTHS.flatMap((m, r) => PRODUCTS.map((p, k) => <Box key={m + p} x={CX[k]!} y={gy(r)} w={105} h={60} tone={end ? 'success' : 'faint'} dashed={!end} show={s >= 2} delay={s === 2 ? 1.8 : 0} />))}

      {s === 1 && [0, 2, 5].map((i, r) => <Travel key={i} path={[[LX + 80, rowY(i)], [GX + 72, gy(r)]]} label={MONTHS[r]} tone="info" delay={0.3 + r * 0.3} duration={0.9} absorb />)}
      {s === 2 && [1, 0].map((i, k) => <Travel key={i} path={[[LX + 220, rowY(i)], [CX[k]!, headY]]} label={PRODUCTS[k]} tone="warning" delay={0.3 + k * 0.3} duration={0.9} absorb />)}

      {SINGLE.map((i, k) => <Label key={i} x={cell(i)[0]} y={cell(i)[1]} size="md" mono weight={600} tone={tone} show={s >= 3} opacity={trap ? 0.4 : 1} delay={s === 3 ? 1.2 + k * 0.5 : 0}>{String(ROWS[i]![2])}</Label>)}
      {s === 3 && SINGLE.map((i, k) => <Travel key={`s${i}`} path={[[LX + 330, rowY(i)], cell(i)]} label={String(ROWS[i]![2])} tone="accent" delay={0.3 + k * 0.5} duration={0.9} absorb />)}
      {(s === 4 || trap) && [0, 4].map((i, k) => <Travel key={`${s}d${i}`} path={[[LX + 330, rowY(i)], [cell(i)[0] - 18 + k * 36, cell(i)[1]]]} label={String(ROWS[i]![2])} tone={trap ? 'danger' : 'accent'} delay={0.3 + k * 0.6} duration={0.9} absorb />)}
      <Label key={trap ? 'mean' : 'sum'} x={CX[1]!} y={gy(0)} size="md" mono weight={650} tone={trap ? 'danger' : s === 4 ? 'accent' : tone} show={s >= 4} delay={s === 4 || trap ? 1.9 : 0}>{trap ? '7.5' : '15'}</Label>
      <Label x={CX[0]!} y={gy(2)} size="md" mono weight={600} tone={s === 5 ? 'accent' : tone} show={s >= 5} opacity={trap ? 0.4 : 1} delay={s === 5 ? 0.8 : 0}>0</Label>

      <Label key={`n${s}`} x={GX} y={655} anchor="start" size="sm" mono weight={650} tone={trap ? 'danger' : 'accent'} show={s === 4 || trap} delay={2.1}>{trap ? '(10 + 5) / 2 = 7.5' : '10 + 5 = 15'}</Label>
      <Label x={GX} y={655} anchor="start" size="sm" tone="accent" wrap={380} show={s === 5} delay={0.9}>no mug row for 2024-03</Label>
      <Label x={GX} y={655} anchor="start" size="sm" tone="success" wrap={380} show={end} delay={0.4}>6 long rows became a 3 × 2 grid</Label>
      <Label x={530} y={160} anchor="start" size="sm" tone="info" wrap={420} show={s === 1} delay={0.4}>index: what makes a row?</Label>
      <Label x={530} y={160} anchor="start" size="sm" tone="warning" wrap={420} show={s === 2} delay={0.4}>columns: what makes a column?</Label>
      <Label x={530} y={160} anchor="start" size="sm" tone="accent" wrap={420} show={s === 3} delay={0.4}>values: what goes into the cells?</Label>
      <Label x={530} y={160} anchor="start" size="sm" tone="accent" wrap={420} show={s === 4} delay={0.4}>aggfunc: two rows, one cell. How to combine them?</Label>
      <Label x={530} y={160} anchor="start" size="sm" tone="accent" wrap={420} show={s === 5} delay={0.4}>fill_value: what if a cell stays empty?</Label>
      <Label x={530} y={160} anchor="start" size="sm" tone="danger" wrap={420} show={trap} delay={0.4}>aggfunc left out: the default is the average</Label>
    </>
  );
}

export default defineChapter({
  title: 'Pivot a long sales table with pandas',
  steps: [
    { caption: 'Each row of this pandas table is one sale: month, product, amount. We want a **grid** instead: months down the side, products across the top. That is called a **pivot**.', duration: 9500 },
    { caption: '`index="month"`: each **different** month becomes one row of the grid. Three months, three rows.', duration: 6500 },
    { caption: '`columns="product"`: each different product becomes a column. pandas puts them in alphabetical order.', duration: 7000 },
    { caption: '`values="sales"`: every sale goes to the cell of its month and product. These four each have a cell to themselves.', duration: 7500 },
    { caption: 'Two rows belong in the **same** cell: pens in January. `aggfunc="sum"` says to add them up: **15**.', duration: 7500 },
    { caption: 'Nobody bought a mug in March, so one cell is empty. pandas would show `NaN`, its marker for a missing value. `fill_value=0` writes 0.', duration: 8500 },
    {
      caption: 'The default is the **average**. January pens would show 7.5 instead of 15, without any error. The other cells look right, so it is easy to miss.',
      duration: 9500,
      checkpoint: {
        prompt: 'Now remove the line aggfunc="sum". The two January pen rows are 10 and 5. What does their cell show?',
        options: ['15', '7.5', 'An error'],
        answer: 1,
        explanation: 'Without aggfunc, pivot_table takes the average: (10 + 5) / 2 = 7.5.',
      },
    },
    { caption: 'In the interview: index for rows, columns for columns, values for cells. Then name the two decisions: how to **combine** several rows, and what to write in an **empty** cell.' },
  ],
  Scene,
});
