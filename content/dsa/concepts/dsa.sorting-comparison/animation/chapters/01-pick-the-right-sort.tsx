'use client';
import { Arrow, BarChart, Label, Place, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   insertion sort            info
 *   merge sort                accent
 *   quick sort                warning
 *   order kept (stable)       success
 *   order flipped (unstable)  danger
 */

const SORTS = ['bubble', 'selection', 'insertion', 'merge', 'quick'];
const TIME = [
  ['O(n)', 'O(n²)', 'O(n²)'],
  ['O(n²)', 'O(n²)', 'O(n²)'],
  ['O(n)', 'O(n²)', 'O(n²)'],
  ['O(n log n)', 'O(n log n)', 'O(n log n)'],
  ['O(n log n)', 'O(n log n)', 'O(n²)'],
];
const SPACE = ['O(1)', 'O(1)', 'O(1)', 'O(n)', 'O(log n)'];
const STABLE = ['yes', 'no', 'yes', 'yes', 'no'];

/* ── stability demo: records already sorted by name, then sorted by grade ── */
type Rec = [string, string];
const RECS: Rec[] = [['Ana', 'B'], ['Ben', 'A'], ['Cy', 'B'], ['Dee', 'A']];
const stableSort = (r: Rec[]) => [...r].sort((x, y) => (x[1] < y[1] ? -1 : x[1] > y[1] ? 1 : 0)); // JS sort is stable
function selectionSort(r: Rec[]) {
  const a = [...r];
  for (let i = 0; i < a.length - 1; i++) {
    let m = i;
    for (let j = i + 1; j < a.length; j++) if (a[j]![1] < a[m]![1]) m = j;
    [a[i], a[m]] = [a[m]!, a[i]!];
  }
  return a;
}
const STABLE_OUT = stableSort(RECS); // Ben A, Dee A, Ana B, Cy B
const SEL_OUT = selectionSort(RECS); // Ben A, Dee A, Cy B, Ana B

/* ── the race: comparison counts on the same inputs, computed here ── */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
const N = 200;
function shuffled() {
  const r = rng(7);
  const a = Array.from({ length: N }, (_, k) => k);
  for (let k = N - 1; k > 0; k--) {
    const m = Math.floor(r() * (k + 1));
    [a[k], a[m]] = [a[m]!, a[k]!];
  }
  return a;
}
function nearlySorted() {
  const r = rng(11);
  const a = Array.from({ length: N }, (_, k) => k);
  for (let t = 0; t < 10; t++) {
    const k = Math.floor(r() * (N - 1));
    [a[k], a[k + 1]] = [a[k + 1]!, a[k]!];
  }
  return a;
}
function insertionCount(input: number[]) {
  const a = [...input];
  let c = 0;
  for (let i = 1; i < a.length; i++) {
    const key = a[i]!;
    let j = i - 1;
    while (j >= 0) {
      c++;
      if (a[j]! <= key) break;
      a[j + 1] = a[j]!;
      j--;
    }
    a[j + 1] = key;
  }
  return c;
}
function mergeCount(input: number[]) {
  let c = 0;
  const go = (a: number[]): number[] => {
    if (a.length <= 1) return a;
    const mid = a.length >> 1;
    const l = go(a.slice(0, mid));
    const r = go(a.slice(mid));
    const out: number[] = [];
    let i = 0;
    let j = 0;
    while (i < l.length && j < r.length) {
      c++;
      if (l[i]! <= r[j]!) out.push(l[i++]!);
      else out.push(r[j++]!);
    }
    return out.concat(l.slice(i), r.slice(j));
  };
  go(input);
  return c;
}
function quickCount(input: number[]) {
  const a = [...input];
  const r = rng(3);
  let c = 0;
  const go = (lo: number, hi: number) => {
    if (lo >= hi) return;
    const p = lo + Math.floor(r() * (hi - lo + 1)); // random pivot
    [a[p], a[hi]] = [a[hi]!, a[p]!];
    const pivot = a[hi]!;
    let i = lo;
    for (let j = lo; j < hi; j++) {
      c++;
      if (a[j]! < pivot) {
        [a[i], a[j]] = [a[j]!, a[i]!];
        i++;
      }
    }
    [a[i], a[hi]] = [a[hi]!, a[i]!];
    go(lo, i - 1);
    go(i + 1, hi);
  };
  go(0, a.length - 1);
  return c;
}
const RACE = [shuffled(), nearlySorted()].map((inp) => [insertionCount(inp), mergeCount(inp), quickCount(inp)]);
// shuffled: about 10,000 / 1,300 / 1,400 · nearly sorted: about 200 / 740 / 1,480

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const showTable = s <= 2 || s >= 5 && s !== 6 && s !== 7;
  const rows = SORTS.map((name, k) => [
    name,
    ...(s >= 1 ? TIME[k]! : ['', '', '']),
    s >= 2 ? SPACE[k]! : '',
    s >= 5 ? STABLE[k]! : '',
  ]);
  const hlCols = c.pick<Record<number, 'accent'>>({ 0: {}, 1: { 1: 'accent', 2: 'accent', 3: 'accent' }, 2: { 4: 'accent' }, 5: { 5: 'accent' }, 8: {} });
  const race = s === 7 ? 1 : 0;
  const recTable = (recs: Rec[]) => recs.map(([n, g]) => [n, g]);
  const bIdx = (recs: Rec[]) => Object.fromEntries(recs.map((r, k) => [k, r[1] === 'B' ? 'muted' : undefined]).filter((e) => e[1])) as Record<number, 'muted'>;

  return (
    <>
      <SceneTitle sub="time, extra space, stability and the shape of the input">Comparing sorts</SceneTitle>

      <Table
        show={showTable}
        x={30}
        y={150}
        colW={[170, 170, 170, 170, 150, 110]}
        rowH={52}
        columns={['sort', 'best', 'average', 'worst', 'extra space', 'stable']}
        rows={rows}
        highlightCols={hlCols}
        highlightRows={s >= 8 ? { 2: 'info', 3: 'accent', 4: 'warning' } : {}}
      />

      {/* stability demo */}
      <Place show={s === 3 || s === 4}>
        <Table x={50} y={200} colW={[130, 110]} rowH={50} columns={['name', 'grade']} rows={recTable(RECS)} label="sorted by name" highlightRows={bIdx(RECS)} />
        <Arrow from={[300, 320]} to={[360, 320]} tone="muted" label="by grade" labelOffset={28} />
        <Table x={375} y={200} colW={[130, 110]} rowH={50} columns={['name', 'grade']} rows={recTable(STABLE_OUT)} label="stable sort" highlightRows={{ 2: 'success', 3: 'success' }} />
        <Label x={495} y={500} size="sm" tone="success" weight={620}>Ana still before Cy</Label>
        <Place show={s === 4}>
          <Table x={700} y={200} colW={[130, 110]} rowH={50} columns={['name', 'grade']} rows={recTable(SEL_OUT)} label="selection sort" highlightRows={{ 2: 'danger', 3: 'danger' }} />
          <Label x={820} y={500} size="sm" tone="danger" weight={620}>Cy jumped ahead of Ana</Label>
        </Place>
        <Label x={500} y={600} size="sm" tone="ink" wrap={880}>stable = items with equal keys keep the order they came in</Label>
      </Place>

      {/* the race */}
      <Place show={s === 6 || s === 7}>
        <Label x={500} y={170} size="sm" tone="ink" weight={620}>{race === 0 ? '200 shuffled numbers: comparisons made' : '200 nearly sorted numbers: comparisons made'}</Label>
        <BarChart
          key={race}
          x={200}
          y={250}
          w={600}
          h={330}
          format={(v) => v.toLocaleString('en-US')}
          bars={[
            { label: 'insertion', value: RACE[race]![0]!, tone: 'info' },
            { label: 'merge', value: RACE[race]![1]!, tone: 'accent' },
            { label: 'quick', value: RACE[race]![2]!, tone: 'warning' },
          ]}
        />
        <Label x={500} y={665} size="sm" tone={race === 0 ? 'muted' : 'info'} weight={620}>
          {race === 0 ? 'O(n²) vs O(n log n): insertion sort falls far behind' : 'each value moves only a little: insertion sort wins'}
        </Label>
      </Place>

      <Place show={s >= 8}>
        <Label x={60} y={530} size="sm" tone="info" anchor="start">small or nearly sorted → insertion sort</Label>
        <Label x={60} y={580} size="sm" tone="accent" anchor="start">need stable or guaranteed O(n log n), memory to spare → merge sort</Label>
        <Label x={60} y={630} size="sm" tone="warning" anchor="start">general in-memory, little memory → quick sort, random pivot</Label>
        <Label x={60} y={690} size="sm" tone="muted" anchor="start" show={s === 9}>library sorts mix these: e.g. merge sort + insertion sort on short runs</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Pick the right sort',
  steps: [
    { caption: 'Every sort gives the same sorted output. Choosing one is about **trade-offs**: how fast, how much extra memory, whether equal items keep their order, and what the input looks like.', duration: 9500 },
    { caption: 'Time first. Bubble, selection and insertion sort are **O(n²)** on average. Merge sort is **O(n log n)** in every case. Quick sort is O(n log n) on average but **O(n²)** in its worst case.', duration: 11000 },
    { caption: '**Extra space**: the simple sorts and quick sort work **in place**, rearranging the array itself; quick sort only needs its recursion, about O(log n). Merge sort needs an **O(n)** buffer to merge into.', duration: 11000 },
    { caption: 'Now **stability**. These records are already sorted by name. Sort them by grade with a **stable** sort: Ben and Dee get A, then Ana and Cy get B, and inside each grade the names stay in name order.', duration: 11500 },
    {
      caption: 'Selection sort gives Ben, Dee, **Cy, Ana**. Its long-distance swap jumped Cy ahead of Ana, so it is **not stable**. Stability matters whenever you sort by one key and then by another.',
      duration: 11000,
      checkpoint: {
        prompt: 'Selection sort sorts the same records by grade. Do Ana and Cy (both B) stay in name order?',
        options: ['Yes, sorting never reorders equal grades', 'No, Cy ends up before Ana'],
        answer: 1,
        explanation: 'Pass 2 swaps Dee (A) with Ana, sending Ana to the end, behind Cy. Equal keys were reordered, so selection sort is unstable.',
      },
    },
    { caption: 'So the table gets a **stable** column: bubble, insertion and merge sort are stable; selection and quick sort are not, because their swaps can jump over equal values.', duration: 9500 },
    { caption: 'Big-O hides the shape of the data, so race them. On **200 shuffled numbers**, insertion sort makes about 10,000 comparisons, while merge and quick sort make about 1,300 and 1,400.', duration: 10500 },
    { caption: 'On **200 nearly sorted numbers** (a few neighbours swapped), insertion sort needs only about 200 comparisons and beats both, because each value moves just a little. Merge and quick sort do roughly the same work as before.', duration: 11500 },
    { caption: 'Rules of thumb: small or nearly sorted data, **insertion sort**. Need stability or a guaranteed O(n log n), and can spare memory: **merge sort**. General in-memory sorting with little memory: **quick sort** with a random pivot.', duration: 11500 },
    { caption: 'Interview answer: merge sort is O(n log n) always and stable but needs O(n) extra space; quick sort is O(n log n) on average and in place, but O(n²) worst case and unstable. Stable means equal keys keep their order. For nearly sorted data, insertion sort is close to O(n).', duration: 12500 },
  ],
  Scene,
});
