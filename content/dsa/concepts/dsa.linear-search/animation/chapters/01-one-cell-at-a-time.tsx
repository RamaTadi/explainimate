'use client';
import { Box, Cells, CodeBlock, Label, Pointer, SceneTitle, Sweep, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the pointer i and the item being compared  accent
 *   items already ruled out                    faint (dimmed)
 *   a match                                    success
 *   not found                                  danger
 */

const A = [4, 9, 2, 7, 5];
const CODE = `def linear_search(a, target):
    for i in range(len(a)):
        if a[i] == target:
            return i
    return -1`;
const AX = 305;
const AY = 500;

type Run = { target: number; at: number; comps: number };
const run = (target: number): Run => {
  const at = A.indexOf(target);
  return { target, at, comps: at >= 0 ? at + 1 : A.length };
};
const RUNS: Record<number, Run> = { 1: run(7), 2: run(6) }; // 7: 4 comparisons; 6: all 5

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const r = RUNS[c.pick<number>({ 0: 0, 1: 1, 2: 2, 3: 0 })];
  const sweeping = !!r && (s === 1 || s === 2);
  const codeLines = c.pick<number[]>({ 0: [], 1: [2, 3, 4], 2: [2, 3, 5], 3: [] });

  return (
    <>
      <SceneTitle sub="check each item in turn until a match or the end">Linear search</SceneTitle>
      <CodeBlock x={30} y={140} w={560} code={CODE} highlight={codeLines} />

      <Sweep values={sweeping ? [0, r.comps] : [r ? r.comps : 0]} duration={r ? r.comps * 0.75 : 1} delay={0.5} ease="linear">
        {(v) => {
          const k = Math.floor(v + 0.001); // items compared so far
          const done = !!r && k >= r.comps;
          const cur = r ? Math.min(k, r.comps - 1) : -1;
          const hl: Record<number, Tone> = {};
          if (r) {
            for (let i = 0; i < Math.min(k, A.length); i++) hl[i] = 'faint';
            if (done && r.at >= 0) hl[r.at] = 'success';
            else if (!done) hl[cur] = 'accent';
            else if (r.at < 0) A.forEach((_, i) => (hl[i] = 'danger'));
          }
          return (
            <>
              <Cells values={A} x={AX} y={AY} label={r ? `a      target = ${r.target}` : 'a'} highlight={hl} dim={r && done && r.at >= 0 ? A.map((_, i) => i).filter((i) => i < r.at) : []} />
              <Pointer x={cellX(AX, Math.max(cur, 0))} y={AY + 66} dir="up" label="i" show={!!r && !(done && r.at < 0)} />
              <Label x={790} y={230} size="md" mono tone="accent" show={!!r}>{`comparisons: ${Math.min(k, r?.comps ?? 0)}`}</Label>
              <Label x={500} y={680} size="md" mono tone={r?.at === -1 ? 'danger' : 'success'} show={!!r && done} delay={0.2}>
                {r?.at === -1 ? 'returns -1: not found' : `returns ${r?.at}`}
              </Label>
            </>
          );
        }}
      </Sweep>
      <Label x={790} y={290} size="sm" tone="muted" show={!!r && s === 2} delay={4.4} wrap={330}>no match until the end: every item was checked</Label>

      {/* cost and when to use it */}
      <Box x={790} y={250} w={330} h={110} label="O(n) time" sub="O(1) extra space: just i" labelSize="md" tone="accent" fill="soft" show={s >= 3} />
      <Label x={790} y={360} size="sm" tone="success" show={s >= 3} delay={0.5} wrap={330}>works on any order: no sorting needed</Label>
      <Box x={500} y={668} w={860} h={96} label="many searches on big data? sort once + binary search, or a hash set" labelSize="sm" tone="info" fill="soft" show={s >= 4} />
    </>
  );
}

export default defineChapter({
  title: 'One cell at a time',
  steps: [
    { caption: '**Linear search** looks for a target value by checking the items one at a time, from the first to the last. The array does not need to be in any order.', duration: 8500 },
    { caption: 'Search for 7. The pointer `i` starts at index 0: 4 is not 7, move right. 9, no. 2, no. 7, a match: return its index, **3**. Four comparisons.', duration: 9500 },
    {
      caption: 'Search for 6. No item matches, so the pointer checks all **5** items, runs off the end, and the function returns **-1**, a common way to say "not found".',
      duration: 10000,
      checkpoint: { prompt: 'Now search for 6. How many items are compared, and what is returned?', options: ['1 item, returns 0', '5 items, returns -1', '3 items, returns -1'], answer: 1, explanation: 'Linear search can only say "not here" after ruling out every item, so all 5 are compared and it returns -1.' },
    },
    { caption: 'In the worst case, target last or missing, all n items are compared: **O(n) time**. It keeps only the index i: **O(1) extra space**. Its strength: it assumes nothing about the order of the data.', duration: 11000 },
    { caption: 'So use it for unsorted, small, or one-off searches. If you will search the same large collection many times, pay once: sort it and use binary search, or build a hash set.', duration: 10000 },
    { caption: 'Interview answer: linear search checks each item in turn until it finds the target or reaches the end; O(n) time, O(1) space, no sorting needed. For repeated searches on large data, sort once and binary search, or use a hash set.', duration: 11000 },
  ],
  Scene,
});
