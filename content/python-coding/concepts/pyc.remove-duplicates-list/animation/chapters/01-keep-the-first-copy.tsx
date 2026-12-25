'use client';
import { Box, Cells, CodeBlock, Label, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: items ink · current item accent · the match found in seen info · result success · lost order danger
 */

const CODE = 'def unique(items):\n    seen = set()\n    result = []\n    for x in items:\n        if x not in seen:\n            seen.add(x)\n            result.append(x)\n    return result';
const ITEMS = [3, 1, 3, 2, 1, 5];
const X = 60;
const IY = 505;
const SY = 670;
const RX = 560;
const CELL = 60;
/** Values kept so far (same content in seen and result). */
const KEPT: Record<number, number[]> = { 0: [], 1: [3], 2: [3, 1], 4: [3, 1, 2], 6: [3, 1, 2, 5] };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const running = c.during(1, 6);
  const i = s - 1;
  const x = ITEMS[i] ?? 0;
  const dup = s === 3 || s === 5;
  const trap = s === 8;
  const kept = c.pick(KEPT);
  const slot = kept.indexOf(x);
  const wait = running && !dup ? 1.5 : 0;
  const seenHl: Record<number, Tone> = running ? { [slot]: dup ? 'info' : 'accent' } : {};
  const resHl: Record<number, Tone> = s >= 7 ? { 0: 'success', 1: 'success', 2: 'success', 3: 'success' } : running && !dup ? { [slot]: 'success' } : {};
  const watch: [string, string | number][] = [['x', x], ['x not in seen', dup ? 'False' : 'True']];
  const from: [number, number] = [cellX(X, i), IY];

  return (
    <>
      <SceneTitle sub="one copy of each value, in the order of first appearance">Remove duplicates, keep the order</SceneTitle>
      <CodeBlock x={40} y={125} w={480} lineH={33} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [4, 5, 6, 7], 3: [4, 5], 4: [4, 5, 6, 7], 5: [4, 5], 6: [4, 5, 6, 7], 7: [8], 8: [] })} highlightTone={s === 7 ? 'success' : 'accent'} />
      <Table columns={['name', 'value']} colW={[230, 130]} rowH={46} x={560} y={140} rows={watch} rowKeys={['x', 'in']} highlightRows={{ 1: dup ? 'info' : 'success' }} show={running} />
      <Label key={`m${s}`} x={560} y={325} anchor="start" size="sm" tone={dup ? 'info' : 'success'} wrap={390} show={running} delay={dup ? 1.4 : 0.4}>
        {dup ? `${x} was seen before: skip it` : `${x} is new: add it to both`}
      </Label>

      <Cells values={ITEMS} x={X} y={IY} label="items" indices={false} highlight={running ? { [i]: 'accent' } : {}} dim={running ? ITEMS.map((_, k) => k).filter((k) => k < i) : []} />

      <Box x={X + 135} y={SY} w={286} h={76} dashed tone="faint" fill="none" show={s >= 1} />
      <Box x={RX + 135} y={SY} w={286} h={76} dashed tone="faint" fill="none" show={s >= 1} />
      <Cells values={kept} keys={kept} x={X + 5} y={SY} cell={CELL} label="seen (a set)" indices={false} highlight={seenHl} show={s >= 1} stagger={0} delay={wait} />
      <Cells values={kept} keys={kept} x={RX + 5} y={SY} cell={CELL} label="result (a list)" indices={false} highlight={resHl} show={s >= 1} stagger={0} delay={wait} />
      {running && <Travel key={`s${s}`} path={[from, [cellX(X + 5, slot, CELL), SY]]} label={String(x)} tone={dup ? 'info' : 'accent'} delay={0.5} duration={1} absorb />}
      {running && !dup && <Travel key={`r${s}`} path={[from, [cellX(RX + 5, slot, CELL), SY]]} label={String(x)} tone="success" delay={0.5} duration={1} absorb />}

      <Label x={560} y={160} anchor="start" size="sm" mono tone="success" weight={650} show={s >= 7}>{'unique → [3, 1, 2, 5]'}</Label>
      <Label x={560} y={230} anchor="start" size="sm" mono tone="danger" weight={650} show={trap} delay={0.4}>{'via set → [1, 2, 3, 5]'}</Label>
      <Label x={560} y={305} anchor="start" size="sm" tone="danger" wrap={390} show={trap} delay={0.8}>3 came first in the input, but the set lost that</Label>
      <Label x={560} y={230} anchor="start" size="sm" mono tone="success" show={s >= 9}>list(dict.fromkeys(items))</Label>
      <Label x={560} y={285} anchor="start" size="sm" tone="muted" wrap={390} show={s >= 9}>same result in one line</Label>
    </>
  );
}

export default defineChapter({
  title: 'Remove duplicates from a list and keep the order',
  steps: [
    { caption: 'Keep one copy of each value, in the order they **first appeared**. From this list we want `[3, 1, 2, 5]`.', duration: 7000 },
    { caption: 'Use two helpers. `seen` is a **set**: it answers "did I meet this before?" fast. `result` is a **list**: it remembers the order. 3 is new, so it goes into both.' },
    { caption: '1 is new. Into both.', duration: 4500 },
    {
      caption: '3 again. It is already in `seen`, so the `if` is false and nothing is added.',
      checkpoint: {
        prompt: 'seen holds 3 and 1. The next item is 3. What happens to result?',
        options: ['It becomes [3, 1, 3]', 'It stays [3, 1]', 'It becomes [1, 3]'],
        answer: 1,
        explanation: '3 not in seen is False, so lines 6 and 7 are skipped. The first copy keeps its place.',
      },
    },
    { caption: '2 is new. Into both.', duration: 4500 },
    { caption: '1 was seen before. Skip it.', duration: 4500 },
    { caption: '5 is new. Into both.', duration: 4500 },
    { caption: 'Return `result`: **[3, 1, 2, 5]**. Each value sits where it first appeared.', duration: 5500 },
    { caption: 'The trap: `list(set(items))` also removes the duplicates, but a set does not remember the order. Here it gives `[1, 2, 3, 5]`.', duration: 9000 },
    { caption: 'In the interview: one pass, **O(n)** time and space. Mention the short form too: a dictionary keeps its keys in the order they were added, so `list(dict.fromkeys(items))` works.' },
  ],
  Scene,
});
