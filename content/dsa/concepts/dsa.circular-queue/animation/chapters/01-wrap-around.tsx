'use client';
import { Arrow, Cells, CodeBlock, Label, Pointer, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stored items ink · freed (empty) slots faint · head pointer info
 *   the slot being written accent · an item leaving warning · the wrap-around arrow accent
 *   "full" danger · the O(1) verdict success
 */

const CODE = 'tail = (head + size) % cap        # enqueue\nbuf[tail] = x;  size += 1\nx = buf[head]                     # dequeue\nhead = (head + 1) % cap;  size -= 1';

const X = 255;
const Y = 320;
const CELL = 90;
const GAP = 8;
const cx = (i: number) => cellX(X, i, CELL, GAP);

type V = number | null;
interface State { buf: V[]; head: number; size: number; write: number | null; out: { v: number; from: number }[]; hl: number[]; note: string; noteTone: Tone }
const S: Record<number, State> = {
  0: { buf: [null, null, null, null, null], head: 0, size: 0, write: null, out: [], hl: [], note: 'a fixed array of 5 slots', noteTone: 'muted' },
  1: { buf: [10, 20, 30, 40, null], head: 0, size: 4, write: 3, out: [], hl: [1, 2], note: 'enqueue 10, 20, 30, 40', noteTone: 'muted' },
  2: { buf: [null, null, 30, 40, null], head: 2, size: 2, write: null, out: [{ v: 10, from: 0 }, { v: 20, from: 1 }], hl: [3, 4], note: 'dequeue twice: slots 0 and 1 are free', noteTone: 'muted' },
  3: { buf: [null, null, 30, 40, 50], head: 2, size: 3, write: 4, out: [], hl: [1, 2], note: 'tail = (2 + 2) % 5 = 4: the last slot', noteTone: 'accent' },
  4: { buf: [60, null, 30, 40, 50], head: 2, size: 4, write: 0, out: [], hl: [1, 2], note: 'tail = (2 + 3) % 5 = 0: wraps to the start', noteTone: 'accent' },
  5: { buf: [60, 70, 30, 40, 50], head: 2, size: 5, write: 1, out: [], hl: [1, 2], note: 'size = 5 = capacity: full, the next enqueue is refused', noteTone: 'danger' },
  6: { buf: [60, 70, null, 40, 50], head: 3, size: 4, write: null, out: [{ v: 30, from: 2 }], hl: [3, 4], note: 'dequeue 30: head = (2 + 1) % 5 = 3', noteTone: 'muted' },
  7: { buf: [60, 70, null, 40, 50], head: 3, size: 4, write: null, out: [], hl: [], note: '', noteTone: 'muted' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = c.pick(S);
  const card = s >= 7;

  const highlight: Record<number, Tone> = {};
  if (st.size > 0) highlight[st.head] = 'info';
  if (st.write !== null) highlight[st.write] = 'accent';

  return (
    <>
      <SceneTitle sub="front and back indices wrap around a fixed array">Circular queue (ring buffer)</SceneTitle>

      {!card && (
        <>
          <Cells values={st.buf} x={X} y={Y} cell={CELL} gap={GAP} highlight={highlight} dim={st.buf.map((v, i) => (v === null ? i : -1)).filter((i) => i >= 0)} />
          <Label x={X - 20} y={Y} anchor="end" size="sm" mono tone="muted">buf</Label>
          <Label x={870} y={Y + 25} size="sm" mono tone="muted">cap = 5</Label>
          {st.size > 0 && <Pointer key="head" x={cx(st.head)} y={Y - CELL / 2 - 4} dir="down" label="head" tone="info" length={34} />}

          {/* the ring: slot 4 is followed by slot 0 */}
          <Arrow from={[cx(4), Y + 74]} to={[cx(0), Y + 74]} bend={-0.18} tone={s >= 4 && s <= 5 ? 'accent' : 'faint'} width={s === 4 ? 'bold' : 'base'} dashed={s < 4} />
          <Label x={cx(2)} y={Y + 150} size="sm" tone={s >= 4 && s <= 5 ? 'accent' : 'faint'}>after slot 4 comes slot 0</Label>

          {st.out.map((o, k) => (
            <Travel key={`out${s}-${o.v}`} path={[[cx(o.from), Y], [cx(o.from), Y - 150], [870, Y - 150]]} label={String(o.v)} tone="warning" duration={1.4} delay={0.2 + k * 1.2} absorb />
          ))}

          <Label x={870} y={Y - 20} anchor="middle" size="sm" mono tone="ink">{`size = ${st.size}`}</Label>
          <Label x={500} y={510} size="sm" tone={st.noteTone} weight={600} wrap={860} show={!!st.note} delay={0.3}>
            {st.note}
          </Label>

          <CodeBlock x={110} y={560} w={780} lineH={38} code={CODE} highlight={st.hl} focus />
        </>
      )}

      {card && (
        <>
          <Label x={500} y={280} size="md" weight={650}>a fixed array used as a ring</Label>
          <Label x={500} y={350} size="sm" mono tone="accent">enqueue at (head + size) % cap</Label>
          <Label x={500} y={400} size="sm" mono tone="info">dequeue at head; head = (head + 1) % cap</Label>
          <Label x={500} y={470} size="sm" tone="muted" wrap={820}>empty: size == 0 · full: size == cap</Label>
          <Label x={500} y={540} size="sm" tone="success" wrap={820}>freed slots are reused, nothing shifts: O(1) each</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Wrap around',
  steps: [
    { caption: 'A queue stored in a **fixed array** of 5 slots. We keep two numbers: `head`, the index of the front item, and `size`, how many items there are.', duration: 8500 },
    { caption: 'Enqueue 10, 20, 30, 40. Each goes into the next free slot after the back: `(head + size) % 5`.', duration: 7000 },
    { caption: 'Dequeue twice: 10 and 20 leave from the front, and `head` moves to slot 2. Slots 0 and 1 are now free, but they sit **behind** the front.', duration: 9000 },
    { caption: 'Enqueue 50: `(2 + 2) % 5 = 4`, the last slot. A plain array queue would now say "full", even though two slots are free.', duration: 8500 },
    {
      caption: 'Enqueue 60: `(2 + 3) % 5 = 0`. The `%` (remainder) wraps the index back to the start, so 60 reuses **slot 0**. The array is a ring.',
      checkpoint: {
        prompt: 'head = 2, size = 3, capacity 5. Where does the next enqueue write?',
        options: ['Slot 5, past the end', 'Slot 0, wrapping around', 'Nowhere: the queue is full'],
        answer: 1,
        explanation: '(head + size) % 5 = (2 + 3) % 5 = 0. Slot 0 was freed by a dequeue, so the back wraps round and reuses it.',
      },
      duration: 9500,
    },
    { caption: 'Enqueue 70 goes to `(2 + 4) % 5 = 1`. Now `size` equals the capacity, so the queue is **full**: the next enqueue must be refused, overwrite the oldest, or move to a bigger array.', duration: 10500 },
    { caption: 'Dequeue still reads `buf[head]`: 30 leaves, and `head = (head + 1) % 5` moves to 3. The front wraps the same way when it passes slot 4.', duration: 9000 },
    { caption: 'Interview answer: a circular queue uses a fixed array as a ring. Enqueue writes at `(head + size) % cap`, dequeue advances `head` with `% cap`, so freed slots are reused and nothing shifts: O(1) each.', duration: 10000 },
  ],
  Scene,
});
