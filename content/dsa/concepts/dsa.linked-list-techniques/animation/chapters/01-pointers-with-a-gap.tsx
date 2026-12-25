'use client';
import { Arrow, Box, Brace, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes ink · the dummy node muted and dashed · next arrows muted
 *   slow pointer info · fast pointer warning · the gap brace accent
 *   the removed node danger · reversed arrows info · matching pairs success
 */

const CODE = 'fast = slow = dummy\nfor _ in range(n + 1): fast = fast.next\nwhile fast:\n    fast, slow = fast.next, slow.next\nslow.next = slow.next.next';

const Y = 280;
// Part 1: dummy + 1..5, index 6 = None
const X1 = [110, 250, 390, 530, 670, 810, 925];
// Part 2: 1 2 3 2 1
const X2 = [180, 330, 480, 630, 780];
const P2 = [1, 2, 3, 2, 1];

const SLOW1: Record<number, number> = { 0: 0, 2: 1, 3: 2, 4: 3 };
const FAST1: Record<number, number> = { 0: 0, 1: 3, 2: 4, 3: 5, 4: 6 };

function Badge({ x, y, label, tone }: { x: number; y: number; label: string; tone: Tone }) {
  return <Box x={x} y={y} w={72} h={34} radius={17} label={label} labelSize="xs" mono fill="solid" tone={tone} />;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const part2 = s >= 6;
  const done = s >= 9;

  // ---------- part 1 ----------
  const removed = s >= 5;
  const order1 = removed ? [0, 1, 2, 3, 5] : [0, 1, 2, 3, 4, 5];
  const sl = c.pick(SLOW1);
  const fa = c.pick(FAST1);
  const hl = c.pick<number[]>({ 0: [], 1: [1, 2], 2: [3, 4], 4: [3], 5: [5] });

  // ---------- part 2 ----------
  const reversed = s >= 7;
  const node2: Point[] = X2.map((x) => [x, Y]);

  return (
    <>
      <SceneTitle sub={part2 ? 'palindrome: find the middle, reverse the second half, compare' : 'remove the 2nd node from the end of 1 → 2 → 3 → 4 → 5'}>
        Pointers with a gap
      </SceneTitle>

      {!part2 && (
        <>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <Box key={`p1-${i}`} x={X1[i]!} y={Y} w={80} h={64} label={i === 0 ? '0' : String(i)} mono dashed={i === 0} tone={i === 0 ? 'muted' : i === 4 && s >= 4 ? 'danger' : 'ink'} glow={i === 4 && s === 4} glowTone="danger" show={!(removed && i === 4)} />
          ))}
          <Label x={X1[0]!} y={Y + 54} size="xs" tone="muted">dummy</Label>
          {order1.map((i, k) => {
            const to = order1[k + 1];
            if (to === undefined) return <Arrow key={`a-${i}`} from={[X1[i]!, Y]} to={[X1[6]! - 30, Y]} trim={[44, 4]} tone="faint" />;
            const skip = i === 3 && to === 5;
            return <Arrow key={`a-${i}`} from={[X1[i]!, Y]} to={[X1[to]!, Y]} trim={44} bend={skip ? -0.3 : 0} tone={skip ? 'accent' : 'muted'} width={skip ? 'bold' : 'base'} />;
          })}
          <Label x={X1[6]!} y={Y} size="sm" mono tone={fa === 6 ? 'warning' : 'faint'}>None</Label>

          {s < 5 && (
            <>
              <Badge key="slow" x={X1[sl]! - 38} y={Y - 58} label="slow" tone="info" />
              <Badge key="fast" x={X1[fa]! + (fa === 6 ? 0 : 38)} y={Y - 58} label="fast" tone="warning" />
            </>
          )}
          <Brace x1={X1[sl]!} x2={X1[fa]!} y={Y + 76} label="gap of n + 1 = 3 links" tone="accent" show={s >= 1 && s <= 4} />

          <Label x={500} y={420} size="sm" tone="muted" wrap={860} show={s === 0} delay={0.4}>
            two-pass way: count 5 nodes, then walk 5 - 2 = 3 steps to the node before the target
          </Label>
          <CodeBlock x={40} y={450} w={640} lineH={40} code={CODE} highlight={hl} focus show={s >= 1} />
          <Label x={845} y={540} size="sm" tone="success" wrap={280} show={s === 4} delay={0.4}>
            slow is on 3, just before the target 4
          </Label>
          <Label x={845} y={540} size="sm" tone="success" wrap={280} show={s === 5} delay={0.4}>
            1 → 2 → 3 → 5 in one pass
          </Label>
        </>
      )}

      {part2 && !done && (
        <>
          {node2.map((p, i) => {
            const pair: Tone | undefined = s >= 8 ? 'success' : undefined;
            return <Box key={`p2-${i}`} x={p[0]} y={p[1]} w={80} h={64} label={String(P2[i])} mono tone={pair ?? (reversed && i >= 2 ? 'info' : 'ink')} glow={s === 6 && i === 2} glowTone="info" />;
          })}
          {/* arrows: forward in the first half; the second half is reversed from step 7 */}
          {[0, 1, 2, 3].map((i) => {
            const flip = reversed && i >= 2;
            return flip ? (
              <Arrow key={`b-${i}`} from={[X2[i + 1]!, Y + 32]} to={[X2[i]!, Y + 32]} trim={[6, 6]} bend={-0.4} tone="info" />
            ) : (
              <Arrow key={`b-${i}`} from={[X2[i]!, Y]} to={[X2[i + 1]!, Y]} trim={44} tone="muted" />
            );
          })}
          {!reversed && <Arrow from={[X2[4]!, Y]} to={[X2[4]! + 110, Y]} trim={[44, 4]} tone="faint" />}
          {!reversed && <Label x={X2[4]! + 140} y={Y} size="sm" mono tone="faint">None</Label>}
          {reversed && <Label x={X2[2]!} y={Y + 140} size="sm" mono tone="info">3.next = None</Label>}

          {s === 6 && (
            <>
              <Badge key="slow2" x={X2[2]! - 38} y={Y - 58} label="slow" tone="info" />
              <Badge key="fast2" x={X2[4]! + 38} y={Y - 58} label="fast" tone="warning" />
            </>
          )}
          {s >= 7 && (
            <>
              <Badge key="p" x={X2[s >= 8 ? 2 : 0]!} y={Y - 58} label="p" tone="ink" />
              <Badge key="q" x={X2[s >= 8 ? 2 : 4]!} y={Y - 98} label="q" tone="info" />
            </>
          )}
          <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s === 6}>
            slow and fast find the middle: 3
          </Label>
          <Label x={500} y={540} size="sm" tone="info" wrap={860} show={s === 7}>
            reverse from the middle: the old tail is now the start of the second half
          </Label>
          <Label x={500} y={540} size="sm" tone="success" wrap={860} show={s === 8} weight={600}>
            1 = 1, 2 = 2, then both reach 3: a palindrome
          </Label>
          <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 8} delay={0.4}>
            O(n) time, O(1) extra space (an array copy would cost O(n) memory)
          </Label>
        </>
      )}

      {done && (
        <>
          <Label x={500} y={300} size="md" weight={650} wrap={860}>position from the end, in one pass</Label>
          <Label x={500} y={380} size="sm" tone="warning" wrap={860}>nth from end: fast starts n + 1 ahead; slow stops before the target</Label>
          <Label x={500} y={440} size="sm" tone="info" wrap={860}>palindrome: middle, reverse second half, compare</Label>
          <Label x={500} y={520} size="sm" tone="success" wrap={860}>O(n) time, O(1) extra space</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Pointers with a gap',
  steps: [
    { caption: 'Remove the **2nd node from the end** of `1 → 2 → 3 → 4 → 5`: that is 4. A list cannot be indexed from the end. The simple way counts the length first, then walks again: two passes. A dummy node sits before the head.', duration: 11000 },
    { caption: 'One pass instead: start `slow` and `fast` on the dummy, then move `fast` **n + 1 = 3** steps ahead. Now there is a fixed gap between them.', duration: 8500 },
    { caption: 'Move both one step at a time. The gap never changes: slow to 1, fast to 4.', duration: 6500 },
    { caption: 'Again: slow to 2, fast to 5, the last node.', duration: 5000 },
    {
      caption: 'Again: fast steps off the end onto `None`, and slow lands on **3**, exactly n + 1 nodes back: the node just before the target.',
      checkpoint: {
        prompt: 'fast is on 5 and slow on 2. After one more move, fast is None. Where is slow?',
        options: ['On 2', 'On 3, just before the target', 'On 4, the target itself'],
        answer: 1,
        explanation: 'The gap stays n + 1 = 3 links. Three links back from None is node 3, the node before 4. We stop one early because deleting needs the node before.',
      },
      duration: 9000,
    },
    { caption: '`slow.next = slow.next.next` unlinks 4. Result: `1 → 2 → 3 → 5`, in one pass and O(1) extra space. If the target were the head, slow would stay on the dummy and the same line works.', duration: 10000 },
    { caption: 'Second trick: is `1 → 2 → 3 → 2 → 1` a **palindrome**, the same read both ways? A singly linked list cannot walk backwards. First, slow and fast pointers find the middle: 3.', duration: 10000 },
    { caption: 'Reverse the second half, starting at the middle, with the usual `prev`/`curr` loop. Now the old tail is the start of a list that leads back to the middle.', duration: 9000 },
    { caption: 'Walk `p` from the head and `q` from the old tail, comparing: 1 = 1, 2 = 2, and both reach 3. No mismatch, so it is a palindrome. O(n) time, O(1) extra space.', duration: 9500 },
    { caption: 'Interview answer: for the nth from the end, start fast n + 1 ahead of slow from a dummy and move both until fast falls off. For a palindrome, find the middle, reverse the second half and compare.', duration: 9500 },
  ],
  Scene,
});
