'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes ink · next arrows muted · the arrow that closes the cycle danger
 *   slow pointer info · fast pointer warning · the answer (middle / meeting / cycle start) success
 */

const MID_CODE = 'slow = fast = head\nwhile fast and fast.next:\n    slow = slow.next\n    fast = fast.next.next\nreturn slow   # the middle';

// Part 1: a straight list 1..5
const A: Point[] = [[150, 270], [300, 270], [450, 270], [600, 270], [750, 270]];
// Part 2: 1 → 2 → 3 → 4 → 5 → 6 → back to 3
const B: Point[] = [[130, 300], [290, 300], [450, 300], [690, 300], [690, 520], [450, 520]];
const B_NEXT = [1, 2, 3, 4, 5, 2];

// pointer positions (node index) per step; part 1 uses A, part 2 uses B
const SLOW: Record<number, number> = { 0: 0, 1: 1, 2: 2, 4: 0, 5: 1, 6: 2, 7: 3, 8: 4, 9: 2 };
const FAST: Record<number, number> = { 0: 0, 1: 2, 2: 4, 4: 0, 5: 2, 6: 4, 7: 2, 8: 4, 9: 2 };
const GAP: Record<number, string> = { 4: '', 6: 'fast is 2 nodes behind slow', 7: 'gap: 1 node', 8: 'gap: 0, they meet' };

/** Centre-to-centre arrow trimmed to the box edges (boxes are 80 × 64). */
function trimFor(a: Point, b: Point) {
  return Math.abs(a[1] - b[1]) > 10 ? 36 : 44;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const part2 = s >= 4;
  const nodes = part2 ? B : A;
  const sl = c.pick(SLOW);
  const fa = c.pick(FAST);
  const gap = c.pick(GAP);
  const answer = s === 2 || s === 3 ? 2 : s === 8 ? 4 : s === 9 ? 2 : -1;
  const done = s >= 10;

  const nodeTone = (i: number): Tone => (i === answer ? 'success' : 'ink');

  return (
    <>
      <SceneTitle sub="slow moves 1 node per step, fast moves 2">Fast and slow pointers</SceneTitle>

      {/* part 1: middle */}
      {!part2 &&
        A.map((p, i) => (
          <g key={`a${i}`}>
            <Box x={p[0]} y={p[1]} w={80} h={64} label={String(i + 1)} mono tone={nodeTone(i)} glow={i === answer} glowTone="success" />
            {i < 4 ? <Arrow from={p} to={A[i + 1]!} trim={44} tone="muted" /> : <Arrow from={p} to={[p[0] + 110, p[1]]} trim={[44, 4]} tone="faint" />}
          </g>
        ))}
      <Label x={900} y={270} size="sm" mono tone={s >= 2 && s < 4 ? 'warning' : 'faint'} show={!part2}>None</Label>
      <CodeBlock x={60} y={420} w={520} lineH={40} code={MID_CODE} highlight={c.pick<number[]>({ 0: [1], 1: [3, 4], 2: [5], 4: [] })} focus show={!part2} />
      <Label x={790} y={470} size="sm" tone="success" wrap={340} show={s === 2} delay={0.6}>
        fast.next is None: stop. slow is on the middle, 3
      </Label>
      <Label x={790} y={470} size="sm" tone="muted" wrap={340} show={s === 3}>
        fast went twice as far, so slow went half way
      </Label>
      <Label x={790} y={560} size="sm" tone="muted" wrap={340} show={s === 3} delay={0.4}>
        even length: slow stops on the second middle
      </Label>

      {/* part 2: cycle */}
      {part2 &&
        B.map((p, i) => {
          const to = B[B_NEXT[i]!]!;
          const back = i === 5;
          return (
            <g key={`b${i}`}>
              <Box x={p[0]} y={p[1]} w={80} h={64} label={String(i + 1)} mono tone={nodeTone(i)} glow={i === answer} glowTone="success" show={!done} />
              <Arrow from={p} to={to} trim={trimFor(p, to)} tone={back ? 'danger' : 'muted'} width={back && s === 4 ? 'bold' : 'base'} show={!done} />
            </g>
          );
        })}
      <Label x={290} y={420} size="sm" tone="danger" show={s === 4} delay={0.5}>6 points back to 3</Label>

      {/* pointer badges: slow above-left, fast above-right of their node */}
      {!done && (
        <>
          <Box key="slow" x={nodes[sl]![0] - 40} y={nodes[sl]![1] - 58} w={72} h={34} radius={17} label="slow" labelSize="xs" mono fill="solid" tone="info" />
          <Box key="fast" x={nodes[fa]![0] + 40} y={nodes[fa]![1] - 58} w={72} h={34} radius={17} label="fast" labelSize="xs" mono fill="solid" tone="warning" />
        </>
      )}

      <Label x={870} y={420} size="sm" tone={s === 8 ? 'success' : 'warning'} wrap={220} show={s >= 6 && s <= 8} weight={600}>
        {gap}
      </Label>
      <Label x={870} y={420} size="sm" tone="success" wrap={220} show={s === 9} weight={600}>
        meet again at 3: the cycle starts here
      </Label>

      {done && (
        <>
          <Label x={500} y={300} size="md" tone="ink" weight={650} wrap={820}>slow 1 step, fast 2 steps</Label>
          <Label x={500} y={380} size="sm" tone="success" wrap={820}>fast reaches the end: slow is at the middle</Label>
          <Label x={500} y={440} size="sm" tone="success" wrap={820}>fast meets slow: there is a cycle</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={820}>O(n) time, O(1) extra space</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'The tortoise and the hare',
  steps: [
    { caption: 'Two pointers start at the head of `1 → 2 → 3 → 4 → 5`. Each step, **slow** moves one node and **fast** moves two, like a tortoise and a hare.', duration: 8500 },
    { caption: 'First step: slow moves to 2, fast jumps to 3.', duration: 5000 },
    { caption: 'Next step: slow reaches 3 and fast reaches 5. `fast.next` is `None`, so the loop stops, and slow stands on the **middle**.', duration: 8000 },
    { caption: 'Why: fast travels twice as far as slow. When fast runs out of list, slow has covered exactly half. One pass, no counting, O(1) extra space.', duration: 8500 },
    { caption: 'Now a list with a **cycle**: node 6 points back to node 3, so the list never ends. A plain walk would loop forever. Both pointers start at 1 again.', duration: 9000 },
    { caption: 'Step: slow moves to 2, fast to 3.', duration: 4500 },
    { caption: 'Step: slow to 3, fast round to 5. Both are now inside the loop, and fast is 2 nodes behind slow on the way round.', duration: 8000 },
    { caption: 'Step: slow to 4, fast to 6 and on to 3. Fast gained one node, so the gap is now 1.', duration: 7000 },
    {
      caption: 'Step: slow to 5, fast from 3 to 4 to 5. They land on the **same node**. Meeting proves there is a cycle; without one, fast would have reached `None`.',
      checkpoint: {
        prompt: 'Inside the loop, fast is 1 node behind slow. After the next step (slow +1, fast +2), where are they?',
        options: ['On the same node', 'Fast jumps past slow, so they never meet', 'Fast is still 1 behind'],
        answer: 0,
        explanation: 'Each step fast gains exactly one node on slow, so a gap of 1 becomes 0. Fast cannot skip over slow.',
      },
      duration: 9500,
    },
    { caption: 'Follow-up, the cycle start: move one pointer back to the head, then step both one node at a time. From 1 and 5 they go to 2 and 6, then both reach **3**, the first node of the cycle.', duration: 10500 },
    { caption: 'Interview answer: slow moves one step, fast two. When fast reaches the end, slow is at the middle; if they ever meet, the list has a cycle. O(n) time, O(1) space, unlike a visited set.', duration: 9500 },
  ],
  Scene,
});
