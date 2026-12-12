'use client';
import { Box, Brace, Cells, CodeBlock, Label, Place, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   first key (score)        accent
 *   second key (name)        info
 *   decided / sorted         success
 *   sorted runs (Timsort)    warning
 */

type Rec = [string, number];
const STUDENTS: Rec[] = [['Mia', 85], ['Leo', 92], ['Ava', 85], ['Zoe', 92], ['Sam', 78]];
const keyOf = (r: Rec) => `(${-r[1]}, '${r[0]}')`;
// The built-in sort with the tuple key (-score, name), computed here.
const SORTED = [...STUDENTS].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));

const KEY_CODE = `students.sort(key=lambda s: (-s[1], s[0]))`;
const CMP_CODE = `from functools import cmp_to_key

def cmp(a, b):
    if a[1] != b[1]:
        return b[1] - a[1]   # higher score first
    if a[0] < b[0]:
        return -1            # then name A to Z
    if a[0] > b[0]:
        return 1
    return 0

students.sort(key=cmp_to_key(cmp))`;

/* Timsort's idea, shown small (illustrative): find sorted runs, then merge them. */
const RUNS_IN = [1, 4, 7, 2, 3, 8, 5, 6];
const RUN_BOUNDS: [number, number][] = [];
{
  let start = 0;
  for (let k = 1; k <= RUNS_IN.length; k++) {
    if (k === RUNS_IN.length || RUNS_IN[k]! < RUNS_IN[k - 1]!) {
      RUN_BOUNDS.push([start, k - 1]);
      start = k;
    }
  }
}
const MERGED_1 = [...RUNS_IN.slice(0, 6)].sort((a, b) => a - b).concat(RUNS_IN.slice(6));
const MERGED_ALL = [...RUNS_IN].sort((a, b) => a - b);
const CX0 = 200;
const cx = (k: number) => CX0 + k * 78 + 36;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const recs = s >= 3 ? SORTED : STUDENTS;
  const showKey = s >= 1;
  const rows = recs.map((r) => (showKey ? [r[0], r[1], keyOf(r)] : [r[0], r[1], '']));
  const tieRows: Record<number, 'info' | 'success'> = {};
  if (s === 2) {
    rows.forEach((r, k) => {
      if (r[1] === 92) tieRows[k] = 'info';
    });
  }
  if (s === 3) {
    rows.forEach((_, k) => {
      tieRows[k] = 'success';
    });
  }
  const runsArr = s === 5 ? RUNS_IN : s === 6 ? MERGED_1 : MERGED_ALL;

  return (
    <>
      <SceneTitle sub="call the library sort; tell it what to compare">Built-in sort and comparators</SceneTitle>

      <Place show={s <= 3 || s >= 8}>
        <Table
          x={40}
          y={170}
          colW={[130, 120, 270]}
          rowH={52}
          columns={['name', 'score', showKey ? 'key = (-score, name)' : '']}
          rows={rows}
          rowKeys={recs.map((r) => r[0])}
          highlightRows={tieRows}
          highlightCols={s === 1 ? { 2: 'accent' } : {}}
        />
        <CodeBlock code={KEY_CODE} x={40} y={510} w={720} size="sm" highlight={s >= 1 && s <= 3 ? [1] : []} lineNumbers={false} />
      </Place>

      {/* comparing two tuple keys */}
      <Place show={s === 2}>
        <Box x={790} y={230} w={250} h={60} label="(-92, 'Leo')" mono labelSize="sm" tone="info" fill="soft" />
        <Label x={790} y={290} size="sm" tone="muted">vs</Label>
        <Box x={790} y={350} w={250} h={60} label="(-92, 'Zoe')" mono labelSize="sm" tone="info" fill="soft" />
        <Label x={790} y={420} size="sm" mono tone="accent" delay={0.6}>-92 = -92: tie</Label>
        <Label x={790} y={460} size="sm" mono tone="success" weight={620} delay={1.4}>{"'Leo' < 'Zoe'"}</Label>
      </Place>
      <Label x={790} y={300} size="sm" tone="success" weight={620} show={s === 3} wrap={300}>score first, then name breaks the tie</Label>

      {/* comparator */}
      <Place show={s === 4}>
        <CodeBlock code={CMP_CODE} x={160} y={150} w={680} size="xs" lineH={34} highlight={[4, 5, 6, 7]} focus />
        <Label x={500} y={620} size="sm" tone="ink" weight={620}>cmp(a, b) &lt; 0: a first · = 0: tie · &gt; 0: b first</Label>
        <Label x={500} y={665} size="sm" tone="muted">same order as the key version</Label>
      </Place>

      {/* what runs underneath */}
      <Place show={s >= 5 && s <= 7}>
        <Label x={500} y={190} size="sm" tone="ink" weight={620}>Python&apos;s built-in sort: Timsort (idea shown small)</Label>
        <Cells values={runsArr} keys={runsArr} x={CX0} y={320} highlight={Object.fromEntries(runsArr.map((_, k) => [k, s === 7 ? 'success' : 'warning']))} />
        <Place show={s === 5}>
          {RUN_BOUNDS.map(([a, b], k) => (
            <Brace key={k} x1={cx(a) - 34} x2={cx(b) + 34} y={385} label={`run ${k + 1}`} tone="warning" />
          ))}
        </Place>
        <Place show={s === 6}>
          <Brace x1={cx(0) - 34} x2={cx(5) + 34} y={385} label="runs 1 + 2 merged" tone="accent" />
          <Brace x1={cx(6) - 34} x2={cx(7) + 34} y={385} label="run 3" tone="warning" />
        </Place>
        <Label x={500} y={480} size="sm" tone="success" weight={620} show={s === 7}>stable · O(n log n) worst case · near O(n) if already sorted</Label>
        <Label x={500} y={620} size="sm" tone="muted" wrap={820} show={s >= 5}>find already-sorted runs · insertion sort for short stretches · merge runs like merge sort</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Sort by two keys',
  steps: [
    { caption: 'Five students with scores. Goal: **highest score first**, and when two scores tie, **name A to Z**. You do not write a sort for this: you call the **built-in sort** and tell it what to compare.', duration: 10000 },
    { caption: 'A **key function** turns each record into the value the sort compares. Here each student becomes the tuple `(-score, name)`: Mia becomes `(-85, \'Mia\')`. The minus sign turns "high score first" into normal ascending order.', duration: 12000 },
    { caption: 'Tuples compare item by item from the left. Leo and Zoe both start with -92, a tie, so the second item decides: `\'Leo\' < \'Zoe\'`. The second key is only looked at when the first one ties.', duration: 11000 },
    {
      caption: 'The sort orders the keys, and the records move with them: Leo, Zoe, then Ava, Mia, then Sam. Score decides first; name breaks ties.',
      duration: 9500,
      checkpoint: {
        prompt: 'Leo and Zoe both have the top score, 92. With key (-score, name), what are the first two rows?',
        options: ['Zoe, Leo', 'Leo, Zoe', 'Leo, Ava'],
        answer: 1,
        explanation: 'Both keys start with -92, which is the smallest first item, so they come first. The tie is broken by name, and "Leo" < "Zoe".',
      },
    },
    { caption: 'The other style is a **comparator**: `cmp(a, b)` returns a negative number if `a` goes first, zero for a tie, positive if `b` goes first. Java\'s Comparator works like this; Python takes one through `cmp_to_key`. Same order, more code, so prefer a key in Python.', duration: 13000 },
    { caption: 'What runs underneath? Python\'s sort is **Timsort**, a mix of merge sort and insertion sort. First it finds stretches that are already sorted, called **runs**. (Real runs are longer; this is the idea shown small.)', duration: 11500 },
    { caption: 'Then it **merges** runs, two at a time, exactly like merge sort\'s merge step. Short stretches are first sorted with insertion sort, which is fast on small data.', duration: 9500 },
    { caption: 'All runs merged: sorted. Timsort is **stable**, **O(n log n)** in the worst case, and close to **O(n)** on input that is already sorted, because the whole input is then one long run.', duration: 10500 },
    { caption: 'Interview answer: use the built-in sort with a key; `key=lambda s: (-s.score, s.name)` sorts by score descending, then name, because tuples compare left to right. A comparator returns negative, zero or positive. Python uses Timsort: stable and O(n log n).', duration: 12000 },
  ],
  Scene,
});
