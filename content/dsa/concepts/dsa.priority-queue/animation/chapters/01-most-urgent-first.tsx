'use client';
import { Box, CodeBlock, Label, Queue, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tasks waiting ink · the task chosen to leave accent · the normal (FIFO) queue info
 *   tasks already served success · a task stuck behind others warning
 */

interface Task {
  id: string;
  p: number;
}
const ARRIVALS: Task[] = [
  { id: 'email', p: 3 },
  { id: 'report', p: 2 },
  { id: 'outage', p: 1 },
];
const TYPO: Task = { id: 'typo', p: 4 };

const QY = 255;
const PY = 470;
const PX0 = 300;
const PW = 140;
const pqX = (i: number) => PX0 + 8 + PW / 2 + i * (PW + 8);
const SERVED: [number, number] = [620, 650];

interface State {
  pq: Task[];
  served: string[];
  leaving?: { id: string; from: number };
}
const S: Record<number, State> = {
  0: { pq: [], served: [] },
  1: { pq: [], served: [] },
  2: { pq: ARRIVALS, served: [] },
  3: { pq: [ARRIVALS[0]!, ARRIVALS[1]!], served: ['outage'], leaving: { id: 'outage', from: 2 } },
  4: { pq: [ARRIVALS[0]!, TYPO], served: ['outage', 'report'], leaving: { id: 'report', from: 1 } },
};

const CODE = 'import heapq\npq = []\nheapq.heappush(pq, (3, "email"))\nheapq.heappush(pq, (2, "report"))\nheapq.heappush(pq, (1, "outage"))\nprint(heapq.heappop(pq))   # (1, \'outage\')';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 7;
  const st = c.pick(S);
  const lanes = s <= 4;

  return (
    <>
      <SceneTitle sub="not first come, first served: most urgent first">Priority queue</SceneTitle>

      {lanes && (
        <>
          {/* arrivals */}
          {s === 0 &&
            ARRIVALS.map((t, i) => (
              <Box key={`a${t.id}`} x={300 + i * 200} y={330} w={170} h={80} label={t.id} sub={`priority ${t.p}`} mono labelSize="sm" delay={0.4 + i * 0.6} from="right" />
            ))}
          <Label x={500} y={460} size="sm" tone="muted" wrap={760} show={s === 0} delay={2.2}>
            arriving in this order · smaller number = more urgent
          </Label>

          {/* normal queue lane */}
          <Label x={40} y={QY} anchor="start" size="sm" tone="info" weight={650} show={s >= 1}>
            queue
          </Label>
          <Label x={40} y={QY + 34} anchor="start" size="xs" tone="muted" show={s >= 1}>
            first in, first out
          </Label>
          <Queue items={ARRIVALS.map((t, i) => ({ id: `q${t.id}`, label: t.id, tone: (i === 0 ? 'info' : i === 2 ? 'warning' : undefined) as Tone | undefined }))} x={PX0} y={QY} slot={PW + 8} capacity={4} show={s >= 1} />
          <Label x={PX0 + 300} y={QY + 112} size="sm" tone="warning" show={s === 1} delay={0.8}>
            the urgent outage waits behind everything
          </Label>

          {/* priority queue lane */}
          <Label x={40} y={PY} anchor="start" size="sm" tone="accent" weight={650} show={s >= 2}>
            priority
          </Label>
          <Label x={40} y={PY + 34} anchor="start" size="sm" tone="accent" weight={650} show={s >= 2}>
            queue
          </Label>
          <Box x={PX0 + (4 * (PW + 8) + 8) / 2} y={PY} w={4 * (PW + 8) + 8} h={104} dashed fill="none" tone="faint" show={s >= 2} />
          {st.pq.map((t, i) => (
            <Box key={`p${t.id}`} x={pqX(i)} y={PY} w={PW} h={80} label={t.id} sub={`priority ${t.p}`} mono labelSize="sm" delay={t.id === 'typo' ? 0.3 : 0} from={t.id === 'typo' ? 'right' : 'fade'} />
          ))}
          {st.leaving && <Travel key={`l${s}`} path={[[pqX(st.leaving.from), PY], SERVED]} label={st.leaving.id} tone="accent" w={120} duration={1} delay={0.2} glow absorb />}
          <Label x={SERVED[0]} y={SERVED[1]} size="sm" mono tone="success" show={st.served.length > 0} delay={1.1}>
            {`served: ${st.served.join(', ')}`}
          </Label>
        </>
      )}

      {s === 5 && (
        <>
          <CodeBlock x={60} y={150} w={880} code={CODE} highlight={[6]} />
          <Label x={500} y={480} size="sm" tone="ink" wrap={860} delay={0.4}>
            push(item, priority) · pop() the most urgent · peek at it without removing
          </Label>
          <Label x={500} y={545} size="sm" tone="muted" wrap={860} delay={0.9}>
            tuples compare by their first value, the priority
          </Label>
        </>
      )}

      {s === 6 && (
        <>
          <Table
            columns={['built on', 'push', 'pop most urgent']}
            rows={[
              ['unsorted list', 'O(1)', 'O(n) scan'],
              ['sorted list', 'O(n) shift', 'O(1)'],
              ['heap', 'O(log n)', 'O(log n)'],
            ]}
            colW={[260, 220, 300]}
            rowH={64}
            x={110}
            y={220}
            highlightRows={{ 2: 'success' }}
          />
          <Label x={500} y={560} size="sm" tone="muted" wrap={820} delay={0.6}>
            the interface stays the same; only the speed changes
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>priority queue = most urgent out first</Label>
          <Label x={500} y={320} size="sm" tone="info" wrap={860}>a queue serves by arrival order; a priority queue ignores it</Label>
          <Label x={500} y={380} size="sm" mono tone="accent">push(item, priority) · pop() · peek()</Label>
          <Label x={500} y={450} size="sm" tone="success" wrap={860}>usually built on a heap: O(log n) push and pop</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={860}>uses: task schedulers, shortest paths, top-K, merging lists</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Most urgent first',
  steps: [
    { caption: 'Three tasks arrive in this order: **email** (priority 3), **report** (priority 2) and **outage** (priority 1). Here a smaller number means more urgent.', duration: 9000 },
    { caption: 'A normal **queue** is first in, first out: it serves tasks in arrival order. The email goes first, and the outage waits behind everything.', duration: 9000 },
    { caption: 'A **priority queue** stores each item with a **priority**. Arrival order no longer matters: it always hands out the most urgent item next.', duration: 9000 },
    {
      caption: '`pop()` removes the most urgent task: **outage**, even though it arrived last.',
      checkpoint: {
        prompt: 'The priority queue holds email (3), report (2) and outage (1). Which task does pop() return?',
        options: ['outage', 'email', 'report'],
        answer: 0,
        explanation: 'A priority queue ignores arrival order and returns the smallest priority number, the most urgent task: outage (1).',
      },
      duration: 7000,
    },
    { caption: 'A new task, **typo** (priority 4), joins. The next `pop()` returns **report** (2): it is now the most urgent of email, report and typo.', duration: 9500 },
    { caption: 'That is the whole **interface**: `push(item, priority)`, `pop()` the most urgent, and `peek()` to look at it without removing it. In Python, `heapq` gives this on a list of `(priority, item)` tuples.', duration: 11500 },
    { caption: 'How is it built? An unsorted list pushes fast but must scan everything to pop. A sorted list pops fast but must shift items to push. A **heap** (next lesson) does both in **O(log n)**.', duration: 11000 },
    { caption: 'Interview answer: a queue serves by arrival order; a priority queue always removes the item with the highest priority. Its operations are push, pop and peek, and it is usually built on a heap so push and pop are O(log n).', duration: 11500 },
  ],
  Scene,
});
