'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones: the current number accent · the partner being looked up info · a finished pair success
 */

const CODE = 'def pairs_with_sum(nums, target):\n    seen = set()\n    pairs = set()\n    for x in nums:\n        need = target - x\n        if need in seen:\n            low, high = sorted([x, need])\n            pairs.add((low, high))\n        seen.add(x)\n    return sorted(pairs)';
const NUMS = [2, 4, 3, 1, 2, 3];
const TARGET = 6;
const X = 60;
const NY = 545;
const SY = 692;
const CELL = 60;
const PX = [625, 765];
/** seen before the step that reads NUMS[k - 1] */
const BEFORE: Record<number, number[]> = { 0: [], 1: [], 2: [2], 3: [2, 4], 4: [2, 4, 3], 5: [2, 4, 3, 1] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const running = c.during(1, 6);
  const i = s - 1;
  const x = NUMS[i] ?? 0;
  const need = TARGET - x;
  const before = c.pick(BEFORE);
  const hit = before.includes(need) && running;
  const isNew = running && !before.includes(x);
  const seen = isNew ? [...before, x] : before;
  const slot = Math.max(0, hit ? before.indexOf(need) : 0);
  const pairNo = s === 6 ? 1 : 0;
  const end = s >= 7;

  return (
    <>
      <SceneTitle sub="every different pair, listed once">All pairs that add up to 6</SceneTitle>
      <CodeBlock x={40} y={125} w={655} lineH={31} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5, 6, 9], 2: [5, 6, 7, 8, 9], 3: [4, 5, 6, 9], 5: [5, 6, 7, 8, 9], 7: [10], 8: [] })} />
      <Table columns={['name', 'value']} colW={[110, 130]} rowH={46} x={720} y={130} rows={[['target', TARGET], ['x', x], ['need', need]]} highlightRows={{ 1: 'accent', 2: 'info' }} show={running} />
      <Label x={720} y={180} anchor="start" size="md" mono weight={650} show={s === 0}>target = 6</Label>
      <Label key={`n${s}`} x={720} y={395} anchor="start" size="sm" tone={hit ? 'success' : 'muted'} wrap={250} show={running} delay={1.3}>
        {s === 5 ? '(2, 4) is already in pairs: still one copy' : hit ? `${need} is in seen: a pair` : `no ${need} in seen yet: no pair`}
      </Label>
      <Label x={720} y={190} anchor="start" size="sm" tone="success" wrap={250} show={s >= 8}>one pass with a set: O(n)</Label>
      <Label x={720} y={290} anchor="start" size="sm" tone="danger" wrap={250} show={s >= 8} delay={0.4}>two nested loops: O(n²)</Label>

      <Cells values={NUMS} x={X} y={NY} label="nums" indices={false} highlight={running ? { [i]: 'accent' } : {}} dim={running ? NUMS.map((_, k) => k).filter((k) => k < i) : []} />

      <Box x={X + 135} y={SY} w={286} h={76} dashed tone="faint" fill="none" show={s >= 1} />
      <Cells values={seen} keys={seen} x={X + 5} y={SY} cell={CELL} indices={false} show={s >= 1} stagger={0} delay={isNew ? (hit ? 3.2 : 2.2) : 0} />
      <Box key={`ring${s}`} x={cellX(X + 5, slot, CELL)} y={SY} w={CELL + 8} h={CELL + 8} fill="none" tone="info" strokeWidth="bold" show={hit} delay={1.3} />

      <Label x={X + 5} y={640} anchor="start" size="sm" mono tone="muted" show={s >= 1}>seen</Label>
      <Label x={550} y={640} anchor="start" size="sm" mono tone="muted" show={s >= 1}>{end ? 'sorted(pairs)' : 'pairs'}</Label>
      <Box x={695} y={SY} w={290} h={76} dashed tone="faint" fill="none" show={s >= 1} />
      <Box x={PX[0]} y={SY} w={128} h={58} mono label="(2, 4)" tone="success" show={s >= 2} delay={s === 2 ? 2.7 : 0} glow={end} glowTone="success" />
      <Box x={PX[1]} y={SY} w={128} h={58} mono label="(3, 3)" tone="success" show={s >= 6} delay={s === 6 ? 2.7 : 0} glow={end} glowTone="success" />

      {running && <Travel key={`q${s}`} path={[[cellX(X, i), NY], [cellX(X + 5, slot, CELL), SY]]} label={`${need}?`} tone="info" delay={0.4} duration={0.9} absorb />}
      {hit && <Travel key={`p${s}`} path={[[cellX(X + 5, slot, CELL), SY], [PX[pairNo] ?? 0, SY]]} label={pairNo ? '(3, 3)' : '(2, 4)'} tone="success" delay={1.7} duration={1} absorb />}
      {isNew && <Travel key={`a${s}`} path={[[cellX(X, i), NY], [cellX(X + 5, seen.length - 1, CELL), SY]]} label={String(x)} tone="accent" delay={hit ? 2.6 : 1.6} duration={0.7} absorb />}
    </>
  );
}

export default defineChapter({
  title: 'Look for the partner, collect the pair once',
  steps: [
    { caption: 'Which pairs of values in this list add up to **6**? 2 + 4 does, and so does 3 + 3. The answer lists each pair once, even though 2 appears twice.' },
    { caption: 'Take 2. Its partner must be 6 - 2 = 4. The set `seen` holds the numbers read so far. It has no 4 yet, so just remember 2.' },
    { caption: '4 needs 2, and 2 **is** in `seen`. That is a pair. `sorted` puts the smaller number first, and `(2, 4)` goes into `pairs`.', duration: 9000 },
    {
      caption: '3 needs another 3. `seen` has none yet, so this 3 can\'t pair with itself. It is stored **after** the check.',
      checkpoint: {
        prompt: 'x is 3 and the target is 6. seen holds 2 and 4. Is there a pair now?',
        options: ['Yes, (3, 3)', 'No, there is only one 3 so far'],
        answer: 1,
        explanation: 'The check runs before 3 is stored, so a number never pairs with itself.',
      },
    },
    { caption: '1 needs 5. There is no 5, so 1 is only remembered.', duration: 5500 },
    { caption: 'The second 2 finds 4. Sorted, that is `(2, 4)` again, and a set keeps **one copy**. Without sorting we would hold both `(4, 2)` and `(2, 4)`.', duration: 9500 },
    { caption: 'The second 3 finds the first 3. Now `(3, 3)` is a real pair.', duration: 6500 },
    { caption: 'Turn the set into a tidy list: **[(2, 4), (3, 3)]**.', duration: 5500 },
    { caption: 'In the interview: one pass, look up `target - x`, and store each pair **smaller number first** in a set, so repeats disappear. About n steps for n numbers.' },
  ],
  Scene,
});
