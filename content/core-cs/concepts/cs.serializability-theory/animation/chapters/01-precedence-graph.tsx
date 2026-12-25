'use client';
import { Arrow, Box, Graph, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   T1 info · T2 accent
 *   conflicting pair / edge T1 → T2 warning · edge closing a cycle danger · verdict success / danger
 * Time runs left to right; each column is one operation.
 */

type Op = { t: 1 | 2; op: string };

const SERIAL: Op[] = [
  { t: 1, op: 'R(A)' }, { t: 1, op: 'W(A)' }, { t: 1, op: 'R(B)' }, { t: 1, op: 'W(B)' },
  { t: 2, op: 'R(A)' }, { t: 2, op: 'W(A)' }, { t: 2, op: 'R(B)' }, { t: 2, op: 'W(B)' },
];
const S1: Op[] = [
  { t: 1, op: 'R(A)' }, { t: 1, op: 'W(A)' }, { t: 2, op: 'R(A)' }, { t: 2, op: 'W(A)' },
  { t: 1, op: 'R(B)' }, { t: 1, op: 'W(B)' }, { t: 2, op: 'R(B)' }, { t: 2, op: 'W(B)' },
];
const S2: Op[] = [{ t: 1, op: 'R(A)' }, { t: 2, op: 'R(A)' }, { t: 1, op: 'W(A)' }, { t: 2, op: 'W(A)' }];

const X0 = 200;
const DX = 100;
const ROW: Record<1 | 2, number> = { 1: 240, 2: 340 };
const opX = (i: number) => X0 + i * DX;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sched = s <= 1 ? SERIAL : s === 3 ? S1 : s === 4 || s === 5 ? S2 : [];
  const key = s <= 1 ? 'serial' : s === 3 ? 's1' : 's2';
  const showSched = s <= 1 || (s >= 3 && s <= 5);

  // conflict arrows: [from op index, to op index, tone]
  const conflicts: [number, number, Tone][] =
    s === 3 ? [[1, 2, 'warning'], [5, 6, 'warning']] : s === 5 ? [[0, 3, 'warning'], [1, 2, 'danger']] : [];

  const edges =
    s === 3
      ? [{ from: 'T1', to: 'T2', directed: true, tone: 'warning' as Tone }]
      : s === 5
        ? [
            { from: 'T1', to: 'T2', directed: true, tone: 'warning' as Tone, bend: 0.25 },
            { from: 'T2', to: 'T1', directed: true, tone: 'danger' as Tone, bend: 0.25 },
          ]
        : [];

  return (
    <>
      <SceneTitle sub="R(A) = read item A · W(A) = write item A">Schedules and serializability</SceneTitle>

      {/* the schedule: two rows, time to the right */}
      <Label x={70} y={ROW[1]} size="sm" weight={650} tone="info" show={showSched}>
        T1
      </Label>
      <Label x={70} y={ROW[2]} size="sm" weight={650} tone="accent" show={showSched}>
        T2
      </Label>
      <Arrow from={[120, 410]} to={[960, 410]} tone="faint" label="time" labelSize="xs" labelOffset={20} draw={false} show={showSched} />
      {showSched &&
        sched.map((o, i) => (
          <Box key={`${key}-${i}`} x={opX(i)} y={ROW[o.t]} w={88} h={56} label={o.op} mono labelSize="sm" tone={o.t === 1 ? 'info' : 'accent'} fill="soft" delay={0.2 + i * 0.15} />
        ))}
      {conflicts.map(([a, b, tone], i) => (
        <Arrow key={`c${s}${i}`} from={[opX(a), ROW[sched[a]!.t] + (sched[a]!.t === 1 ? 28 : -28)]} to={[opX(b), ROW[sched[b]!.t] + (sched[b]!.t === 1 ? 28 : -28)]} tone={tone} width="bold" delay={1.4 + i * 1.2} />
      ))}

      {/* step 1: serial */}
      <Label x={500} y={490} size="sm" tone="muted" wrap={820} show={s === 1} delay={0.6}>
        serial: correct if each transaction is correct alone, but nothing overlaps
      </Label>
      <Box x={500} y={600} w={760} h={80} label="serializable = same effect as SOME serial order" sub="even though the steps are interleaved" labelSize="sm" tone="success" fill="soft" show={s === 1} delay={1.4} />

      {/* step 2: what conflicts */}
      <Table
        x={130}
        y={190}
        columns={['pair (different transactions, same item)', 'conflict?']}
        colW={[560, 180]}
        rowH={60}
        rows={[
          ['read, read', 'no'],
          ['read, write', 'yes'],
          ['write, read', 'yes'],
          ['write, write', 'yes'],
        ]}
        highlightRows={{ 1: 'warning', 2: 'warning', 3: 'warning' }}
        show={s === 2}
        stagger={0.3}
      />
      <Label x={500} y={540} size="sm" wrap={820} show={s === 2} delay={1.6}>
        swapping two neighbours that do not conflict never changes the result
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={820} show={s === 2} delay={2.4}>
        if swaps can turn a schedule into a serial one, it is conflict-serializable
      </Label>

      {/* precedence graph */}
      <Graph
        nodes={[
          { id: 'T1', x: 380, y: 570, tone: 'info' },
          { id: 'T2', x: 620, y: 570, tone: 'accent' },
        ]}
        edges={edges}
        show={s >= 3 && s <= 5}
        delay={s === 4 ? 0 : 1}
      />
      <Label x={500} y={480} size="xs" tone="muted" show={s >= 3 && s <= 5}>
        precedence graph: Ti → Tj when Ti&apos;s op comes first in a conflict
      </Label>
      <Label x={500} y={680} size="sm" tone="success" weight={650} show={s === 3} delay={3.6}>
        no cycle: same effect as T1 then T2
      </Label>
      <Label x={830} y={570} size="xs" tone="muted" wrap={240} show={s === 4} delay={1}>
        both read A, then both write it
      </Label>
      <Label x={500} y={690} size="sm" tone="danger" weight={650} wrap={860} show={s === 5} delay={3.2}>
        cycle T1 → T2 → T1: not serializable. T2&apos;s write erases T1&apos;s (lost update)
      </Label>

      {/* step 6: the families of schedules */}
      <Box x={500} y={425} w={900} h={470} label="" tone="faint" fill="none" show={s === 6} />
      <Label x={90} y={220} size="sm" anchor="start" tone="muted" show={s === 6}>
        all schedules
      </Label>
      <Box x={500} y={450} w={760} h={380} label="" tone="warning" fill="none" show={s === 6} delay={0.4} />
      <Label x={140} y={290} size="sm" anchor="start" tone="warning" show={s === 6} delay={0.4}>
        view-serializable (adds some blind writes; very costly to test)
      </Label>
      <Box x={500} y={475} w={600} h={260} label="" tone="success" fill="soft" show={s === 6} delay={0.8} />
      <Label x={220} y={375} size="sm" anchor="start" tone="success" show={s === 6} delay={0.8}>
        conflict-serializable (graph has no cycle)
      </Label>
      <Box x={500} y={510} w={300} h={100} label="serial" labelSize="sm" tone="ink" fill="surface" show={s === 6} delay={1.2} />
      <Label x={500} y={705} size="xs" tone="muted" show={s === 6} delay={1.8}>
        databases enforce the green set, e.g. with two-phase locking or cycle checks at commit
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Serializable = same effect as some serial order. Conflict: different transactions, same item, at least one write. Draw Ti → Tj per conflict; no cycle means conflict-serializable.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Check it with a precedence graph',
  steps: [
    { caption: 'Two **transactions**, T1 and T2, each read and write items A and B. When they run at the same time, the order in which the database actually executes their steps is a **schedule**. Time runs to the right.', duration: 11500 },
    { caption: 'A **serial** schedule runs T1 completely, then T2. It is correct if each transaction is, but nothing overlaps. A **serializable** schedule interleaves steps yet has the **same effect as some serial order**.', duration: 13000 },
    { caption: 'Two operations **conflict** if they belong to different transactions, touch the same item, and **at least one writes**. Reads never conflict with reads. Swapping non-conflicting neighbours cannot change the result.', duration: 12500 },
    { caption: 'An interleaved schedule. Each conflict where T1 acts first adds an edge **T1 → T2** to a **precedence graph**. Every edge points the same way: **no cycle**, so it behaves exactly like T1 then T2.', duration: 13500 },
    { caption: 'Another schedule: T1 reads A, T2 reads A, then T1 writes A and T2 writes A. Is it serializable?', duration: 8000 },
    {
      caption: '`R1(A)` before `W2(A)` gives **T1 → T2**. `R2(A)` before `W1(A)` gives **T2 → T1**. A **cycle**: no serial order fits. This is the **lost update**: T2\'s write erases T1\'s.',
      duration: 13500,
      checkpoint: {
        prompt: 'Schedule: R1(A), R2(A), W1(A), W2(A). Is it conflict-serializable?',
        options: ['Yes, equivalent to T1 then T2', 'Yes, equivalent to T2 then T1', 'No, the precedence graph has a cycle'],
        answer: 2,
        explanation: 'T1 read A before T2 wrote it (T1 → T2), and T2 read A before T1 wrote it (T2 → T1). Each must come first: a cycle.',
      },
    },
    { caption: '**View serializability** is a looser test that also admits a few schedules with **blind writes** (writes with no read first), but it is very costly to check. Databases enforce **conflict serializability**, e.g. with two-phase locking.', duration: 13500 },
    { caption: 'The interview answer: a schedule is serializable if it matches some serial order. Operations conflict when different transactions touch the same item and one writes; draw Ti → Tj per conflict, and no cycle means conflict-serializable.', duration: 12000 },
  ],
  Scene,
});
