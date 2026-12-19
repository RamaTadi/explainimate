'use client';
import { Box, CodeBlock, Label, SceneTitle, Table, Timeline, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   operator (template) info · task accent · task instance states: success success, running warning, failed danger
 *   sensor checks: not yet muted, condition true success · the partner's file warning
 */

const TASK_CODE = `extract = BashOperator(task_id="extract",
                       bash_command="python extract.py")
load = BashOperator(task_id="load",
                    bash_command="python load.py")`;

const SENSOR_CODE = `wait = FileSensor(task_id="wait_for_file",
                  filepath="/data/orders.csv",
                  poke_interval=300, timeout=3600,
                  mode="reschedule")
wait >> load`;

/** Sensor timeline, minutes after 02:00. Checks every 5 minutes; the file lands at 02:12. */
const POKES = [0, 5, 10, 15];
const LANDS = 12;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sensor = s >= 3 && s <= 5;
  const revealed = s >= 4;

  const lanes = [
    { id: 'sensor', label: 'sensor', segments: POKES.filter((p) => revealed || p < 15).map((p) => ({ start: p, end: p + 0.8, tone: (p === 15 ? 'success' : 'muted') as 'success' | 'muted' })) },
    { id: 'file', label: 'file', segments: revealed ? [{ start: LANDS, end: 22, tone: 'warning' as const, label: 'landed 02:12' }] : [] },
    { id: 'load', label: 'load', segments: revealed ? [{ start: 15.5, end: 22, tone: 'accent' as const, label: 'runs' }] : [] },
  ];

  return (
    <>
      <SceneTitle sub="three words that sound alike, and a task that waits">Operators and tasks</SceneTitle>

      {/* operator -> tasks */}
      <Box x={200} y={300} w={330} h={96} label="BashOperator" sub="template: run a shell command" labelSize="sm" tone="info" fill="soft" show={s <= 1} />
      <Label x={200} y={220} size="xs" tone="info" show={s <= 1}>operator</Label>
      <Box x={720} y={240} w={300} h={80} label="task: extract" sub="python extract.py" labelSize="sm" tone="accent" fill="soft" show={s === 1} delay={1.1} />
      <Box x={720} y={370} w={300} h={80} label="task: load" sub="python load.py" labelSize="sm" tone="accent" fill="soft" show={s === 1} delay={1.6} />
      {s === 1 && <Travel key="t1" path={[[365, 290], [570, 240]]} label="fill in" size="xs" tone="info" absorb duration={0.9} />}
      {s === 1 && <Travel key="t2" path={[[365, 310], [570, 370]]} label="fill in" size="xs" tone="info" absorb delay={0.5} duration={0.9} />}
      <CodeBlock x={40} y={470} w={920} lineH={38} code={TASK_CODE} highlight={[1, 3]} show={s === 1} delay={0.3} />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.5}>
        a class for one kind of work: on its own it runs nothing
      </Label>

      {/* task instances */}
      <Table
        x={90}
        y={240}
        label="task instances: one per task per DAG run"
        columns={['task', '16 Dec', '17 Dec', '18 Dec']}
        colW={[190, 210, 210, 210]}
        rowH={60}
        rows={[
          ['extract', 'success', 'success', 'success'],
          ['load', 'success', 'failed', 'running'],
        ]}
        highlightCols={{ 3: 'accent' }}
        show={s === 2}
      />
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 2} delay={0.6}>
        each square has its own state, logs and retries
      </Label>
      <Label x={500} y={530} size="sm" tone="danger" wrap={860} show={s === 2} delay={1}>
        load for 17 Dec failed; load for 18 Dec is a different instance
      </Label>

      {/* sensor */}
      <Timeline lanes={lanes} x={60} y={200} w={880} laneH={70} domain={[0, 22]} ticks={[0, 5, 10, 15, 20]} tickFormat={(v) => `02:${String(v).padStart(2, '0')}`} show={sensor} />
      {POKES.map((p) => (
        <Label key={p} x={210 + (p + 0.4) * (730 / 22)} y={182} size="xs" tone={p === 15 ? 'success' : 'muted'} show={sensor && (revealed || p < 15)} delay={s === 3 ? 0.4 + p * 0.08 : s === 4 && p === 15 ? 0.6 : 0}>
          {p === 15 ? 'yes' : 'no'}
        </Label>
      ))}
      <CodeBlock x={40} y={480} w={920} lineH={36} code={SENSOR_CODE} highlight={c.pick({ 3: [3], 5: [4] })} show={sensor} delay={0.3} />
      <Label x={500} y={712} size="sm" tone="muted" wrap={900} show={s === 5} delay={0.6}>
        reschedule frees the worker slot between checks
      </Label>

      <Box x={500} y={420} w={880} h={210} tone="accent" fill="soft" show={s === 6}>
        <Label y={-66} size="sm">operator: a template for one kind of work</Label>
        <Label y={-28} size="sm">task: the operator with a task_id and arguments</Label>
        <Label y={10} size="sm">task instance: one run of a task, with a state</Label>
        <Label y={48} size="sm">sensor: a task that waits for a condition</Label>
        <Label y={84} size="sm" tone="muted">XCom: passes a small value to a later task</Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Template, task, instance, sensor',
  steps: [
    { caption: 'An **operator** is a template for one kind of work, written as a Python class. `BashOperator` runs a shell command. On its own it runs nothing.', duration: 8000 },
    { caption: 'Fill the template in, with a `task_id` and arguments, inside a DAG and you get a **task**. One operator class here gives two tasks, `extract` and `load`.', duration: 9500 },
    { caption: 'The DAG runs once a day. Each run makes a **task instance** of every task: one run of that task for that date, with its own state, logs and retries.', duration: 10000 },
    { caption: 'Some tasks must wait for the outside world, such as a partner\'s file. A **sensor** is an operator that checks a condition every `poke_interval`, here every 5 minutes. At 02:00, 02:05 and 02:10 the file is not there.', duration: 11000 },
    {
      caption: 'The file lands at 02:12. The sensor sees it at the 02:15 check, succeeds, and `load` starts right after.',
      duration: 9000,
      checkpoint: {
        prompt: 'The sensor checks every 5 minutes from 02:00. The file lands at 02:12. When does load start?',
        options: ['At 02:12, the moment the file lands', 'Just after the 02:15 check', 'At 03:00, when the timeout ends'],
        answer: 1,
        explanation: 'The sensor only notices at its next check, 02:15. It then succeeds and the downstream task is free to start.',
      },
    },
    { caption: 'A waiting sensor normally holds a worker slot the whole time. `mode="reschedule"` gives the slot back between checks, and `timeout` fails the sensor if the file never comes, so someone hears about it.', duration: 11000 },
    { caption: 'The interview answer: operator is the template, task is the filled-in template in a DAG, task instance is one run of it with a state. A sensor waits for a condition. **XCom** passes small values between tasks, covered next.', duration: 11000 },
  ],
  Scene,
});
