'use client';
import { Arrow, Box, Cells, CodeBlock, Label, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input bits ink · the result row accent · the mask info
 *   cancelled / cleared bits warning · verdicts success (yes) and danger (no)
 */

const BX = 380;
const CELL = 70;
const PLACES = [8, 4, 2, 1];
const bits = (n: number) => [3, 2, 1, 0].map((k) => (n >> k) & 1);

interface Row {
  id: string;
  name: string;
  n: number;
  result?: boolean;
  mask?: boolean;
  mark?: number[]; // bit positions (0 = leftmost cell) to flag in warning
}

const ROWS: Record<number, Row[]> = {
  0: [{ id: 'a', name: '6', n: 6 }],
  1: [{ id: 'a', name: '6', n: 6 }, { id: 'b', name: '5', n: 5 }, { id: 'r', name: '6 & 5 = 4', n: 4, result: true }],
  2: [{ id: 'a', name: '6', n: 6 }, { id: 'b', name: '5', n: 5 }, { id: 'r', name: '6 | 5 = 7', n: 7, result: true }],
  3: [{ id: 'a', name: '6', n: 6 }, { id: 'b', name: '5', n: 5 }, { id: 'r', name: '6 ^ 5 = 3', n: 3, result: true }],
  4: [{ id: 'a', name: '6', n: 6 }, { id: 'l', name: '6 << 1 = 12', n: 12, result: true }, { id: 'rr', name: '6 >> 1 = 3', n: 3, result: true }],
  5: [{ id: 'a', name: '6', n: 6 }, { id: 'm', name: '1 << 2', n: 4, mask: true }, { id: 'r', name: '6 & mask = 4', n: 4, result: true }],
  6: [{ id: 'a', name: '5', n: 5 }, { id: 'b', name: '5', n: 5 }, { id: 'r', name: '5 ^ 5 = 0', n: 0, result: true, mark: [1, 3] }],
  8: [{ id: 'a', name: 'n = 12', n: 12 }, { id: 'b', name: 'n - 1 = 11', n: 11 }, { id: 'r', name: 'n & (n-1) = 8', n: 8, result: true, mark: [1] }],
  9: [{ id: 'a', name: 'n = 8', n: 8 }, { id: 'b', name: 'n - 1 = 7', n: 7 }, { id: 'r', name: '8 & 7 = 0', n: 0, result: true }],
  10: [{ id: 'a', name: 'n = 12', n: 12 }, { id: 'b', name: 'round 1: 8', n: 8, mark: [1] }, { id: 'r', name: 'round 2: 0', n: 0, mark: [0] }],
};
const rowY = (k: number) => 290 + k * 120;

const NUMS = [4, 1, 2, 1, 2];
const RUN = [4, 5, 7, 6, 4];
const XOR_CODE = 'x = 0\nfor n in nums:\n    x ^= n\nreturn x';

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = s === 7 || s >= 11 ? [] : c.pick(ROWS);
  const verdict = c.pick<{ text: string; tone: Tone } | null>({
    0: { text: '4 + 2 = 6', tone: 'muted' },
    1: { text: 'AND: 1 only where both are 1', tone: 'accent' },
    2: { text: 'OR: 1 where either is 1', tone: 'accent' },
    3: { text: 'XOR: 1 where the bits differ', tone: 'accent' },
    4: { text: 'left doubles, right halves', tone: 'accent' },
    5: { text: 'non-zero: bit 2 of 6 is set', tone: 'success' },
    6: { text: 'x ^ x = 0: equal bits cancel', tone: 'warning' },
    7: null,
    8: { text: 'the lowest 1 bit is cleared', tone: 'warning' },
    9: { text: '0: 8 has one 1 bit, a power of two', tone: 'success' },
    10: { text: 'two rounds: 12 has two 1 bits', tone: 'success' },
    11: null,
  });

  return (
    <>
      <SceneTitle sub="operators that work on each binary digit">Bitwise operators</SceneTitle>

      {/* place values above the bit columns */}
      {rows.length > 0 &&
        PLACES.map((p, i) => (
          <Label key={`pv${i}`} x={cellX(BX, i, CELL)} y={200} size="sm" mono tone="faint">
            {String(p)}
          </Label>
        ))}

      {rows.map((r, k) => {
        const hl: Record<number, Tone> = {};
        bits(r.n).forEach((b, i) => {
          if (r.mark?.includes(i)) hl[i] = 'warning';
          else if (b && r.result) hl[i] = 'accent';
          else if (b && r.mask) hl[i] = 'info';
        });
        return (
          <g key={r.id}>
            <Label x={BX - 30} y={rowY(k)} anchor="end" size="sm" mono tone={r.result ? 'accent' : r.mask ? 'info' : 'ink'}>
              {r.name}
            </Label>
            <Cells values={bits(r.n)} keys={[`${r.id}3`, `${r.id}2`, `${r.id}1`, `${r.id}0`]} x={BX} y={rowY(k)} cell={CELL} indices={false} highlight={hl} delay={r.result ? 0.5 : 0} />
            {r.result && k > 0 && s !== 4 && <Arrow from={[BX - 10, rowY(k) - 60]} to={[BX + 4 * 76 + 4, rowY(k) - 60]} head="none" tone="faint" draw={false} />}
          </g>
        );
      })}

      {verdict && (
        <Label x={500} y={s === 0 ? 400 : 660} size="sm" tone={verdict.tone} weight={650} wrap={760} delay={0.9}>
          {verdict.text}
        </Label>
      )}

      {/* XOR over a whole list: pairs cancel */}
      {s === 7 && (
        <>
          <Cells values={NUMS} x={150} y={280} cell={80} label="nums" highlight={{ 0: 'accent' }} />
          {RUN.map((v, i) => (
            <Label key={`run${i}`} x={cellX(150, i, 80)} y={380} size="sm" mono tone={i === 4 ? 'accent' : 'muted'} delay={0.3 + i * 0.45}>
              {`x=${v}`}
            </Label>
          ))}
          <Label x={340} y={450} size="sm" tone="warning" wrap={520} delay={2.6}>
            1 ^ 1 and 2 ^ 2 cancel to 0, so only 4 survives
          </Label>
          <CodeBlock x={620} y={230} w={340} lineH={40} code={XOR_CODE} highlight={[3]} />
          <Box x={790} y={500} w={240} h={70} label="answer: 4" mono tone="accent" glow delay={2.8} />
        </>
      )}

      {s >= 11 && (
        <>
          <Label x={500} y={270} size="md" weight={650}>& | ^ work bit by bit</Label>
          <Label x={500} y={340} size="sm" mono tone="warning">x ^ x = 0: XOR everything, pairs cancel</Label>
          <Label x={500} y={400} size="sm" mono tone="accent">n & (n - 1) clears the lowest 1 bit</Label>
          <Label x={500} y={460} size="sm" mono tone="success">n &gt; 0 and n & (n - 1) == 0: power of two</Label>
          <Label x={500} y={540} size="sm" tone="muted" wrap={820}>n & (1 &lt;&lt; i) tests bit i; each trick is O(1) per number</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'Bits, column by column',
  steps: [
    { caption: 'A whole number is stored as **bits**, binary digits. Each place is worth double the one to its right: 8, 4, 2, 1. So 6 is `0110`: 4 + 2.', duration: 8500 },
    { caption: '**AND** (`&`) compares two numbers column by column and keeps a 1 only where **both** have a 1. `6 & 5` = `0100` = 4.', duration: 8000 },
    { caption: '**OR** (`|`) keeps a 1 where **either** has a 1. `6 | 5` = `0111` = 7.', duration: 6500 },
    { caption: '**XOR** (`^`, exclusive or) keeps a 1 where the bits **differ**. `6 ^ 5` = `0011` = 3. The two columns where both had 1 became 0.', duration: 8500 },
    { caption: '**Shifts** slide every bit. `6 << 1` moves left one place: `1100` = 12, double. `6 >> 1` moves right: `0011` = 3, half, with the last bit dropped.', duration: 9000 },
    { caption: 'A **mask** is a number with 1s only where you want to look. `1 << 2` has a single 1 at position 2. `6 & mask` is non-zero, so bit 2 of 6 is set.', duration: 9000 },
    { caption: 'XOR has a key property: a number XOR itself is **0**, because every column is equal. And `x ^ 0` is x. The order of XORs does not matter.', duration: 8500 },
    {
      caption: 'So XOR every number in `[4, 1, 2, 1, 2]`. The pairs 1, 1 and 2, 2 cancel, and the number without a partner is left: **4**. One pass, O(n) time, O(1) extra space.',
      duration: 11000,
      checkpoint: {
        prompt: 'x starts at 0 and is XOR-ed with each of 4, 1, 2, 1, 2. What is x at the end?',
        options: ['0', '4', '10'],
        answer: 1,
        explanation: 'Order does not matter, so regroup: (1 ^ 1) ^ (2 ^ 2) ^ 4 = 0 ^ 0 ^ 4 = 4. The unpaired number survives.',
      },
    },
    { caption: 'Second trick: `n & (n - 1)`. Subtracting 1 turns the **lowest 1** into 0 and the 0s below it into 1s. AND with the original wipes that tail: 12 (`1100`) becomes 8 (`1000`).', duration: 10500 },
    { caption: 'A **power of two** has exactly one 1 bit, so `n & (n - 1)` leaves 0. `8 & 7` = 0, so 8 is a power of two; `12 & 11` = 8 is not 0, so 12 is not. The test: `n > 0 and n & (n - 1) == 0`.', duration: 11000 },
    { caption: '**Counting 1 bits**: repeat `n &= n - 1` until n is 0. Each round removes one 1 bit, so 12 becomes 8, then 0: two rounds, two 1 bits.', duration: 9000 },
    { caption: 'Interview answer: bitwise operators work on each binary digit. XOR cancels equal bits, so XOR-ing a list leaves the unpaired number. `n & (n - 1)` drops the lowest set bit: zero means a power of two, and repeating it counts the bits.', duration: 11000 },
  ],
  Scene,
});
