'use client';
import { Box, CodeBlock, Counter, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   threads info (asleep muted) · the permit counter and permits in flight success
 *   a thread blocked at zero warning · the shared resource (3 connections) ink
 */

const CODE = `pool = threading.Semaphore(3)

def use_db():
    pool.acquire()  # wait
    try:
        query()
    finally:
        pool.release()  # signal`;

const CNT: Point = [770, 200];
const SLOT: Point[] = [
  [660, 380],
  [770, 380],
  [880, 380],
];
const WAIT: Point[] = [
  [700, 560],
  [840, 560],
];
const HOME: Point[] = [80, 195, 310, 425, 540].map((x) => [x, 660] as Point);

const AT: Record<string, Record<number, Point>> = {
  T1: { 0: HOME[0]!, 1: SLOT[0]!, 3: HOME[0]! },
  T2: { 0: HOME[1]!, 1: SLOT[1]! },
  T3: { 0: HOME[2]!, 1: SLOT[2]! },
  T4: { 0: HOME[3]!, 2: WAIT[0]!, 3: SLOT[0]! },
  T5: { 0: HOME[4]!, 2: WAIT[1]! },
};
const COUNT: Record<number, number> = { 0: 3, 1: 0 };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const db = s <= 3 || s === 5;
  const kinds = s === 4;

  return (
    <>
      <SceneTitle sub="wait takes a permit, signal gives one back">Semaphore</SceneTitle>

      <CodeBlock x={30} y={140} w={540} lineH={38} code={CODE} highlight={c.pick<number[]>({ 0: [1], 1: [4], 3: [8], 5: [] })} show={db} />

      {/* the counter */}
      <Counter x={CNT[0]} y={CNT[1]} value={c.pick(COUNT)} size="xl" tone={s === 2 ? 'warning' : 'success'} label="PERMITS LEFT" show={db} />
      <Box x={770} y={380} w={350} h={120} tone="ink" fill="none" dashed tag="database: 3 connections" show={db} />
      <Label x={770} y={490} size="xs" tone="faint" show={db}>
        waiting line (asleep)
      </Label>

      {Object.entries(AT).map(([id, at]) => {
        const p = c.pick(at);
        const asleep = p === WAIT[0] || p === WAIT[1];
        const done = id === 'T1' && s >= 3;
        const tone: Tone = asleep ? (s === 2 ? 'warning' : 'muted') : 'info';
        return <Box key={id} x={p[0]} y={p[1]} w={100} h={70} label={id} sub={asleep ? 'asleep' : done ? 'done' : undefined} tone={tone} fill="soft" opacity={done ? 0.45 : 1} show={db} delay={id === 'T4' && s === 3 ? 2 : id !== 'T5' && s === 1 ? Number(id[1]) * 0.5 : 0} />;
      })}

      {/* permits in flight */}
      {s === 1 &&
        SLOT.map((sl, i) => <Travel key={`take-${i}`} path={[[CNT[0], CNT[1] + 40], [sl[0], CNT[1] + 40], [sl[0], sl[1] - 40]]} label="−1" size="xs" tone="success" absorb delay={0.2 + i * 0.5} duration={0.7} />)}
      {s === 3 && <Travel key="give" path={[[SLOT[0]![0], SLOT[0]![1] - 40], [SLOT[0]![0], CNT[1] + 40], [CNT[0] - 40, CNT[1] + 40]]} label="+1" size="xs" tone="success" absorb duration={0.8} />}
      {s === 3 && <Travel key="wake" path={[[CNT[0] - 40, CNT[1] + 40], [600, CNT[1] + 40], [600, WAIT[0]![1]], [WAIT[0]![0] - 54, WAIT[0]![1]]]} label="wake" size="xs" tone="success" absorb delay={1} duration={1} />}
      <Label x={915} y={200} size="sm" tone="success" show={s === 3} delay={0.8}>
        0 → 1 → 0
      </Label>

      {/* counting vs binary */}
      <Box x={270} y={400} w={400} h={330} tone="success" fill="none" tag="counting semaphore" show={kinds} />
      <Counter x={270} y={330} value={3} size="xl" tone="success" show={kinds} />
      <Label x={270} y={450} size="sm" wrap={340} show={kinds} delay={0.3}>
        starts at N: up to N threads at once
      </Label>
      <Label x={270} y={520} size="xs" tone="muted" wrap={340} show={kinds} delay={0.5}>
        connection pools, download limits
      </Label>
      <Box x={730} y={400} w={400} h={330} tone="info" fill="none" tag="binary semaphore" show={kinds} delay={0.6} />
      <Counter x={730} y={330} value={1} size="xl" tone="info" show={kinds} delay={0.6} />
      <Label x={730} y={450} size="sm" wrap={340} show={kinds} delay={0.9}>
        only 0 or 1: one thread at a time
      </Label>
      <Label x={730} y={520} size="xs" tone="muted" wrap={340} show={kinds} delay={1.1}>
        a simple lock, or one thread signalling another
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A counter of permits',
  steps: [
    { caption: 'A program has 3 database connections and 5 threads want one. A **semaphore** guards them: a **counter of permits**, here starting at 3, plus a waiting line.', duration: 9500 },
    { caption: 'T1, T2 and T3 each call **wait** (`acquire`): the counter is above 0, so each subtracts 1 and goes ahead. 3, 2, 1, 0.', duration: 9500 },
    {
      caption: 'T4 calls wait, but the counter is **0**. T4 **blocks**: it sleeps in the waiting line without using the CPU. T5 joins it.',
      duration: 10000,
      checkpoint: {
        prompt: 'The counter is 0 and T4 calls wait. What happens?',
        options: ['The counter goes to −1 and T4 continues', 'T4 blocks until someone signals', 'T4 gets an error'],
        answer: 1,
        explanation: 'At zero there is no permit to take, so wait puts the thread to sleep until a signal adds one.',
      },
    },
    { caption: 'T1 finishes and calls **signal** (`release`): the counter goes up to 1 and one sleeper is woken. T4 takes that permit, the counter is back to 0, and T4 uses the freed connection.', duration: 11500 },
    { caption: 'Two kinds. A **counting semaphore** starts at N and admits up to N threads. A **binary semaphore** only holds 0 or 1, so one thread goes at a time, like a lock, or one thread waits until another signals.', duration: 12000 },
    { caption: 'The interview answer: a semaphore is a counter of permits plus a waiting line. wait decrements it and blocks at zero; signal increments it and wakes a waiter. Counting admits up to N; binary admits one. Unlike a lock, any thread may signal it.', duration: 12500 },
  ],
  Scene,
});
