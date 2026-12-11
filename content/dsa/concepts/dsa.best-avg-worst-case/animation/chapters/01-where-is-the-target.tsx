'use client';
import { Box, Cells, CodeBlock, Label, Place, Pointer, SceneTitle, Sweep, Table, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the pointer i and the item being compared  accent
 *   items checked and rejected                 faint (dimmed)
 *   target found                               success
 *   best case success · average case info · worst case danger
 */

const A = [7, 3, 9, 4, 8, 1, 6, 2];
const N = A.length;
const CODE = `def find(a, target):
    for i in range(len(a)):
        if a[i] == target:
            return i
    return -1`;
const AX = 188;
const AY = 500;

// Searches, computed from the array: comparisons = index + 1, or n when absent.
const RUNS: Record<number, { target: number; at: number; comps: number }> = {
  1: { target: 7, at: A.indexOf(7), comps: A.indexOf(7) + 1 },
  2: { target: 8, at: A.indexOf(8), comps: A.indexOf(8) + 1 },
  4: { target: 5, at: A.indexOf(5), comps: N },
};
const AVG = Array.from({ length: N }, (_, i) => i + 1).reduce((a, b) => a + b, 0) / N; // 4.5

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const runStep = c.pick<number>({ 0: 0, 1: 1, 2: 2, 4: 4 });
  const run = s === 3 ? undefined : RUNS[runStep];
  const sweeping = run && s === runStep;
  const values = run ? (sweeping ? [0, run.comps] : [run.comps]) : [0];

  const rows: (string | number)[][] = [
    ['best', s >= 1 ? '1' : '', s >= 1 ? 'O(1)' : ''],
    ['average', s >= 3 ? `${AVG} ≈ n/2` : '', s >= 3 ? 'O(n)' : ''],
    ['worst', s >= 4 ? `${N} = n` : '', s >= 4 ? 'O(n)' : ''],
  ];
  const rowTone: Record<number, Tone> = s === 1 ? { 0: 'success' } : s === 3 ? { 1: 'info' } : s === 4 ? { 2: 'danger' } : s >= 5 ? { 2: 'danger' } : {};

  return (
    <>
      <SceneTitle sub="same size n, different inputs, different step counts">Best, average, worst</SceneTitle>

      <CodeBlock code={CODE} x={40} y={150} w={460} highlight={s >= 1 && s <= 4 && s !== 3 ? [3] : []} />
      <Table x={530} y={160} colW={[140, 170, 130]} rowH={52} columns={['case', 'comparisons', 'Big-O']} rows={rows} highlightRows={rowTone} />

      <Sweep values={values} duration={run ? Math.max(1.2, run.comps * 0.55) : 1} delay={0.4} ease="linear">
        {(v) => {
          const k = Math.floor(v + 0.001);
          const done = !run || k >= run.comps;
          const cur = run ? Math.min(k, run.comps - 1) : -1;
          const hl: Record<number, Tone> = {};
          if (run) {
            for (let i = 0; i < Math.min(k, N); i++) hl[i] = 'faint';
            if (done && run.at >= 0) hl[run.at] = 'success';
            else if (!done) hl[cur] = 'accent';
          }
          return (
            <>
              <Cells values={A} x={AX} y={AY} label={run ? `a    target = ${run.target}` : 'a'} highlight={hl} dim={run && done && run.at >= 0 ? A.map((_, i) => i).filter((i) => i !== run.at && i < run.comps) : []} />
              <Pointer x={cellX(AX, Math.max(cur, 0))} y={AY + 66} dir="up" label="i" show={!!run && s !== 3} />
              <Label x={AX} y={660} anchor="start" size="md" mono tone="accent" show={!!run && s !== 3 && s <= 4}>{`comparisons: ${Math.min(k, run?.comps ?? 0)}`}</Label>
              <Label x={AX + 400} y={660} anchor="start" size="sm" tone={run?.at === -1 ? 'danger' : 'success'} show={!!run && done && s !== 3 && s <= 4} delay={0.2}>
                {run?.at === -1 ? 'not found: returns -1' : `found at index ${run?.at}`}
              </Label>
            </>
          );
        }}
      </Sweep>

      {/* average: every position equally likely */}
      <Place show={s === 3}>
        {A.map((_, i) => (
          <Label key={i} x={cellX(AX, i)} y={AY + 100} size="sm" mono tone="info" delay={0.2 + i * 0.12}>
            {String(i + 1)}
          </Label>
        ))}
        <Label x={AX - 20} y={AY + 100} anchor="end" size="xs" tone="info">cost if here</Label>
        <Label x={500} y={680} size="sm" mono tone="info" delay={1.4}>{`(1 + 2 + … + 8) / 8 = ${AVG}`}</Label>
      </Place>

      <Box x={500} y={665} w={560} h={60} label="quote the worst case: it is a guarantee" labelSize="sm" tone="danger" fill="soft" show={s >= 5} glow glowTone="danger" />
    </>
  );
}

export default defineChapter({
  title: 'Where is the target?',
  steps: [
    { caption: '**Linear search** checks items one by one from the front until it finds the target. The list always has n = 8 items, but the number of comparisons depends on **where** the target is.', duration: 9000 },
    { caption: '**Best case**: the target, 7, is the very first item. One comparison and done, however long the list. That is **O(1)**.', duration: 8000 },
    { caption: 'Search for 8, sitting in the middle. The pointer checks 7, 3, 9, 4, then finds 8: **5 comparisons**.', duration: 8000 },
    { caption: '**Average case**: if the target is equally likely to be anywhere, the cost is 1, 2, … up to 8 comparisons. The average is 36 / 8 = **4.5**, about n/2. Half of n still grows with n, so it is **O(n)**.', duration: 11000 },
    {
      caption: '**Worst case**: search for 5, which is not in the list. Every one of the 8 items must be checked before returning -1: **n comparisons, O(n)**. A target in the last position costs the same.',
      duration: 11000,
      checkpoint: {
        prompt: 'Now search for 5, which is not in the list. How many comparisons?',
        options: ['1', '4', '8'],
        answer: 2,
        explanation: 'Linear search can only say "not here" after checking every item, so all 8 are compared.',
      },
    },
    { caption: 'Which number to quote? The **worst case**: it is a guarantee that no input of size n is slower. The best case says almost nothing, since nearly every algorithm is fast on its luckiest input. A case picks the input; Big-O then describes its growth.', duration: 12000 },
    { caption: 'Interview answer: best, average and worst case are the step counts on the luckiest, typical and unluckiest inputs of size n. Linear search is O(1) in the best case and O(n) on average and in the worst case; I quote the worst case.', duration: 10500 },
  ],
  Scene,
});
