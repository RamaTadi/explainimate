'use client';
import { Cells, CodeBlock, Label, Pointer, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: values ink · reader r accent · writer w info · kept values success · leftovers danger
 */

const CODE = 'def remove_duplicates(nums):\n    if not nums:\n        return 0\n    w = 1\n    for r in range(1, len(nums)):\n        if nums[r] != nums[w - 1]:\n            nums[w] = nums[r]\n            w += 1\n    return w';
const X = 60;
const Y = 575;
/** The list after each step. */
const LIST: Record<number, number[]> = { 0: [2, 2, 5, 5, 5, 8], 3: [2, 5, 5, 5, 5, 8], 6: [2, 5, 8, 5, 5, 8] };
/** w before and after the step. */
const W: Record<number, [number, number]> = { 0: [1, 1], 3: [1, 2], 4: [2, 2], 6: [2, 3], 7: [3, 3] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const nums = c.pick(LIST);
  const [w, wAfter] = c.pick(W);
  const r = s - 1;
  const reading = c.during(2, 6);
  const write = s === 3 || s === 6;
  const end = s >= 7;
  const x = nums[r] ?? 0;
  const last = nums[w - 1] ?? 0;
  const hl: Record<number, Tone> = {};
  if (s >= 1) for (let k = 0; k < w; k++) hl[k] = 'success';
  if (write) hl[w] = 'success';
  if (reading) hl[r] = 'accent';
  if (end) for (let k = 3; k < 6; k++) hl[k] = 'danger';
  const watch: [string, string | number][] = [['r', r], ['w', w], ['nums[r]', x], ['nums[w - 1]', last]];

  return (
    <>
      <SceneTitle sub="one reader, one writer, the same list">Remove duplicates in place</SceneTitle>
      <CodeBlock x={40} y={125} w={560} lineH={33} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [4], 2: [5, 6], 3: [5, 6, 7, 8], 4: [5, 6], 6: [5, 6, 7, 8], 7: [9], 8: [] })} />
      <Table columns={['name', 'value']} colW={[200, 120]} rowH={46} x={630} y={160} rows={watch} rowKeys={watch.map(([k]) => k)} highlightRows={{ 0: 'accent', 1: 'info' }} label="when line 6 runs" show={reading} />

      <Cells values={nums} keys={nums.map((v, k) => `${k}-${v}`)} x={X} y={Y} label="nums" highlight={hl} stagger={0} delay={s >= 1 ? 1.5 : 0} />
      <Pointer x={cellX(X, r)} y={Y - 42} dir="down" label="r" tone="accent" length={30} show={reading} />
      <Pointer x={cellX(X, wAfter)} y={Y + 72} label="w" tone="info" length={30} show={c.during(1, 7)} delay={write ? 2 : 0} />
      {write && <Travel key={`t${s}`} path={[[cellX(X, r), Y], [cellX(X, (r + w) / 2), Y - 62], [cellX(X, w), Y]]} label={String(x)} tone="accent" delay={0.6} duration={1} absorb />}

      <Label key={`m${s}`} x={560} y={Y} anchor="start" size="sm" tone={write ? 'success' : 'muted'} wrap={390} show={reading} delay={0.5}>
        {write ? `${x} is not ${last}, so it is new: copy it to slot ${w}` : `${x} equals the last kept value: skip it`}
      </Label>
      <Label x={630} y={150} anchor="start" size="md" mono weight={650} tone="success" show={end}>return 3</Label>
      <Label x={630} y={215} anchor="start" size="sm" mono tone="success" show={end}>{'nums[:3] → [2, 5, 8]'}</Label>
      <Label x={560} y={Y} anchor="start" size="sm" tone="danger" wrap={390} show={end} delay={0.4}>slots 3 to 5 are leftovers: ignore them</Label>
      <Label x={630} y={310} anchor="start" size="sm" tone="success" wrap={320} show={s >= 8}>O(n) time, O(1) extra space</Label>
    </>
  );
}

export default defineChapter({
  title: 'Remove duplicates from a sorted list in place',
  steps: [
    { caption: 'This list is sorted, so equal values sit next to each other. Keep one copy of each at the front, using **the same list** and no second one.' },
    { caption: 'The first value is always kept. `w`, the **writer**, marks the slot where the next new value will go: slot 1.', duration: 7000 },
    { caption: '`r`, the **reader**, visits the rest. It sees 2. The last kept value, `nums[w - 1]`, is also 2, so this is a duplicate. Only `r` moves on.' },
    { caption: 'Now `r` sees 5. The last kept value is 2, so 5 is new. Copy it into slot `w`, then move `w` one step.', duration: 7500 },
    { caption: '5 again, and the last kept value is now 5. Skip.', duration: 5000 },
    { caption: 'One more 5. Skip.', duration: 4500 },
    {
      caption: '8 differs from 5, so it is new. It lands in slot 2 and `w` becomes 3.',
      checkpoint: {
        prompt: 'w is 2 and the reader sees 8. The last kept value is 5. What happens?',
        options: ['8 is written to slot 2', '8 stays only in slot 5', '8 is skipped'],
        answer: 0,
        explanation: '8 != 5, so lines 7 and 8 run: nums[2] = 8, then w becomes 3.',
      },
      duration: 6500,
    },
    { caption: 'Return `w`, which is **3**: the first three slots hold the answer. The trap is reading the whole list, because the slots after them still hold **old values**.' },
    { caption: 'In the interview: the reader checks each value once, so the time is **O(n)** for n values. Two index variables are the only extra memory: **O(1)** space.' },
  ],
  Scene,
});
