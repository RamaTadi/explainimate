'use client';
import { Cells, CodeBlock, Label, Pointer, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   numbers ink · the current number accent · the complement being looked up info (in flight)
 *   entries stored in seen ink, the newest info · the matching pair success · a miss muted · the slow way danger
 */

const NUMS = [3, 8, 4, 6, 1];
const TARGET = 10;
const NX = 60;
const NY = 245;
const CELL = 88;
const GAP = 8;
const CODE = 'seen = {}\nfor i, x in enumerate(nums):\n    need = target - x\n    if need in seen:\n        return [seen[need], i]\n    seen[x] = i';
const TX = 680;
const TY = 430;

// i per step and the map after the step
const I: Record<number, number | null> = { 0: null, 1: 0, 2: 1, 3: 2, 4: 3, 5: null };
const SEEN: Record<number, [number, number][]> = { 0: [], 1: [[3, 0]], 2: [[3, 0], [8, 1]], 3: [[3, 0], [8, 1], [4, 2]] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const i = I[s] ?? null;
  const seen = c.pick(SEEN);
  const x = i !== null ? NUMS[i]! : 0;
  const need = TARGET - x;
  const found = s === 4;
  const hl: Record<number, Tone> = found ? { 2: 'success', 3: 'success' } : s >= 5 ? { 2: 'success', 3: 'success' } : i !== null ? { [i]: 'accent' } : {};
  const rowHl: Record<number, Tone> = found ? { 2: 'success' } : i !== null && s <= 3 ? { [seen.length - 1]: 'info' } : {};
  const lines = c.pick<number[]>({ 0: [], 1: [3, 4, 6], 4: [3, 4, 5], 5: [] });

  return (
    <>
      <SceneTitle sub="ask a map for the partner instead of searching for it">Two Sum: complement lookup</SceneTitle>
      <Label x={940} y={150} anchor="end" size="md" mono tone="ink" weight={650}>{`target = ${TARGET}`}</Label>

      <Cells values={NUMS} x={NX} y={NY} cell={CELL} gap={GAP} highlight={hl} label="nums" />
      <Pointer x={cellX(NX, i ?? 0, CELL, GAP)} y={NY + 68} label="x" tone="accent" length={30} show={i !== null} />
      <Label x={560} y={NY} anchor="start" size="sm" mono tone="info" show={i !== null}>{`need = ${TARGET} - ${x} = ${need}`}</Label>
      <Label x={560} y={NY + 45} anchor="start" size="sm" tone={found ? 'success' : 'muted'} weight={found ? 650 : 500} show={i !== null} delay={1.4}>
        {found ? '4 is in seen at index 2' : `${need} not in seen: store ${x}`}
      </Label>

      {/* step 0: the slow way */}
      <Label x={NX} y={NY + 110} anchor="start" size="sm" tone="danger" wrap={880} show={s === 0} delay={0.4}>
        nested loops try every pair: about n²/2 checks, O(n²)
      </Label>

      <CodeBlock x={40} y={TY - 20} w={590} code={CODE} lineH={38} highlight={lines} focus show={s <= 5} />
      <Table columns={['value', 'index']} colW={[130, 130]} rowH={50} x={TX} y={TY} rows={seen.map(([v, k]) => [v, k])} rowKeys={seen.map(([v]) => v)} highlightRows={rowHl} label="seen" show={s >= 1 && s <= 5} />

      {i !== null && (
        <Travel key={`q${s}`} path={[[cellX(NX, i, CELL, GAP), NY - 50], [cellX(NX, i, CELL, GAP), NY - 80], [TX - 30, NY - 80], [TX - 30, TY + 75 + (found ? 2 : seen.length) * 50]]} label={`${need}?`} tone="info" delay={0.4} duration={1.2} absorb={!found} />
      )}
      <Label x={TX} y={TY + 250} anchor="start" size="md" mono tone="success" weight={650} show={found} delay={1.8}>return [2, 3]</Label>

      {/* step 5: check before you store */}
      <Label x={TX} y={TY + 260} anchor="start" size="sm" tone="muted" wrap={280} show={s === 5}>
        check first: seen holds only earlier numbers
      </Label>

      {/* step 6: cost */}
      <Label x={60} y={460} anchor="start" size="md" tone="danger" show={s >= 6}>nested loops: 8 pair checks here, O(n²) time</Label>
      <Label x={60} y={530} anchor="start" size="md" tone="success" show={s >= 6} delay={0.4}>one pass with a map: 4 steps here, O(n) time</Label>
      <Label x={60} y={600} anchor="start" size="sm" tone="muted" show={s >= 6} delay={0.8}>the price: O(n) extra space for seen</Label>
    </>
  );
}

export default defineChapter({
  title: 'Look back for the complement',
  steps: [
    { caption: 'Find two numbers in `nums` that add up to **10** and return their indexes. Nested loops would try every pair: about n²/2 checks, **O(n²)**.', duration: 8000 },
    { caption: 'Scan once instead. For 3, the partner it needs, its **complement**, is 10 − 3 = 7. The map `seen` is empty, so 7 is not there. Store 3 with its index 0.', duration: 10000 },
    { caption: '8 needs 2. Not in `seen`. Store 8 at index 1.', duration: 5500 },
    { caption: '4 needs 6. Not in `seen` either. Store 4 at index 2.', duration: 5500 },
    {
      caption: '6 needs 4, and `seen` has 4 at index 2. One O(1) lookup finds the partner: return **[2, 3]**.',
      checkpoint: {
        prompt: 'seen holds 3, 8 and 4. The scan reaches 6 at index 3. What happens?',
        options: ['Store 6 and keep going', 'Return [2, 3]: 10 − 6 = 4 is in seen', 'Return [0, 3]'],
        answer: 1,
        explanation: 'The complement of 6 is 4, and 4 was stored at index 2. The lookup finds it at once, so the pair is indexes 2 and 3.',
      },
      duration: 8500,
    },
    { caption: 'Order matters: **check, then store**. If 6 were stored first, a target of 12 would pair 6 with itself. Checking first means `seen` holds only earlier numbers.', duration: 9500 },
    { caption: 'Here nested loops need 8 pair checks; the map needs 4 steps. In general it is **O(n)** time instead of O(n²), paid for with O(n) extra space: memory traded for speed.', duration: 9500 },
    { caption: 'Interview answer: scan once with a map from value to index. For each x, look up target − x; if it is there, return both indexes, otherwise store x. O(n) time, O(n) space.', duration: 9000 },
  ],
  Scene,
});
