'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   DAG files and web UI ink · scheduler accent · executor and workers info
 *   metadata database warning · a task (work in flight) warning chip · success success
 */

const P = {
  files: [130, 250] as const,
  sched: [400, 250] as const,
  exec: [650, 250] as const,
  w1: [880, 200] as const,
  w2: [880, 400] as const,
  db: [400, 500] as const,
  ui: [130, 500] as const,
};
const SZ = 96;

/** Task states in the metadata database, per step. */
const STATES: Record<number, string[][]> = {
  0: [],
  2: [['extract', 'queued']],
  3: [['extract', 'running']],
  4: [['extract', 'success']],
  5: [['extract', 'success'], ['transform', 'running']],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const parts = s <= 6;
  const rows = c.pick(STATES);
  const tone = (st: string) => (st === 'success' ? 'success' : st === 'running' ? 'warning' : 'info');

  return (
    <>
      <SceneTitle sub="who does what, and how they coordinate">Airflow's parts</SceneTitle>

      <NetNode kind="storage" x={P.files[0]} y={P.files[1]} size={SZ} label="DAG files" sub="Python" show={parts} />
      <NetNode kind="cpu" x={P.sched[0]} y={P.sched[1]} size={SZ} label="scheduler" tone="accent" glow={s === 1 || s === 5} show={parts} delay={0.2} />
      <NetNode kind="queue" x={P.exec[0]} y={P.exec[1]} size={SZ} label="executor" tone="info" glow={s === 2} show={parts} delay={0.4} />
      <NetNode kind="server" x={P.w1[0]} y={P.w1[1]} size={84} label="worker 1" tone="info" glow={s === 3} show={parts} delay={0.6} />
      <NetNode kind="server" x={P.w2[0]} y={P.w2[1]} size={84} label="worker 2" tone="info" glow={s === 5} show={parts} delay={0.7} />
      <NetNode kind="db" x={P.db[0]} y={P.db[1]} size={SZ} label="metadata DB" tone="warning" glow={s === 4} show={parts} delay={0.8} />
      <NetNode kind="client" x={P.ui[0]} y={P.ui[1]} size={SZ} label="web UI" glow={s === 6} show={parts} delay={1} />

      {/* fixed wiring */}
      <Arrow from={P.files} to={P.sched} trim={56} tone="faint" draw={false} show={parts} />
      <Arrow from={P.sched} to={P.exec} trim={56} tone="faint" draw={false} show={parts} />
      <Arrow from={P.exec} to={P.w1} trim={[56, 48]} tone="faint" draw={false} show={parts} />
      <Arrow from={P.exec} to={P.w2} trim={[56, 48]} tone="faint" draw={false} show={parts} />
      <Arrow from={[P.sched[0], 345]} to={[P.db[0], 446]} head="both" tone="faint" draw={false} show={parts} />
      <Arrow from={P.ui} to={P.db} trim={56} tone="faint" draw={false} show={parts} />

      {/* the task states the database holds */}
      <Table x={560} y={545} label="task states in the DB" columns={['task', 'state']} colW={[160, 160]} rowH={42} rows={rows} rowKeys={rows.map((r) => r[0]!)} highlightRows={Object.fromEntries(rows.map((r, i) => [i, tone(r[1]!)]))} show={parts && s >= 2} delay={s === 2 ? 1.6 : s === 3 || s === 4 ? 1.2 : s === 5 ? 2.2 : 0} />

      {/* step 1: parse the files */}
      {s === 1 && <Travel key="parse" path={[[P.files[0] + 50, P.files[1]], [P.sched[0] - 50, P.sched[1]]]} label="parse" size="xs" tone="muted" absorb duration={1} />}
      {s === 1 && <Travel key="store" path={[[P.sched[0], 345], [P.db[0], P.db[1] - 56]]} label="DAG + schedule" size="xs" tone="muted" absorb delay={1.2} duration={1} />}
      <Label x={500} y={140} size="sm" tone="accent" show={s === 1} delay={0.4}>DAG daily_sales: extract &gt;&gt; transform</Label>

      {/* step 2: midnight, a DAG run; extract is ready and queued */}
      <Label x={500} y={140} size="sm" tone="accent" show={s === 2}>00:00: new DAG run for 18 Dec</Label>
      {s === 2 && <Travel key="q" path={[[P.sched[0] + 50, P.sched[1]], [P.exec[0] - 50, P.exec[1]]]} label="extract" size="xs" tone="warning" absorb duration={1} delay={0.4} />}

      {/* step 3: worker 1 runs it */}
      {s === 3 && <Travel key="run" path={[[P.exec[0] + 50, P.exec[1] - 10], [P.w1[0] - 46, P.w1[1]]]} label="extract" size="xs" tone="warning" absorb duration={0.9} />}

      {/* step 4: success reported */}
      {s === 4 && <Travel key="ok" path={[[P.w1[0], P.w1[1] + 46], [P.w1[0] - 60, 330], [P.db[0] + 54, P.db[1] - 20]]} label="success" size="xs" tone="success" absorb duration={1.2} />}

      {/* step 5: scheduler reads, transform is ready */}
      {s === 5 && <Travel key="read" path={[[P.db[0], P.db[1] - 54], [P.sched[0], 345]]} label="read" size="xs" tone="warning" absorb duration={0.8} />}
      {s === 5 && <Travel key="t" path={[[P.sched[0] + 50, P.sched[1]], [P.exec[0] - 50, P.exec[1]], [P.exec[0] + 50, P.exec[1] + 20], [P.w2[0] - 46, P.w2[1]]]} label="transform" size="xs" tone="warning" absorb delay={1} duration={1.4} />}

      {/* step 6: the UI only reads the DB */}
      {s === 6 && <Travel key="ui" path={[[P.db[0] - 54, P.db[1]], [P.ui[0] + 54, P.ui[1]]]} label="states" size="xs" tone="warning" absorb duration={1} />}
      <Label x={500} y={140} size="sm" tone="muted" wrap={880} show={s === 6} delay={0.6}>no part calls another directly: all go through the DB</Label>

      <Box x={500} y={420} w={880} h={210} tone="accent" fill="soft" show={s === 7}>
        <Label y={-66} size="sm">scheduler: parses DAGs, creates runs, picks ready tasks</Label>
        <Label y={-28} size="sm">executor: sends tasks to workers; workers run the code</Label>
        <Label y={10} size="sm">metadata DB: every run and task state</Label>
        <Label y={50} size="sm" tone="muted">the scheduler reads it to queue the next task;</Label>
        <Label y={82} size="sm" tone="muted">the web UI displays it</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'One task through Airflow',
  steps: [
    { caption: 'Airflow is a few cooperating parts: **DAG files** in a folder, a **scheduler**, an **executor**, **workers**, a **metadata database** and a **web UI**. Follow one task through them.', duration: 10000 },
    { caption: 'The **scheduler** regularly reads the DAG files and stores each DAG\'s tasks, dependencies and schedule in the **metadata database**, an ordinary SQL database.', duration: 9500 },
    { caption: 'At midnight the schedule is due, so the scheduler creates a **DAG run** for 18 December. `extract` has nothing upstream, so it is ready: the **executor**, which decides how tasks run, puts it in the queue.', duration: 11000 },
    { caption: 'A **worker**, a process that runs task code, picks up `extract` and runs it. Its state in the database changes to **running**.', duration: 8500 },
    { caption: 'The worker finishes and reports **success**, which is written to the metadata database. The worker does not start anything else.', duration: 8500 },
    {
      caption: 'On its next loop the scheduler reads the database, sees `extract` succeeded, so `transform` is now ready. It is queued and worker 2 runs it.',
      duration: 10500,
      checkpoint: {
        prompt: '`extract` is marked success in the metadata database. What makes `transform` start?',
        options: ['Worker 1 calls transform when it finishes', 'The scheduler reads the success from the database and queues transform', 'The web UI starts it'],
        answer: 1,
        explanation: 'Workers only run tasks and report states. The scheduler reads the states, sees transform\'s upstream is done and hands it to the executor.',
      },
    },
    { caption: 'The web UI only reads the database to draw its green and red boxes. Everything coordinates through the database, so tasks can run on any worker, and a worker that dies stops reporting and its task can be retried.', duration: 11500 },
    { caption: 'The interview answer: the scheduler parses DAGs, creates runs and picks ready tasks; the executor sends them to workers; every state lands in the metadata database, which drives the next step and the UI.', duration: 10500 },
  ],
  Scene,
});
