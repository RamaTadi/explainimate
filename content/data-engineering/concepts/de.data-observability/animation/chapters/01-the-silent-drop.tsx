'use client';
import { BarChart, Box, Label, LineChart, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   a healthy signal success · the signal that broke / alert danger
 *   normal range and history muted · alert threshold warning
 */

/* Rows loaded per day (illustrative). Days 1-6 average 10,050; day 7 is 80% below that. */
const ROWS = [10100, 9800, 10300, 9900, 10200, 10000, 2000];
const AVG = 10050;
const pts = (n: number) => ROWS.slice(0, n).map((v, i) => [i + 1, v] as [number, number]);

const GX = 90;
const GY = 320;
const GW = 520;
const GH = 250;

function Tile({ x, label, sub, tone, show, glow }: { x: number; label: string; sub: string; tone: Tone; show: boolean; glow?: boolean }) {
  return <Box key={sub} x={x} y={210} w={270} h={84} label={label} sub={sub} labelSize="sm" tone={tone} fill="soft" glow={glow} glowTone={tone} show={show} />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const day7 = s >= 2;
  const dash = s <= 3;

  return (
    <>
      <SceneTitle sub="watch the data, not only the jobs">Monitoring the orders pipeline</SceneTitle>

      {/* the dashboard tiles */}
      <Tile x={190} label="last run" sub="succeeded" tone="success" show={dash} />
      <Tile x={500} label="freshness" sub="40 min old" tone="success" show={dash} />
      <Tile x={810} label="rows loaded today" sub={day7 ? '2,000' : '10,000'} tone={day7 ? 'danger' : 'success'} glow={s === 2} show={dash} />

      {/* volume history */}
      <LineChart
        x={GX}
        y={GY}
        w={GW}
        h={GH}
        xDomain={[1, 7]}
        yDomain={[0, 12000]}
        xLabel="day"
        yLabel="rows loaded per day"
        series={[
          { id: 'avg', points: [[1, AVG], [7, AVG]], tone: 'muted', dashed: true, label: 'usual' },
          ...(s >= 1 ? [{ id: 'floor', points: [[1, AVG / 2], [7, AVG / 2]] as [number, number][], tone: 'warning' as Tone, dashed: true, label: 'alert line' }] : []),
          { id: 'rows', points: pts(6), tone: 'success' },
          ...(day7 ? [{ id: 'drop', points: [[6, ROWS[5]!], [7, ROWS[6]!]] as [number, number][], tone: 'danger' as Tone }] : []),
        ]}
        show={s >= 1 && dash}
      />

      {/* the alert */}
      <Box x={835} y={400} w={300} h={84} label="ALERT · orders volume" sub="2,000 rows · 80% below usual" labelSize="sm" tone="danger" fill="soft" glow={s === 2} glowTone="danger" show={s >= 2 && dash} delay={s === 2 ? 1.6 : 0} />
      <Label x={835} y={510} size="sm" tone="muted" wrap={260} show={s === 2} delay={2.2}>
        the job and freshness tiles stay green
      </Label>
      {['sent to: orders team', 'expected: about 10,000', 'link: today\'s run'].map((t, i) => (
        <Label key={t} x={835} y={500 + i * 40} size="sm" tone="muted" show={s === 3} delay={0.4 + i * 0.4}>
          {t}
        </Label>
      ))}
      <Label x={500} y={420} size="md" tone="muted" wrap={820} show={s === 0} delay={0.8}>
        green tiles say the job ran. Do they say the data is right?
      </Label>
      <Label x={GX + GW / 2} y={640} size="xs" tone="faint" show={s >= 1 && dash}>
        illustrative numbers
      </Label>

      {/* observability: split by region to find why */}
      <BarChart
        x={150}
        y={230}
        w={700}
        h={300}
        max={9000}
        format={(v) => v.toLocaleString('en-US')}
        yLabel="rows by region"
        bars={[
          { label: 'US yesterday', value: 2000, tone: 'muted' },
          { label: 'EU yesterday', value: 8000, tone: 'muted' },
          { label: 'US today', value: 2000, tone: 'success' },
          { label: 'EU today', value: 0, tone: 'danger' },
        ]}
        show={s === 4}
        delay={0.3}
      />
      <Label x={500} y={630} size="md" tone="danger" wrap={900} show={s === 4} delay={1.4}>
        the EU source stopped sending: that is the cause
      </Label>

      {/* summary */}
      <Table
        x={90}
        y={190}
        columns={['signal', 'question it answers']}
        colW={[240, 580]}
        rowH={64}
        rows={[
          ['job status', 'did the run succeed?'],
          ['freshness', 'how old is the newest data?'],
          ['volume', 'did the usual number of rows arrive?'],
          ['schema', 'did columns change?'],
          ['distribution', 'do the values look normal?'],
        ]}
        highlightRows={s === 5 ? {} : { 2: 'danger' }}
        show={s >= 5}
      />
      <Label x={500} y={650} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.8}>
        monitoring checks them · alerting tells the owner · observability explains why
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The silent drop',
  steps: [
    { caption: 'The orders pipeline runs once a day. **Monitoring** means measuring signals about it, such as whether the run succeeded and how fresh the table is, and checking them against rules.', duration: 9500 },
    { caption: 'Another signal is **volume**: rows loaded per day. For six days it sits near 10,000. An alert line at half the usual level marks "something is badly wrong".', duration: 9500 },
    {
      caption: 'Day 7: the job succeeds on time, but only 2,000 rows arrive. The volume check crosses the line and **alerting** fires. Status and freshness never noticed.',
      duration: 11000,
      checkpoint: {
        prompt: 'On day 7 the job succeeds on time but loads only 2,000 rows. Which check notices?',
        options: ['The job-failure alert', 'The freshness check', 'The volume check against recent history'],
        answer: 2,
        explanation: 'Nothing failed and the data is fresh. Only comparing the row count with its usual range shows the drop.',
      },
    },
    { caption: 'A good alert goes to the team that owns the table, with the number, the expected range and a link to the run, so someone can act at once.', duration: 9000 },
    { caption: '**Observability** is having enough signals to find out *why*. Splitting today\'s rows by region shows US is normal and EU is zero: the EU source stopped sending.', duration: 10500 },
    { caption: 'The five signals worth watching on every important table. Monitoring checks them, alerting tells the owner, observability explains the cause.', duration: 9000 },
    { caption: 'The interview answer: watch job status, freshness, volume, schema and distributions; alert on each table\'s normal range and route it to the owner. A pipeline can succeed and still load bad data.', duration: 10000 },
  ],
  Scene,
});
