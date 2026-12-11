'use client';
import { Arrow, Box, CodeBlock, Label, Pointer, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   real nodes ink · the dummy node muted and dashed · next pointers muted
 *   the arrow being changed accent · prev accent pointer · head muted pointer
 *   nodes being removed (value 2) danger · the result success
 */

const SPECIAL = 'if head.value == x:\n    head = head.next\nelse:\n    prev.next = prev.next.next';
const LOOP = 'dummy = Node(0); dummy.next = head\nprev = dummy\nwhile prev.next:\n    if prev.next.value == x:\n        prev.next = prev.next.next\n    else:\n        prev = prev.next\nreturn dummy.next';

const Y = 290;
const X: Record<string, number> = { d: 120, a: 285, b: 450, c: 615, e: 780 };
const VAL: Record<string, string> = { d: '', a: '2', b: '5', c: '2', e: '8' };

function NodeBox({ id, tone = 'ink', dashed, glow, show = true }: { id: string; tone?: Tone; dashed?: boolean; glow?: boolean; show?: boolean }) {
  const x = X[id]!;
  return (
    <>
      <Box x={x - 20} y={Y} w={76} h={64} label={VAL[id] || undefined} mono tone={tone} dashed={dashed} glow={glow} glowTone={tone} show={show} />
      <Box x={x + 38} y={Y} w={40} h={64} tone={tone} dashed={dashed} show={show} />
      <Box x={x + 38} y={Y} w={12} h={12} radius={6} fill="solid" tone="muted" show={show} />
      <Label x={x} y={Y + 58} size="sm" tone="muted" show={show && id === 'd'}>dummy</Label>
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  const alive = c.pick<string[]>({ 0: ['a', 'b', 'c', 'e'], 1: ['d', 'a', 'b', 'c', 'e'], 3: ['d', 'b', 'c', 'e'], 6: ['d', 'b', 'e'], 7: ['b', 'e'] });
  const next = c.pick<Record<string, string>>({
    0: { d: 'a', a: 'b', b: 'c', c: 'e' },
    2: { d: 'b', a: 'b', b: 'c', c: 'e' },
    3: { d: 'b', b: 'c', c: 'e' },
    5: { d: 'b', b: 'e', c: 'e' },
    6: { d: 'b', b: 'e' },
  });
  const changed = c.pick<string | null>({ 0: null, 1: 'd', 2: 'd', 3: null, 5: 'b', 6: null });
  const doomed = c.pick<string | null>({ 0: null, 2: 'a', 3: null, 5: 'c', 6: null });
  const prevAt = c.pick<string | null>({ 0: null, 1: 'd', 4: 'b', 6: 'e', 7: null });
  const hl = c.pick<number[]>({ 0: [1, 2], 1: [1, 2], 2: [4, 5], 3: [3], 4: [6, 7], 5: [4, 5], 6: [6, 7], 7: [8], 8: [] });
  const headAt = c.pick<string | null>({ 0: 'a', 1: null, 7: 'b' });
  const last = alive[alive.length - 1]!;

  return (
    <>
      <SceneTitle sub="remove every node with value 2 from 2 → 5 → 2 → 8">A dummy node before the head</SceneTitle>

      {/* step 0: no node before the head */}
      <Box x={X.d! - 2} y={Y} w={110} h={64} dashed tone="danger" label="?" show={s === 0} />
      <Label x={X.d! - 2} y={Y - 62} size="sm" tone="danger" show={s === 0}>prev?</Label>

      {Object.keys(X).map((id) => (
        <NodeBox key={id} id={id} show={alive.includes(id)} tone={id === 'd' ? 'muted' : doomed === id ? 'danger' : s >= 7 ? 'success' : 'ink'} dashed={id === 'd'} glow={doomed === id} />
      ))}
      {Object.entries(next).map(([id, to]) => {
        if (!alive.includes(id) || !alive.includes(to)) return null;
        const skip = (id === 'd' && to === 'b' && s === 2) || (id === 'b' && to === 'e' && s === 5);
        return <Arrow key={id} from={[X[id]! + 38, Y]} to={[X[to]! - 58, Y]} trim={[8, 4]} bend={skip ? -0.45 : 0} tone={changed === id ? 'accent' : 'muted'} width={changed === id ? 'bold' : 'base'} />;
      })}
      <Arrow from={[X[last]! + 38, Y]} to={[X[last]! + 112, Y]} tone="faint" trim={[8, 4]} />
      <Label x={X[last]! + 150} y={Y} size="sm" mono tone="faint">None</Label>

      {prevAt && <Pointer key="prev" x={X[prevAt]! - 20} y={Y - 36} dir="down" label="prev" tone="accent" length={36} />}
      {headAt && <Pointer key="head" x={X[headAt]! - 20} y={Y + 36} dir="up" label={s >= 7 ? 'new head = dummy.next' : 'head'} tone={s >= 7 ? 'success' : 'muted'} length={36} />}

      <CodeBlock x={60} y={420} w={570} lineH={36} code={s === 0 ? SPECIAL : LOOP} highlight={hl} focus show={s < 8} />

      <Label x={815} y={500} size="sm" tone="danger" wrap={300} show={s === 0} delay={0.4}>
        the first node has no node before it: a special case
      </Label>
      <Label x={815} y={500} size="sm" tone="muted" wrap={300} show={s === 1} delay={0.4}>
        now every real node has a prev
      </Label>
      <Label x={815} y={500} size="sm" tone="accent" wrap={300} show={s === 2} delay={0.4}>
        the first node is deleted by the ordinary rule
      </Label>
      <Label x={815} y={500} size="sm" tone="muted" wrap={300} show={s === 3}>
        prev stays: its new next still needs checking
      </Label>
      <Label x={815} y={500} size="sm" tone="muted" wrap={300} show={s === 4}>
        5 stays, so prev moves on
      </Label>
      <Label x={815} y={500} size="sm" tone="accent" wrap={300} show={s === 5} delay={0.4}>
        same rule in the middle
      </Label>
      <Label x={815} y={500} size="sm" tone="muted" wrap={300} show={s === 6}>
        prev.next is None: the loop stops
      </Label>
      <Label x={815} y={500} size="sm" tone="success" wrap={300} show={s === 7} delay={0.4}>
        the old head was deleted, so return dummy.next
      </Label>
      <Label x={500} y={560} size="md" tone="success" weight={650} wrap={820} show={s >= 8} delay={0.3}>
        one rule for every node, no head special case
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A node before the head',
  steps: [
    { caption: 'Remove every 2 from `2 → 5 → 2 → 8`. Deleting means changing the node **before** the target: `prev.next = prev.next.next`. But the first node has no node before it, so it needs its own branch that moves `head`.', duration: 11000 },
    { caption: 'The trick: create a **dummy node**, a fake node with no real data, and point it at the head. Start `prev` on the dummy.', duration: 8000 },
    {
      caption: '`prev.next` holds 2, so `prev.next = prev.next.next`: the dummy now points at 5. The first node was removed by the ordinary rule.',
      checkpoint: {
        prompt: 'prev is on the dummy and the first real node holds 2. What does the code do?',
        options: ['Runs a special head branch: head = head.next', 'Uses the ordinary rule: prev.next = prev.next.next'],
        answer: 1,
        explanation: 'The dummy gives the first node a predecessor, so it is deleted exactly like a node in the middle.',
      },
      duration: 9000,
    },
    { caption: 'After a delete, `prev` does **not** move: the node it now points at has not been checked yet. The loop checks `prev.next` again.', duration: 8000 },
    { caption: '`prev.next` holds 5, which stays, so `prev = prev.next` moves forward.', duration: 6000 },
    { caption: '`prev.next` holds 2 again. Same rule: 5 now points at 8, skipping it.', duration: 6500 },
    { caption: 'The 2 drops out. `prev` moves to 8, `prev.next` is `None`, and the loop ends.', duration: 6500 },
    { caption: 'The old head was deleted, so we return **`dummy.next`**, which is 5. The dummy is thrown away. Result: `5 → 8`.', duration: 8000 },
    { caption: 'Interview answer: a dummy node sits before the real head, so every node has a predecessor and the front needs no special case. Return `dummy.next` as the new head.', duration: 8500 },
  ],
  Scene,
});
