'use client';
import { Cells, Label, SceneTitle, Table, cellX, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const ORIG = ['pear', 'fig', 'banana', 'kiwi'];
const ALPHA = ['banana', 'fig', 'kiwi', 'pear'];
const BYLEN = ['fig', 'pear', 'kiwi', 'banana'];
const BYLEN_REV = ['banana', 'pear', 'kiwi', 'fig'];
const X = 224;
const CELL = 130;
const GAP = 8;

function Scene() {
  const c = useLessonClock();
  const top = c.pick<string[]>({ 0: ORIG, 2: ALPHA, 5: ORIG });
  const bottom = c.pick<string[] | null>({ 0: null, 1: ALPHA, 2: null, 5: BYLEN, 6: BYLEN_REV, 7: null });
  const main = c.during(0, 6);
  const badges = c.during(5, 6);
  const topHl: Record<number, Tone> = c.during(2, 2) ? { 0: 'accent', 1: 'accent', 2: 'accent', 3: 'accent' } : {};
  return (
    <>
      <SceneTitle sub="new list or the same list, and what to sort by">Sorting</SceneTitle>
      <Label x={500} y={170} size="md" mono weight={620} tone="accent" show={main}>
        {c.pick({ 0: 'words = ["pear", "fig", "banana", "kiwi"]', 1: 'new = sorted(words)', 2: 'words.sort()', 3: 'x = words.sort()', 5: 'sorted(words, key=len)', 6: 'sorted(words, key=len, reverse=True)' })}
      </Label>
      <Cells values={top} keys={top} x={X} y={300} cell={CELL} gap={GAP} indices={false} highlight={topHl} label={c.during(2, 4) ? 'words (sorted in place)' : 'words'} show={main} />
      {badges &&
        top.map((w, i) => (
          <Label key={w} x={cellX(X, i, CELL, GAP)} y={400} size="sm" mono weight={650} tone="info">
            {`len ${w.length}`}
          </Label>
        ))}
      <Cells values={bottom ?? []} keys={bottom ?? []} x={X} y={530} cell={CELL} gap={GAP} indices={false} highlight={{ 0: 'success', 1: 'success', 2: 'success', 3: 'success' }} label={badges ? 'result: a new list, ordered by the key' : 'new (a second list)'} show={main && !!bottom} />
      {badges &&
        (bottom ?? []).map((w, i) => (
          <Label key={`b-${w}`} x={cellX(X, i, CELL, GAP)} y={630} size="sm" mono weight={650} tone="info">
            {String(w.length)}
          </Label>
        ))}
      <Label x={500} y={650} size="sm" tone="muted" show={c.during(1, 1)}>
        words is untouched
      </Label>
      <Label x={500} y={480} size="lg" mono weight={680} tone="danger" show={c.during(4, 4)}>
        {'x  →  None'}
      </Label>
      <Label x={500} y={560} size="sm" tone="danger" wrap={840} show={c.during(4, 4)}>
        .sort() changes the list and returns None
      </Label>
      <Label x={500} y={700} size="sm" tone="muted" wrap={840} show={c.during(5, 5)}>
        key computes a sort value per item; you still get the words back
      </Label>

      <Table
        columns={['you want', 'write']}
        rows={[
          ['a new sorted list', 'sorted(x)'],
          ['sort this list itself', 'x.sort()   → returns None'],
          ['sort by a computed value', 'key=len, key=str.lower'],
          ['records by a field', 'key=lambda p: p["age"]'],
          ['largest first', 'reverse=True'],
        ]}
        x={90}
        y={190}
        colW={[380, 440]}
        rowH={66}
        show={c.at(7)}
      />
    </>
  );
}

export default defineChapter({
  title: 'A new list or the same list',
  steps: [
    { caption: 'Start with `words = ["pear", "fig", "banana", "kiwi"]`. Python offers two ways to sort it.' },
    { caption: '`sorted(words)` builds a **new list** in alphabetical order and returns it. The original `words` is untouched. It works on anything you can loop over.' },
    { caption: '`words.sort()` rearranges the **same list in place**. Watch the original cards move. No second list is made.' },
    {
      caption: 'Someone writes `x = words.sort()`, expecting the sorted list in `x`.',
      checkpoint: {
        prompt: 'What is x?',
        options: ["['banana', 'fig', 'kiwi', 'pear']", 'None', 'The original unsorted list'],
        answer: 1,
        explanation: '.sort() changes the list in place and returns None, Python\'s usual signal for "I changed the object".',
      },
    },
    { caption: '`x` is `None`. `.sort()` changed the list and returned nothing useful. Write `words.sort()` on its own line, or use `sorted()` when you want a value back.', duration: 7500 },
    { caption: '`key=len` sorts by something else. Python calls `len` once per word to get a **sort value** (the blue badges), then orders the words by those values: fig, pear, kiwi, banana.', duration: 8500 },
    { caption: '`reverse=True` flips it: largest sort value first. Both `sorted()` and `.sort()` accept `key` and `reverse`.' },
    { caption: 'To sort records such as dicts by a field, pass a small function as the key: `lambda p: p["age"]` is a one-line function that returns the age. Keep the original? `sorted()`. Don\'t need it? `.sort()`.', duration: 9000 },
  ],
  Scene,
});
