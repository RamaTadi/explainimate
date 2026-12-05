'use client';
import { Arrow, CodeBlock, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

interface Pair {
  clunky: string;
  pythonic: string;
  out: string;
  name: string;
}

const PAIRS: Pair[] = [
  {
    name: 'loop over the items',
    clunky: `for i in range(len(names)):
    print(names[i])`,
    pythonic: `for name in names:
    print(name)`,
    out: 'prints: Ann, Bo, Cy',
  },
  {
    name: 'enumerate: position and item',
    clunky: `for i in range(len(names)):
    print(i + 1, names[i])`,
    pythonic: `for i, name in enumerate(names, start=1):
    print(i, name)`,
    out: 'prints: 1 Ann, 2 Bo, 3 Cy',
  },
  {
    name: 'zip: two lists side by side',
    clunky: `for i in range(len(names)):
    print(names[i], scores[i])`,
    pythonic: `for name, score in zip(names, scores):
    print(name, score)`,
    out: 'prints: Ann 90, Bo 75, Cy 82',
  },
  {
    name: 'comprehension: build a list',
    clunky: `passed = []
for s in scores:
    if s >= 80:
        passed.append(s)`,
    pythonic: `passed = [s for s in scores if s >= 80]`,
    out: 'passed is [90, 82]',
  },
  {
    name: 'unpacking: swap two values',
    clunky: `tmp = a
a = b
b = tmp`,
    pythonic: `a, b = b, a`,
    out: 'a and b have swapped',
  },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  // which pair is on screen, and whether its Pythonic side is revealed
  const pi = c.pick({ 0: 0, 2: 1, 3: 2, 5: 3, 6: 4 });
  const showPy = s !== 0 && s !== 3;
  const pair = PAIRS[pi] ?? PAIRS[0]!;
  const code = s <= 6;
  const clunkyEnd = 200 + 44 + pair.clunky.split('\n').length * 42 + 24;
  const pyY = clunkyEnd + 70;
  const pyEnd = pyY + 44 + pair.pythonic.split('\n').length * 42 + 24;
  return (
    <>
      <SceneTitle sub="use Python's own tools to state your intent">Pythonic idioms</SceneTitle>
      <Label x={60} y={160} anchor="start" size="sm" mono tone="muted" show={code}>
        {"names = ['Ann', 'Bo', 'Cy']"}
      </Label>
      <Label x={540} y={160} anchor="start" size="sm" mono tone="muted" show={code}>
        {'scores = [90, 75, 82]'}
      </Label>
      <CodeBlock key={`c${pi}`} x={60} y={200} w={880} code={pair.clunky} title="un-Pythonic: bookkeeping by hand" highlightTone="danger" show={code} />
      <Arrow from={[500, clunkyEnd + 12]} to={[500, pyY - 12]} tone="muted" show={code && showPy} />
      <CodeBlock key={`p${pi}`} x={60} y={pyY} w={880} code={pair.pythonic} title={`Pythonic: ${pair.name}`} highlight={[1]} highlightTone="success" show={code && showPy} />
      <Label x={940} y={pyEnd + 40} anchor="end" size="sm" mono tone="success" show={code && showPy}>
        {pair.out}
      </Label>

      <Table
        x={80}
        y={170}
        colW={[440, 400]}
        columns={['instead of', 'write']}
        rows={[
          ['for i in range(len(xs))', 'for x in xs'],
          ['a counter you update', 'enumerate(xs)'],
          ['xs[i] and ys[i]', 'zip(xs, ys)'],
          ['empty list + append', 'a comprehension'],
          ['a temporary variable', 'a, b = b, a'],
        ]}
        highlightCols={{ 1: 'success' }}
        show={s >= 7}
      />
      <Label x={500} y={560} size="md" weight={620} tone="accent" show={s >= 7}>
        Pythonic means clear, not clever
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={820} show={s >= 7}>
        if a one-liner is hard to read, a plain loop is the Pythonic choice
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Say what you mean',
  steps: [
    { caption: 'A habit from other languages: loop over **positions** with `range(len(names))`, then look each item up with `names[i]`. It works, but you are managing an index by hand.' },
    { caption: 'In Python you can loop over the **items** directly. No index, no lookup, nothing to get wrong. Code that uses the language this way is called **Pythonic**.' },
    { caption: 'Need the position as well? `enumerate` hands you (position, item) pairs. `start=1` makes it count from 1, so there is no `i + 1` to remember.' },
    {
      caption: 'Now two lists that belong together: each name has a score at the same position. The index version has to look up both lists with the same `i`.',
      checkpoint: {
        prompt: 'Which built-in pairs up items from two lists by position, so you can loop over both together?',
        options: ['enumerate(names, scores)', 'zip(names, scores)', 'range(names, scores)', 'names + scores'],
        answer: 1,
        explanation: 'zip walks both lists together and gives (name, score) pairs: (Ann, 90), (Bo, 75), (Cy, 82).',
      },
    },
    { caption: '`zip` pairs the lists by position, and **unpacking** splits each pair into `name` and `score`. The loop header now says exactly what it does: for each name and its score.', duration: 8000 },
    { caption: 'Building a new list from an old one? Four lines of empty-list-and-`append` become one **comprehension** that reads: the scores that are 80 or more.' },
    { caption: 'Swapping two values needs no temporary variable: `a, b = b, a` builds the pair on the right first, then unpacks it into the names on the left.' },
    { caption: 'Each idiom removes bookkeeping you could get wrong. But **Pythonic means clear, not clever**: if a one-liner is hard to read, a plain loop is the better choice.', duration: 8000 },
  ],
  Scene,
});
