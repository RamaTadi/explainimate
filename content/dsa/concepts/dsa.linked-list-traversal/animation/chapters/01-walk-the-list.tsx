'use client';
import { Arrow, Box, CodeBlock, Label, Pointer, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes ink · next pointers muted · the walking pointer cur accent · head muted
 *   counters (count, hops) info · the found node success · running off the end warning
 */

const LEN_CODE = 'def length(head):\n    count = 0\n    cur = head\n    while cur is not None:\n        count += 1\n        cur = cur.next\n    return count';
const NTH_CODE = 'def get_nth(head, n):\n    cur = head\n    for _ in range(n):\n        if cur is None:\n            return None\n        cur = cur.next\n    return cur';
const LINE_H = 36;

const VALUES = [4, 9, 2, 7];
const LEFT = [60, 270, 480, 690];
const Y = 580;
const NONE_X = 915;

function NodeBox({ left, value, tone = 'ink', glow }: { left: number; value: number; tone?: Tone; glow?: boolean }) {
  return (
    <>
      <Box x={left + 45} y={Y} w={90} h={70} label={String(value)} mono tone={tone} glow={glow} glowTone={tone} />
      <Box x={left + 115} y={Y} w={50} h={70} tone={tone} />
      <Box x={left + 115} y={Y} w={12} h={12} radius={6} fill="solid" tone="muted" />
    </>
  );
}

// cur position per step: node index, 4 = None, null = hidden
const CUR: Record<number, number | null> = { 0: null, 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: null, 7: 0, 8: 1, 9: 2, 10: 4, 11: null };
const COUNT: Record<number, string> = { 0: '', 1: 'count = 0', 2: 'count = 1', 3: 'count = 2', 4: 'count = 3', 5: 'count = 4', 7: 'n = 2, hops = 0', 8: 'n = 2, hops = 1', 9: 'n = 2, hops = 2', 10: 'n = 6, hops = 4' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const cur = CUR[s] ?? null;
  const counter = c.pick(COUNT);
  const nth = s >= 7;
  const code = nth ? NTH_CODE : LEN_CODE;
  const hl = c.pick<number[]>({ 0: [], 1: [2, 3], 2: [5, 6], 5: [4, 7], 6: [], 7: [2], 8: [3, 6], 9: [7], 10: [4, 5], 11: [] });

  return (
    <>
      <SceneTitle sub="one pointer, one hop at a time, until None">Walking a linked list</SceneTitle>
      <CodeBlock x={60} y={135} w={560} code={code} lineH={LINE_H} highlight={hl} focus />

      {/* counters */}
      <Label x={680} y={200} anchor="start" size="md" mono tone="info" weight={650} show={counter !== '' && s !== 6 && s < 11}>{counter}</Label>
      <Label x={680} y={265} anchor="start" size="sm" tone="success" show={s === 5} delay={0.8}>return 4</Label>
      <Label x={680} y={265} anchor="start" size="sm" tone="success" show={s === 9} delay={0.8}>return the node holding 2</Label>
      <Label x={680} y={265} anchor="start" size="sm" tone="warning" wrap={300} show={s === 10} delay={1}>ran out before 6 hops: return None</Label>

      {/* the list */}
      {VALUES.map((v, i) => (
        <NodeBox key={v} left={LEFT[i]!} value={v} tone={s === 9 && i === 2 ? 'success' : 'ink'} glow={s === 9 && i === 2} />
      ))}
      {VALUES.slice(0, -1).map((v, i) => (
        <Arrow key={`a${v}`} from={[LEFT[i]! + 115, Y]} to={[LEFT[i + 1]!, Y]} tone="muted" trim={[8, 4]} />
      ))}
      <Arrow from={[LEFT[3]! + 115, Y]} to={[LEFT[3]! + 180, Y]} tone="faint" trim={[8, 4]} />
      <Label x={NONE_X} y={Y} size="sm" mono tone={cur === 4 ? (s === 10 ? 'warning' : 'accent') : 'faint'}>None</Label>
      <Pointer x={LEFT[0]! + 45} y={Y - 43} dir="down" label="head" tone="muted" />
      {[0, 1, 2, 3].map((i) => (
        <Label key={`i${i}`} x={LEFT[i]! + 70} y={Y - 62} size="xs" mono tone="faint" show={nth && i > 0}>{`position ${i}`}</Label>
      ))}

      <Pointer x={cur === 4 ? NONE_X : LEFT[cur ?? 0]! + 45} y={cur === 4 ? Y + 25 : Y + 43} label="cur" tone={s === 10 ? 'warning' : 'accent'} show={cur !== null} />

      {/* step 0 hook */}
      <Label x={500} y={700} size="sm" tone="muted" wrap={860} show={s === 0}>
        there is no stored length and no index: only the head
      </Label>
      {/* step 6 cost */}
      <CostNote show={s === 6} />
      {/* step 11 summary */}
      <Label x={680} y={190} anchor="start" size="sm" tone="info" show={s >= 11}>length: n hops</Label>
      <Label x={680} y={240} anchor="start" size="sm" tone="info" show={s >= 11}>position k: k hops</Label>
      <Label x={680} y={290} anchor="start" size="sm" tone="success" show={s >= 11}>O(n) time, O(1) space</Label>
      <Label x={680} y={340} anchor="start" size="sm" tone="warning" show={s >= 11}>check None before .next</Label>
    </>
  );
}

function CostNote({ show }: { show: boolean }) {
  return (
    <>
      <Label x={680} y={190} anchor="start" size="sm" tone="info" wrap={300} show={show}>4 nodes, 4 hops</Label>
      <Label x={680} y={250} anchor="start" size="sm" tone="success" wrap={300} show={show} delay={0.6}>time grows with n: O(n)</Label>
      <Label x={680} y={310} anchor="start" size="sm" tone="success" wrap={300} show={show} delay={1.2}>memory: one pointer and one counter, O(1)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Walk the list',
  steps: [
    { caption: 'Here is the list 4 → 9 → 2 → 7. How long is it? The list does not store its length, and there is no index to jump to. All we have is `head`.', duration: 9000 },
    { caption: 'So we walk. `count` starts at 0, and a pointer `cur` (short for current) starts at the head.', duration: 7000 },
    { caption: 'Standing on a node, the loop adds 1 to `count`, then `cur = cur.next` follows the arrow. `count` is 1 and `cur` is on 9.', duration: 8500 },
    { caption: 'Same two moves: count it, follow the arrow. `count` is 2 and `cur` is on 2.', duration: 6000 },
    { caption: 'Again: `count` is 3 and `cur` stands on the last node, 7.', duration: 5500 },
    {
      caption: 'The loop counts 7, then `cur = cur.next` gives `None`. The `while` condition is false, so the function returns **4**.',
      checkpoint: {
        prompt: '`cur` is on 7 and `count` is 3. What does `length` return?',
        options: ['3', '4', 'It crashes on the last node'],
        answer: 1,
        explanation: 'The loop still counts the node `cur` stands on, making 4. Then `cur` becomes `None` and the loop ends cleanly.',
      },
      duration: 8000,
    },
    { caption: 'Four nodes took four hops, so the time grows with the list: **O(n)**. The memory does not: one pointer and one counter, **O(1)** extra space.', duration: 9000 },
    { caption: 'Now fetch the node at **position 2**, counting from 0 like an array. `get_nth` starts `cur` at the head and must hop **n = 2** times.', duration: 8500 },
    { caption: 'Hop 1: `cur = cur.next` moves to 9. A list has no shortcut: position 2 is reachable only through the node before it.', duration: 8000 },
    { caption: 'Hop 2 lands on the node holding **2**, and the function returns it. Position k costs k hops, where an array needs one jump.', duration: 8500 },
    { caption: 'Ask for position 6 and the list runs out: after 4 hops `cur` is `None`. The `if cur is None` check returns `None` instead of crashing on `None.next`.', duration: 9500 },
    { caption: 'Interview answer: walk with `cur = cur.next` from the head until `None`. Count for the length, stop after n hops for the nth node: O(n) time, O(1) space. Always check for `None` before `.next`.', duration: 10000 },
  ],
  Scene,
});
