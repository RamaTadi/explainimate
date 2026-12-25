'use client';
import { Box, Label, Meter, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   shoppers and their checkouts ink · app database info · analyst and report query warning
 *   warehouse accent · slow checkouts danger · healthy app success
 */

const SHOP: Point = [100, 290];
const APPDB: Point = [440, 290];
const ANALYST: Point = [860, 290];
const WH: Point = [860, 560];
const METER_X = 300;

const ROWS = [
  ['90410', 'Pune', '8.00'],
  ['90411', 'Delhi', '20.00'],
  ['90412', 'Pune', '12.50'],
  ['90413', 'Goa', '5.00'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const net = s <= 3;
  const reportOnApp = s === 1 || s === 2;
  const busy = s === 0 ? 0.2 : reportOnApp ? 0.95 : 0.2;
  const checkout = s === 2 ? 0.9 : 0.15;
  const checkoutDur = s === 2 ? 3 : 0.8;

  return (
    <>
      <SceneTitle sub="same SQL, opposite jobs">Operational database vs data warehouse</SceneTitle>

      {/* actors */}
      <NetNode kind="user" x={SHOP[0]} y={SHOP[1]} size={80} label="shoppers" tone="ink" show={net} />
      <NetNode kind="db" x={APPDB[0]} y={APPDB[1]} size={100} label="app database" sub="runs the shop" tone="info" glow={s === 2} show={net} />
      <NetNode kind="user" x={ANALYST[0]} y={ANALYST[1]} size={80} label="analyst" tone="warning" show={net && s >= 1} />

      {/* checkouts keep coming */}
      {net &&
        [0, 1, 2].map((i) => (
          <Travel key={`co-${s}-${i}`} path={[[SHOP[0] + 45, SHOP[1] - 20], [APPDB[0] - 60, APPDB[1] - 20]]} label="checkout" tone="ink" delay={0.3 + i * 0.9} duration={checkoutDur} absorb />
        ))}

      {/* the report: on the app (1-2) or on the warehouse (3) */}
      {reportOnApp && <Travel key="rep-app" path={[[ANALYST[0] - 45, ANALYST[1] + 20], [APPDB[0] + 60, APPDB[1] + 20]]} label="SUM 3 years" delay={s === 1 ? 0.4 : 0} duration={1.2} glow={s === 1} absorb />}
      <Label x={APPDB[0]} y={APPDB[1] - 105} size="sm" tone="warning" show={reportOnApp} delay={s === 1 ? 1.6 : 0}>
        scanning every order...
      </Label>

      {/* meters on the app database */}
      <Meter x={METER_X} y={450} w={280} value={net ? busy : 0} tone={reportOnApp ? 'warning' : 'info'} label="app DB busy" valueLabel={reportOnApp ? 'maxed' : 'light'} delay={s === 1 ? 1.6 : 0.3} duration={1.4} show={net} />
      <Meter x={METER_X} y={530} w={280} value={net ? checkout : 0} tone={s === 2 ? 'danger' : 'success'} label="checkout time" valueLabel={s === 2 ? 'slow' : 'fast'} delay={s === 2 ? 0.8 : 0.3} duration={1.6} show={net} />
      <Label x={440} y={590} size="xs" tone="faint" show={net} delay={0.5}>
        bars are illustrative
      </Label>

      {/* step 3: the warehouse takes the report */}
      <NetNode kind="db" x={WH[0]} y={WH[1]} size={110} label="data warehouse" sub="a copy, for analysis" tone="accent" show={s === 3} />
      {s === 3 && <Travel key="copy" path={[[APPDB[0] + 50, APPDB[1] + 50], [APPDB[0] + 50, WH[1]], [WH[0] - 70, WH[1]]]} label="hourly copy" tone="accent" delay={0.2} duration={1.4} absorb />}
      {s === 3 && <Travel key="rep-wh" path={[[ANALYST[0], ANALYST[1] + 60], [WH[0], WH[1] - 70]]} label="SUM 3 years" delay={1.6} duration={0.9} absorb />}
      <Label x={WH[0] - 40} y={WH[1] + 150} size="sm" tone="success" wrap={300} show={s === 3} delay={2.6}>
        report done, app untouched
      </Label>

      {/* step 4: how each is built */}
      <Label x={250} y={170} size="sm" weight={650} tone="info" show={s === 4}>app DB: rows together</Label>
      <Table x={40} y={200} columns={['id', 'city', 'amount']} colW={[130, 130, 130]} rowH={48} rows={ROWS} highlightRows={{ 2: 'info' }} show={s === 4} delay={0.2} />
      <Label x={235} y={480} size="sm" tone="info" wrap={400} show={s === 4} delay={0.8}>
        an index jumps straight to order 90412
      </Label>
      <Label x={750} y={170} size="sm" weight={650} tone="accent" show={s === 4}>warehouse: columns together</Label>
      {['id', 'city', 'amount'].map((col, i) => (
        <Box key={col} x={620 + i * 130} y={330} w={110} h={250} tone={i === 2 ? 'accent' : 'faint'} fill={i === 2 ? 'soft' : 'surface'} show={s === 4} delay={0.4 + i * 0.15} glow={i === 2} opacity={i === 2 ? 1 : 0.45}>
          <Label y={-100} size="xs" mono tone="muted">{col}</Label>
          {ROWS.map((r, ri) => (
            <Label key={ri} y={-50 + ri * 44} size="xs" mono>{r[i]}</Label>
          ))}
        </Box>
      ))}
      <Label x={750} y={520} size="sm" tone="accent" wrap={400} show={s === 4} delay={1}>
        SUM(amount) reads one column
      </Label>

      {/* step 5-6: comparison */}
      <Table
        x={50}
        y={170}
        columns={['', 'operational DB', 'data warehouse']}
        colW={[230, 320, 350]}
        rowH={58}
        rows={[
          ['serves', 'the application', 'analysts, reports'],
          ['typical query', 'one row, fast', 'millions of rows'],
          ['data', 'current state', 'history, many sources'],
          ['layout', 'rows + indexes', 'columns, many machines'],
          ['freshness', 'live', 'behind by one load'],
        ]}
        highlightRows={s === 5 ? { 1: 'accent' } : { 4: 'warning' }}
        show={s >= 5}
      />
    </>
  );
}

export default defineChapter({
  title: 'Keep reports off the app database',
  steps: [
    { caption: 'The **operational database** runs the shop. All day, shoppers send tiny queries: save this order, look up that one. Each touches one row and finishes in milliseconds, so the database is lightly loaded.', duration: 10000 },
    { caption: 'An analyst runs a report on the **same** database: total every order of the last three years. That query must read millions of rows, and the database gets busy scanning.', duration: 9000 },
    {
      caption: 'The big scan competes with checkouts for the **same CPU, memory and disk**. Checkouts that took milliseconds now wait. Real customers see a slow shop.',
      duration: 9500,
      checkpoint: {
        prompt: 'While the report scans three years of orders on the app database, what happens to the checkouts?',
        options: ['Nothing, they use different tables', 'They slow down: both compete for the same machine'],
        answer: 1,
        explanation: 'Both workloads share one server\'s CPU, memory and disk, so a huge scan steals capacity from the many small checkout queries.',
      },
    },
    { caption: 'The fix: a pipeline copies the data into a **data warehouse**, say every hour. The report runs there. The app database is back to light work and checkouts are fast again.', duration: 10000 },
    { caption: 'Each is built for its job. The app database keeps **rows together** and uses an index to jump to one order. A warehouse usually keeps **columns together**, so `SUM(amount)` reads only the amount column.', duration: 11000 },
    { caption: 'Side by side: the operational database serves the app with tiny queries on current data; the warehouse serves analysts with huge scans over history from many sources.', duration: 9000 },
    { caption: 'The trade-off is **freshness**: the warehouse is behind by the time between loads. The interview answer: the app database serves many tiny live queries; heavy reports go to a warehouse so they never compete with the app.', duration: 11000 },
  ],
  Scene,
});
