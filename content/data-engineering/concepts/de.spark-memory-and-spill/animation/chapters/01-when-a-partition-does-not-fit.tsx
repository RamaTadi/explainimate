'use client';
import { Box, Cells, Label, Meter, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the executor info · execution memory accent · storage memory (cache) success · overhead muted
 *   incoming shuffle rows warning · local disk and spilled chunks muted · OOM danger
 */

const MX = 80;
const MW = 520;
const EXEC_Y = 340;
const STORE_Y = 440;
const OVER_Y = 540;
const IN: [number, number] = [830, 215];
const DISK: [number, number] = [830, 470];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 6;
  const oom = s === 5;
  const shared = s === 6;
  const exec = c.pick({ 0: 0, 2: 1, 3: 0.4, 4: 0.85, 5: 1, 6: 0 }) as number;
  const execTone: Tone = oom ? 'danger' : 'accent';
  const execLabel = c.pick({ 0: '', 2: 'full', 3: 'freed', 4: '', 5: 'OOM', 6: '' }) as string;
  const coreTones: Record<number, Tone> = s === 6 ? { 0: 'warning', 1: 'warning', 2: 'warning', 3: 'warning' } : s >= 2 && s <= 5 ? { 0: oom ? 'danger' : 'warning' } : {};

  return (
    <>
      <SceneTitle sub="spill when data does not fit · out-of-memory when it cannot spill">Executor memory and spill</SceneTitle>

      <Swimlane x={40} y={150} w={600} h={460} title="one executor: fixed memory" tone="info" active={s === 0} show={main} />
      <Label x={MX} y={235} size="sm" tone="muted" anchor="start" show={main}>
        cores
      </Label>
      <Cells values={shared ? ['t1', 't2', 't3', 't4'] : s >= 2 ? ['t1', '', '', ''] : ['', '', '', '']} x={170} y={235} cell={56} gap={10} indices={false} highlight={coreTones} show={main} keys={[0, 1, 2, 3]} />
      <Label x={455} y={235} size="sm" tone="warning" anchor="start" show={shared} delay={0.3}>
        4 tasks share it
      </Label>

      {/* memory regions */}
      <Meter x={MX} y={EXEC_Y} w={MW} h={30} value={exec} tone={execTone} label="execution: shuffles, joins, sorts" valueLabel={execLabel} duration={s === 2 ? 2 : 1} delay={s === 2 ? 1 : s === 3 ? 1.4 : 0.3} show={s >= 1 && main && !shared} />
      {shared &&
        [0, 1, 2, 3].map((k) => (
          <Meter key={k} x={MX + k * (MW / 4)} y={EXEC_Y} w={MW / 4 - 10} h={30} value={0.9} tone="warning" label={k === 0 ? 'execution, split 4 ways' : undefined} duration={1} delay={0.4 + k * 0.15} />
        ))}
      <Meter x={MX} y={STORE_Y} w={MW} h={30} value={0.3} tone="success" label="storage: cached data" show={s >= 1 && main} delay={0.4} />
      <Label x={820} y={STORE_Y - 40} size="sm" tone="muted" wrap={280} show={s === 1} delay={0.8}>
        execution and storage: one shared pool, each can borrow from the other
      </Label>
      <Meter x={MX} y={OVER_Y} w={MW} h={30} value={0.25} tone="muted" label="overhead: outside the pool, e.g. Python workers" show={s >= 1 && main} delay={0.6} />

      {/* incoming shuffle partition */}
      <Box x={IN[0]} y={IN[1]} w={250} h={80} label="big shuffle partition" labelSize="sm" tone="warning" fill="soft" show={s >= 2 && s <= 4} />
      {s === 2 && [0, 1, 2].map((k) => <Travel key={k} path={[[IN[0] - 125, IN[1]], [640, IN[1]], [640, EXEC_Y + 15], [MX + 120 + k * 140, EXEC_Y + 15]]} label="rows" tone="warning" duration={1.2} delay={0.2 + k * 0.5} absorb />)}
      {s === 4 && [0, 1].map((k) => <Travel key={k} path={[[IN[0] - 125, IN[1]], [640, IN[1]], [640, EXEC_Y + 15], [MX + 200 + k * 140, EXEC_Y + 15]]} label="rows" tone="warning" duration={1.2} delay={0.2 + k * 0.4} absorb />)}

      {/* local disk and spill */}
      <NetNode kind="storage" x={DISK[0]} y={DISK[1]} label="local disk" size={100} tone="muted" show={s >= 3 && s <= 4} active={s === 3} />
      {s === 3 && <Travel path={[[MX + MW, EXEC_Y + 15], [700, EXEC_Y + 15], [700, DISK[1]], [DISK[0] - 60, DISK[1]]]} label="sorted chunk" tone="muted" duration={1.3} delay={0.2} absorb glow />}
      {s === 4 && <Travel path={[[DISK[0] - 60, DISK[1]], [700, DISK[1]], [700, EXEC_Y + 15], [MX + MW, EXEC_Y + 15]]} label="merge back" tone="muted" duration={1.3} delay={1.4} absorb />}
      <Label x={DISK[0]} y={DISK[1] + 105} size="sm" tone="muted" show={s >= 3 && s <= 4} delay={s === 3 ? 1.5 : 0}>
        {s === 3 ? 'spilled: 1 chunk' : 'slower, but it survives'}
      </Label>

      {/* OOM */}
      <Box x={IN[0]} y={IN[1]} w={290} h={90} label="one value, held whole" sub="e.g. a hot key's list" labelSize="sm" tone="danger" fill="soft" show={oom} />
      {oom && <Travel path={[[IN[0] - 125, IN[1]], [640, IN[1]], [640, EXEC_Y + 15], [MX + 300, EXEC_Y + 15]]} label="cannot split" tone="danger" duration={1.3} delay={0.3} absorb glow />}
      <Label x={DISK[0]} y={DISK[1]} size="sm" tone="danger" wrap={260} show={oom} delay={1.7}>
        OutOfMemoryError: the task fails, retries, the job fails
      </Label>

      {/* fixes */}
      <Label x={500} y={200} size="md" tone="success" show={s === 7}>
        what to change
      </Label>
      {['more shuffle partitions, so each is smaller', 'fix skewed keys that make one huge partition', 'more memory per task: more executor memory or fewer cores', 'filter and select before the shuffle', 'avoid collect() and broadcasting big tables'].map((t, i) => (
        <Label key={i} x={500} y={280 + i * 70} size="sm" tone="ink" show={s === 7} delay={0.2 + i * 0.2}>
          {t}
        </Label>
      ))}
      <Label x={500} y={400} size="md" tone="ink" wrap={860} show={s === 8} delay={0.3}>
        Too big for memory → spill to disk, slower. Cannot be split → out of memory.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'When a partition does not fit',
  steps: [
    { caption: 'An **executor** is one process with a fixed amount of memory. It runs one task per core, so several tasks at once.', duration: 7500 },
    { caption: 'Its memory has three parts. **Execution** memory is working space for shuffles, joins and sorts. **Storage** memory holds cached data; the two share one pool and borrow from each other. **Overhead** sits outside the pool, for example for the Python processes that run PySpark code.', duration: 13500 },
    { caption: 'A task starts on a **big shuffle partition**. Rows stream in and execution memory fills up, until it is full and more rows are still coming.', duration: 9500 },
    {
      caption: 'Spark **spills**: it sorts what it holds, writes it as a chunk to a file on the executor\'s local disk, frees the memory and keeps reading.',
      duration: 10000,
      checkpoint: {
        prompt: 'Execution memory is full and rows of this partition keep arriving. What does Spark do first?',
        options: ['Crashes with an out-of-memory error', 'Writes what it holds to local disk, frees memory and continues', 'Drops the extra rows'],
        answer: 1,
        explanation: 'Shuffles, sorts and aggregations can spill: data that does not fit is written to local disk in chunks and merged back later.',
      },
    },
    { caption: 'It may spill several times. At the end, the chunks on disk are **merged** with what is in memory. The job survives but pays extra disk writes and reads. The Spark UI shows this as spill: a sign partitions are too big.', duration: 12000 },
    { caption: 'Spill only works for data that can be cut into pieces. One value that must be held **whole**, such as a list built for one hot key, a broadcast table that is too big, or Python memory beyond the overhead, cannot spill. That is an **out-of-memory error**: the task fails, is retried, and the job fails.', duration: 14000 },
    { caption: 'The tasks running at the same time **share** execution memory. With 4 cores, each task gets roughly a quarter. More cores per executor means less memory per task.', duration: 9500 },
    { caption: 'So the fixes follow the cause: smaller partitions, fixing skew, more memory per task, less data before the shuffle, and no `collect()` or oversized broadcasts.', duration: 10000 },
    { caption: 'Interview answer: executor memory is shared by its running tasks, execution for shuffles and joins, storage for cache, plus overhead. A partition that does not fit spills to disk and gets slower. OOM comes from data that cannot spill, big broadcasts, Python memory, or `collect()` on the driver.', duration: 13000 },
  ],
  Scene,
});
