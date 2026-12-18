'use client';
import { Label, LineChart, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Point, type Series } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   app users ink · primary database info · read replica / snapshot success
 *   pipeline extract warning · slow app / lost row danger
 */

const USERS: Point = [120, 210];
const PRIMARY: Point = [420, 210];
const PIPE: Point = [860, 210];
const REPLICA: Point = [420, 390];
const FILES: Point = [860, 390];

const FLAT: Series = { id: 'flat', points: [[0, 20], [10, 20]], tone: 'success' };
const SPIKE: Series = { id: 'spike', points: [[0, 20], [3, 20], [3.6, 230], [6.4, 250], [7, 20], [10, 20]], tone: 'danger' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 3;

  return (
    <>
      <SceneTitle sub="copy the data out without slowing the app">Ingesting from a database</SceneTitle>

      {/* actors */}
      <NetNode kind="user" x={USERS[0]} y={USERS[1]} size={90} label="app users" show={diagram} />
      <NetNode kind="db" x={PRIMARY[0]} y={PRIMARY[1]} size={90} label="primary" sub="serves the app" tone="info" glow={s === 1} show={diagram} />
      <NetNode kind="function" x={PIPE[0]} y={PIPE[1]} size={90} label="pipeline" tone="warning" show={diagram && s >= 1} />
      <NetNode kind="db" x={REPLICA[0]} y={REPLICA[1]} size={90} label="read replica" sub="read-only copy, seconds behind" tone="success" show={diagram && s >= 2} />
      <NetNode kind="storage" x={FILES[0]} y={FILES[1]} size={90} label="snapshot files" sub="tables as of 02:00" tone="success" show={diagram && s === 3} />

      {/* users always talk to the primary */}
      {diagram && [0, 1, 2].map((i) => <Travel key={`u${s}-${i}`} path={[[165, 210], [375, 210]]} label="click" tone="info" absorb delay={0.2 + i * 0.8} duration={0.8} />)}

      {/* step 1: heavy extract on the primary */}
      {s === 1 && <Travel key="heavy" path={[[815, 210], [465, 210]]} label="SELECT … JOIN (millions)" tone="warning" glow absorb delay={0.6} duration={1.4} />}
      {/* step 2: extract from the replica */}
      {s === 2 && <Travel key="sync" path={[[420, 255], [420, 345]]} label="sync" tone="success" absorb duration={0.8} />}
      {s === 2 && <Travel key="rep" path={[[465, 390], [860, 390], [860, 255]]} label="extract" tone="warning" absorb delay={0.8} duration={1.6} />}
      {/* step 3: export once, pipeline reads files */}
      {s === 3 && <Travel key="exp" path={[[465, 210], [640, 210], [640, 390], [815, 390]]} label="export" tone="success" absorb duration={1.2} />}
      {s === 3 && <Travel key="files" path={[[860, 345], [860, 255]]} label="read files" tone="warning" absorb delay={1.4} duration={0.8} />}

      {/* the app's response time */}
      <LineChart x={140} y={605} w={760} h={95} xDomain={[0, 10]} yDomain={[0, 260]} xLabel="time" yLabel="app response time" series={[s === 1 ? SPIKE : FLAT]} show={diagram} delay={s === 1 ? 1.6 : 0.4} />
      <Label x={900} y={585} anchor="end" size="xs" tone={s === 1 ? 'danger' : 'success'} show={diagram} delay={s === 1 ? 2.4 : 0.8}>
        {s === 1 ? 'about 20 ms → 250 ms while the extract runs' : 'about 20 ms (illustrative)'}
      </Label>

      {/* step 4: tables copied at different moments break an inner join */}
      <Table x={40} y={200} label="orders @ 09:30" columns={['order', 'customer']} colW={[110, 140]} rowH={50} rows={[[101, 'c1'], [102, 'c2'], [103, 'c9']]} highlightRows={{ 2: 'warning' }} show={s === 4} />
      <Table x={340} y={200} label="customers @ 09:00" columns={['id', 'city']} colW={[90, 130]} rowH={50} rows={[['c1', 'Pune'], ['c2', 'Delhi']]} show={s === 4} delay={0.3} />
      <Table x={620} y={200} label="INNER JOIN" columns={['order', 'city']} colW={[110, 210]} rowH={50} rows={[[101, 'Pune'], [102, 'Delhi']]} highlightRows={{ 0: 'success', 1: 'success' }} show={s === 4} delay={1} />
      <Label x={500} y={460} size="sm" tone="danger" wrap={880} show={s === 4} delay={1.8}>
        c9 signed up at 09:10 and ordered at 09:20: not in the 09:00 customers copy, so order 103 vanishes
      </Label>
      <Label x={500} y={560} size="sm" tone="success" wrap={880} show={s === 4} delay={2.8}>
        fix: copy related tables from one snapshot, the same moment
      </Label>

      {/* comparison */}
      <Table
        x={40}
        y={190}
        columns={['read from', 'load on the app', 'freshness']}
        colW={[290, 300, 330]}
        rowH={64}
        rows={[
          ['primary', 'high: users wait', 'live'],
          ['read replica', 'none', 'seconds behind'],
          ['snapshot export', 'one export, then none', 'as of the snapshot'],
        ]}
        highlightRows={{ 0: 'danger', 1: 'success', 2: 'success' }}
        show={s >= 5}
      />
      <Label x={500} y={510} size="sm" tone="muted" wrap={880} show={s >= 5} delay={0.8}>
        and keep reads small: needed columns, changed rows only, chunks by id, quiet hours
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Spare the primary',
  steps: [
    { caption: 'Users click around the app, and each click reads or writes the **primary** database: the one the app depends on. Response time is a steady 20 milliseconds or so (illustrative).', duration: 9500 },
    { caption: 'The pipeline runs its extract **on the primary**: a full scan of orders joined to customers, millions of rows. It competes with users for CPU, disk and memory, and the app slows to a crawl.', duration: 11500 },
    {
      caption: 'Point the pipeline at a **read replica** instead: a read-only copy the database keeps in sync, a few seconds behind. The heavy read lands on the replica, and the app stays at 20 ms.',
      duration: 11500,
      checkpoint: {
        prompt: 'Users must not feel the nightly extract. Where should the pipeline read from?',
        options: ['The primary, but faster', 'A read-only copy of the database, such as a read replica', 'Directly from the app\'s screens'],
        answer: 1,
        explanation: 'A read replica holds the same data, kept in sync. Reading there moves the heavy work off the primary that users depend on.',
      },
    },
    { caption: 'Or use a **snapshot export**: the database writes its tables, as they were at one moment, to files. The pipeline reads the files, so the live database does no extra work during the load.', duration: 11000 },
    { caption: 'One more trap. `orders` was copied at 09:30, but `customers` at 09:00. Customer c9 signed up at 09:10, so order 103 has no match, and an **INNER JOIN**, which keeps only matching rows, silently drops it.', duration: 13000 },
    { caption: 'Compared: the primary is live but users pay for it. A replica is seconds behind and costs the app nothing. A snapshot is as of one moment and costs only the export itself. Either way, read only the columns and changed rows you need.', duration: 12000 },
    { caption: 'The interview answer: never run heavy extracts on the primary. Read from a read replica or a snapshot export, keep reads small and chunked, and copy related tables from the same point in time so joins still match.', duration: 11000 },
  ],
  Scene,
});
