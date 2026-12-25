'use client';
import { Arrow, Box, Cells, CodeBlock, Dim, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   items resting in the deque ink · the item being added accent · the item removed success
 *   the plain list (comparison) muted · shifting work warning · both-end handles info
 */

const CODE = `from collections import deque
d = deque([3, 5])
d.append(7)      # [3, 5, 7]
d.appendleft(1)  # [1, 3, 5, 7]
d.pop()          # returns 7
d.popleft()      # returns 1
print(d)         # deque([3, 5])`;

// Deque contents per step (left to right). Ids keep each item's identity so it slides.
const ROW: Record<number, readonly number[]> = { 0: [3, 5], 1: [3, 5, 7], 2: [1, 3, 5, 7], 3: [1, 3, 5], 4: [3, 5] };
const LINE: Record<number, number[]> = { 0: [2], 1: [3], 2: [4], 3: [5], 4: [6], 5: [7], 6: [] };
const ADDED: Record<number, number | null> = { 0: null, 1: 7, 2: 1, 3: null };
const OUT: Record<number, { v: number; side: 'left' | 'right' } | null> = { 0: null, 3: { v: 7, side: 'right' }, 4: { v: 1, side: 'left' }, 5: null };

const DX = 770;
const DY = 300;
const SLOT = 88;
const slotX = (i: number, n: number) => DX + (i - (n - 1) / 2) * SLOT;

// list comparison row (bottom)
const LX = 90;
const LY = 610;
const CELL = 72;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const row = c.pick(ROW);
  const added = c.pick(ADDED);
  const out = c.pick(OUT);
  const n = row.length;
  const compare = s >= 6;
  const listVals = s >= 7 ? [3, 5, 7] : [1, 3, 5, 7];
  const leftEnd = slotX(0, n) - SLOT / 2 - 10;
  const rightEnd = slotX(n - 1, n) + SLOT / 2 + 10;

  return (
    <>
      <SceneTitle sub="add and remove at either end in O(1)">Deque: a double-ended queue</SceneTitle>

      <Dim when={compare}>
        <CodeBlock x={30} y={150} w={520} code={CODE} highlight={c.pick(LINE)} focus={s <= 5} />
      </Dim>

      {/* the deque */}
      <Label x={DX} y={190} size="sm" tone="faint">deque d</Label>
      <Box x={DX} y={DY} w={Math.max(n, 1) * SLOT + 30} h={104} tone="faint" fill="none" dashed radius={18} />
      {row.map((v, i) => {
        const tone: Tone = v === added ? 'accent' : 'ink';
        return <Box key={`d${v}`} x={slotX(i, n)} y={DY} w={72} h={72} label={String(v)} mono tone={tone} fill="soft" glow={v === added} from={v === 1 ? 'right' : 'left'} />;
      })}
      <Label x={leftEnd} y={DY + 76} size="xs" tone="faint" anchor="start" show={s < 8}>left end</Label>
      <Label x={rightEnd} y={DY + 76} size="xs" tone="faint" anchor="end" show={s < 8}>right end</Label>

      {/* removed item and its return value */}
      {out && (
        <Box key={`out${s}`} x={out.side === 'right' ? 890 : 650} y={DY + 150} w={150} h={60} label={`→ ${out.v}`} mono tone="success" fill="soft" from={out.side} />
      )}
      <Label x={DX} y={DY + 150} size="sm" mono tone="success" show={s === 5} delay={0.3}>deque([3, 5])</Label>

      {/* handles on both ends (why it is O(1)) */}
      <Pointer x={slotX(0, n)} y={DY + 56} dir="up" label="left" tone="info" show={s >= 8} length={36} />
      <Pointer x={slotX(n - 1, n)} y={DY + 56} dir="up" label="right" tone="info" show={s >= 8} length={36} />

      {/* list comparison */}
      <Cells values={listVals} keys={listVals} x={LX} y={LY} cell={CELL} label="plain list: lst.pop(0)" show={compare} highlight={s === 6 ? { 0: 'warning' } : {}} indices />
      {s === 7 &&
        [0, 1, 2].map((i) => (
          <Arrow key={`sh${i}`} from={[cellX(LX, i + 1, CELL), LY + 80]} to={[cellX(LX, i, CELL), LY + 80]} bend={-0.4} tone="warning" draw delay={0.4 + i * 0.25} />
        ))}
      <Label x={LX} y={LY + 122} anchor="start" size="sm" tone="warning" show={s >= 7} delay={1.2}>every item shifts left: O(n)</Label>
      <Label x={560} y={LY - 20} anchor="start" size="sm" tone="info" show={s >= 8} wrap={400}>deque.popleft(): only the left handle moves, nothing shifts</Label>
      <Label x={560} y={LY + 50} anchor="start" size="md" tone="success" show={s >= 8} delay={0.6}>O(1) at both ends</Label>

      <Label x={500} y={505} size="sm" tone="accent" show={s === 9}>stack: one end only · queue: append + popleft</Label>
    </>
  );
}

export default defineChapter({
  title: 'Both ends',
  steps: [
    { caption: 'A **deque** (double-ended queue, said "deck") is a row of items you can add to and remove from at **both** ends. Python has one: `collections.deque`. We start with 3 and 5.', duration: 9000 },
    { caption: '`append(7)` adds on the right end, like joining the back of a queue.', duration: 6000 },
    { caption: '`appendleft(1)` adds on the **left** end. A plain queue cannot do this; a deque can.', duration: 6500 },
    { caption: '`pop()` removes from the right end and returns 7. Used this way, a deque is a stack.', duration: 6500 },
    { caption: '`popleft()` removes from the left end and returns 1. Used with `append`, a deque is a queue.', duration: 6500 },
    { caption: '`print(d)` shows `deque([3, 5])`. All four operations ran in constant time, O(1): none of them moved any other item.', duration: 7500 },
    { caption: 'Why not just use a list? A Python list is fast at its right end. Removing from its **front** with `lst.pop(0)` is a different story.', duration: 7000 },
    {
      caption: 'The front slot empties, so every remaining item shifts one slot left to close the gap. On a list of n items that is n − 1 moves: O(n).',
      duration: 8500,
      checkpoint: { prompt: 'A list holds 1,000,000 items. How many items move when you call lst.pop(0)?', options: ['None', 'One', 'About a million'], answer: 2, explanation: 'A list keeps items in consecutive slots starting at index 0, so removing the front shifts every other item left by one.' },
    },
    { caption: 'A deque keeps a direct handle on **each** end, built like a chain of linked blocks. `popleft()` just moves the left handle; nothing shifts. The trade-off: reaching an item in the middle is slower than in a list.', duration: 10000 },
    { caption: 'Interview answer: a deque gives O(1) add and remove at both ends. Use it as a queue (`append` + `popleft`) for breadth-first search or a sliding window, instead of a list whose `pop(0)` is O(n).', duration: 9500 },
  ],
  Scene,
});
