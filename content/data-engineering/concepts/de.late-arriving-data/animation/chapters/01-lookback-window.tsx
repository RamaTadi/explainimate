'use client';
import { BarChart, Box, Cells, CodeBlock, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   on-time rows ink · late row warning · wrong total danger · corrected total success
 *   lookback window accent
 */

const ROWS = [
  ['a', 'Mon', 'Mon', '40'],
  ['b', 'Mon', 'Mon', '60'],
  ['c', 'Tue', 'Tue', '50'],
  ['d', 'Wed', 'Wed', '70'],
  ['e', 'Mon', 'Wed', '30'],
];
const TX = 40;
const TY = 180;
const RH = 44;
const rowY = (i: number) => TY + RH * (i + 1) + RH / 2;

const CX = 600;
const CY = 210;
const CW = 340;
const CH = 200;
const barX = (i: number) => CX + (CW / 3) * i + CW / 6;

const CODE = `DELETE FROM daily_sales WHERE event_date >= :run_date - 2;
INSERT INTO daily_sales
SELECT event_date, SUM(amount) FROM events
WHERE event_date >= :run_date - 2
GROUP BY event_date;`;

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 3;
  const rows = s === 0 ? ROWS.slice(0, 3) : ROWS;
  const mon = s >= 3 ? 130 : 100;
  const monTone: Tone | undefined = s === 2 ? 'danger' : s === 3 ? 'success' : undefined;
  const wed = s >= 2 ? 70 : 0;

  return (
    <>
      <SceneTitle sub="a record that shows up after its day was processed">Late-arriving data</SceneTitle>

      {/* the events, with two times each */}
      <Table
        x={TX}
        y={TY}
        label="events (illustrative)"
        columns={['id', 'event day', 'arrived', 'amount']}
        colW={[70, 150, 130, 120]}
        rowH={RH}
        rows={rows}
        rowKeys={rows.map((r) => r[0]!)}
        highlightRows={s >= 1 ? { 4: 'warning' } : {}}
        highlightCols={s === 0 ? { 1: 'accent' } : {}}
        show={main}
        delay={s === 1 ? 1.1 : 0}
      />
      {s === 1 && ['d', 'e'].map((id, i) => <Travel key={id} path={[[260, 740], [260, rowY(3 + i)]]} label={`row ${id}`} tone={id === 'e' ? 'warning' : 'muted'} absorb delay={i * 0.35} />)}
      <Label x={255} y={470} size="sm" tone="warning" wrap={440} show={s === 1 || s === 2} delay={s === 1 ? 1.6 : 0}>
        row e: happened Monday, arrived Wednesday
      </Label>

      {/* totals per event day */}
      <BarChart
        x={CX}
        y={CY}
        w={CW}
        h={CH}
        max={150}
        yLabel="daily_sales, by event day"
        bars={[
          { label: 'Mon', value: mon, tone: monTone },
          { label: 'Tue', value: 50 },
          { label: 'Wed', value: wed, tone: s === 2 ? 'accent' : undefined },
        ]}
        format={(v) => (v ? String(v) : '')}
        show={main}
        delay={s === 3 ? 1.6 : 0}
      />
      <Label x={barX(0)} y={480} size="sm" tone="danger" wrap={330} show={s === 2} delay={0.8}>
        should be 130, stays 100
      </Label>
      {s === 3 && <Travel key="late" path={[[TX + 470, rowY(4)], [barX(0), rowY(4)], [barX(0), 330]]} label="+30" tone="warning" absorb glow duration={1.4} />}

      {/* the fix */}
      <CodeBlock x={40} y={500} w={920} lineH={38} code={CODE} highlight={[1, 4]} show={s === 3} delay={0.2} />

      {/* choosing the window */}
      <Cells x={130} y={250} cell={96} gap={10} values={DAYS} indices={false} label="Saturday's run, window of 3 event days" highlight={{ 3: 'accent', 4: 'accent', 5: 'accent', 0: 'warning' }} dim={[1, 2, 6]} show={s === 4} />
      <Label x={180} y={330} size="sm" tone="warning" show={s === 4} delay={0.6}>
        a Monday row arriving now
      </Label>
      <Box x={290} y={470} w={460} h={110} label="wider window" sub="catches later rows, costs more every run" labelSize="sm" tone="accent" fill="soft" show={s === 4} delay={1} />
      <Box x={730} y={470} w={400} h={110} label="later than the window" sub="weekly wider rerun, or set aside + alert" labelSize="sm" tone="warning" fill="soft" show={s === 4} delay={1.4} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 4} delay={1.8}>
        size the window from how late your data really arrives
      </Label>

      {/* summary */}
      <Table
        x={90}
        y={200}
        columns={['idea', 'what it means']}
        colW={[300, 520]}
        rowH={70}
        rows={[
          ['event time', 'when it happened'],
          ['arrival time', 'when the pipeline got it'],
          ['lookback window', 'rebuild the last N event days'],
          ['overwrite', 'rebuilding a day is harmless'],
        ]}
        highlightRows={{ 2: 'accent' }}
        show={s === 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'A Monday sale arrives on Wednesday',
  steps: [
    { caption: 'Every record carries two times: its **event time**, when it happened, and its **arrival time**, when the pipeline got it. The report sums sales by **event** day: Monday is 100, Tuesday 50.', duration: 10500 },
    { caption: 'Wednesday\'s load brings two new rows. Row d is a Wednesday sale. Row e is a Monday sale that only arrived now: **late-arriving data**.', duration: 9000 },
    { caption: 'A job that rebuilds only the run date\'s total writes Wednesday = 70 and stops. Row e was loaded, but Monday\'s total is never rebuilt, so it says 100 instead of 130. No error is raised.', duration: 11000 },
    {
      caption: 'The fix: every run rebuilds a **lookback window**, here the last three event days, from all the rows those days now have, overwriting them. Wednesday\'s run rewrites Mon, Tue and Wed, and Monday becomes 130.',
      duration: 13000,
      checkpoint: {
        prompt: 'Wednesday\'s run now rebuilds Mon, Tue and Wed from all their rows. What is Monday\'s total?',
        options: ['100', '130', '30'],
        answer: 1,
        explanation: 'Monday is recomputed from a, b and the late row e: 40 + 60 + 30 = 130.',
      },
    },
    { caption: 'Pick the window from how late data really arrives. A wider window catches later rows but costs more on every run. Rows later than any window need a plan: a periodic wider rerun, or set aside, counted and alerted.', duration: 12000 },
    { caption: 'The interview answer: group by event time, and on each run rebuild a lookback window of recent days, overwriting them, so late rows correct the old totals. Size the window from real lateness.', duration: 9500 },
  ],
  Scene,
});
