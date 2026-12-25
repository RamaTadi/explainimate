'use client';
import { Arrow, Box, Label, SceneTitle, Table, Tree, defineChapter, useLessonClock, type Tone, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson: one tone per subproblem, so the
 * same colour always means the same input.
 *   fib(5) ink · fib(4) success · fib(3) accent · fib(2) info · fib(1) warning · fib(0) muted
 */

const TONE: Record<number, Tone> = { 5: 'ink', 4: 'success', 3: 'accent', 2: 'info', 1: 'warning', 0: 'muted' };
const N = 5;

function fibTree(n: number, id: string, coloured: boolean): TreeNode {
  const kids = n >= 2 ? [fibTree(n - 1, `${id}L`, coloured), fibTree(n - 2, `${id}R`, coloured)] : [];
  return { id, label: String(n), tone: coloured && n < N ? TONE[n] : undefined, children: kids };
}

// how many times each fib(k) is called inside fib(5), from the same recursion
const COUNT: Record<number, number> = {};
(function walk(n: number) {
  COUNT[n] = (COUNT[n] ?? 0) + 1;
  if (n >= 2) {
    walk(n - 1);
    walk(n - 2);
  }
})(N);
const TOTAL = Object.values(COUNT).reduce((a, b) => a + b, 0); // 15
const FIB = [0, 1, 1, 2, 3, 5];

function mergeTree(lo: number, hi: number): TreeNode {
  const kids = lo < hi ? [mergeTree(lo, Math.floor((lo + hi) / 2)), mergeTree(Math.floor((lo + hi) / 2) + 1, hi)] : [];
  return { id: `m${lo}-${hi}`, keys: [lo === hi ? String(lo) : `${lo}–${hi}`], children: kids };
}

const DX = (n: number) => 120 + n * 152;
const DY = 600;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const coloured = s >= 1;
  const rows = [5, 4, 3, 2, 1, 0].map((k) => [`fib(${k})`, String(COUNT[k])]);
  const rowTone: Record<number, Tone> = {};
  [5, 4, 3, 2, 1, 0].forEach((k, i) => {
    if (k < N) rowTone[i] = TONE[k]!;
  });
  const dag = s >= 3 && s <= 4;

  return (
    <>
      <SceneTitle sub="two properties that make dynamic programming pay off">When DP applies</SceneTitle>

      {s <= 4 && <Tree root={fibTree(N, 'r', coloured)} x={360} y={165} levelGap={82} nodeGap={12} nodeR={24} />}
      {s >= 5 && <Tree root={mergeTree(0, 7)} x={360} y={175} levelGap={95} nodeGap={8} keyW={62} />}
      <Label x={360} y={530} size="sm" tone="muted" show={s === 0}>calls made by fib(5) = fib(4) + fib(3)</Label>
      <Label x={360} y={530} size="sm" tone="muted" show={s >= 5}>merge sort: every slice is different</Label>

      <Table x={690} y={165} colW={[140, 110]} rowH={42} columns={['subproblem', 'calls']} rows={rows} highlightRows={rowTone} show={s >= 2 && s <= 3} />
      <Label x={815} y={490} size="md" tone="ink" weight={650} show={s === 2}>{`${TOTAL} calls, 6 subproblems`}</Label>
      <Label x={815} y={460} size="sm" tone="accent" weight={650} show={s === 1} wrap={300}>same colour = same subproblem</Label>

      {/* the 6 distinct subproblems, each solved once */}
      {dag &&
        [2, 3, 4, 5].map((n) => (
          <Arrow key={`d1${n}`} from={[DX(n), DY]} to={[DX(n - 1), DY]} tone="faint" trim={30} />
        ))}
      {dag &&
        [2, 3, 4, 5].map((n) => (
          <Arrow key={`d2${n}`} from={[DX(n), DY]} to={[DX(n - 2), DY]} bend={0.3} tone="faint" trim={30} />
        ))}
      {dag &&
        [0, 1, 2, 3, 4, 5].map((n) => (
          <Box key={`n${n}`} x={DX(n)} y={DY} w={58} h={58} radius={29} label={String(n)} mono labelSize="sm" tone={TONE[n]!} fill="soft" from="up" delay={0.1 * n} />
        ))}
      {dag &&
        [0, 1, 2, 3, 4, 5].map((n) => (
          <Label key={`v${n}`} x={DX(n)} y={DY + 52} size="sm" mono tone={TONE[n]!} delay={0.6 + 0.35 * n}>{`= ${FIB[n]}`}</Label>
        ))}
      <Label x={500} y={712} size="sm" tone="muted" show={dag}>each subproblem solved once; its saved answer is reused</Label>

      <Box x={815} y={250} w={330} h={120} label="optimal substructure" sub="built from sub-answers" labelSize="sm" tone="success" fill="soft" show={s === 4} />
      <Label x={815} y={370} size="sm" mono tone="ink" show={s === 4}>fib(5) = fib(4) + fib(3)</Label>
      <Label x={815} y={420} size="xs" tone="muted" wrap={330} show={s === 4}>fewest coins for 6 (coins 1, 3, 4) = 1 + min(best for 5, 3, 2) = 1 + 1 = 2</Label>

      <Box x={815} y={300} w={330} h={130} label="divide and conquer" sub="subproblems never repeat" labelSize="sm" tone="info" fill="soft" show={s === 5} />
      <Label x={815} y={420} size="sm" tone="info" wrap={320} show={s === 5}>nothing to save, so no DP needed</Label>

      <Box x={500} y={712} w={940} h={52} label="DP = overlapping subproblems + optimal substructure" labelSize="sm" tone="success" fill="soft" show={s >= 6} glow glowTone="success" />
    </>
  );
}

export default defineChapter({
  title: 'The same subproblem, again and again',
  steps: [
    { caption: '**Dynamic programming** (DP) solves each smaller version of a problem once and reuses the answers. It needs two properties. Start with the recursion tree of `fib(5)`: each node is one call.', duration: 10500 },
    { caption: 'Give every input its own colour. A **subproblem** is a smaller version of the same problem, like `fib(3)`. The same colours keep coming back: whole subtrees are repeated.', duration: 10000 },
    { caption: '`fib(3)` is solved 2 times, `fib(2)` 3 times, `fib(1)` 5 times: **15 calls** for only **6 different subproblems**. This is **overlapping subproblems**: different branches need the same smaller answer.', duration: 12000 },
    {
      caption: 'So solve each of the 6 subproblems **once**, save its answer, and reuse it. Working up from 0, each value is ready before it is needed: about n steps instead of an exponential number.',
      duration: 11500,
      checkpoint: { prompt: 'If every answer is saved the first time it is computed, how many times is fib(2) computed while finding fib(5)?', options: ['3 times, as before', 'once', 'never'], answer: 1, explanation: 'After the first time, fib(2) is looked up instead of recomputed, so it is computed exactly once.' },
    },
    { caption: 'The second property, **optimal substructure**: the whole answer is built from the sub-answers. `fib(5)` is `fib(4) + fib(3)`. For "best" problems it means the best whole uses best parts: fewest coins for 6 is 1 plus the best of the fewest for 5, 3 or 2.', duration: 13500 },
    { caption: 'Compare merge sort, a **divide and conquer** algorithm. It also splits into smaller problems, but each slice of the list is different and sorted once. No repeats means nothing to save, so DP adds nothing.', duration: 11500 },
    { caption: 'Interview line: DP applies when a problem has overlapping subproblems, the same smaller problem solved many times, and optimal substructure, the answer built from sub-answers. Divide and conquer has independent subproblems, so there is nothing to cache.', duration: 13000 },
  ],
  Scene,
});
