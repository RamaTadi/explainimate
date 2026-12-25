'use client';
import { Box, Cells, CodeBlock, Counter, Label, SceneTitle, Table, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   items and table ink · bits that are 1 accent · items that are in success
 *   the current mask row info
 */

const ITEMS = ['a', 'b', 'c'];
const N = ITEMS.length;
const bits = (m: number) => Array.from({ length: N }, (_, k) => (m >> (N - 1 - k)) & 1); // bit 2 … bit 0, left to right
const subset = (m: number) => ITEMS.filter((_, i) => m & (1 << i));
const show = (m: number) => `[${subset(m).join(', ')}]`;

const CODE = `for mask in range(1 << n):    # 0 .. 2**n - 1
    subset = [items[i] for i in range(n)
              if mask & (1 << i)]`;

const CX = 80;
const CELL = 76;
const GAP = 8;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const mask = c.pick<number>({ 0: 0, 1: 1, 2: 3, 3: 4, 4: 5, 5: 7, 6: 5, 7: 5 });
  const upTo = c.pick<number>({ 0: 0, 1: 1, 2: 3, 3: 4, 4: 5, 5: 7 });
  const b = bits(mask);
  // display columns are bit 2, bit 1, bit 0 → items c, b, a
  const colItem = (k: number) => ITEMS[N - 1 - k]!;
  const itemTone: Record<number, Tone> = {};
  const bitTone: Record<number, Tone> = {};
  b.forEach((v, k) => {
    if (v) {
      bitTone[k] = 'accent';
      itemTone[k] = 'success';
    }
  });

  const rows = Array.from({ length: upTo + 1 }, (_, m) => [m, bits(m).join(''), show(m)]);
  const testing = s === 6;

  return (
    <>
      <SceneTitle sub="one bit per item: 1 = in, 0 = out">Subsets with bitmasks</SceneTitle>

      <Cells x={CX} y={200} cell={CELL} gap={GAP} values={[0, 1, 2].map(colItem)} highlight={itemTone} indices={false} label="items" />
      <Cells x={CX} y={320} cell={CELL} gap={GAP} values={b} keys={['b2', 'b1', 'b0']} highlight={bitTone} indices={false} />
      {[2, 1, 0].map((bit, k) => (
        <Label key={bit} x={cellX(CX, k, CELL, GAP)} y={382} size="xs" mono tone="faint">{`bit ${bit}`}</Label>
      ))}

      <Counter x={420} y={300} value={mask} size="xl" tone="info" label="mask" />
      <Label x={175} y={450} size="md" mono tone="success">{`= ${show(mask)}`}</Label>

      {testing && (
        <>
          {[0, 1, 2].map((i) => {
            const on = (mask & (1 << i)) !== 0;
            return (
              <Label key={`t${i}`} x={60} y={505 + i * 36} anchor="start" size="sm" mono tone={on ? 'success' : 'faint'} delay={0.3 + i * 0.5}>
                {`5 & ${1 << i} = ${mask & (1 << i)} → ${ITEMS[i]} ${on ? 'in' : 'out'}`}
              </Label>
            );
          })}
        </>
      )}

      <Table x={600} y={140} colW={[90, 100, 170]} rowH={44} columns={['mask', 'bits', 'subset']} rows={rows} rowKeys={rows.map((r) => String(r[0]))} highlightRows={{ [mask]: 'info' }} />

      <CodeBlock x={20} y={612} w={760} lineH={34} code={CODE} highlight={c.pick<number[]>({ 0: [1], 6: [3], 7: [] })} show={s >= 5} />
      <Box x={790} y={572} w={380} h={56} label="2ⁿ masks × n checks: O(n · 2ⁿ)" labelSize="sm" tone="success" fill="soft" show={s >= 7} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'Count from 0 to 2ⁿ - 1',
  steps: [
    { caption: 'Give each item one **bit**: a is bit 0, b is bit 1, c is bit 2. Binary is written with bit 0 on the right. A 1 means the item is **in**, a 0 means **out**. Mask 0 is `000`: the empty subset.', duration: 11500 },
    { caption: 'Count up. Mask 1 is `001`: only bit 0 is set, so the subset is `[a]`.', duration: 7000 },
    { caption: 'Mask 2 is `010`, `[b]`. Mask 3 is `011`: bits 0 and 1, so `[a, b]`. Each number is a different pattern of bits, so a different subset.', duration: 9500 },
    { caption: 'Mask 4 is `100`: only bit 2, `[c]`.', duration: 6000 },
    {
      caption: 'Mask 5 is `101`: bits 0 and 2 are set, so the subset is `[a, c]`.',
      duration: 8000,
      checkpoint: { prompt: 'Mask 5 is binary 101. Which subset is it?', options: ['[a, b]', '[a, c]', '[b, c]'], answer: 1, explanation: 'Bit 0 (a) and bit 2 (c) are 1; bit 1 (b) is 0.' },
    },
    { caption: 'Masks 6 and 7 finish the list. Counting from 0 to **2ⁿ - 1** (`range(1 << n)`) visits every pattern, so every subset **exactly once**: 8 for 3 items.', duration: 10000 },
    { caption: 'To read a mask, test each bit: `1 << i` has only bit i set, so `mask & (1 << i)` is non-zero exactly when item i is in.', duration: 9500 },
    { caption: 'No recursion and nothing to undo: 2ⁿ masks, n checks each, **O(n · 2ⁿ)**. Only practical for small n, since every extra item doubles the masks. Interview line: item i is bit i; each integer from 0 to 2ⁿ - 1 is one subset.', duration: 13000 },
  ],
  Scene,
});
