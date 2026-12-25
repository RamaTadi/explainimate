'use client';
import { Arrow, Box, CodeBlock, Label, Pointer, SceneTitle, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes ink · next pointers muted · the arrow being changed accent
 *   prev (the node before the change) accent pointer · head muted pointer
 *   the new node info · the deleted node danger · cost verdicts success / warning
 */

const CODE = 'node = Node(6)\nnode.next = prev.next\nprev.next = node\n\nprev.next = prev.next.next';

// Node centres: a row of slots, plus a spot below the row for the new node.
const Y = 300;
const SLOT = [150, 330, 510, 690];
const NEW_SPOT: Point = [420, 450];

function NodeBox({ at, value, tone = 'ink', glow, show = true }: { at: Point; value: number; tone?: Tone; glow?: boolean; show?: boolean }) {
  return (
    <>
      <Box x={at[0] - 20} y={at[1]} w={76} h={64} label={String(value)} mono tone={tone} glow={glow} glowTone={tone} show={show} />
      <Box x={at[0] + 38} y={at[1]} w={40} h={64} tone={tone} show={show} />
      <Box x={at[0] + 38} y={at[1]} w={12} h={12} radius={6} fill="solid" tone="muted" show={show} />
    </>
  );
}

/** next arrow from a node's dot to another node (enters from the left side, or from the top/bottom when the target is on another row). */
function link(a: Point, b: Point): [Point, Point] {
  const from: Point = [a[0] + 38, a[1]];
  if (Math.abs(b[1] - a[1]) > 40) return [from, [b[0] - 20, b[1] + (b[1] > a[1] ? -34 : 34)]];
  return [from, [b[0] - 58, b[1]]];
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  // where each node sits at this step
  const pos = c.pick<Record<string, Point | null>>({
    0: { n3: [SLOT[0]!, Y], n8: [SLOT[1]!, Y], n5: [SLOT[2]!, Y], n6: null },
    1: { n3: [SLOT[0]!, Y], n8: [SLOT[1]!, Y], n5: [SLOT[2]!, Y], n6: NEW_SPOT },
    4: { n3: [SLOT[0]!, Y], n8: [SLOT[1]!, Y], n6: [SLOT[2]!, Y], n5: [SLOT[3]!, Y] },
    6: { n3: [SLOT[0]!, Y], n8: null, n6: [SLOT[1]!, Y], n5: [SLOT[2]!, Y] },
  });
  // where each node's next arrow points
  const next = c.pick<Record<string, string | null>>({
    0: { n3: 'n8', n8: 'n5', n6: null },
    2: { n3: 'n8', n8: 'n5', n6: 'n5' },
    3: { n3: 'n8', n8: 'n6', n6: 'n5' },
    5: { n3: 'n6', n8: 'n6', n6: 'n5' },
    6: { n3: 'n6', n8: null, n6: 'n5' },
  });
  const changed = c.pick<string | null>({ 0: null, 2: 'n6', 3: 'n8', 4: null, 5: 'n3', 6: null });
  const prevAt = c.pick<string | null>({ 0: null, 1: 'n8', 5: 'n3', 7: null });
  const hl = c.pick<number[]>({ 0: [], 1: [1], 2: [2], 3: [3], 4: [], 5: [5], 6: [] });
  const VALUE: Record<string, number> = { n3: 3, n8: 8, n5: 5, n6: 6 };
  const last = pos.n5!;
  const card = s >= 7;

  return (
    <>
      <SceneTitle sub="change the arrows, never move the nodes">Insert and delete: rewire next</SceneTitle>

      {!card && (
        <>
          {Object.entries(pos).map(([id, at]) =>
            at ? (
              <NodeBox key={id} at={at} value={VALUE[id]!} tone={id === 'n6' && s <= 4 ? 'info' : id === 'n8' && s === 5 ? 'danger' : 'ink'} glow={id === 'n6' && s === 4} />
            ) : null,
          )}
          {Object.entries(next).map(([id, to]) => {
            const a = pos[id];
            const b = to ? pos[to] : null;
            if (!a || !b) return null;
            const [f, t] = link(a, b);
            const skip = id === 'n3' && to === 'n6' && s === 5;
            return <Arrow key={id} from={f} to={t} trim={[8, 4]} bend={skip ? -0.45 : 0} tone={changed === id ? 'accent' : 'muted'} width={changed === id ? 'bold' : 'base'} />;
          })}
          <Arrow from={[last[0] + 38, Y]} to={[last[0] + 120, Y]} tone="faint" trim={[8, 4]} />
          <Label x={last[0] + 160} y={Y} size="sm" mono tone="faint">None</Label>

          <Pointer x={SLOT[0]! - 20} y={Y + 36} dir="up" label="head" tone="muted" length={36} />
          {prevAt && pos[prevAt] && <Pointer key="prev" x={pos[prevAt]![0] - 20} y={Y - 36} dir="down" label="prev" tone="accent" length={36} />}

          <CodeBlock x={60} y={505} w={560} lineH={40} code={CODE} highlight={hl} focus />

          <Label x={820} y={560} size="sm" tone="warning" wrap={300} show={s === 2} delay={0.6}>
            prev.next still holds the only way to reach 5
          </Label>
          <Label x={820} y={560} size="sm" tone="success" wrap={300} show={s === 4}>
            two assignments, nothing shifted: O(1)
          </Label>
          <Label x={820} y={560} size="sm" tone="danger" wrap={300} show={s === 5} delay={0.6}>
            8 is skipped: nothing points to it now
          </Label>
          <Label x={820} y={560} size="sm" tone="muted" wrap={300} show={s === 6}>
            no references left, so Python frees it
          </Label>
        </>
      )}

      {card && (
        <>
          <Box x={500} y={410} w={820} h={380} fill="surface" tone="ink" />
          <Label x={140} y={280} anchor="start" size="sm" tone="success" weight={650}>rewiring at a known node: O(1)</Label>
          <Label x={140} y={340} anchor="start" size="sm" tone="warning" weight={650}>walking from head to find prev: O(n)</Label>
          <Label x={140} y={410} anchor="start" size="sm" mono tone="ink">insert at head: node.next = head; head = node</Label>
          <Label x={140} y={455} anchor="start" size="sm" tone="success">no walk needed: O(1)</Label>
          <Label x={140} y={520} anchor="start" size="sm" tone="ink">insert at tail: walk to the last node first</Label>
          <Label x={140} y={565} anchor="start" size="sm" tone="warning">O(n), or O(1) if you also keep a tail pointer</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Redraw the arrows',
  steps: [
    { caption: 'The list `3 → 8 → 5`. To change a linked list we never move nodes or shift items. We only **redraw `next` arrows**.', duration: 7500 },
    { caption: 'Goal: insert 6 after the node holding 8. A variable `prev` points at that node, and `Node(6)` creates the new node off to the side.', duration: 8000 },
    {
      caption: '`node.next = prev.next`: the new node points at 5 first. Now the rest of the list is reachable from 6 as well.',
      checkpoint: {
        prompt: 'Which arrow should we set first?',
        options: ['6 → 5, with node.next = prev.next', '8 → 6, with prev.next = node'],
        answer: 0,
        explanation: 'prev.next is the only reference to 5. Overwrite it first and 5, plus everything after it, is lost. So connect the new node to the rest first.',
      },
      duration: 8500,
    },
    { caption: '`prev.next = node`: the arrow out of 8 swings over to 6. Following the arrows now gives 3, 8, 6, 5.', duration: 8000 },
    { caption: 'Drawn in a row, the list is `3 → 8 → 6 → 5`. Two assignments, and no node moved in memory. That is **O(1)**.', duration: 7500 },
    { caption: 'Delete the node after `prev`. Put `prev` on 3. `prev.next = prev.next.next` makes 3 point at 6, skipping 8.', duration: 8500 },
    { caption: 'Nothing points to 8 any more, so it drops out of the list and Python frees it. The list is `3 → 6 → 5`.', duration: 7500 },
    { caption: 'The rewiring is O(1), but you need `prev` first, and finding it means walking from the head: **O(n)**. At the head there is no walk, so inserting there is O(1). At the tail you walk unless you keep a `tail` pointer.', duration: 12000 },
    { caption: 'Interview answer: insert after `prev` with `node.next = prev.next`, then `prev.next = node`; delete with `prev.next = prev.next.next`. Rewiring is O(1); finding `prev` is the O(n) walk.', duration: 9500 },
  ],
  Scene,
});
