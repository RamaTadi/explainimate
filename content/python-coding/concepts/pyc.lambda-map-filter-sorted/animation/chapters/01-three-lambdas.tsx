'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the filter test info · the sort key warning · the finished names success · dropped items and the mistake danger
 */

const CODE = 'kept = filter(lambda p: p[1] >= 8, items)\nordered = sorted(kept, key=lambda p: p[1])\nnames = list(map(lambda p: p[0].upper(), ordered))\nprint(names)';
const ITEMS: [string, number][] = [
  ['lamp', 25],
  ['pen', 2],
  ['bag', 30],
  ['mug', 8],
  ['cup', 5],
];
const KEPT = [0, 2, 3];
/** items index → column after sorting */
const SORTED = [3, 0, 2];
const W = 140;
const cx = (k: number) => 245 + k * 157;
const Y = { items: 385, kept: 485, ordered: 585, names: 685 };
const text = (k: number) => `${ITEMS[k]?.[0]} ${ITEMS[k]?.[1]}`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const trap = s === 7;
  const row = (name: string, y: number, show: boolean) => (
    <Label x={40} y={y} anchor="start" size="sm" mono tone="muted" show={show}>{name}</Label>
  );
  const itemTone = (k: number): Tone => (s === 1 && k === 0 ? 'info' : 'ink');

  return (
    <>
      <SceneTitle sub="price 8 or more, cheapest first, names in capitals">Three small lambdas</SceneTitle>
      <CodeBlock x={40} y={125} w={800} lineH={42} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [1], 3: [2], 5: [3], 6: [4], 7: [1], 8: [] })} highlightTone={trap ? 'danger' : 'accent'} />

      {row('items', Y.items, true)}
      {ITEMS.map((it, k) => (
        <Box key={it[0]} x={cx(k)} y={Y.items} w={W} h={62} mono labelSize="sm" label={text(k)} tone={itemTone(k)} opacity={s >= 2 && !KEPT.includes(k) ? 0.35 : 1} delay={s === 2 ? 0.4 + k * 0.5 : 0} />
      ))}

      <Label x={cx(0) - W / 2} y={470} anchor="start" size="sm" mono tone="info" show={s === 1} delay={0.6}>{'p = ("lamp", 25)'}</Label>
      <Label x={cx(0) - W / 2} y={520} anchor="start" size="sm" mono tone="info" show={s === 1} delay={1.2}>{'p[1] >= 8'}</Label>
      <Label x={cx(0) - W / 2} y={570} anchor="start" size="sm" mono tone="info" weight={650} show={s === 1} delay={1.8}>{'25 >= 8 is True'}</Label>

      {row('kept', Y.kept, s >= 2)}
      {ITEMS.map((it, k) => {
        const ok = KEPT.includes(k);
        return ok ? (
          <Box key={it[0]} x={cx(k)} y={Y.kept} w={W} h={62} mono labelSize="sm" label={text(k)} tone={s === 2 ? 'info' : 'ink'} show={s >= 2 && !trap} delay={s === 2 ? 1 + k * 0.5 : 0} />
        ) : (
          <Label key={it[0]} x={cx(k)} y={Y.kept} size="sm" mono tone="danger" show={s === 2} delay={1 + k * 0.5}>{`${it[1]} < 8`}</Label>
        );
      })}
      {s === 2 && KEPT.map((k) => <Travel key={k} path={[[cx(k), Y.items], [cx(k), Y.kept]]} label={text(k)} tone="info" delay={0.4 + k * 0.5} duration={0.6} absorb />)}

      {row('ordered', Y.ordered, s >= 3 && !trap)}
      {KEPT.map((k, n) => (
        <Label key={k} x={cx(k)} y={Y.ordered} size="sm" mono tone="warning" show={s === 3} delay={0.4 + n * 0.4}>{`key ${ITEMS[k]?.[1]}`}</Label>
      ))}
      {SORTED.map((k, col) => (
        <Box key={k} x={cx(col)} y={Y.ordered} w={W} h={62} mono labelSize="sm" label={text(k)} tone={s === 4 ? 'warning' : 'ink'} show={s >= 4 && !trap} delay={s === 4 ? 1.2 + col * 0.8 : 0} />
      ))}
      {s === 4 && SORTED.map((k, col) => <Travel key={k} path={[[cx(k), Y.kept], [cx(col), Y.ordered]]} label={text(k)} tone="warning" delay={0.4 + col * 0.8} duration={0.8} absorb />)}

      {row('names', Y.names, s >= 5 && !trap)}
      {SORTED.map((k, col) => (
        <Box key={k} x={cx(col)} y={Y.names} w={W} h={62} mono labelSize="sm" label={ITEMS[k]?.[0].toUpperCase()} tone="success" show={s >= 5 && !trap} delay={s === 5 ? 1.1 + col * 0.5 : 0} glow={s === 6} glowTone="success" />
      ))}
      {s === 5 && SORTED.map((k, col) => <Travel key={k} path={[[cx(col), Y.ordered], [cx(col), Y.names]]} label={ITEMS[k]?.[0]} tone="success" delay={0.4 + col * 0.5} duration={0.7} absorb />)}

      <Label x={cx(0) - W / 2} y={Y.kept} anchor="start" size="sm" mono show={trap}>sorted(kept) used up every item</Label>
      <Label x={cx(0) - W / 2} y={Y.ordered} anchor="start" size="sm" mono tone="danger" show={trap} delay={0.7}>list(kept) now gives []</Label>
      <Label x={cx(0) - W / 2} y={Y.names} anchor="start" size="sm" mono tone="success" show={trap} delay={1.4}>fix: kept = list(filter(...))</Label>
      <Label x={cx(3) - W / 2} y={Y.names} anchor="start" size="sm" tone="success" wrap={300} show={s >= 8}>keep, order, change</Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep, order, change: one lambda each',
  steps: [
    { caption: 'Each item is a pair: a name and a price. Keep the ones that cost **8 or more**, put the cheapest first, and return the names in capitals.' },
    { caption: 'A **lambda** is a small function without a name. This one takes a pair `p` and returns `p[1] >= 8`, where `p[1]` is the price. For the lamp it returns True.', duration: 10500 },
    { caption: '`filter` runs that test on every item and lets only the True ones through. Pen and cup are too cheap.', duration: 7500 },
    { caption: '`sorted` can\'t know what we want to sort by. The `key` lambda tells it: it gives each pair a **sort key**, here the price.' },
    {
      caption: 'The items are ordered by those keys, smallest first: 8, 25, 30. The **whole pairs** move, not just the prices.',
      duration: 8000,
      checkpoint: {
        prompt: 'The keys are 25 for lamp, 30 for bag and 8 for mug. What does `sorted` return?',
        options: ['[8, 25, 30]', 'mug, lamp, bag as (name, price) pairs', 'bag, lamp, mug by name'],
        answer: 1,
        explanation: 'The key only decides the order. The result still holds the original pairs.',
      },
    },
    { caption: '`map` changes every item. Its lambda takes the name, `p[0]`, and puts it in capitals. Three items in, three items out.', duration: 8000 },
    { caption: 'The output is **[\'MUG\', \'LAMP\', \'BAG\']**.', duration: 5000 },
    { caption: 'A trap: `filter` and `map` don\'t return a list. They hand out items **once**, when asked. After `sorted` has read `kept`, it is empty. Need it twice? Wrap it in `list`.', duration: 11000 },
    { caption: 'In the interview: `filter` **keeps**, `sorted` with a key **orders**, `map` **changes**. Then add that a list comprehension is often easier to read.' },
  ],
  Scene,
});
