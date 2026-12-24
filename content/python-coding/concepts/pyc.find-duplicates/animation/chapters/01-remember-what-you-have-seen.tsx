'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: list items ink · the current item accent · the match found in seen info · duplicates success
 */

const CODE = 'def find_duplicates(nums):\n    seen = set()\n    dups = set()\n    for x in nums:\n        if x in seen:\n            dups.add(x)\n        else:\n            seen.add(x)\n    return sorted(dups)';
const NUMS = [4, 7, 2, 7, 4, 7, 9];
const X = 60;
const NY = 530;
const SY = 692;
const DX = 560;
const CELL = 60;
/** State after each step: [seen, dups]. Step k (1..7) handles NUMS[k - 1]. */
const STATE: Record<number, [number[], number[]]> = {
  0: [[], []],
  1: [[4], []],
  2: [[4, 7], []],
  3: [[4, 7, 2], []],
  4: [[4, 7, 2], [7]],
  5: [[4, 7, 2], [7, 4]],
  7: [[4, 7, 2, 9], [7, 4]],
  8: [[4, 7, 2, 9], [4, 7]],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const [seen, dups] = c.pick(STATE);
  const i = s - 1;
  const running = c.during(1, 7);
  const x = NUMS[i] ?? 0;
  const isDup = c.during(4, 6);
  const end = s >= 8;
  const setX = isDup ? DX : X;
  const slot = (isDup ? dups : seen).indexOf(x);
  const seenHl: Record<number, Tone> = isDup ? { [seen.indexOf(x)]: 'info' } : running ? { [slot]: 'accent' } : {};
  const dupHl: Record<number, Tone> = end ? { 0: 'success', 1: 'success' } : isDup ? { [slot]: 'success' } : {};
  const watch: [string, string | number][] = [['x', x], ['x in seen', isDup ? 'True' : 'False']];

  return (
    <>
      <SceneTitle sub="which values appear more than once?">Find the duplicates</SceneTitle>
      <CodeBlock x={40} y={125} w={480} lineH={33} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5, 7, 8], 4: [4, 5, 6], 7: [4, 5, 7, 8], 8: [9], 9: [] })} />
      <Table columns={['name', 'value']} colW={[190, 170]} rowH={46} x={560} y={140} rows={watch} rowKeys={['x', 'in']} highlightRows={{ 1: isDup ? 'info' : 'muted' }} show={running} />
      <Label x={560} y={325} anchor="start" size="sm" tone={isDup ? 'success' : 'muted'} wrap={380} show={running} delay={0.4}>
        {s === 6 ? '7 is already in dups: nothing changes' : isDup ? `seen before: add ${x} to dups` : `first time: add ${x} to seen`}
      </Label>

      <Cells values={NUMS} x={X} y={NY} label="nums" indices={false} highlight={running ? { [i]: 'accent' } : {}} dim={running ? NUMS.map((_, k) => k).filter((k) => k < i) : []} />

      <Box x={X + 135} y={SY} w={286} h={76} dashed tone="faint" fill="none" show={s >= 1} />
      <Box x={DX + 135} y={SY} w={286} h={76} dashed tone="faint" fill="none" show={s >= 1} />
      <Cells values={seen} keys={seen} x={X + 5} y={SY} cell={CELL} label="seen" indices={false} highlight={seenHl} show={s >= 1} stagger={0} delay={running && !isDup ? 1.3 : 0} />
      <Cells values={dups} keys={dups} x={DX + 5} y={SY} cell={CELL} label={end ? 'sorted(dups)' : 'dups'} indices={false} highlight={dupHl} show={s >= 1} stagger={0} delay={isDup ? 1.3 : 0} />
      {running && <Travel key={`t${s}`} path={[[cellX(X, i), NY], [cellX(setX + 5, slot, CELL), SY]]} label={String(x)} tone={isDup ? 'success' : 'accent'} delay={0.4} duration={1} absorb />}

      <Label x={560} y={200} anchor="start" size="md" mono tone="success" weight={650} show={end}>[4, 7]</Label>
      <Label x={560} y={270} anchor="start" size="sm" tone="success" wrap={380} show={s >= 9}>one pass with a set: O(n)</Label>
      <Label x={560} y={335} anchor="start" size="sm" tone="danger" wrap={380} show={s >= 9} delay={0.4}>nums.count(x) for every item rereads the list: O(n²)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Remember what you have already seen',
  steps: [
    { caption: 'Which values appear more than once in this list? 4 appears twice and 7 three times, so the answer is `[4, 7]`, each listed once.' },
    { caption: 'Keep two **sets**. A set holds each value at most once and answers "is x in here?" quickly. The first item, 4, is not in `seen`, so remember it there.' },
    { caption: '7 is new as well. Into `seen`.', duration: 4500 },
    { caption: '2 is new. Into `seen`.', duration: 4500 },
    {
      caption: '7 again, and this time it **is** in `seen`. That makes it a duplicate, so it goes into `dups`.',
      checkpoint: {
        prompt: 'seen holds 4, 7 and 2. The next item is 7. Where does it go?',
        options: ['Into seen again', 'Into dups', 'Nowhere, it is skipped'],
        answer: 1,
        explanation: 'x in seen is True, so line 6 runs: dups.add(7).',
      },
    },
    { caption: '4 is in `seen` too, so 4 joins `dups`.', duration: 5000 },
    { caption: 'A third 7. Line 6 adds it to `dups` again, but a set keeps only **one copy**. This is why `dups` is a set and not a list.' },
    { caption: '9 is new, so it goes into `seen`. The list is finished.', duration: 5000 },
    { caption: 'A set has no order you can rely on, so `sorted` turns `dups` into a tidy list: **[4, 7]**.', duration: 6500 },
    { caption: 'In the interview: one pass, one set of seen values, **O(n)** time and space for n items. Calling `nums.count(x)` for each item also works, but it is **O(n²)**.' },
  ],
  Scene,
});
