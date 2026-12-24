'use client';
import { Fragment } from 'react';
import { Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: list items ink · the current item accent · finished counts success · the KeyError danger
 */

const CODE = 'def count_values(items):\n    counts = {}\n    for x in items:\n        counts[x] = counts.get(x, 0) + 1\n    return counts';
const ITEMS = ['tea', 'milk', 'tea', 'juice', 'milk', 'tea'];
const NAMES = ['tea', 'milk', 'juice'];
const X = 60;
const Y = 442;
const CELL = 108;
const GAP = 8;
const rowY = (k: number) => 570 + k * 60;
const blockX = (n: number) => 262 + n * 52;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const running = c.during(1, 6);
  const read = Math.min(s, 6);
  const i = s - 1;
  const x = ITEMS[i] ?? '';
  const end = s >= 7;
  const trap = s === 8;
  const count = (name: string) => ITEMS.slice(0, read).filter((v) => v === name).length;
  const row = NAMES.indexOf(x);
  const n = count(x);

  return (
    <>
      <SceneTitle sub="one running count per different value">Count each value</SceneTitle>
      <CodeBlock x={40} y={125} w={650} lineH={36} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4], 7: [5], 8: [4], 9: [] })} highlightTone={trap ? 'danger' : s === 7 ? 'success' : 'accent'} />

      <Cells values={ITEMS} x={X} y={Y} cell={CELL} gap={GAP} label="items" indices={false} highlight={running ? { [i]: 'accent' } : {}} dim={running ? ITEMS.map((_, k) => k).filter((k) => k < i) : []} />

      {NAMES.map((name, k) => {
        const m = count(name);
        const fresh = running && k === row;
        const tone: Tone = end ? 'success' : fresh ? 'accent' : 'ink';
        return (
          <Fragment key={name}>
            <Label x={X} y={rowY(k)} anchor="start" size="sm" mono tone={tone} weight={650} show={m > 0} delay={fresh && m === 1 ? 1.4 : 0}>{`"${name}"`}</Label>
            <Cells values={m ? [m] : []} keys={[`${name}${m}`]} x={180} y={rowY(k)} cell={48} indices={false} highlight={{ 0: tone }} delay={running ? 1.4 : 0} stagger={0} />
            {Array.from({ length: m }, (_, b) => (
              <Box key={b} x={blockX(b)} y={rowY(k)} w={42} h={42} tone={tone} fill="soft" delay={fresh && b === m - 1 ? 1.4 : 0} />
            ))}
          </Fragment>
        );
      })}
      {running && <Travel key={`t${s}`} path={[[cellX(X, i, CELL, GAP), Y], [blockX(n - 1), rowY(row)]]} label={x} tone="accent" delay={0.4} duration={1} absorb />}

      <Label x={480} y={570} anchor="start" size="sm" mono tone="muted" show={running}>{`counts.get("${x}", 0) → ${n - 1}`}</Label>
      <Label key={`s${s}`} x={480} y={630} anchor="start" size="sm" mono tone="accent" show={running} delay={1.4}>{`${n - 1} + 1 = ${n}`}</Label>

      <Label x={480} y={570} anchor="start" size="sm" mono tone="danger" show={trap}>{'counts[x] += 1'}</Label>
      <Label x={480} y={630} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.5}>{"KeyError: 'tea'"}</Label>
      <Label x={480} y={690} anchor="start" size="sm" tone="muted" show={trap} delay={0.8}>there is no old count to add to yet</Label>
      <Label x={480} y={570} anchor="start" size="sm" mono tone="success" show={s === 7 || s >= 9}>{"{'tea': 3, 'milk': 2, 'juice': 1}"}</Label>
      <Label x={480} y={645} anchor="start" size="sm" tone="success" wrap={460} show={s >= 9} delay={0.3}>one pass: O(n) time</Label>
    </>
  );
}

export default defineChapter({
  title: 'Count how often each value appears in a list',
  steps: [
    { caption: 'Six drink orders. How many times does each drink appear? We want a **dictionary**: a lookup from each value (the key) to its count.' },
    { caption: 'The first item is tea. `counts.get("tea", 0)` means "the count so far, or 0 if there is none". There is none, so 0 + 1 = 1.' },
    { caption: 'Milk is new too. It starts its own count at 1.', duration: 5000 },
    { caption: 'Tea again. Now `get` finds 1, and 1 + 1 = 2. The same line handles both **new** and **known** values.' },
    { caption: 'Juice is new: 1.', duration: 4500 },
    { caption: 'A second milk: 2.', duration: 4500 },
    {
      caption: 'The last tea: 2 + 1 = 3.',
      checkpoint: {
        prompt: 'counts is {"tea": 2, "milk": 2, "juice": 1} and the last item is tea. What does counts.get("tea", 0) return?',
        options: ['0', '2', '3'],
        answer: 1,
        explanation: 'get returns the stored count, 2. The 0 is only used when the key is missing. The line then stores 2 + 1 = 3.',
      },
      duration: 5000,
    },
    { caption: 'Every item has been read once. Return the dictionary: tea 3, milk 2, juice 1.', duration: 6000 },
    { caption: 'The trap: `counts[x] += 1` looks simpler, but it reads the old count first. For the very first tea there is none, so Python stops with a **KeyError** (a missing key).', duration: 10500 },
    { caption: 'In the interview: one pass, **O(n)** time for n items, and one entry per different value. Then add that `Counter(items)` from `collections` does the same in one line.' },
  ],
  Scene,
});
