'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: query range accent · total up to hi info · part to remove warning · answers success · wrong index danger
 */

const CODE = 'def range_sums(nums, queries):\n    prefix = [0]\n    for x in nums:\n        prefix.append(prefix[-1] + x)\n    out = []\n    for lo, hi in queries:\n        out.append(prefix[hi + 1] - prefix[lo])\n    return out';
const NUMS = [5, 2, 7, 3, 6, 1];
const PRE = [0, 5, 7, 14, 17, 23, 24];
const Q: [number, number][] = [[1, 3], [0, 4], [2, 5]];
const ANS = [12, 23, 17];
const CELL = 60;
/** prefix has one item more, so nums is shifted by half a cell: each number sits between two totals. */
const PX = 120;
const NX = PX + 33;
const NY = 483;
const PY = 628;
const QX = 782;
const qy = (k: number) => 190 + k * 62;
const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, k) => a + k);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  /** Query index being answered, or -1. */
  const qi = c.pick({ 0: -1, 1: 0, 2: -1, 4: 0, 6: 1, 7: 2, 8: 0, 9: -1 });
  const q = Q[qi];
  const trap = s === 8;
  const shown = c.pick({ 0: 1, 2: 3, 3: 7 });
  const done = c.pick({ 0: 0, 5: 1, 6: 2, 7: 3 });
  const numHl: Record<number, Tone> = {};
  if (q) range(q[0], q[1]).forEach((k) => (numHl[k] = trap && k === q[1] ? 'danger' : 'accent'));
  if (s === 2) [0, 1].forEach((k) => (numHl[k] = 'accent'));
  const preHl: Record<number, Tone> = {};
  if (q && s >= 4) {
    preHl[q[1] + (trap ? 0 : 1)] = trap ? 'danger' : 'info';
    if (s !== 4) preHl[q[0]] = 'warning';
  }
  const hiV = q ? PRE[q[1] + (trap ? 0 : 1)] : 0;
  const loV = q ? PRE[q[0]] : 0;
  const calc = c.during(5, 8);

  return (
    <>
      <SceneTitle sub="sum from position lo to hi, both included">Many range sums on one list</SceneTitle>
      <CodeBlock x={25} y={125} w={742} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 2: [2, 3, 4], 4: [6, 7], 9: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      <Label x={QX} y={145} anchor="start" size="sm" mono tone="muted">queries</Label>
      {Q.map(([lo, hi], k) => (
        <g key={k}>
          <Box x={QX + 50} y={qy(k)} w={100} h={48} label={`(${lo}, ${hi})`} labelSize="sm" mono tone={qi === k ? 'accent' : 'muted'} fill={qi === k ? 'soft' : 'surface'} />
          <Box x={QX + 170} y={qy(k)} w={76} h={48} label={String(ANS[k])} labelSize="sm" mono tone="success" fill="soft" show={done > k} delay={done === k + 1 && c.during(5, 7) ? 2.7 : 0} />
        </g>
      ))}

      <Cells values={NUMS} x={NX} y={NY} cell={CELL} label="nums" highlight={numHl} />
      <Cells values={PRE.slice(0, shown)} x={PX} y={PY} cell={CELL} label={s >= 2 ? 'prefix' : undefined} highlight={preHl} show={s >= 2} delay={s === 2 ? 0.5 : s === 3 ? 0.2 : 0} stagger={s === 2 || s === 3 ? 0.5 : 0} />

      {s === 1 && range(1, 3).map((k, n) => <Travel key={k} path={[[cellX(NX, k, CELL), NY], [cellX(NX, k, CELL), 590], [760, 590]]} label={String(NUMS[k])} tone="accent" delay={0.4 + n * 0.5} duration={1.2} absorb />)}
      <Label x={715} y={590} anchor="start" size="sm" mono tone="accent" weight={650} show={s === 1} delay={2.8}>2 + 7 + 3 = 12</Label>
      <Label x={640} y={NY} anchor="start" size="sm" tone="muted" wrap={320} show={s === 1} delay={3.2}>fine once, slow for a million queries</Label>

      <Label x={640} y={NY} anchor="start" size="sm" tone="muted" wrap={320} show={c.during(2, 3)} delay={0.6}>{s === 2 ? '5, then 5 + 2 = 7' : 'each total = the one before + the next number'}</Label>
      <Label x={640} y={NY} anchor="start" size="sm" tone="info" wrap={320} show={s === 4} delay={0.5}>prefix[4] = 17: the sum of positions 0 to 3</Label>

      <g key={`calc${s}`}>
        {calc && <Travel path={[[cellX(PX, (q?.[1] ?? 0) + (trap ? 0 : 1), CELL), PY], [665, NY]]} label={String(hiV)} tone={trap ? 'danger' : 'info'} delay={0.3} duration={0.9} />}
        {calc && <Travel path={[[cellX(PX, q?.[0] ?? 0, CELL), PY], [765, NY]]} label={String(loV)} tone="warning" delay={0.9} duration={0.9} />}
        <Label x={715} y={NY} size="md" mono show={calc} delay={1.6}>-</Label>
        <Label x={808} y={NY} anchor="start" size="md" mono weight={700} tone={trap ? 'danger' : 'success'} show={calc} delay={1.9}>{`= ${(hiV ?? 0) - (loV ?? 0)}`}</Label>
        {c.during(5, 7) && <Travel path={[[850, NY], [QX + 170, qy(qi)]]} label={String(ANS[qi])} tone="success" delay={2} duration={0.7} absorb />}
      </g>
      <Label x={640} y={PY - 45} anchor="start" size="sm" tone="danger" wrap={320} show={trap} delay={2.2}>prefix[3] stops before position 3, so the 3 is missing</Label>
      <Label x={PX} y={715} anchor="start" size="sm" tone="success" weight={650} show={s >= 9}>build once O(n), then O(1) per query: O(n + q)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Answer many range-sum queries on a list',
  steps: [
    { caption: 'One list and many questions. The query (1, 3) means: add up the numbers from position 1 to position 3, both included.' },
    { caption: 'The direct way walks over the range: 2 + 7 + 3 = 12. With many queries, the same numbers are added **again and again**.', duration: 8500 },
    { caption: 'Prepare the list once instead. `prefix` holds **running totals**. It starts with 0, then 5, then 5 + 2 = 7.', duration: 8000 },
    { caption: 'Continue to the end. `prefix[i]` is the sum of the **first i numbers**. This pass happens only once.', duration: 7500 },
    { caption: 'Back to (1, 3). The total up to and including position 3 is `prefix[4]`, which is 17. That includes the 5 at position 0, which we did not ask for.', duration: 9500 },
    {
      caption: 'So take away everything **before** position 1: `prefix[1]` is 5. 17 - 5 = **12**, with one subtraction.',
      duration: 8500,
      checkpoint: {
        prompt: 'prefix is [0, 5, 7, 14, 17, 23, 24]. How do you get the sum of positions 1 to 3?',
        options: ['17 - 5', '14 - 5', '17 - 7'],
        answer: 0,
        explanation: 'prefix[4] = 17 covers positions 0 to 3, and prefix[1] = 5 covers position 0.',
      },
    },
    { caption: '(0, 4) starts at the beginning, so nothing has to go. The extra 0 in front makes that work: 23 - 0 = 23.', duration: 7500 },
    { caption: '(2, 5): 24 - 7 = 17. However long the range is, it is one subtraction.', duration: 7000 },
    { caption: 'The trap is **off by one**. Using `prefix[hi]` for (1, 3) gives 14 - 5 = 9. The last number of the range is missing, so use `hi + 1`.', duration: 9000 },
    { caption: 'In the interview: for n numbers and q queries, prefix sums take **O(n + q)** instead of up to O(n × q). They fit lists that do not change between queries.' },
  ],
  Scene,
});
