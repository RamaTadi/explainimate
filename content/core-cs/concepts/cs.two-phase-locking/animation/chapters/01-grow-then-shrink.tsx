'use client';
import { Arrow, BarChart, Box, Graph, Label, SceneTitle, Table, Timeline, defineChapter, useLessonClock, type GraphEdge, type GraphNode, type Lane } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   transaction T1 accent · transaction T2 info
 *   growing phase accent · shrinking phase info · waiting ghost
 *   commit success · rule broken / deadlock / abort danger
 */

const BARS_X = 90;
const BARS_W = 820;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const phases = s >= 1 && s <= 2;
  const lanes = s >= 3 && s <= 5;
  const deadlock = s === 6 || s === 7;

  // Steps 1-2: T1's lock count over its life (a transfer from A to B).
  const bars =
    s === 2
      ? [
          { label: 'lock A', value: 1, tone: 'accent' as const },
          { label: 'lock B', value: 2, tone: 'accent' as const },
          { label: 'unlock A', value: 1, tone: 'info' as const },
          { label: 'lock C ✕', value: 2, tone: 'danger' as const },
          { label: 'unlock all', value: 0, tone: 'info' as const },
        ]
      : [
          { label: 'lock A', value: 1, tone: 'accent' as const },
          { label: 'lock B', value: 2, tone: 'accent' as const },
          { label: 'write A, B', value: 2, tone: 'accent' as const },
          { label: 'unlock A', value: 1, tone: 'info' as const },
          { label: 'unlock B', value: 0, tone: 'info' as const },
        ];

  const timeline = c.pick<Lane[]>({
    3: [
      { id: 't1', label: 'T1', segments: [{ start: 0, end: 4, tone: 'accent', label: 'X(A) held' }, { start: 4, end: 6, label: 'rest of T1' }] },
      { id: 't2', label: 'T2', segments: [{ start: 1, end: 4, ghost: true, label: 'waits for A' }, { start: 4, end: 7, tone: 'info', label: 'X(A) held' }] },
    ],
    4: [
      { id: 't1', label: 'T1', segments: [{ start: 0, end: 3, tone: 'accent', label: 'X(A)' }, { start: 3, end: 6, label: 'more work' }, { start: 6, end: 7, tone: 'danger', label: 'abort' }] },
      { id: 't2', label: 'T2', segments: [{ start: 1, end: 3, ghost: true, label: 'waits' }, { start: 3, end: 6, tone: 'info', label: 'reads dirty A' }, { start: 7, end: 8, tone: 'danger', label: 'abort' }] },
    ],
    5: [
      { id: 't1', label: 'T1', segments: [{ start: 0, end: 6, tone: 'accent', label: 'X(A) held until commit' }, { start: 6, end: 7, tone: 'success', label: 'commit' }] },
      { id: 't2', label: 'T2', segments: [{ start: 1, end: 7, ghost: true, label: 'waits for A' }, { start: 7, end: 9, tone: 'info', label: 'reads A' }] },
    ],
  });

  const nodes: GraphNode[] = [
    { id: 'T1', x: 280, y: 400, tone: s === 7 ? 'accent' : 'accent', r: 46 },
    { id: 'T2', x: 720, y: 400, tone: s === 7 ? 'danger' : 'info', r: 46 },
    { id: 'A', x: 500, y: 250, r: 36 },
    { id: 'B', x: 500, y: 550, r: 36 },
  ];
  const edges: GraphEdge[] = [
    { from: 'A', to: 'T1', label: 'held by', directed: true, tone: 'accent' },
    { from: 'B', to: 'T2', label: 'held by', directed: true, tone: s === 7 ? 'faint' : 'info', dashed: s === 7 },
    { from: 'T1', to: 'B', label: 'wants', directed: true, tone: s === 7 ? 'success' : 'danger', dashed: s !== 7 },
    { from: 'T2', to: 'A', label: 'wants', directed: true, tone: s === 7 ? 'faint' : 'danger', dashed: true },
  ];

  return (
    <>
      <SceneTitle sub="take every lock you need, then start giving them back">Two-phase locking</SceneTitle>

      {/* step 0: the two lock kinds */}
      <Table
        x={200}
        y={200}
        columns={['held ↓  wanted →', 'S (read)', 'X (write)']}
        colW={[220, 190, 190]}
        rowH={64}
        rows={[
          ['S (read)', 'share it', 'wait'],
          ['X (write)', 'wait', 'wait'],
        ]}
        highlightCols={{ 2: 'danger' }}
        show={s === 0}
      />
      <Label x={500} y={470} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.6}>
        Read: shared lock. Write: exclusive lock. A conflicting request waits, like a thread on a mutex.
      </Label>

      {/* steps 1-2: the lock count of one transaction */}
      <BarChart bars={bars} x={BARS_X} y={220} w={BARS_W} h={260} max={2} yLabel="locks T1 holds" show={phases} />
      <Label x={BARS_X + (BARS_W / 5) * 1.5} y={560} size="sm" tone="accent" show={s === 1} delay={0.6}>
        growing: only acquire
      </Label>
      <Label x={BARS_X + (BARS_W / 5) * 4} y={560} size="sm" tone="info" show={s === 1} delay={0.9}>
        shrinking: only release
      </Label>
      <Arrow from={[BARS_X + (BARS_W / 5) * 2, 162]} to={[BARS_X + (BARS_W / 5) * 2, 196]} tone="accent" show={s === 1} delay={1.2} />
      <Label x={BARS_X + (BARS_W / 5) * 2} y={146} size="xs" tone="accent" show={s === 1} delay={1.2}>
        lock point
      </Label>
      <Label x={500} y={600} size="sm" tone="danger" wrap={820} show={s === 2} delay={0.5}>
        After its first unlock, T1 may not lock anything new: this is not 2PL.
      </Label>

      {/* steps 3-5: two transactions on a timeline */}
      <Timeline lanes={timeline} x={60} y={250} w={880} laneH={90} domain={[0, 10]} ticks={[0, 2, 4, 6, 8, 10]} tickFormat={(v) => `t${v}`} labelW={90} show={lanes} />
      <Label x={500} y={510} size="sm" tone="muted" wrap={860} show={s === 3} delay={0.6}>
        Conflicts all point one way (T1 before T2): equivalent to running T1, then T2.
      </Label>
      <Label x={500} y={510} size="sm" tone="danger" wrap={860} show={s === 4} delay={0.6}>
        Plain 2PL released A before commit. T1 aborts, so T2 read a value that never existed and must abort too.
      </Label>
      <Label x={500} y={510} size="sm" tone="success" wrap={860} show={s === 5} delay={0.6}>
        Strict 2PL: exclusive locks are held until commit or abort. No cascading aborts.
      </Label>

      {/* steps 6-7: deadlock */}
      <Graph nodes={nodes} edges={edges} r={40} show={deadlock} />
      <Label x={500} y={665} size="sm" tone="danger" show={s === 6} delay={0.6}>
        each holds one lock and waits for the other: a cycle
      </Label>
      <Box x={720} y={482} w={120} h={40} label="victim" labelSize="xs" tone="danger" fill="solid" show={s === 7} delay={0.4} />
      <Label x={500} y={665} size="sm" tone="success" wrap={860} show={s === 7} delay={0.8}>
        cycle found → abort T2 (victim) → T1 continues; T2 retries
      </Label>

      <Label x={500} y={380} size="md" wrap={820} show={s === 8} delay={0.2}>
        2PL: acquire every lock before releasing any, which guarantees serializability. Strict 2PL holds write locks to commit. It can deadlock; abort a victim.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Grow, then shrink',
  steps: [
    { caption: 'Databases control concurrent transactions with locks. Reading an item needs a **shared (S) lock**, which many readers can hold together. Writing needs an **exclusive (X) lock**, which nobody else may hold. A conflicting request waits.', duration: 12500 },
    { caption: '**Two-phase locking (2PL)**: transaction T1, a transfer from A to B, first only takes locks (the **growing phase**), then only gives them back (the **shrinking phase**). Its peak, after the last acquire, is the **lock point**.', duration: 13000 },
    { caption: 'The one rule: after the first unlock, no new lock. Here T1 releases A and then locks C. The count goes down and then up again, so this transaction is **not** two-phase.', duration: 10500 },
    { caption: 'Why it works. T2 wants A while T1 holds it, so T2 waits. By the time T1 releases A it is past its lock point and can never wait for T2. Every conflict points T1 → T2, so the schedule is **serializable**: same as T1, then T2.', duration: 14500 },
    { caption: 'A weakness of plain 2PL: T1 may release A before it commits. T2 reads that new A; then T1 aborts. T2 used a value that never officially existed, so it must abort too: a **cascading abort**.', duration: 13000 },
    { caption: '**Strict 2PL** fixes it: every exclusive lock is held until commit or abort. T2 waits a little longer, but it only ever reads committed data.', duration: 10000 },
    {
      caption: 'But 2PL does not stop **deadlock**. T1 holds A and wants B; T2 holds B and wants A. Both are still growing, so neither may release.',
      duration: 11000,
      checkpoint: {
        prompt: 'T1 holds A and wants B. T2 holds B and wants A. Both follow 2PL. What happens?',
        options: ['2PL makes one of them release its lock', 'Both wait forever unless the database steps in', 'They both get both locks'],
        answer: 1,
        explanation: 'Neither may release during its growing phase, and each waits for the other: a cycle. 2PL guarantees serializability, not progress, so the database must detect and break the deadlock.',
      },
    },
    { caption: 'The database keeps a **waits-for graph** (who waits for whom). It finds the cycle and aborts one transaction, the **victim**. Its locks are released, T1 finishes, and T2 retries. Timeouts or a fixed lock order also work.', duration: 13000 },
    { caption: 'The interview answer: 2PL makes every transaction acquire all its locks before releasing any, which guarantees conflict-serializable schedules. Strict 2PL holds write locks until commit. 2PL can deadlock, so databases detect waits-for cycles and abort a victim.', duration: 12000 },
  ],
  Scene,
});
