'use client';
import { Brace, Cells, Label, Meter, NetNode, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   function A (checkout API) accent · function B (report job) info
 *   provisioned (pre-initialised) slots success · throttled requests danger · requests in flight warning
 * The pool shows 12 slots standing in for the real limit (1,000 by default); request rates are illustrative.
 */

const N = 12;
const CX = 35;
const CY = 480;
const SRC: Point = [110, 250];
const IN_END: Point = [cellX(CX, 5), CY - 62];

type Slot = 'A' | 'B' | null;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pool = s >= 1 && s <= 5;

  let slots: Slot[] = Array(N).fill(null);
  if (s === 1) slots = slots.map((_, i) => (i < 10 ? 'A' : null));
  if (s === 2) slots = slots.map(() => 'A');
  if (s === 3) slots = slots.map(() => 'B');
  if (s >= 4) slots = slots.map((_, i) => (i < 4 ? 'A' : 'B'));
  const hl: Record<number, Tone> = {};
  slots.forEach((v, i) => {
    if (v === 'A') hl[i] = s === 5 && i < 2 ? 'success' : 'accent';
    if (v === 'B') hl[i] = 'info';
  });

  const rejected = (k: string, i: number, label: string) => (
    <g key={k}>
      <Travel key={`${k}-in`} path={[SRC, [SRC[0] + 220, SRC[1]], IN_END]} label={label} size="xs" tone="warning" duration={1.1} delay={0.6 + i * 0.5} absorb />
      <Travel key={`${k}-out`} path={[IN_END, [SRC[0] + 220, SRC[1] + 40], [SRC[0] + 50, SRC[1] + 40]]} label="429" size="xs" tone="danger" duration={1.1} delay={1.9 + i * 0.5} absorb />
    </g>
  );

  return (
    <>
      <SceneTitle sub="per-run limits and runs in flight">Timeout, memory, concurrency</SceneTitle>

      {/* step 0: per-run limits */}
      <Meter x={140} y={250} w={720} h={22} value={1} tone="warning" label="timeout: the run is stopped at the limit" valueLabel="up to 15 min" duration={2.4} delay={0.3} show={s === 0} />
      <Meter x={140} y={400} w={720} h={22} value={0.55} tone="accent" label="memory" valueLabel="128 MB … about 10 GB" duration={1.4} delay={1.4} show={s === 0} />
      <Meter x={140} y={500} w={720} h={22} value={0.55} tone="accent" label="CPU power" valueLabel="grows with memory" duration={1.4} delay={1.9} show={s === 0} />

      {/* the request source */}
      <NetNode kind="client" x={SRC[0]} y={SRC[1]} size={80} label="requests" show={pool} />

      {/* step 1: Little's law */}
      <Label x={580} y={230} size="md" tone="ink" show={s === 1} delay={0.2}>
        concurrency = requests/s × seconds each
      </Label>
      <Label x={580} y={300} size="sm" tone="muted" show={s === 1} delay={0.8}>
        illustrative: 20/s × 0.5 s = 10 running at once
      </Label>

      {/* the shared pool */}
      <Cells values={slots} x={CX} y={CY} highlight={hl} indices={false} keys={Array.from({ length: N }, (_, i) => `slot${i}`)} show={pool} />
      <Brace x1={CX} x2={cellX(CX, N - 1) + 36} y={CY - 46} flip label="one pool per account and Region (12 stand in for 1,000)" tone="muted" show={pool && s !== 1} />
      <Label x={500} y={CY + 70} size="xs" tone="faint" show={s === 1}>
        each slot = one run in progress, in its own execution environment
      </Label>

      {/* step 2: over the limit */}
      {s === 2 && [0, 1, 2].map((i) => rejected(`r${i}`, i, 'A'))}
      <Label x={500} y={CY + 80} size="sm" tone="danger" wrap={820} show={s === 2} delay={2.2}>
        Every slot is busy: extra requests are throttled. A synchronous caller gets 429.
      </Label>

      {/* step 3: noisy neighbour */}
      {s === 3 && rejected('nA', 0, 'A: checkout')}
      <Label x={500} y={CY + 80} size="sm" tone="danger" wrap={820} show={s === 3} delay={1.8}>
        The report job B fills the whole pool; checkout A fails.
      </Label>

      {/* step 4: reserved concurrency */}
      <Brace x1={CX} x2={cellX(CX, 3) + 36} y={CY + 46} label="reserved for A: 4" tone="accent" show={s >= 4 && pool} delay={s === 4 ? 0.8 : 0} />
      <Label x={660} y={CY + 94} size="sm" tone="muted" wrap={540} show={s === 4} delay={1.4}>
        B can never take these 4; A can never use more than 4. Free.
      </Label>

      {/* step 5: provisioned concurrency */}
      <Label x={CX} y={CY + 150} size="sm" tone="success" anchor="start" show={s === 5} delay={0.6}>
        green = provisioned: already initialised, no cold start
      </Label>
      <Label x={660} y={CY + 94} size="sm" tone="muted" wrap={540} show={s === 5} delay={1.4}>
        Paid for every hour, even with no traffic.
      </Label>

      <Table
        x={60}
        y={190}
        columns={['', 'reserved', 'provisioned']}
        colW={[200, 340, 340]}
        rowH={66}
        rows={[
          ['does', 'guarantees + caps', 'keeps envs warm'],
          ['solves', 'noisy neighbours', 'cold starts'],
          ['cost', 'free', 'paid while idle'],
        ]}
        highlightCols={{ 1: 'accent', 2: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={530} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.6}>
        Reserve for isolation and protecting a database; provision for latency.
      </Label>

      <Label x={500} y={390} size="md" wrap={860} show={s === 7} delay={0.2}>
        Concurrency is runs in flight: requests per second × duration. One shared limit per Region; past it, requests are throttled.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Slots in a shared pool',
  steps: [
    { caption: 'Each run has two limits. A **timeout**, at most 15 minutes, after which the run is stopped. And a **memory** size, from 128 MB to about 10 GB; Lambda gives CPU power in proportion to memory.', duration: 12000 },
    { caption: '**Concurrency** is how many runs are in progress at the same moment. Estimate it as requests per second times seconds per request: 20 per second at half a second each keeps about 10 slots busy.', duration: 12000 },
    {
      caption: 'Every function in your account and Region shares one pool, 1,000 slots by default. Traffic grows until every slot is busy, and the next requests are **throttled**: a synchronous caller gets `429 Too Many Requests`.',
      duration: 13000,
      checkpoint: {
        prompt: 'Every slot in the pool is busy and a new synchronous request arrives. What happens to it?',
        options: ['It waits in line until a slot frees up', 'It is rejected with a throttling error (429)', 'Lambda adds slots beyond the limit'],
        answer: 1,
        explanation: 'Past the concurrency limit, Lambda throttles. A synchronous caller gets 429 and must retry; async events are retried by Lambda.',
      },
    },
    { caption: 'Because the pool is shared, a burst from one function, here a report job B, can take every slot. Now the checkout API, A, is throttled too: the **noisy-neighbour** problem.', duration: 11000 },
    { caption: '**Reserved concurrency** sets aside slots for one function. A gets 4 that B can never take, and A can never use more than 4, which also protects a database behind it. It is free.', duration: 12000 },
    { caption: '**Provisioned concurrency** keeps some environments initialised in advance, so those requests skip the cold start. Unlike reserved, you pay for it even when idle.', duration: 10500 },
    { caption: 'Side by side: reserved concurrency is about **who gets slots**; provisioned concurrency is about **how fast a slot starts**.', duration: 8500 },
    { caption: 'The interview answer: concurrency is runs in flight, about requests per second times duration. Functions share one limit per Region; reserve to isolate, provision to avoid cold starts.', duration: 10000 },
  ],
  Scene,
});
