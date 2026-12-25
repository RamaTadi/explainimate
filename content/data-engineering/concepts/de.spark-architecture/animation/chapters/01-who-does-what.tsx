'use client';
import { Arrow, Box, Cells, Label, Meter, SceneTitle, Swimlane, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   driver accent · cluster manager muted · executors info · tasks in flight warning
 *   results returning success · failures and memory overflow danger
 */

const DRV: [number, number] = [170, 500];
const CM: [number, number] = [420, 200];
const EX = 790;
const EY = [360, 500, 640];
const CELL = 40;
const GAP = 8;
const coreX = (i: number) => cellX(EX - 96, i, CELL, GAP);
const CORE_DY = 18;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const exOn = s >= 2;
  const dead = s === 6;
  const busy = s >= 4 && s <= 6;
  const coreTone: Tone = s === 5 ? 'success' : 'warning';
  const coreTones = (e: number): Record<number, Tone> => (busy && !(dead && e === 1) ? { 0: coreTone, 1: coreTone, 2: coreTone, 3: coreTone } : {});

  return (
    <>
      <SceneTitle sub="one driver plans, many executors work, a cluster manager hands out machines">Spark architecture</SceneTitle>

      {/* driver */}
      <Box x={DRV[0]} y={DRV[1]} w={240} h={120} label="driver" sub="runs your program" tone="accent" fill="soft" glow={s === 0 || s === 4} strokeWidth="bold" />
      <Label x={DRV[0] + 60} y={DRV[1] - 90} size="sm" mono tone="muted" show={s === 0} delay={0.4}>
        spark = SparkSession...
      </Label>

      {/* cluster manager */}
      <Box x={CM[0]} y={CM[1]} w={300} h={84} label="cluster manager" sub="hands out machines" tone="muted" fill="surface" show={s >= 1} dashed={s >= 5} />
      {s === 1 && <Travel path={[[DRV[0], DRV[1] - 60], [DRV[0], CM[1]], [CM[0] - 150, CM[1]]]} label="3 × 4 cores" tone="accent" duration={1.2} delay={0.3} absorb />}

      {/* worker machines + executors */}
      <Swimlane x={625} y={250} w={340} h={470} title="worker machines" tone="info" active={s === 2 || s === 4} show={s >= 1} />
      {s === 2 && EY.map((y, i) => <Travel key={i} path={[[CM[0] + 150, CM[1]], [EX, CM[1]], [EX, y - 50]]} label="start" tone="muted" duration={1} delay={0.2 + i * 0.25} absorb />)}
      {EY.map((y, i) => (
        <Box key={`ex${i}`} x={EX} y={y} w={300} h={110} tone={dead && i === 1 ? 'danger' : 'info'} fill="soft" show={exOn} delay={s === 2 ? 1 + i * 0.25 : 0} opacity={dead && i === 1 ? 0.4 : 1}>
          <Label y={-30} size="sm" tone={dead && i === 1 ? 'danger' : 'ink'}>
            {dead && i === 1 ? 'executor 2: lost' : `executor ${i + 1} · 4 cores`}
          </Label>
        </Box>
      ))}
      {EY.map((y, i) => (
        <Cells key={`c${i}`} values={['', '', '', '']} x={EX - 96} y={y + CORE_DY} cell={CELL} gap={GAP} indices={false} highlight={coreTones(i)} show={exOn} delay={s === 2 ? 1.2 + i * 0.25 : 0} />
      ))}

      {/* direct links executor ↔ driver */}
      {EY.map((y, i) => (
        <Arrow key={`l${i}`} from={[EX - 150, y]} to={[DRV[0] + 120, DRV[1]]} tone={s === 5 ? 'success' : dead && i === 1 ? 'danger' : 'info'} dashed={dead && i === 1} head="none" trim={8} show={s >= 3} delay={s === 3 ? 1 + i * 0.2 : 0} />
      ))}

      {/* register */}
      {s === 3 && EY.map((y, i) => <Travel key={i} path={[[EX - 150, y], [DRV[0] + 120, DRV[1]]]} label="ready" tone="info" duration={1} delay={0.2 + i * 0.2} absorb />)}
      <Label x={420} y={680} size="sm" tone="muted" wrap={380} show={s === 3} delay={1}>
        executors talk to the driver directly
      </Label>

      {/* tasks */}
      {s === 4 &&
        EY.flatMap((y, e) => [0, 1, 2, 3].map((k) => <Travel key={`${e}-${k}`} path={[[DRV[0] + 120, DRV[1]], [coreX(k), y + CORE_DY]]} label={`t${e * 4 + k + 1}`} tone="warning" duration={1} delay={0.2 + (e * 4 + k) * 0.1} absorb />))}
      <Label x={DRV[0]} y={DRV[1] + 100} size="sm" tone="accent" wrap={300} show={s === 4} delay={0.3}>
        12 tasks, one per partition
      </Label>

      {/* results */}
      {s === 5 && EY.map((y, i) => <Travel key={i} path={[[EX - 150, y], [DRV[0] + 120, DRV[1]]]} label="result" tone="success" duration={1.1} delay={0.3 + i * 0.25} absorb glow />)}
      <Label x={420} y={290} size="sm" tone="muted" show={s === 5} delay={0.3}>
        not through here
      </Label>

      {/* executor failure */}
      {dead && [0, 1, 2, 3].map((k) => <Travel key={k} path={[[EX, EY[1]!], [EX + 170, EY[1]!], [EX + 170, k < 2 ? EY[0]! : EY[2]!], [coreX(k), (k < 2 ? EY[0]! : EY[2]!) + CORE_DY]]} label={`t${k + 5}`} tone="warning" duration={1.2} delay={0.5 + k * 0.15} absorb />)}
      <Label x={DRV[0]} y={DRV[1] + 100} size="sm" tone="danger" wrap={300} show={dead} delay={0.3}>
        driver re-runs t5 to t8 elsewhere
      </Label>

      {/* collect */}
      {s === 7 && EY.map((y, i) => <Travel key={i} path={[[EX - 150, y], [DRV[0] + 120, DRV[1]]]} label="all rows" tone="danger" duration={1.2} delay={0.3 + i * 0.3} absorb />)}
      <Meter x={DRV[0] - 120} y={DRV[1] + 110} w={240} h={16} value={s === 7 ? 1 : 0.1} duration={2} delay={0.5} tone="danger" label="driver memory" valueLabel={s === 7 ? 'full' : undefined} show={s === 7} />
      <Label x={DRV[0]} y={DRV[1] + 175} size="sm" mono tone="danger" show={s === 7} delay={2.3}>
        collect() on big data
      </Label>

      <Label x={320} y={625} size="sm" tone="ink" wrap={580} show={s === 8} delay={0.3}>
        driver dies → the whole application dies
      </Label>
      <Label x={320} y={685} size="sm" tone="ink" wrap={580} show={s === 8} delay={0.6}>
        executor dies → its tasks re-run elsewhere
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Who does what',
  steps: [
    { caption: 'You start a Spark program. The process that runs your main code, the one that creates the `SparkSession`, is the **driver**. There is exactly one per application, and it is the brain: it plans and coordinates.', duration: 10000 },
    { caption: 'The driver asks the **cluster manager** for resources: here 3 executors with 4 cores each. The cluster manager owns the machines; Kubernetes, YARN or Spark\'s own standalone manager can play this role.', duration: 10500 },
    { caption: 'The cluster manager starts **executors** on worker machines. An executor is a process with its own memory and some **cores**; each core runs one task at a time.', duration: 9500 },
    { caption: 'Each executor **registers directly with the driver**. From now on they talk to each other without the cluster manager in between.', duration: 8000 },
    { caption: 'Your code calls an action, such as `write`. The driver splits the plan into **tasks**, one per partition of the data, and sends them to free cores. 12 tasks fill the 12 cores.', duration: 10000 },
    {
      caption: 'Executors run the tasks and send status and results **straight back to the driver**. The cluster manager only handed out machines; it never runs your code or carries your data.',
      duration: 10000,
      checkpoint: {
        prompt: 'The tasks have finished. How do their results get back?',
        options: ['Through the cluster manager', 'Executors send them directly to the driver', 'They stay on the executors; nobody collects them'],
        answer: 1,
        explanation: 'Executors registered with the driver and report to it directly; the cluster manager only allocates resources.',
      },
    },
    { caption: 'Executor 2 dies. The driver still knows the plan, so it **re-runs** that executor\'s tasks on the others. The job is slower but survives.', duration: 9500 },
    { caption: 'The driver is one process with limited memory. `collect()` copies every row of the result into it; on big data the driver runs **out of memory** and the whole application dies. Write big results to storage instead.', duration: 11000 },
    { caption: 'Interview answer: one driver runs your program, plans it and schedules tasks; executors on worker machines run the tasks, one per core, and hold cached data; the cluster manager only allocates machines. Executors talk to the driver directly, and losing the driver kills the application.', duration: 12500 },
  ],
  Scene,
});
