'use client';
import { Arrow, Box, Cells, Label, SceneTitle, cellX, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

interface Target {
  name: string;
  value: string;
  from: number[]; // indexes of source cells
  tone?: Tone;
}

interface Frame {
  code: string;
  source: string[];
  sourceLabel?: string;
  targets: Target[];
  filled: boolean;
  note?: string;
  noteTone?: Tone;
}

const FRAMES: Record<number, Frame> = {
  0: { code: 'x, y = (3, 4)', source: ['3', '4'], targets: [{ name: 'x', value: '3', from: [0] }, { name: 'y', value: '4', from: [1] }], filled: false, note: 'right side first: a tuple of two items' },
  1: { code: 'x, y = (3, 4)', source: ['3', '4'], targets: [{ name: 'x', value: '3', from: [0] }, { name: 'y', value: '4', from: [1] }], filled: true, note: 'items go to names by position', noteTone: 'success' },
  2: { code: 'p, q = [1, 2, 3]', source: ['1', '2', '3'], targets: [{ name: 'p', value: '1', from: [0], tone: 'danger' }, { name: 'q', value: '2', from: [1], tone: 'danger' }], filled: false, note: 'ValueError: too many values to unpack', noteTone: 'danger' },
  3: { code: 'a, b = 1, 2', source: ['1', '2'], targets: [{ name: 'a', value: '1', from: [0] }, { name: 'b', value: '2', from: [1] }], filled: true, note: 'other languages: temp = a; a = b; b = temp', noteTone: 'muted' },
  4: { code: 'a, b = b, a', source: ['b', 'a'], sourceLabel: 'right side', targets: [{ name: 'a', value: '1', from: [] }, { name: 'b', value: '2', from: [] }], filled: true },
  5: { code: 'a, b = b, a', source: ['2', '1'], sourceLabel: 'built first: (2, 1)', targets: [{ name: 'a', value: '2', from: [0], tone: 'success' }, { name: 'b', value: '1', from: [1], tone: 'success' }], filled: true, note: 'the right side is built from the OLD values, then the names are rebound', noteTone: 'success' },
  6: { code: 'first, *rest = [1, 2, 3, 4]', source: ['1', '2', '3', '4'], targets: [{ name: 'first', value: '1', from: [0] }, { name: '*rest', value: '[2, 3, 4]', from: [1, 2, 3], tone: 'accent' }], filled: true, note: 'the starred name scoops up every leftover item into a list', noteTone: 'accent' },
  7: { code: 'head, *middle, last = [1, 2, 3, 4, 5]', source: ['1', '2', '3', '4', '5'], targets: [{ name: 'head', value: '1', from: [0] }, { name: '*middle', value: '[2, 3, 4]', from: [1, 2, 3], tone: 'accent' }, { name: 'last', value: '5', from: [4] }], filled: true, note: 'only one star allowed; it always gets a list, maybe empty', noteTone: 'muted' },
  8: { code: 'for name, score in [("Ada", 90), ("Bo", 75)]:', source: ['"Ada"', '90'], sourceLabel: 'first pair', targets: [{ name: 'name', value: '"Ada"', from: [0] }, { name: 'score', value: '90', from: [1] }], filled: true, note: 'unpacking also works in a for-loop header', noteTone: 'muted' },
};

const GAP = 12;

function Scene() {
  const c = useLessonClock();
  const f = c.pick(FRAMES);
  const n = f.source.length;
  const CELL = f.source.some((v) => v.length > 3) ? 130 : 90;
  const sx = 500 - (n * (CELL + GAP) - GAP) / 2;
  const scx = (i: number) => cellX(sx, i, CELL, GAP);
  const t = f.targets.length;
  const tw = t === 3 ? 290 : 300;
  const tx = (i: number) => 500 + (i - (t - 1) / 2) * (tw + (t === 3 ? 18 : 30));
  return (
    <>
      <SceneTitle sub="items go to names by position">Unpacking</SceneTitle>
      <Label x={500} y={175} size="md" mono weight={620} tone="accent">
        {f.code}
      </Label>
      <Cells values={f.source} keys={f.source.map((v, i) => `${c.step}-${i}-${v}`)} x={sx} y={300} cell={CELL} gap={GAP} indices={false} label={f.sourceLabel} highlight={c.during(5, 5) ? { 0: 'success', 1: 'success' } : {}} />
      {f.targets.map((tg, i) => (
        <Box
          key={`${tg.name}${i}`}
          x={tx(i)}
          y={500}
          w={tw}
          h={80}
          mono
          labelSize="sm"
          label={f.filled ? `${tg.name} = ${tg.value}` : tg.name}
          tone={tg.tone ?? (f.filled ? 'success' : 'ink')}
          fill="soft"
        />
      ))}
      {f.targets.flatMap((tg, i) =>
        tg.from.map((si) => <Arrow key={`${c.step}a${i}-${si}`} from={[scx(si), 350]} to={[tx(i), 455]} trim={0} tone={tg.tone === 'danger' ? 'danger' : 'faint'} />),
      )}
      <Box x={scx(2)} y={300} w={CELL + 16} h={CELL + 16} tone="danger" fill="none" dashed show={c.during(2, 2)} />
      <Label x={500} y={630} size="sm" weight={620} tone={f.noteTone ?? 'muted'} wrap={880} show={!!f.note}>
        {f.note ?? ''}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Values slide into names',
  steps: [
    { caption: '`x, y = (3, 4)`. Python looks at the right side first and finds a sequence of two items.' },
    { caption: 'Then it hands the items out **by position**: the first to `x`, the second to `y`. This is **unpacking**. Any sequence works on the right: tuple, list, string, range.' },
    { caption: 'The counts must match. `p, q = [1, 2, 3]` has one item with nowhere to go, so Python raises `ValueError: too many values to unpack`. A record of the wrong shape fails loudly.' },
    { caption: 'A classic question: swap `a` and `b` without a temporary variable. Many languages need `temp = a; a = b; b = temp`.' },
    {
      caption: 'In Python you write `a, b = b, a`.',
      checkpoint: {
        prompt: 'a is 1 and b is 2. After a, b = b, a, what are a and b?',
        options: ['a = 2, b = 1', 'a = 2, b = 2', 'a = 1, b = 1'],
        answer: 0,
        explanation: 'The right side b, a is evaluated first into the tuple (2, 1) using the current values. Only then are a and b rebound, so nothing is overwritten before it is read.',
      },
    },
    { caption: 'It swaps safely because the **whole right side is built first**: `b, a` becomes the tuple `(2, 1)` from the old values. Only then are the names rebound, so neither value is lost.', duration: 8000 },
    { caption: 'A name with a **star** collects every leftover item into a list. `first, *rest = [1, 2, 3, 4]` gives `first = 1` and `rest = [2, 3, 4]`.' },
    { caption: 'The star can sit in the middle: `head, *middle, last`. Only one star is allowed, and the starred name always gets a list, even an empty one.' },
    { caption: 'Unpacking works in a `for` loop header too, so each pair splits into two names on every lap. That is exactly what `for i, item in enumerate(...)` does.' },
  ],
  Scene,
});
