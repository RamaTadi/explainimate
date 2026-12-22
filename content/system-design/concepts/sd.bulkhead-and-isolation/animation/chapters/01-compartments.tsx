'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   idle threads ink · payments calls success · search calls info · recommender calls warning
 *   a thread stuck on the slow recommender / a blocked request danger
 * Pool sizes (12 shared, 4 + 4 + 4 split) are illustrative.
 */

const KIND_TONE: Record<string, Tone> = { P: 'success', S: 'info', R: 'warning' };
const SHARED: Record<number, string[]> = {
  0: ['P', 'S', 'R', 'S', '', '', 'P', '', '', '', '', ''],
  1: ['R', 'R', 'R', 'R', 'R', 'R', 'R', 'R', 'R', 'R', 'R', 'R'],
};
const COMP = [
  { k: 'P', title: 'payments: 4 threads', y: 270 },
  { k: 'S', title: 'search: 4 threads', y: 420 },
  { k: 'R', title: 'recommender: 4 threads', y: 570 },
];

const SEMA = `recs_slots = threading.BoundedSemaphore(4)

def get_recs(pid):
    if not recs_slots.acquire(blocking=False):
        return fallback()        # full: refuse now
    try:
        return recommender.get(pid, timeout=1)
    finally:
        recs_slots.release()`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const shared = s <= 1;
  const split = s === 2 || s === 3;
  const vals = SHARED[s] ?? [];
  const hl: Record<number, Tone> = {};
  vals.forEach((v, i) => {
    if (v) hl[i] = s === 1 ? 'danger' : KIND_TONE[v]!;
  });
  const compVals = (k: string) => (k === 'R' && s === 3 ? ['R', 'R', 'R', 'R'] : k === 'P' ? ['P', '', '', ''] : k === 'S' ? ['S', 'S', '', ''] : ['R', '', '', '']);

  return (
    <>
      <SceneTitle sub="one slow dependency may only use its own share">Bulkheads and fault isolation</SceneTitle>

      {/* one shared pool */}
      <Swimlane x={60} y={200} w={880} h={210} title="one shared pool: 12 threads" tone={s === 1 ? 'danger' : 'ink'} show={shared} />
      <Cells values={vals} keys={vals.map((_, i) => `t${i}`)} x={100} y={320} cell={60} gap={7} highlight={hl} indices={false} show={shared} stagger={s === 1 ? 0.12 : 0.03} />
      <Label x={500} y={460} size="sm" tone="muted" show={s === 0}>
        P payments · S search · R recommender
      </Label>
      {s === 1 && <Travel key="pay" path={[[60, 560], [420, 560]]} label="payment request" size="xs" tone="success" duration={1.2} delay={1.6} />}
      <Label x={700} y={560} size="sm" tone="danger" show={s === 1} delay={2.6}>
        no free thread: waits
      </Label>
      <Label x={500} y={660} size="sm" tone="danger" wrap={880} show={s === 1} delay={3.2}>
        the slow recommender took every thread, so payments and search fail too
      </Label>

      {/* compartments */}
      {COMP.map((x) => (
        <Swimlane key={x.k} x={60} y={x.y - 70} w={560} h={130} title={x.title} tone={x.k === 'R' && s === 3 ? 'danger' : KIND_TONE[x.k]} show={split} delay={s === 2 ? 0.2 + COMP.indexOf(x) * 0.3 : 0} />
      ))}
      {COMP.map((x) => {
        const v = compVals(x.k);
        const h: Record<number, Tone> = {};
        v.forEach((t, i) => {
          if (t) h[i] = x.k === 'R' && s === 3 ? 'danger' : KIND_TONE[t]!;
        });
        return <Cells key={`c-${x.k}`} values={v} keys={v.map((_, i) => `${x.k}${i}`)} x={100} y={x.y + 15} cell={60} gap={7} highlight={h} indices={false} show={split} />;
      })}
      {s === 3 && <Travel key="r-extra" path={[[980, 585], [720, 585]]} label="recs request" size="xs" tone="warning" duration={1} delay={0.4} />}
      <Box x={810} y={665} w={280} h={56} label="full: fallback now" labelSize="sm" tone="danger" fill="soft" show={s === 3} delay={1.5} />
      {s === 3 && <Travel key="p-ok" path={[[980, 285], [700, 285]]} label="payment" size="xs" tone="success" duration={1} delay={2.2} />}
      <Label x={850} y={285} size="sm" tone="success" anchor="start" show={s === 3} delay={3.2}>
        served
      </Label>
      <Label x={810} y={440} size="sm" tone="muted" wrap={300} show={s === 2} delay={1.4}>
        like watertight compartments in a ship's hull
      </Label>

      <CodeBlock x={30} y={185} w={940} code={SEMA} highlight={[4, 5]} show={s === 4} />
      <Label x={500} y={630} size="sm" tone="muted" wrap={880} show={s === 4} delay={0.4}>
        a semaphore is a counter of free slots: at most 4 recommender calls at once
      </Label>

      <Table
        x={40}
        y={180}
        columns={['', 'thread-pool bulkhead', 'semaphore bulkhead']}
        colW={[220, 350, 350]}
        rowH={66}
        rows={[
          ['how', 'own worker threads', 'a counter of slots'],
          ['caller can', 'stop waiting', 'only use a timeout'],
          ['cost', 'more threads', 'very cheap'],
        ]}
        show={s === 5}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={880} show={s === 5} delay={0.3}>
        Both cap how much of the server one dependency can occupy.
      </Label>

      <Table
        x={40}
        y={180}
        columns={['level', 'separate…']}
        colW={[300, 620]}
        rowH={66}
        rows={[
          ['inside a process', 'thread pools, connection pools'],
          ['between services', 'their own servers and queues'],
          ['between customers', 'big tenants on their own cluster'],
        ]}
        show={s >= 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={880} show={s >= 6} delay={0.3}>
        The price: capacity reserved for one compartment cannot help another that is busy.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Compartments',
  steps: [
    { caption: 'A server has one pool of **12 worker threads** (illustrative), shared by calls to payments, search and a recommender. Each request borrows a thread while it waits on its dependency.', duration: 11000 },
    {
      caption: 'The recommender becomes **slow**, not down: each call now takes seconds. Recommender requests keep arriving, keep their threads, and soon hold all 12. A payment request arrives and finds no free thread. Everything is down because one extra feature is slow.',
      duration: 14000,
    },
    { caption: 'A **bulkhead** splits the pool into compartments, like the watertight walls in a ship\'s hull: 4 threads for payments, 4 for search, 4 for the recommender. A dependency can only fill its own compartment.', duration: 12000 },
    {
      caption: 'The recommender slows down again and fills its 4 threads. An extra recommender request is refused at once and gets a fallback. A payment request goes to its own compartment and is **served** normally.',
      duration: 13000,
      checkpoint: {
        prompt: 'With bulkheads, the recommender fills all 4 of its threads. A payment request arrives. What happens?',
        options: ['It waits for a recommender thread', 'It is served by the payments threads', 'The whole server rejects it'],
        answer: 1,
        explanation: 'Each dependency has its own compartment. The recommender can exhaust only its share, so payments still have their 4 threads.',
      },
    },
    { caption: 'A light version is a **semaphore**: a counter of free slots. Before calling the recommender, take a slot; if none is free, return the fallback immediately instead of piling up. Release the slot when done.', duration: 12000 },
    { caption: 'Two flavours. A **thread-pool bulkhead** runs calls on the dependency\'s own threads, so the caller can stop waiting at any time. A **semaphore bulkhead** just limits how many calls run at once on the caller\'s threads: cheaper, but it relies on timeouts.', duration: 13500 },
    { caption: 'The same idea works at every level: separate connection pools, separate servers and queues per service, even separate clusters for the biggest customers. The cost is idle capacity. The interview answer: give each dependency a bounded share, so a slow one exhausts only its compartment.', duration: 14000 },
  ],
  Scene,
});
