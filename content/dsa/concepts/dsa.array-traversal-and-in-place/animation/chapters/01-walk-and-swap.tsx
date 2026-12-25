'use client';
import { Box, Cells, CodeBlock, Label, Place, Pointer, SceneTitle, Sweep, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   pointer i                      accent
 *   pointer j                      info
 *   items being swapped            warning
 *   items in their final place     success
 *   extra variables (O(1) memory)  muted boxes
 */

const START = [1, 2, 3, 4, 5, 6];
const TRAVERSE = `total = 0
for i in range(len(a)):
    total += a[i]`;
const REVERSE = `def reverse(a):
    i, j = 0, len(a) - 1
    while i < j:
        a[i], a[j] = a[j], a[i]
        i += 1
        j -= 1`;

// Reverse, computed swap by swap: state after k swaps, with i and j.
const STATES: { arr: number[]; i: number; j: number }[] = [];
{
  const a = [...START];
  let i = 0;
  let j = a.length - 1;
  STATES.push({ arr: [...a], i, j });
  while (i < j) {
    const t = a[i]!;
    a[i] = a[j]!;
    a[j] = t;
    i++;
    j--;
    STATES.push({ arr: [...a], i, j });
  }
}
const SWAPS = STATES.length - 1; // 3

const AX = 266;
const AY = 580;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const traverse = s <= 1;
  // steps 3, 4, 5 each perform one swap; step 2 shows the start
  const k = s <= 2 ? 0 : Math.min(s - 2, SWAPS);
  const st = STATES[k]!;
  const prev = STATES[Math.max(0, k - 1)]!;
  const justSwapped = s >= 3 && s <= 5 ? [prev.i, prev.j] : [];
  const finalHl: Record<number, Tone> = {};
  if (!traverse) {
    for (let x = 0; x < START.length; x++) if (x < st.i || x > st.j) finalHl[x] = 'success';
    for (const x of justSwapped) finalHl[x] = s <= 5 ? 'warning' : 'success';
  }
  const crossed = st.i >= st.j;

  return (
    <>
      <SceneTitle sub="visit each item once; change the array itself">Traversal and in place</SceneTitle>

      {/* traversal */}
      <Place show={traverse}>
        <CodeBlock code={TRAVERSE} x={40} y={160} w={480} highlight={[3]} />
        <Sweep values={s === 0 ? [0, 6] : [6]} duration={4} delay={0.5} ease="linear">
          {(v) => {
            const n = Math.floor(v + 0.001);
            const cur = Math.min(n, 5);
            const total = START.slice(0, n).reduce((a, b) => a + b, 0);
            const hl: Record<number, Tone> = {};
            for (let x = 0; x < n; x++) hl[x] = 'success';
            if (n < 6) hl[cur] = 'accent';
            return (
              <>
                <Cells values={START} x={AX} y={AY} highlight={hl} label="a" />
                <Pointer x={cellX(AX, cur)} y={AY + 66} dir="up" label="i" tone="accent" show={n < 6} />
                <Box x={720} y={250} w={170} h={70} tag="total" mono label={String(total)} labelSize="md" tone="muted" fill="surface" />
                <Box x={880} y={250} w={110} h={70} tag="i" mono label={String(cur)} labelSize="md" tone="muted" fill="surface" />
              </>
            );
          }}
        </Sweep>
        <Label x={500} y={690} size="sm" tone="success" weight={620} show={s === 1}>
          each item visited once: O(n) time · only total and i: O(1) extra space
        </Label>
      </Place>

      {/* reverse in place */}
      <Place show={!traverse}>
        <CodeBlock code={REVERSE} x={40} y={150} w={500} highlight={s >= 3 && s <= 5 ? [4] : s === 2 ? [2] : [3]} />
        <Cells values={st.arr} keys={st.arr} x={AX} y={AY} highlight={finalHl} label="a" />
        <Pointer x={cellX(AX, Math.min(st.i, 5))} y={AY + 66} dir="up" label="i" tone="accent" show={s <= 5} />
        <Pointer x={cellX(AX, Math.max(st.j, 0))} y={AY - 50} dir="down" label="j" tone="info" show={s <= 5} />
        <Label x={720} y={200} size="xs" tone="faint">extra memory</Label>
        <Box x={680} y={270} w={100} h={64} tag="i" mono label={String(st.i)} labelSize="md" tone="accent" fill="surface" />
        <Box x={800} y={270} w={100} h={64} tag="j" mono label={String(st.j)} labelSize="md" tone="info" fill="surface" />
        <Label x={740} y={350} size="sm" mono tone="warning" show={s >= 3}>{`swaps: ${k}`}</Label>
        <Label x={740} y={400} size="sm" tone={crossed ? 'success' : 'muted'} weight={620} show={s >= 3} key={crossed ? 'stop' : 'go'}>
          {crossed ? 'i ≥ j: stop' : 'i < j: keep going'}
        </Label>
        <Label x={500} y={480} size="sm" tone="success" weight={620} show={s >= 6}>
          n/2 swaps: O(n) time · only i, j and one temporary: O(1) extra space
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Walk the array, swap in place',
  steps: [
    { caption: '**Traversal** means visiting every item once, in order. An index `i` walks from the first slot to the last, and the loop adds each item to `total`. The sum is 21.', duration: 9000 },
    { caption: 'Each item is visited once, so the time is **O(n)**. The only extra memory is `total` and `i`, the same two boxes for any length: **O(1)** extra space.', duration: 8500 },
    { caption: 'Now a task that changes the array: **reverse it in place**. In place means rewriting `a` itself with only a few extra variables, no second array. Put `i` at the start and `j` at the end.', duration: 10000 },
    { caption: 'Swap `a[i]` and `a[j]`: 1 and 6 trade places. Both are now in their final spots. Move `i` one step right and `j` one step left.', duration: 8500 },
    { caption: 'Still `i < j`, so swap again: 2 and 5 trade places. Move both pointers inward. Now `i` is 2 and `j` is 3.', duration: 8000 },
    {
      caption: '`i < j` is still true, so 3 and 4 swap. Now `i` is 3 and `j` is 2: the pointers have crossed, the loop stops. **3 swaps** for 6 items: n/2.',
      duration: 9500,
      checkpoint: {
        prompt: 'i = 2 and j = 3. What does the loop do next?',
        options: ['Stops now: 2 swaps in total', 'One more swap, then stops: 3 swaps in total', 'Three more swaps: 6 in total'],
        answer: 1,
        explanation: 'The loop runs while i < j. 2 < 3, so 3 and 4 swap; then i = 3, j = 2 and the condition fails.',
      },
    },
    { caption: 'Every item moved once: **O(n)** time. Extra memory is only `i`, `j` and the temporary value the swap uses: **O(1)** space. A reversed copy (`a[::-1]`) is also O(n) time but needs O(n) extra space.', duration: 10000 },
    { caption: 'Interview answer: traversal visits each item once with an index, O(n). In place means changing the input with O(1) extra memory. To reverse, swap a[i] and a[j] from both ends and move inward while i < j: n/2 swaps, O(n) time, O(1) space.', duration: 11000 },
  ],
  Scene,
});
