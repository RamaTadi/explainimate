'use client';
import { BarChart, Cells, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const WORDS = ['the', 'cat', 'the', 'dog', 'the'];

function Scene() {
  const c = useLessonClock();
  const counting = c.during(0, 4);
  const seen = c.pick({ 0: 0, 1: 3, 2: 5 });
  const tally = (w: string) => WORDS.slice(0, seen).filter((x) => x === w).length;
  const wordHl: Record<number, Tone> = {};
  for (let i = 0; i < seen; i++) wordHl[i] = 'accent';
  const grouping = c.during(5, 7);
  const groups = c.pick<[string, string][]>({
    5: [['"a"', '["apple"]']],
    6: [
      ['"a"', '["apple", "avocado"]'],
      ['"b"', '["bean"]'],
    ],
    7: [
      ['"a"', '["apple", "avocado"]'],
      ['"b"', '["bean"]'],
      ['"z"', '[]'],
    ],
  });
  return (
    <>
      <SceneTitle sub="ready-made dicts for counting and grouping">Counter and defaultdict</SceneTitle>

      <Label x={500} y={170} size="md" mono weight={620} tone="accent" show={counting}>
        {c.pick({ 0: 'words = "the cat the dog the".split()', 1: 'counts = Counter(words)', 2: 'counts = Counter(words)', 3: 'counts["zebra"]' })}
      </Label>
      <Cells values={WORDS} x={205} y={270} cell={110} gap={8} indices={false} highlight={wordHl} show={counting} />
      <BarChart
        bars={[
          { label: 'the', value: tally('the'), tone: c.during(2, 2) ? 'accent' : undefined },
          { label: 'cat', value: tally('cat') },
          { label: 'dog', value: tally('dog') },
        ]}
        x={300}
        y={380}
        w={400}
        h={200}
        max={3}
        show={counting && c.at(1)}
      />
      <Label x={500} y={680} size="sm" mono tone="accent" show={c.during(2, 2)}>
        {"counts.most_common(1)  →  [('the', 3)]"}
      </Label>
      <Label x={500} y={680} size="md" mono weight={650} tone="success" show={c.during(4, 4)}>
        {'0   (no KeyError, nothing added)'}
      </Label>

      <Label x={500} y={170} size="md" mono weight={620} tone="accent" show={grouping}>
        {c.pick({ 5: 'groups = defaultdict(list)', 7: 'if groups["z"]: ...' })}
      </Label>
      <Label x={500} y={225} size="sm" mono tone="muted" show={c.during(5, 6)}>
        {'for w in ["apple", "bean", "avocado"]:  groups[w[0]].append(w)'}
      </Label>
      <Table
        columns={['key', 'value']}
        rows={groups}
        rowKeys={groups.map((g) => g[0])}
        x={230}
        y={280}
        colW={[160, 380]}
        rowH={64}
        highlightRows={c.during(5, 5) ? { 0: 'accent' } : c.during(7, 7) ? { 2: 'danger' } : {}}
        label="groups"
        show={grouping}
      />
      <Label x={500} y={560} size="sm" weight={620} tone="accent" wrap={860} show={c.during(5, 5)}>
        {'"a" missing → call list() → store [] → return it → append'}
      </Label>
      <Label x={500} y={560} size="sm" weight={620} tone="danger" wrap={860} show={c.during(7, 7)}>
        just reading a missing key created it
      </Label>
      <Label x={500} y={610} size="sm" mono tone="success" show={c.during(7, 7)}>
        {'test with  "z" in groups  or  groups.get("z")'}
      </Label>

      <Table
        columns={['job', 'tool']}
        rows={[
          ['count items', 'Counter(items)'],
          ['top n', 'counts.most_common(n)'],
          ['group into lists', 'defaultdict(list)'],
          ['sum per key', 'defaultdict(int)'],
        ]}
        x={110}
        y={200}
        colW={[360, 420]}
        rowH={68}
        show={c.at(8)}
      />
    </>
  );
}

export default defineChapter({
  title: 'Tally and group',
  steps: [
    { caption: 'Counting words by hand means `counts[w] = counts.get(w, 0) + 1` in a loop. The `collections` module has ready-made dicts that do this work for you.' },
    { caption: '`Counter(words)` walks the words and tallies each one. After three words, "the" has 2 and "cat" has 1.' },
    { caption: 'After all five: the 3, cat 1, dog 1. A **Counter** is a dict whose values are counts, and `most_common(1)` returns the biggest: `[(\'the\', 3)]`.', duration: 7500 },
    {
      caption: 'Now ask for a word that never appeared: `counts["zebra"]`.',
      checkpoint: {
        prompt: 'What does counts["zebra"] give?',
        options: ['KeyError', '0', 'None'],
        answer: 1,
        explanation: 'A Counter treats a missing item as a count of 0. Reading it does not add it.',
      },
    },
    { caption: 'It returns **0**: a missing item has a count of zero. No `KeyError`, and nothing is added to the Counter.' },
    { caption: '`defaultdict(list)` fills in missing keys. `list` is its **factory**: something Python calls to make a fresh `[]`. On the first "apple", key "a" is missing, so it creates `[]`, stores it, returns it, and `.append` works.', duration: 9500 },
    { caption: '"bean" creates the "b" list the same way; "avocado" finds the "a" list already there. Grouping with no "is the key there yet?" check.' },
    { caption: 'The gotcha: on a defaultdict, even **reading** a missing key creates it. `if groups["z"]:` quietly adds `"z": []`. Use `"z" in groups` or `.get` to test, which never create anything.', duration: 8500 },
    { caption: 'Counting: `Counter`. Building lists or sums per key: `defaultdict(list)` or `defaultdict(int)`.' },
  ],
  Scene,
});
