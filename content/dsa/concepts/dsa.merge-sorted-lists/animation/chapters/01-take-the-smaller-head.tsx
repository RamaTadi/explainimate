'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   list a nodes info · list b nodes warning · the dummy node muted and dashed
 *   next arrows muted · the splice just made accent · a and b pointers in their list tone
 *   tail pointer accent · the merged result success at the end
 */

const YA = 220;
const YB = 360;
const YM = 540;
const SRC_X = [230, 360, 490];
const DUMMY_X = 100;
const slotX = (k: number) => 230 + k * 125;

interface N { id: string; v: number; list: 'a' | 'b'; i: number }
const NODES: N[] = [
  { id: 'a1', v: 1, list: 'a', i: 0 }, { id: 'a4', v: 4, list: 'a', i: 1 }, { id: 'a6', v: 6, list: 'a', i: 2 },
  { id: 'b2', v: 2, list: 'b', i: 0 }, { id: 'b3', v: 3, list: 'b', i: 1 }, { id: 'b7', v: 7, list: 'b', i: 2 },
];
const TONE: Record<'a' | 'b', Tone> = { a: 'info', b: 'warning' };

// merged order, and how many nodes are merged at each step
const ORDER = ['a1', 'b2', 'b3', 'a4', 'a6', 'b7'];
const MERGED: Record<number, number> = { 0: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 5, 7: 6 };
const STATUS: Record<number, string> = {
  0: '',
  1: 'dummy start, tail on it',
  2: 'compare 1 and 2: take 1',
  3: 'compare 4 and 2: take 2',
  4: 'compare 4 and 3: take 3',
  5: 'compare 4 and 7: take 4',
  6: 'compare 6 and 7: take 6. a is empty',
  7: 'tail.next = b: attach the rest in one move',
  8: 'return dummy.next',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const m = c.pick(MERGED);
  const status = c.pick(STATUS);
  const merged = ORDER.slice(0, m);
  const done = s >= 8;
  const showDummy = s >= 1 && !done;

  const posOf = (n: N): Point => {
    const k = merged.indexOf(n.id);
    if (k >= 0) return [slotX(k), YM];
    return [SRC_X[n.i]!, n.list === 'a' ? YA : YB];
  };
  const rest = (list: 'a' | 'b') => NODES.filter((n) => n.list === list && !merged.includes(n.id));
  const headA = rest('a')[0];
  const headB = rest('b')[0];
  const tailId = merged[merged.length - 1];
  const tailX = tailId ? slotX(merged.length - 1) : DUMMY_X;
  const justId = s >= 2 && s <= 7 ? merged[merged.length - 1] : undefined;

  return (
    <>
      <SceneTitle sub="splice the smaller front node onto the result, again and again">Merge two sorted lists</SceneTitle>

      <Label x={70} y={YA} size="sm" mono tone="info" weight={650}>a</Label>
      <Label x={70} y={YB} size="sm" mono tone="warning" weight={650}>b</Label>
      <Label x={DUMMY_X} y={YM - 70} size="sm" tone="muted" show={s >= 1}>result</Label>

      {/* dummy start node */}
      <Box x={DUMMY_X} y={YM} w={80} h={64} dashed tone="muted" label="0" mono show={showDummy} />
      <Label x={DUMMY_X} y={YM + 54} size="xs" tone="muted" show={showDummy}>dummy</Label>

      {NODES.map((n) => {
        const p = posOf(n);
        const tone: Tone = done ? 'success' : TONE[n.list];
        return <Box key={n.id} x={p[0]} y={p[1]} w={80} h={64} label={String(n.v)} mono tone={tone} fill="soft" glow={n.id === justId} glowTone="accent" />;
      })}

      {/* arrows inside what is left of each source list */}
      {(['a', 'b'] as const).flatMap((list) =>
        rest(list).slice(0, -1).map((n, j) => {
          const nx = rest(list)[j + 1]!;
          return <Arrow key={`s-${n.id}`} from={posOf(n)} to={posOf(nx)} trim={44} tone="muted" />;
        }),
      )}

      {/* the merged chain: dummy → first → ... */}
      {merged.map((id, k) => {
        const from: Point = k === 0 ? [DUMMY_X, YM] : [slotX(k - 1), YM];
        const fresh = k === merged.length - 1 && s >= 2 && s <= 7;
        if (k === 0 && done) return null;
        return <Arrow key={`m-${id}`} from={from} to={[slotX(k), YM]} trim={44} tone={fresh ? 'accent' : 'muted'} width={fresh ? 'bold' : 'base'} />;
      })}

      {/* pointers as badges */}
      {headA && s >= 1 && !done && <Box key="pa" x={posOf(headA)[0]} y={YA - 56} w={50} h={32} radius={16} label="a" labelSize="xs" mono fill="solid" tone="info" />}
      {headB && s >= 1 && !done && <Box key="pb" x={posOf(headB)[0]} y={YB + 56} w={50} h={32} radius={16} label="b" labelSize="xs" mono fill="solid" tone="warning" />}
      {s >= 1 && !done && <Box key="tail" x={tailX} y={YM + 90} w={70} h={32} radius={16} label="tail" labelSize="xs" mono fill="solid" tone="accent" />}
      {done && <Box key="head" x={slotX(0) + 40} y={YM + 70} w={260} h={34} radius={17} label="head = dummy.next" labelSize="xs" mono fill="solid" tone="success" />}

      <Label x={500} y={690} size="sm" tone={done ? 'success' : 'ink'} weight={600} wrap={880}>
        {done ? '1 → 2 → 3 → 4 → 6 → 7: O(n + m) time, O(1) extra space' : status}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Take the smaller head',
  steps: [
    { caption: 'Two sorted linked lists, `a: 1 → 4 → 6` and `b: 2 → 3 → 7`. We want one sorted list, built by **rewiring the existing nodes**, not copying them.', duration: 8500 },
    { caption: 'Start the result with a **dummy node**, a fake first node, so the first splice is no different from the rest. `tail` marks the last node of the result.', duration: 8500 },
    { caption: 'Compare the two front nodes, 1 and 2. The smaller, 1, is spliced on with `tail.next = a`, then `a` steps forward and `tail` moves onto 1.', duration: 9000 },
    { caption: 'Compare 4 and 2: take 2 from `b`. Each front node is the smallest left in its list, so the smaller front is the smallest left anywhere.', duration: 9000 },
    { caption: 'Compare 4 and 3: take 3. `b` now starts at 7.', duration: 5500 },
    {
      caption: 'Compare 4 and 7: take **4** from `a`. The result so far, `1 → 2 → 3 → 4`, is sorted.',
      checkpoint: {
        prompt: 'a starts at 4 and b starts at 7. Which node is spliced next?',
        options: ['4, the smaller front node', '7, because b went last', 'Both at once'],
        answer: 0,
        explanation: 'Always take the smaller of the two front nodes. 4 < 7, so 4 goes next.',
      },
      duration: 7000,
    },
    { caption: 'Compare 6 and 7: take 6. Now `a` is empty, so the loop `while a and b` stops.', duration: 6500 },
    { caption: 'What is left in `b` is already sorted and larger than everything placed. One assignment, `tail.next = a or b`, attaches it all.', duration: 8000 },
    { caption: 'Return `dummy.next`, the real first node. Every node was spliced once: **O(n + m) time**, and no copies: **O(1) extra space**.', duration: 8500 },
    { caption: 'Interview answer: compare the two front nodes, splice the smaller onto a tail pointer and step that list forward; when one runs out, attach the other. A dummy start avoids a head special case.', duration: 9500 },
  ],
  Scene,
});
