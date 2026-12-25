'use client';
import { Box, CodeBlock, Label, Meter, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: arriving item accent · the random draw info · the kept item success · the mistake danger
 */

const CODE = 'def pick_one(stream):\n    kept = None\n    for i, item in enumerate(stream, 1):\n        if random.randrange(i) == 0:\n            kept = item\n    return kept';
const ITEMS = ['red', 'blue', 'green', 'gold'];
const DRAWS = [0, 1, 0, 2];
const KEPT = ['None', 'red', 'red', 'green', 'green'];
const itemX = (k: number) => 115 + k * 155;
const IY = 480;
const KX = 850;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const running = c.during(1, 4);
  const n = Math.min(s, 4);
  const draw = DRAWS[n - 1] ?? 0;
  const item = ITEMS[n - 1] ?? '';
  const hit = running && draw === 0;
  const kept = KEPT[running ? n - 1 : n] ?? '';
  const proof = s === 6;
  const box: [string, Tone] = s === 5 ? ['green', 'success'] : [kept, 'ink'];

  return (
    <>
      <SceneTitle sub="keep one item, and give every item the same chance">One random item from a stream</SceneTitle>
      <CodeBlock x={40} y={125} w={640} lineH={38} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 4, 5], 2: [3, 4], 3: [3, 4, 5], 4: [3, 4], 5: [6], 6: [] })} />

      <Label x={710} y={165} anchor="start" size="sm" mono tone="accent" show={running}>{`i = ${n}`}</Label>
      <Label key={`from${s}`} x={710} y={215} anchor="start" size="sm" tone="muted" show={running} delay={0.5}>{`draw from ${Array.from({ length: n }, (_, k) => k).join(', ')}`}</Label>
      <Label key={`got${s}`} x={710} y={270} anchor="start" size="md" mono weight={650} tone={hit ? 'success' : 'info'} show={running} delay={1}>{`got ${draw}`}</Label>
      <Label key={`so${s}`} x={710} y={325} anchor="start" size="sm" tone={hit ? 'success' : 'muted'} show={running} delay={1.3}>{hit ? `0: keep ${item}` : `not 0: skip ${item}`}</Label>
      <Label x={710} y={225} anchor="start" size="sm" tone="muted" wrap={260} show={s === 0}>How many items will come? Nobody knows.</Label>
      <Label x={710} y={225} anchor="start" size="sm" tone="success" wrap={260} show={s >= 7}>one pass, one item in memory</Label>
      <Label x={710} y={325} anchor="start" size="sm" tone="danger" wrap={260} show={s >= 7} delay={0.4}>random.choice needs the whole list first</Label>

      <Label x={40} y={418} anchor="start" size="sm" mono tone="muted">stream</Label>
      {ITEMS.map((v, k) => (
        <Box key={v} x={itemX(k)} y={IY} w={130} h={70} mono label={v} from="left" show={s > k} tone={running && k === n - 1 ? 'accent' : proof && k === 2 ? 'success' : 'ink'} />
      ))}
      <Label x={itemX(0) - 50} y={IY} anchor="start" size="md" tone="faint" show={s === 0}>? ? ?</Label>

      <Label x={KX} y={418} size="sm" mono tone="muted">kept</Label>
      <Box x={KX} y={IY} w={190} h={84} mono label={box[0]} tone={box[1]} glow={s === 5} glowTone="success" />
      {hit && <Box key={`k${s}`} x={KX} y={IY} w={190} h={84} mono label={item} tone="success" delay={2.5} />}
      {hit && <Travel key={`t${s}`} path={[[itemX(n - 1), IY + 30], [itemX(n - 1), IY + 62], [KX, IY + 62], [KX, IY + 20]]} label={item} tone="success" delay={1.6} duration={1.1} absorb />}

      <Label x={40} y={585} anchor="start" size="sm" tone="muted" show={s >= 1 && !proof}>chance of being the kept item so far</Label>
      {ITEMS.map((v, k) => (
        <Meter key={v} x={itemX(k) - 60} y={620} w={120} value={1 / n} tone="info" delay={running ? 1.3 : 0} show={s > k && !proof} />
      ))}
      {ITEMS.map((v, k) => (
        <Label key={`${v}${n}`} x={itemX(k)} y={668} size="sm" mono tone="info" show={s > k && !proof} delay={running ? 1.3 : 0}>{n === 1 ? '1' : `1/${n}`}</Label>
      ))}

      <Label x={40} y={585} anchor="start" size="sm" tone="success" show={proof}>chance that green is kept at the end</Label>
      <Label x={135} y={645} size="md" mono show={proof} delay={0.4}>1/3</Label>
      <Label x={135} y={695} size="sm" tone="muted" show={proof} delay={0.4}>gets in</Label>
      <Label x={245} y={645} size="md" mono tone="muted" show={proof} delay={0.9}>×</Label>
      <Label x={370} y={645} size="md" mono show={proof} delay={0.9}>3/4</Label>
      <Label x={370} y={695} size="sm" tone="muted" show={proof} delay={0.9}>survives gold</Label>
      <Label x={500} y={645} size="md" mono tone="muted" show={proof} delay={1.4}>=</Label>
      <Label x={600} y={645} size="lg" mono tone="success" weight={650} show={proof} delay={1.4}>1/4</Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep the i-th item with chance 1/i',
  steps: [
    { caption: 'Items arrive one by one. This is a **stream**: we don\'t know its length and may not store it. Return one item, with the same chance for each.' },
    { caption: 'Item 1 is red. `random.randrange(1)` can only give 0, so red is always kept. There is nothing else to choose yet.' },
    { caption: 'Item 2 is blue. Draw 0 or 1. In this run we get 1, so red stays. Each of the two had a chance of **1/2**.' },
    { caption: 'Item 3 is green. Draw 0, 1 or 2. We get 0, so green **replaces** red. The chance was 1 in 3.' },
    {
      caption: 'Item 4 is gold. The draw is 2, so green stays. All four items now have the same chance, **1/4**.',
      checkpoint: {
        prompt: 'Gold is item 4. With what chance should it replace the kept item?',
        options: ['1/2', '1/3', '1/4'],
        answer: 2,
        explanation: 'With four items seen, a fair choice gives each one 1/4. So the newest item must get in with chance 1/4.',
      },
    },
    { caption: 'The stream ends, and the function returns **green**. Another run can return another item.', duration: 6000 },
    { caption: 'Why is that fair to green? It got in with chance 1/3. Then gold failed to replace it with chance 3/4. Multiply: 1/3 × 3/4 = **1/4**, the same as gold.', duration: 11000 },
    { caption: 'In the interview: keep the i-th item with chance **1/i**. One pass, and only one item in memory. The name for this is **reservoir sampling**.' },
  ],
  Scene,
});
