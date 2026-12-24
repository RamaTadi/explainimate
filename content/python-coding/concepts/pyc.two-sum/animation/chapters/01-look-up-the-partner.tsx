'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: numbers ink · the current number accent · the partner being looked up info
 *   the matching pair success · the mistake danger
 */

const CODE = 'def two_sum(nums, target):\n    seen = {}\n    for i, x in enumerate(nums):\n        need = target - x\n        if need in seen:\n            return [seen[need], i]\n        seen[x] = i\n    return []';
const X = 60;
const NY = 520;
const SY = 685;
const EW = 112;
const entryX = (k: number) => X + 12 + EW / 2 + k * (EW + 12);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 5;
  const nums = trap ? [5, 3, 7] : [5, 3, 8, 1, 7];
  const target = trap ? 10 : 9;
  const running = c.during(1, 5);
  const i = trap ? 0 : Math.min(s, 4) - 1;
  const x = nums[i] ?? 0;
  const need = target - x;
  const found = s === 4;
  const pair = found || s >= 6;
  const entries = trap ? [5] : nums.slice(0, c.pick({ 0: 0, 1: 1, 2: 2, 3: 3 }));
  const hl: Record<number, Tone> = pair ? { 2: 'success', 3: 'success' } : trap ? { 0: 'danger' } : running ? { [i]: 'accent' } : {};
  const watch: [string, string | number][] = [['target', target], ['i', i], ['x', x], ['need', need], ...(trap ? [] : ([['need in seen', found ? 'True' : 'False']] as [string, string][]))];
  const goal: [number, number] = found ? [entryX(2), SY] : trap ? [entryX(0), SY] : [entryX(Math.max(0, i - 1)), SY];

  return (
    <>
      <SceneTitle sub="for each number, look up the one partner that fits">Two Sum</SceneTitle>
      <CodeBlock
        x={40} y={125} w={560} lineH={34} code={CODE} focus
        highlight={c.pick<number[]>({ 0: [], 1: [3, 4, 5, 7], 4: [4, 5, 6], 5: [5, 7], 6: [] })}
        highlightTone={trap ? 'danger' : found ? 'success' : 'accent'}
      />
      <Table columns={['name', 'value']} colW={[195, 115]} rowH={44} x={630} y={130} rows={watch} rowKeys={watch.map(([k]) => k)} highlightRows={found ? { 3: 'info', 4: 'success' } : { 3: 'info' }} show={running} />
      <Label x={630} y={200} anchor="start" size="md" mono weight={650} show={s === 0}>target = 9</Label>

      <Cells key={trap ? 'trap' : 'main'} values={nums} x={X} y={NY} label="nums" highlight={hl} />
      <Label x={X} y={SY - 62} anchor="start" size="sm" mono tone="muted" show={s >= 1}>{'seen  (number: index)'}</Label>
      <Box x={X + 254} y={SY} w={508} h={84} dashed tone="faint" fill="none" show={s >= 1} />
      {entries.map((v, k) => {
        const fresh = running && !found && !trap && k === i;
        return <Box key={`${trap ? 't' : 'm'}${v}`} x={entryX(k)} y={SY} w={EW} h={58} mono label={`${v}: ${k}`} tone={(found || s >= 6) && v === 8 ? 'success' : trap ? 'danger' : fresh ? 'accent' : 'ink'} glow={found && v === 8} glowTone="success" delay={fresh ? 1.9 : 0} from="down" show={s >= 1} />;
      })}
      {running && <Travel key={`q${s}`} path={[[cellX(X, i), NY], goal]} label={`${need}?`} tone={trap ? 'danger' : 'info'} delay={0.5} duration={1.1} absorb />}

      <Label x={600} y={NY} anchor="start" size="sm" mono tone="info" show={running}>{`need = ${target} - ${x} = ${need}`}</Label>
      <Label key={`miss${s}`} x={600} y={SY} anchor="start" size="sm" tone="muted" wrap={350} show={c.during(1, 3)} delay={1.6}>{`no ${need} yet: store ${x} with index ${i}`}</Label>
      <Label x={600} y={SY} anchor="start" size="md" mono tone="success" weight={650} show={found} delay={1.6}>return [2, 3]</Label>
      <Label x={600} y={SY} anchor="start" size="sm" tone="danger" wrap={350} show={trap} delay={1.6}>5 would find itself: wrong answer [0, 0]</Label>
      <Label x={630} y={190} anchor="start" size="sm" tone="danger" wrap={310} show={s >= 6}>try every pair: O(n²) time</Label>
      <Label x={630} y={280} anchor="start" size="sm" tone="success" wrap={310} show={s >= 6} delay={0.4}>one pass with a dict: O(n) time, O(n) space</Label>
      <Label x={600} y={NY} anchor="start" size="md" mono tone="success" weight={650} show={s >= 6}>[2, 3]</Label>
    </>
  );
}

export default defineChapter({
  title: 'Look up the partner instead of searching for it',
  steps: [
    { caption: 'Find two different items that add up to the target, **9**, and return their **indexes** (their positions, counted from 0).' },
    { caption: 'Take 5. Its partner must be 9 - 5 = 4, so `need` is 4. Is 4 in `seen`, a dictionary of the numbers read so far? It is empty, so no. Store 5 with its index 0.' },
    { caption: '3 needs 6. Not in `seen`, so store 3 with index 1.', duration: 6000 },
    { caption: '8 needs 1. There is a 1 in the list, but we have not read it yet. Store 8 with index 2 and carry on.', duration: 7500 },
    {
      caption: '1 needs 8, and `seen` has 8 at index 2. Both positions are known: return **[2, 3]**. The 7 is never read.',
      checkpoint: {
        prompt: 'seen holds 5, 3 and 8. The next number is 1, at index 3. What happens?',
        options: ['Store 1 and read 7', 'Return [2, 3]', 'Return [8, 1]'],
        answer: 1,
        explanation: '1 needs 9 - 1 = 8, and 8 was stored with index 2. The function returns indexes, not the numbers.',
      },
    },
    { caption: 'A trap: always **check first, then store**. In `[5, 3, 7]` with target 10, 5 needs another 5. If 5 were stored before the check, it would find itself. The right answer there is `[1, 2]`.', duration: 12000 },
    { caption: 'In the interview: trying every pair is **O(n²)** for n numbers. One pass with a dictionary is **O(n)** time, and it costs O(n) extra space.' },
  ],
  Scene,
});
