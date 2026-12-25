'use client';
import { Box, Label, LineChart, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   raw columns ink · date parts info · interaction (total) warning
 *   aggregate (past average) success · the newly built column accent glow · leakage danger
 */

// Illustrative orders-per-hour profile: a lunch bump and an evening peak, plus small fixed noise.
const prof = (h: number) => 20 + 60 * Math.exp(-(((h - 20) / 2.5) ** 2)) + 25 * Math.exp(-(((h - 12) / 1.5) ** 2));
const noise = (i: number) => 6 * (((Math.sin(i * 12.9898) * 43758.5453) % 1) - 0.5);
const HOURS = Array.from({ length: 72 }, (_, i) => [i, Math.max(0, prof(i % 24) + noise(i))] as const);
const PROFILE = Array.from({ length: 49 }, (_, k) => [k / 2, prof(k / 2)] as const);

const CH = { x: 130, y: 450, w: 740, h: 190 };

type Col = { name: string; w: number };
const TS = ['2026-03-06 19:40', '2026-03-07 12:15', '2026-03-07 20:05', '2026-03-09 09:30'];
const DATA: Record<string, (string | number)[]> = {
  timestamp: TS,
  price: ['25.00', '8.50', '40.00', '12.00'],
  qty: [2, 1, 1, 3],
  customer: ['c1', 'c2', 'c1', 'c1'],
  hour: [19, 12, 20, 9],
  weekday: ['Fri', 'Sat', 'Sat', 'Mon'],
  total: ['50.00', '8.50', '40.00', '36.00'],
  past_avg: ['none yet', 'none yet', '50.00', '45.00'],
};
const LAYOUT: Record<number, Col[]> = {
  0: [{ name: 'timestamp', w: 290 }, { name: 'price', w: 120 }, { name: 'qty', w: 90 }, { name: 'customer', w: 150 }],
  2: [{ name: 'timestamp', w: 290 }, { name: 'hour', w: 100 }, { name: 'weekday', w: 130 }, { name: 'price', w: 120 }, { name: 'qty', w: 90 }],
  4: [{ name: 'timestamp', w: 290 }, { name: 'price', w: 120 }, { name: 'qty', w: 90 }, { name: 'total', w: 130 }],
  5: [{ name: 'timestamp', w: 290 }, { name: 'customer', w: 150 }, { name: 'total', w: 130 }, { name: 'past_avg', w: 170 }],
};
const NEW: Record<number, Record<number, 'info' | 'warning' | 'success'>> = { 2: { 1: 'info', 2: 'info' }, 4: { 3: 'warning' }, 5: { 3: 'success' } };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const key = s === 1 ? 0 : s === 3 ? 2 : s >= 6 ? 5 : s;
  const cols = LAYOUT[key]!;
  const W = cols.reduce((a, b) => a + b.w, 0);
  const TX = 500 - W / 2;
  const colX = (i: number) => TX + cols.slice(0, i).reduce((a, b) => a + b.w, 0) + cols[i]!.w / 2;

  return (
    <>
      <SceneTitle sub="build columns that expose the pattern">Feature engineering</SceneTitle>

      <Table
        key={key}
        columns={cols.map((x) => x.name)}
        rows={TS.map((_, r) => cols.map((x) => DATA[x.name]![r]!))}
        x={TX}
        y={150}
        colW={cols.map((x) => x.w)}
        rowH={46}
        highlightCols={NEW[key] ?? {}}
        dimRows={s === 5 ? [1] : []}
      />

      {/* values travel from the source column into the new one */}
      {s === 2 && [0, 2].map((r) => <Travel key={`t${r}`} path={[[colX(0), 150 + 46 * (r + 1.5)], [colX(1), 150 + 46 * (r + 1.5)]]} label={String(DATA.hour![r])} tone="info" w={56} delay={0.5 + r * 0.2} duration={0.9} absorb />)}
      {s === 4 && <Travel key="tot" path={[[colX(1), 150 + 46 * 1.5], [colX(3), 150 + 46 * 1.5]]} label="25 × 2" tone="warning" w={100} delay={0.6} duration={1.2} absorb />}

      {/* raw time: a wave the model can't reuse */}
      <Place show={s === 1}>
        <LineChart series={[{ id: 'raw', points: HOURS, tone: 'ink' }]} x={CH.x} y={CH.y} w={CH.w * 0.75} h={CH.h} xDomain={[0, 72]} yDomain={[0, 100]} xLabel="timestamp (one growing number)" yLabel="orders per hour" />
        <Box x={CH.x + CH.w * 0.875} y={CH.y + CH.h / 2} w={CH.w * 0.24} h={CH.h} tone="danger" fill="soft" dashed delay={1.4} label="tomorrow" sub="never seen" labelSize="sm" />
      </Place>

      {/* folded by hour: the peak lines up */}
      <Place show={s === 3}>
        <LineChart series={[{ id: 'p', points: PROFILE, tone: 'info' }]} x={CH.x} y={CH.y} w={CH.w} h={CH.h} xDomain={[0, 24]} yDomain={[0, 100]} xLabel="hour of day" yLabel="orders per hour" draw />
        {HOURS.map(([t, v]) => (
          <Box key={t} x={CH.x + ((t % 24) / 24) * CH.w} y={CH.y + CH.h - (v / 100) * CH.h} w={9} h={9} radius={5} tone="ink" fill="solid" delay={0.2 + (t / 72) * 1.2} />
        ))}
        <Label x={CH.x + (20 / 24) * CH.w} y={CH.y - 14} size="sm" tone="info" weight={650} delay={1.8}>evening peak, every day</Label>
      </Place>

      <Label x={500} y={480} size="sm" tone="warning" wrap={820} show={s === 4} delay={1.8}>
        Ratios work the same way: price per m², debt / income.
      </Label>

      <Place show={s === 5}>
        <Label x={500} y={470} size="sm" tone="success" wrap={820} delay={0.6}>
          c1&apos;s last order: average of the 50.00 and 40.00 before it = 45.00
        </Label>
        <Box x={500} y={570} w={820} h={84} label="only rows strictly BEFORE this one" sub="including this order or later ones would leak the answer" labelSize="sm" tone="danger" fill="soft" delay={1.2} />
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'New columns, sharper patterns',
  steps: [
    { caption: 'Raw orders from an online shop: a timestamp, a price, a quantity and a customer. A model can only use the numbers we give it. **Feature engineering** means building new columns that make the pattern easy to see.', duration: 10500 },
    { caption: 'Orders peak every evening, but to a model a timestamp is **one number that only grows**. The daily wave is hidden in it, and tomorrow\'s timestamps are bigger than anything seen in training.', duration: 10500 },
    { caption: 'So extract **date parts** from the timestamp: the **hour** of day and the **weekday**. These values repeat every day and every week.', duration: 8000 },
    {
      caption: 'Plot orders against **hour** instead, and all three days land on top of each other. The evening peak is now one clear, repeating shape the model can learn.',
      checkpoint: {
        prompt: 'We plot the same 72 hours of orders against hour of day (0 to 23). What appears?',
        options: ['A random cloud', 'The three days stack up and show one clear evening peak', 'A straight rising line'],
        answer: 1,
        explanation: 'Each day repeats the same rhythm, so lining days up by hour turns a wave over time into one sharp pattern.',
      },
      duration: 9500,
    },
    { caption: 'An **interaction** combines columns into the quantity that matters: `total = price × qty`. Ratios like price per m² or debt / income work the same way. A straight-line model cannot build these on its own.', duration: 10500 },
    { caption: 'An **aggregate** summarises related rows, such as this customer\'s average past spend. It must use only orders **before** the current one. Including this order or later ones leaks the answer: that is **data leakage**.', duration: 11500 },
    { caption: 'Interview answer: feature engineering turns raw columns into ones that expose the pattern: date parts like hour and weekday, interactions and ratios, and aggregates over past rows. Keep a feature only if the validation score improves, and never let aggregates see the future.', duration: 12000 },
  ],
  Scene,
});
