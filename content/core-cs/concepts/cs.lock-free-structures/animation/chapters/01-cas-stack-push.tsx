'use client';
import { Arrow, Box, CodeBlock, Label, LinkedList, Pointer, SceneTitle, Travel, defineChapter, useLessonClock, type ListNode, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stack nodes ink · thread T1 / node X info · thread T2 / node Y accent
 *   a CAS in flight warning · failed CAS or blocked thread danger · success success
 */

const CODE = `def push(value):
    node = Node(value)
    while True:
        old = top
        node.next = old
        if CAS(top, old, node):
            return`;

const LX = 60;
const LY = 610;
const NW = 96;
const NG = 60;
const nx = (i: number) => LX + i * (NW + NG) + NW / 2;

interface Th {
  label: string;
  tone: Tone;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s >= 1 && s <= 5;
  const nodes = c.pick<ListNode[]>({
    0: [{ id: 'B', value: 'B' }, { id: 'A', value: 'A' }],
    3: [{ id: 'X', value: 'X', tone: 'info' }, { id: 'B', value: 'B' }, { id: 'A', value: 'A' }],
    5: [{ id: 'Y', value: 'Y', tone: 'accent' }, { id: 'X', value: 'X', tone: 'info' }, { id: 'B', value: 'B' }, { id: 'A', value: 'A' }],
  });
  const t1 = c.pick<Th>({ 0: { label: 'idle', tone: 'info' }, 2: { label: 'old = B', tone: 'info' }, 3: { label: 'CAS ok: done', tone: 'success' } });
  const t2 = c.pick<Th>({ 0: { label: 'idle', tone: 'accent' }, 2: { label: 'old = B', tone: 'accent' }, 4: { label: 'CAS failed', tone: 'danger' }, 5: { label: 'retry: CAS ok', tone: 'success' } });
  const hl = c.pick<number[]>({ 1: [], 2: [4, 5], 3: [6, 7], 4: [6], 5: [4, 5, 6, 7] });
  // where node B sits in the list, for the floating nodes' arrows
  const bIdx = s >= 5 ? 2 : s >= 3 ? 1 : 0;

  return (
    <>
      <SceneTitle sub="threads never wait for each other: they retry">Lock-free data structures</SceneTitle>

      {/* step 0: the problem with locks */}
      <Box x={500} y={260} w={420} h={90} label="lock held by T1" sub="T1 is paused by the OS" labelSize="sm" tone="danger" fill="soft" show={s === 0} />
      <Box x={330} y={430} w={240} h={80} label="T2" sub="waiting…" labelSize="sm" tone="muted" fill="surface" show={s === 0} delay={0.5} />
      <Box x={670} y={430} w={240} h={80} label="T3" sub="waiting…" labelSize="sm" tone="muted" fill="surface" show={s === 0} delay={0.7} />
      <Arrow from={[330, 390]} to={[450, 305]} tone="muted" dashed show={s === 0} delay={0.9} />
      <Arrow from={[670, 390]} to={[550, 305]} tone="muted" dashed show={s === 0} delay={0.9} />
      <Label x={500} y={570} size="sm" tone="muted" wrap={760} show={s === 0} delay={1.2}>
        With a lock, one paused thread stops everyone. A lock-free structure has no lock to hold.
      </Label>

      <CodeBlock x={15} y={140} w={525} lineH={40} code={CODE} highlight={hl} highlightTone={s === 4 ? 'danger' : 'accent'} focus show={main} />
      <Box x={650} y={200} w={190} h={90} tag="T1 pushes X" label={t1.label} labelSize="sm" tone={t1.tone} fill="soft" show={s >= 2 && main} />
      <Box x={870} y={200} w={190} h={90} tag="T2 pushes Y" label={t2.label} labelSize="sm" tone={t2.tone} fill="soft" show={s >= 2 && main} glow={s === 4} glowTone="danger" />

      <LinkedList nodes={nodes} x={LX} y={LY} w={NW} gap={NG} show={main} />
      <Pointer x={nx(0)} y={LY - 36} dir="down" label="top" tone="warning" show={main} />

      {/* the private new nodes, before they are published */}
      <Box key="X" x={600} y={500} w={NW} h={64} label="X" mono tone="info" fill="soft" show={s === 2} />
      <Arrow from={[552, 512]} to={[nx(bIdx), LY - 32]} tone="info" show={s === 2} delay={0.4} />
      <Box key="Y" x={820} y={500} w={NW} h={64} label="Y" mono tone={s === 4 ? 'danger' : 'accent'} fill="soft" show={s >= 2 && s <= 4} />
      <Arrow from={[772, 512]} to={[nx(bIdx), LY - 32]} tone={s === 4 ? 'danger' : 'accent'} show={s >= 2 && s <= 4} delay={0.6} />

      {s === 3 && <Travel key="cas1" path={[[650, 245], [650, 465], [nx(0), 465], [nx(0), LY - 80]]} label="CAS B→X" size="xs" tone="warning" absorb duration={1.2} delay={0.2} />}
      {s === 4 && <Travel key="cas2" path={[[870, 245], [870, 465], [nx(0), 465], [nx(0), LY - 80]]} label="CAS B→Y" size="xs" tone="warning" absorb duration={1.2} delay={0.2} />}
      <Label x={760} y={420} size="sm" tone="danger" show={s === 4} delay={1.5}>
        top is X, not B: refused
      </Label>
      {s === 5 && <Travel key="cas3" path={[[870, 245], [870, 465], [nx(0), 465], [nx(0), LY - 80]]} label="CAS X→Y" size="xs" tone="warning" absorb duration={1.2} delay={0.6} />}
      <Label x={760} y={480} size="sm" tone="success" wrap={420} show={s === 5} delay={1.9}>
        Both pushes done. Nobody waited; T2 only redid a few lines.
      </Label>

      {/* step 6: what lock-free means and costs */}
      <Box x={500} y={240} w={820} h={100} label="lock-free" sub="at least one thread always makes progress; a paused thread blocks no one" labelSize="md" tone="success" fill="soft" show={s === 6} />
      <Box x={290} y={420} w={400} h={120} label="the cost" sub="retries when many threads collide" labelSize="sm" tone="ink" fill="surface" show={s === 6} delay={0.4} />
      <Box x={710} y={420} w={400} h={120} label="the danger" sub="very hard to get right" labelSize="sm" tone="danger" fill="soft" show={s === 6} delay={0.6} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 6} delay={0.9}>
        Use well-tested library versions, such as concurrent queues, rather than writing your own.
      </Label>

      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        Lock-free means no locks: each update is prepared privately and published with one CAS, retried on failure. Some thread always makes progress, and a paused thread never blocks the others.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A stack push with CAS',
  steps: [
    { caption: 'With a lock, if the thread holding it is paused by the operating system, every other thread waits. A **lock-free** data structure has no lock, so no single slow thread can stall the rest.', duration: 12000 },
    { caption: 'A stack as a linked list: `top` points at the newest node. To push, make a new node that points at the current top, then move `top` to the new node.', duration: 11000 },
    { caption: 'T1 pushes X and T2 pushes Y at the same time. Each reads `top` (B) and points its new node at B. So far nothing is shared: the new nodes are private.', duration: 11500 },
    { caption: 'T1 publishes with one CAS: "if `top` is still B, make it X". It is, so `top` now points at X. T1 is done.', duration: 10000 },
    {
      caption: 'T2 tries "if `top` is still B, make it Y". But `top` is X now, so the CAS **fails** and changes nothing. Had it succeeded, X would have been lost.',
      duration: 12000,
      checkpoint: {
        prompt: 'T1 already moved top to X. T2 runs CAS(top, expected B, new Y). What happens?',
        options: ['top becomes Y, and X is lost', 'The CAS fails; T2 re-reads top and tries again', 'T2 blocks until T1 releases the stack'],
        answer: 1,
        explanation: 'CAS only writes if top still equals B. It does not, so nothing changes. T2 loops: it reads the new top (X), points Y at X, and tries again.',
      },
    },
    { caption: 'T2 loops: it reads `top` (X), points Y at X, and its CAS succeeds. Both pushes landed, no thread ever waited, and the loser only redid a few cheap lines.', duration: 11500 },
    { caption: '**Lock-free** means some thread always makes progress, even if another is paused in the middle of an operation. The costs: retries under heavy contention, and the code is notoriously hard to get right, so use tested library versions.', duration: 13500 },
    { caption: 'The interview answer: a lock-free structure prepares each change privately and publishes it with one compare-and-swap, retrying on failure, so a stalled thread can never block the others.', duration: 10000 },
  ],
  Scene,
});
