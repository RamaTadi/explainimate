'use client';
import { BarChart, Box, Label, LineChart, Meter, SceneTitle, Sweep, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   scanner and the column being profiled accent · profile numbers ink
 *   a number that exposes a defect danger · normal history muted
 */

const COUNTRY: (string | null)[] = ['IN', 'IN', 'US', null, 'IN', 'in', 'UK', 'US', 'IN', null];
const AMOUNT = [120, 45, 300, 80, 60, 75, -5, 980, 150, 30];
const ROWS = COUNTRY.map((c, i) => [i + 1, c, AMOUNT[i]!]);

const TX = 40;
const TY = 170;
const RH = 46;
const COLW = [60, 150, 130];
const colCenter = (ci: number) => TX + COLW.slice(0, ci).reduce((a, b) => a + b, 0) + COLW[ci]! / 2;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;
const PX = 480;

const DISTINCT: { v: string; tone: Tone }[] = [
  { v: 'IN', tone: 'ink' },
  { v: 'US', tone: 'ink' },
  { v: 'UK', tone: 'ink' },
  { v: 'in', tone: 'danger' },
];

function Scanner({ col, v }: { col: number; v: number }) {
  const i = Math.min(9, Math.floor(v));
  return <Box x={colCenter(col)} y={rowY(i)} w={COLW[col]! - 4} h={RH - 4} fill="none" tone="accent" strokeWidth="bold" from="none" />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tableOn = s <= 4;

  return (
    <>
      <SceneTitle sub="measure what a column really contains before trusting it">Profiling a column</SceneTitle>

      <Table x={TX} y={TY} label="orders" columns={['id', 'country', 'amount']} colW={COLW} rowH={RH} rows={ROWS} highlightCols={s >= 1 && s <= 3 ? { 1: 'accent' } : s === 4 ? { 2: 'accent' } : {}} highlightRows={s === 4 ? { 6: 'danger' } : s === 2 ? { 5: 'danger' } : {}} show={tableOn} />
      <Label x={PX + 230} y={300} size="sm" tone="muted" wrap={420} show={s === 0} delay={0.6}>
        scrolling a few rows says "looks fine". A profile gives numbers.
      </Label>

      {/* 1: null % via a scan */}
      <Label x={PX} y={190} anchor="start" size="sm" tone="muted" show={s >= 1 && s <= 3}>
        profile: country
      </Label>
      {s === 1 && (
        <Sweep values={[0, 9.99]} duration={4} ease="linear" delay={0.4}>
          {(v) => {
            const n = Math.floor(v) + 1;
            const nulls = COUNTRY.slice(0, n).filter((x) => x === null).length;
            return (
              <>
                <Scanner col={1} v={v} />
                <Label x={PX} y={260} anchor="start" size="md" mono from="none">{`rows scanned: ${n}`}</Label>
                <Label x={PX} y={320} anchor="start" size="md" mono tone={nulls ? 'danger' : 'ink'} from="none">{`nulls: ${nulls}`}</Label>
              </>
            );
          }}
        </Sweep>
      )}
      <Meter x={PX} y={410} w={420} value={0.2} tone="danger" label="null %" valueLabel="2 of 10 = 20%" show={s === 1} delay={4.6} />

      {/* 2: distinct count */}
      <Label x={PX} y={260} anchor="start" size="md" mono show={s === 2}>
        distinct values: 4
      </Label>
      {DISTINCT.map((d, i) => (
        <Box key={d.v} x={PX + 50 + i * 110} y={340} w={90} h={52} label={d.v} mono labelSize="sm" tone={d.tone} fill={d.tone === 'danger' ? 'soft' : 'surface'} glow={d.tone === 'danger'} glowTone="danger" show={s === 2} delay={0.4 + i * 0.3} />
      ))}
      <Label x={PX + 220} y={440} size="sm" tone="danger" wrap={440} show={s === 2} delay={1.8}>
        expected 3 countries: "in" and "IN" are the same one, written two ways
      </Label>

      {/* 3: top values */}
      <BarChart x={PX + 20} y={280} w={420} h={230} max={4} bars={[{ label: 'IN', value: 4 }, { label: 'US', value: 2 }, { label: 'UK', value: 1 }, { label: 'in', value: 1, tone: 'danger' }]} show={s === 3} delay={0.3} />
      <Label x={PX + 230} y={600} size="sm" tone="muted" wrap={440} show={s === 3} delay={1.2}>
        top values: what is common, and the odd ones out
      </Label>

      {/* 4: min / max on amount */}
      <Label x={PX} y={190} anchor="start" size="sm" tone="muted" show={s === 4}>
        profile: amount
      </Label>
      {s === 4 && (
        <Sweep values={[0, 9.99]} duration={4} ease="linear" delay={0.4}>
          {(v) => {
            const seen = AMOUNT.slice(0, Math.floor(v) + 1);
            const mn = Math.min(...seen);
            return (
              <>
                <Scanner col={2} v={v} />
                <Label x={PX} y={270} anchor="start" size="md" mono tone={mn < 0 ? 'danger' : 'ink'} from="none">{`min: ${mn}`}</Label>
                <Label x={PX} y={330} anchor="start" size="md" mono from="none">{`max: ${Math.max(...seen)}`}</Label>
              </>
            );
          }}
        </Sweep>
      )}
      <Label x={PX + 230} y={430} size="sm" tone="danger" wrap={440} show={s === 4} delay={4.6}>
        an order cannot cost less than zero: something upstream is wrong
      </Label>

      {/* 5: profile every load, compare with history */}
      <LineChart
        x={140}
        y={200}
        w={740}
        h={300}
        xDomain={[1, 7]}
        yDomain={[0, 50]}
        xLabel="daily load"
        yLabel="null % of country"
        series={[
          { id: 'normal', points: [[1, 2], [2, 3], [3, 2], [4, 2], [5, 3], [6, 2]], tone: 'muted' },
          { id: 'spike', points: [[6, 2], [7, 40]], tone: 'danger' },
        ]}
        show={s === 5}
      />
      <Label x={330} y={460} size="sm" tone="muted" show={s === 5} delay={0.8}>
        about 2%
      </Label>
      <Label x={850} y={245} anchor="end" size="sm" tone="danger" show={s === 5} delay={1.2}>
        40%
      </Label>
      <Label x={500} y={600} size="sm" tone="danger" wrap={820} show={s === 5} delay={1.4}>
        usually about 2%, then 40% overnight: the source broke. Alert or stop the load.
      </Label>
      <Label x={500} y={650} size="xs" tone="faint" show={s === 5}>
        illustrative numbers
      </Label>

      {/* 6: summary */}
      <Table
        x={60}
        y={180}
        columns={['statistic', 'can reveal']}
        colW={[260, 620]}
        rowH={60}
        rows={[
          ['row count', 'a missing or doubled load'],
          ['null %', 'missing values'],
          ['distinct count', 'one value written two ways'],
          ['min / max', 'impossible values, like -5'],
          ['top values', 'what is common, odd spellings'],
        ]}
        highlightRows={{ 1: 'accent', 2: 'accent', 3: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={600} size="sm" tone="success" wrap={880} show={s === 6} delay={0.8}>
        findings become automatic checks: country is never null, amount is above 0
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Scanning a column',
  steps: [
    { caption: 'Ten orders with a `country` and an `amount`. Scrolling a few rows, they look fine. **Profiling** means measuring what each column actually contains before you trust it.', duration: 9000 },
    { caption: 'The scanner reads every value of `country`, counting rows and **nulls** (missing values) as it goes. Two of ten are empty: a **null %** of 20%.', duration: 10500 },
    { caption: 'The **distinct count** is the number of different values. It is 4, but the business has only three countries. Listing them shows why: `in` and `IN` are the same country, written two ways.', duration: 11000 },
    { caption: 'The **top values** show the most common values and their counts: `IN` 4, `US` 2, `UK` 1, `in` 1. The common values look right, and the odd one stands out.', duration: 9500 },
    {
      caption: 'Now `amount`. The scanner keeps a running **min** and **max**. The max is 980, plausible. The min is -5: an order cannot cost less than zero, so something upstream is wrong.',
      duration: 11500,
      checkpoint: {
        prompt: 'Amounts: 120, 45, 300, 80, 60, 75, -5, 980, 150, 30. Which profile number exposes a problem?',
        options: ['The max, 980', 'The min, -5', 'The row count, 10'],
        answer: 1,
        explanation: 'A negative order amount is impossible, and the minimum finds it instantly, even in millions of rows.',
      },
    },
    { caption: 'In a pipeline you profile **every load** and compare with past loads. The null % of `country` is usually about 2%. Tonight it is 40%: the source broke, so you alert or stop before the bad data spreads.', duration: 12000 },
    { caption: 'The interview answer: profiling measures each column before you trust it: row count, null %, distinct count, min and max, top values. Each number exposes a defect, and good findings become automatic checks.', duration: 11000 },
  ],
  Scene,
});
