'use client';
import { Arrow, Box, CodeBlock, Label, Pointer, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes ink · next pointers muted · variables that refer to nodes (head, cur) accent
 *   the end marker None faint · printed output success · the new front node info
 */

const CLASS_CODE = 'class Node:\n    def __init__(self, value):\n        self.value = value\n        self.next = None';
const LINK_CODE = 'a, b, c = Node(3), Node(8), Node(5)\na.next = b\nb.next = c\nhead = a';
const WALK_CODE = 'cur = head\nwhile cur is not None:\n    print(cur.value)\n    cur = cur.next';
const FRONT_CODE = 'new = Node(1)\nnew.next = head\nhead = new';

const VALUES = [3, 8, 5];
// Left edge and centre-y of each node: scattered in memory first, then drawn in a row.
const SCATTER: [number, number][] = [[90, 480], [690, 440], [380, 640]];
const ROW: [number, number][] = [[120, 500], [370, 500], [620, 500]];
const NODE_W = 140;
const NONE_X = 865;

function NodeBox({ left, y, value, tone = 'ink', show = true, delay = 0 }: { left: number; y: number; value: number; tone?: Tone; show?: boolean; delay?: number }) {
  return (
    <>
      <Box x={left + 45} y={y} w={90} h={70} label={String(value)} mono tone={tone} show={show} delay={delay} />
      <Box x={left + 115} y={y} w={50} h={70} tone={tone} show={show} delay={delay} />
      <Box x={left + 115} y={y} w={12} h={12} radius={6} fill="solid" tone="muted" show={show} delay={delay} />
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pos = s >= 4 ? ROW : SCATTER;
  const code = c.pick({ 0: CLASS_CODE, 1: LINK_CODE, 5: WALK_CODE, 9: FRONT_CODE });
  const hl = c.pick<number[]>({ 0: [1, 2, 3, 4], 1: [1], 2: [2, 3], 3: [4], 4: [], 5: [3], 6: [4, 3], 8: [4, 2], 9: [1, 2, 3] });
  const cur = c.pick<number | null>({ 0: null, 5: 0, 6: 1, 7: 2, 8: 3, 9: null });
  const printed = c.pick({ 0: '', 5: '3', 6: '3  8', 7: '3  8  5' });
  const last = pos[2]!;

  return (
    <>
      <SceneTitle sub="items in separate nodes, joined by next pointers">Singly linked list</SceneTitle>
      <CodeBlock x={60} y={140} w={580} code={code} highlight={hl} focus />

      {/* output panel */}
      <Label x={700} y={185} anchor="start" size="sm" tone="muted" show={c.during(5, 8)}>printed:</Label>
      <Label x={700} y={235} anchor="start" size="md" mono tone="success" weight={650} show={c.during(5, 8)}>{printed}</Label>

      {/* nodes */}
      {VALUES.map((v, i) => (
        <NodeBox key={v} left={pos[i]![0]} y={pos[i]![1]} value={v} show={i === 0 || s >= 1} delay={i * 0.15} />
      ))}
      <Label x={pos[0]![0] + 45} y={pos[0]![1] - 60} size="sm" tone="faint" show={s === 0}>value</Label>
      <Label x={pos[0]![0] + 115} y={pos[0]![1] - 60} size="sm" tone="faint" show={s === 0}>next</Label>

      {/* next pointers */}
      <Arrow from={[pos[0]![0] + 115, pos[0]![1]]} to={[pos[1]![0], pos[1]![1]]} tone="muted" trim={[8, 4]} bend={s >= 4 ? 0 : -0.12} show={s >= 2} draw />
      <Arrow from={[pos[1]![0] + 115, pos[1]![1]]} to={[pos[2]![0] + NODE_W, pos[2]![1]]} tone="muted" trim={[8, 4]} bend={0.15} show={s >= 2 && s < 4} draw delay={0.5} />
      <Arrow from={[pos[1]![0] + 115, pos[1]![1]]} to={[pos[2]![0], pos[2]![1]]} tone="muted" trim={[8, 4]} show={s >= 4} />
      <Arrow from={[last[0] + 115, last[1]]} to={[last[0] + 205, last[1]]} tone="faint" trim={[8, 4]} show={s >= 2} delay={0.9} />
      <Label x={last[0] + 250} y={last[1]} size="sm" mono tone={cur === 3 ? 'accent' : 'faint'} show={s >= 2} delay={0.9}>None</Label>

      {/* head */}
      <Pointer x={pos[0]![0] + 45} y={pos[0]![1] - 43} dir="down" label="head" show={s >= 3 && s < 9} />
      <Label x={500} y={720} size="sm" tone="muted" wrap={860} show={s === 1} delay={0.8}>
        three separate objects, each wherever memory had room
      </Label>
      <Label x={500} y={720} size="sm" tone="muted" wrap={860} show={s === 4}>
        same list: only the arrows give the order, not where nodes sit
      </Label>

      {/* cur walks the list */}
      <Pointer x={cur === 3 ? NONE_X : cur !== null ? ROW[cur]![0] + 45 : 0} y={cur === 3 ? 540 : 543} label="cur" tone="accent" show={cur !== null} />
      <Label x={500} y={720} size="sm" tone="accent" show={s === 8} delay={0.6}>cur is None, so the loop stops</Label>

      {/* step 9: add at the front */}
      <NodeBox left={170} y={655} value={1} tone="info" show={s >= 9} />
      <Arrow from={[285, 620]} to={[175, 540]} tone="info" trim={[4, 4]} show={s >= 9} draw delay={0.6} />
      <Pointer x={162} y={655} dir="right" label="head" show={s >= 9} delay={1.2} />
      <Label x={720} y={655} size="sm" tone="success" wrap={420} show={s >= 9} delay={1.6}>
        two pointer changes, nothing shifts: O(1)
      </Label>
      <Label x={690} y={190} anchor="start" size="sm" tone="warning" show={s >= 10}>k-th node: k hops, O(n)</Label>
      <Label x={690} y={250} anchor="start" size="sm" tone="success" show={s >= 10}>add at front: O(1)</Label>
      <Label x={690} y={310} anchor="start" size="sm" tone="muted" show={s >= 10}>keep only the head</Label>
    </>
  );
}

export default defineChapter({
  title: 'Nodes and pointers',
  steps: [
    { caption: 'A linked list is built from **nodes**. Each node is a small object with two fields: a `value`, and `next`, a pointer to the node after it.', duration: 8500 },
    { caption: 'Create three nodes holding 3, 8 and 5. Unlike an array, they are not side by side: each node lives wherever memory had room.', duration: 8000 },
    { caption: '`a.next = b` and `b.next = c` connect them. Each arrow is a **pointer**: from 3 you can reach 8, and from 8 you can reach 5. The last `next` is `None`, which marks the end.', duration: 10000 },
    { caption: '`head = a`. The whole list is just this one reference to the first node. Everything else is found by following arrows.', duration: 8000 },
    { caption: 'Drawn in a row it looks tidy, but nothing moved in memory. Only the `next` pointers decide the order.', duration: 7000 },
    { caption: 'To visit every item, start a variable `cur` at the head and print its value: **3**.', duration: 6500 },
    { caption: '`cur = cur.next` follows the arrow to the next node, and the loop prints **8**.', duration: 6000 },
    { caption: 'Follow the arrow again: `cur` is on the last node, and the loop prints **5**.', duration: 6000 },
    {
      caption: '`cur = cur.next` now gives `None`, so `while cur is not None` is false and the loop stops. Every node was visited once.',
      checkpoint: {
        prompt: '`cur` is on the last node (5). After `cur = cur.next`, what is `cur`?',
        options: ['The head node again', '`None`, so the loop stops', 'An error'],
        answer: 1,
        explanation: 'The last node’s `next` is `None`. The loop condition `cur is not None` becomes false, so the walk ends cleanly.',
      },
      duration: 8000,
    },
    { caption: 'Adding at the front is cheap: make a new node, point its `next` at the old head, then move `head` to it. Two pointer changes, no shifting: **O(1)**. Reaching the k-th node, though, takes k hops: **O(n)**.', duration: 11000 },
    { caption: 'Interview answer: a singly linked list is a chain of nodes, each with a value and a `next` pointer, ending at `None`. You keep only the head and walk node by node.', duration: 8500 },
  ],
  Scene,
});
