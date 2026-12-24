'use client';
import { Cells, CodeBlock, Label, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: known prices ink · missing prices warning · the median and filled cells success · the mean danger
 */

const CODE = 'def fill_missing_prices(df):\n    median = df["price"].median()\n    filled = df["price"].fillna(median)\n    return df.assign(price=filled)';
const ROWS: [string, string][] = [['pen', '10.0'], ['mug', 'NaN'], ['bag', '40.0'], ['cap', '20.0'], ['lamp', 'NaN'], ['desk', '300.0']];
const KNOWN = [0, 2, 3, 5];
const TX = 40;
const TY = 375;
const RH = 49;
const CX = 420;
const CY = 440;
const CELL = 110;
const rowMid = (r: number) => TY + RH * (r + 1) + RH / 2;
const slotX = (k: number) => cellX(CX, k, CELL);
const MX = (slotX(1) + slotX(2)) / 2;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const filled = s >= 5;
  const order = s >= 3 ? [0, 3, 2, 5] : KNOWN;
  const rows = ROWS.map(([item, p]) => [item, p === 'NaN' && filled ? '30.0' : p]);
  const gap: Tone = filled ? 'success' : 'warning';
  const mid = s === 4 || s === 5;

  return (
    <>
      <SceneTitle sub="what is a sensible price for the mug and the lamp?">Fill missing prices</SceneTitle>
      <CodeBlock x={40} y={125} w={650} lineH={38} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 2: [2], 5: [3, 4], 6: [2], 7: [] })} highlightTone={s === 5 ? 'success' : 'accent'} />

      <Table columns={['item', 'price']} colW={[140, 150]} rowH={RH} x={TX} y={TY} label="df" rows={rows} rowKeys={rows.map((r) => r.join())} highlightRows={s >= 1 ? { 1: gap, 4: gap } : {}} stagger={0} delay={s >= 4 ? 1.8 : 0} />

      <Cells values={order.map((r) => ROWS[r]?.[1] ?? '')} keys={order} x={CX} y={CY} cell={CELL} indices={false} label={s >= 3 ? 'known prices, sorted' : 'known prices'} highlight={mid ? { 1: 'success', 2: 'success' } : s === 6 ? { 3: 'danger' } : {}} show={s >= 2} delay={s === 2 ? 1.4 : 0} stagger={0} />
      {s === 2 && KNOWN.map((r, k) => <Travel key={r} path={[[TX + 190, rowMid(r)], [slotX(k), CY]]} label={ROWS[r]?.[1]} tone="accent" delay={0.4} duration={1.1} absorb />)}

      <Label x={MX} y={535} size="sm" mono tone="success" show={mid} delay={0.5}>(20 + 40) / 2</Label>
      <Label x={MX} y={590} size="md" mono weight={650} tone="success" show={mid} delay={0.9}>median = 30.0</Label>
      {s === 5 && [1, 4].map((r) => <Travel key={`f${r}`} path={[[MX - 90, 590], [TX + 190, rowMid(r)]]} label="30.0" tone="success" delay={0.6} duration={1.2} absorb />)}

      <Label x={CX} y={550} anchor="start" size="sm" mono tone="danger" show={s >= 6}>mean = 370 / 4 = 92.5</Label>
      <Label x={CX} y={610} anchor="start" size="sm" mono tone="success" show={s >= 6} delay={0.4}>median = 30.0</Label>
      <Label x={CX} y={680} anchor="start" size="sm" tone="muted" wrap={530} show={s === 6} delay={0.8}>one 300 desk pulls the mean far above most prices</Label>
      <Label x={CX} y={680} anchor="start" size="sm" tone="muted" wrap={530} show={s >= 7}>say why you chose the median, and check why values are missing</Label>
    </>
  );
}

export default defineChapter({
  title: 'Fill missing prices with the median',
  steps: [
    { caption: 'Here is a small pandas table. pandas is a Python library for working with tables, and a table is called a **DataFrame**, usually named `df`.' },
    { caption: 'Two prices are missing. pandas shows them as `NaN`, short for "not a number". We want to fill the gaps with the **median**, the middle value.' },
    { caption: '`df["price"].median()` first skips the gaps by itself. Only the four known prices take part.', duration: 7000 },
    { caption: 'It puts them in order: 10, 20, 40, 300.', duration: 5000 },
    {
      caption: 'With four values there are two in the middle, 20 and 40. The median is halfway between them: **30**.',
      checkpoint: {
        prompt: 'The known prices in order are 10, 20, 40, 300. What is the median?',
        options: ['92.5', '40', '30'],
        answer: 2,
        explanation: 'With an even number of values, take the average of the two middle ones: (20 + 40) / 2 = 30. The 92.5 is the mean.',
      },
    },
    { caption: '`fillna(median)` puts 30 into every gap and leaves the known prices alone. `assign` returns a **new** table with the filled column.' },
    { caption: 'Why not the **mean**, the ordinary average? The single 300 drags it up to 92.5, more than three of the four known prices. The median barely notices one extreme value.', duration: 11000 },
    { caption: 'In the interview: `median` skips the gaps, `fillna` fills them, and the median is the safer choice when a few prices are **extreme**.' },
  ],
  Scene,
});
