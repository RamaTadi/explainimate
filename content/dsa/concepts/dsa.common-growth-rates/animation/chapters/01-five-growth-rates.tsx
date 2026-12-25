'use client';
import { Arrow, Box, Dim, Label, LineChart, Place, SceneTitle, Table, defineChapter, useLessonClock, type Series, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson (one per growth rate):
 *   O(1) success · O(log n) info · O(n) ink · O(n log n) warning · O(n²) danger
 *   the newest curve / the answer being revealed: glow in its own tone
 */

const XMAX = 40;
const YMAX = 40;

// Sample f from n = 1 to XMAX; stop where it leaves the chart (with an exact end point on the top edge).
function curve(f: (n: number) => number) {
  const pts: (readonly [number, number])[] = [];
  for (let n = 1; n <= XMAX + 1e-9; n += 0.25) {
    const y = f(n);
    if (y > YMAX) {
      let lo = n - 0.25;
      let hi = n;
      for (let k = 0; k < 30; k++) {
        const mid = (lo + hi) / 2;
        if (f(mid) > YMAX) hi = mid;
        else lo = mid;
      }
      pts.push([lo, YMAX]);
      break;
    }
    pts.push([n, y]);
  }
  return pts;
}

const RATES: { id: string; name: string; f: (n: number) => number; tone: Tone; what: string }[] = [
  { id: 'c', name: 'O(1)', f: () => 1, tone: 'success', what: 'read a[5]: one step, any n' },
  { id: 'l', name: 'O(log n)', f: (n) => Math.log2(n), tone: 'info', what: 'halve the range each step' },
  { id: 'n', name: 'O(n)', f: (n) => n, tone: 'ink', what: 'look at every item once' },
  { id: 'nl', name: 'O(n log n)', f: (n) => n * Math.log2(n), tone: 'warning', what: 'efficient sorting' },
  { id: 'q', name: 'O(n²)', f: (n) => n * n, tone: 'danger', what: 'compare every pair' },
];
// Steep curves leave through the top edge; their names are drawn above the chart instead.
const SERIES: Series[] = RATES.map((r) => ({ id: r.id, points: curve(r.f), tone: r.tone, label: r.id === 'nl' || r.id === 'q' ? undefined : r.name }));
const CH = { x: 80, y: 170, w: 420, h: 440 };
const topX = (id: string) => {
  const pts = SERIES.find((x) => x.id === id)?.points ?? [];
  const last = pts[pts.length - 1];
  return CH.x + ((last ? last[0] : 0) / XMAX) * CH.w;
};

// Step counts, computed: log2 and n·log2 rounded.
const ROWS = [
  ['O(1)', '1', '1', '1'],
  ['O(log n)', '3', '7', '10'],
  ['O(n)', '10', '100', '1,000'],
  ['O(n log n)', '33', '664', '9,966'],
  ['O(n²)', '100', '10,000', '1,000,000'],
] as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const shown = Math.min(s + 1, 5);
  const chart = s <= 4;
  const reveal = s >= 6;

  return (
    <>
      <SceneTitle sub="how fast the step count grows with n">Five growth rates</SceneTitle>

      <LineChart x={CH.x} y={CH.y} w={CH.w} h={CH.h} xDomain={[0, XMAX]} yDomain={[0, YMAX]} xLabel="n (input size)" show={chart} series={SERIES.slice(0, shown)} />
      <Label x={16} y={190} anchor="start" size="xs" tone="faint" show={chart}>steps</Label>
      <Label x={topX('nl') + 6} y={148} anchor="start" size="xs" mono weight={650} tone="warning" show={chart && shown >= 4} delay={1}>O(n log n)</Label>
      <Label x={topX('q') - 6} y={148} anchor="end" size="xs" mono weight={650} tone="danger" show={chart && shown >= 5} delay={1}>O(n²)</Label>

      {/* the growth-rate list with an example each */}
      {RATES.map((r, i) => (
        <Place key={r.id} show={chart && i < shown} from="left">
          <Dim when={i !== s} to={0.4}>
            <Box x={795} y={210 + i * 92} w={300} h={78} tone={r.tone} fill={i === s ? 'soft' : 'surface'} glow={i === s} glowTone={r.tone} />
            <Label x={665} y={192 + i * 92} anchor="start" size="sm" mono weight={650} tone={r.tone}>
              {r.name}
            </Label>
            <Label x={665} y={226 + i * 92} anchor="start" size="xs" tone="muted">
              {r.what}
            </Label>
          </Dim>
        </Place>
      ))}

      {/* the step-count table */}
      <Table
        x={140}
        y={200}
        colW={[190, 150, 170, 210]}
        rowH={58}
        show={s >= 5 && s <= 6}
        columns={['growth', 'n = 10', 'n = 100', 'n = 1,000']}
        rows={ROWS.map((r) => [r[0], r[1], r[2], reveal ? r[3] : '?'])}
        highlightRows={reveal ? { 1: 'info', 4: 'danger' } : {}}
        highlightCols={reveal ? { 3: 'accent' } : {}}
      />
      <Label x={500} y={600} size="sm" tone="info" weight={620} show={s === 6} delay={0.8}>
        log n: 2 to the 10th is 1,024, so about 10 halvings
      </Label>
      <Label x={500} y={650} size="sm" tone="danger" weight={620} show={s === 6} delay={1.4}>
        n²: a thousand times the work of n
      </Label>

      {/* ranking */}
      <Place show={s >= 7}>
        <Label x={500} y={230} size="sm" tone="muted">fastest</Label>
        {RATES.map((r, i) => (
          <Box key={r.id} x={500} y={290 + i * 78} w={360} h={60} label={r.name} mono labelSize="md" tone={r.tone} fill="soft" delay={0.2 + i * 0.25} />
        ))}
        <Label x={500} y={690} size="sm" tone="muted">slowest</Label>
        <Arrow from={[740, 270]} to={[740, 640]} tone="faint" delay={1.4} />
        <Label x={770} y={455} anchor="start" size="xs" tone="faint" delay={1.4}>
          more steps
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Five growth rates race',
  steps: [
    { caption: 'Five growth rates cover almost every answer. First, **O(1)**, constant time: reading `a[5]` from an array takes one step whether the list holds 10 items or a million. Its line stays flat.', duration: 9500 },
    { caption: '**O(log n)**, logarithmic: the algorithm halves what is left at each step, as binary search does on a sorted list. `log n` is how many halvings it takes to get from n down to 1, so the curve rises very slowly.', duration: 10500 },
    { caption: '**O(n)**, linear: look at every item once, like summing a list. Twice the items, twice the steps: a straight line.', duration: 7500 },
    { caption: '**O(n log n)**: about log n rounds of n work each. This is the cost of an efficient sort. It bends upward, but gently.', duration: 7500 },
    { caption: '**O(n²)**, quadratic: compare every item with every other item, usually two nested loops. It shoots off the top of the chart almost at once.', duration: 8000 },
    { caption: 'Now put numbers on them. At n = 10 and n = 100 the counts already spread out: n² is 10,000 when n is 100.', duration: 7500 },
    {
      caption: 'At **n = 1,000**: log n is only about **10**, while n² is a **million**. The gap between rates grows as n grows.',
      duration: 9000,
      checkpoint: {
        prompt: 'At n = 1,000, about how many steps does an O(log n) algorithm take?',
        options: ['About 10', 'About 100', 'About 500'],
        answer: 0,
        explanation: 'log n counts halvings: 1,000 → 500 → 250 → … → 1 takes about 10 steps, because 2 to the 10th is 1,024.',
      },
    },
    { caption: 'So the order, fastest to slowest, is **O(1) < O(log n) < O(n) < O(n log n) < O(n²)**. Rule of thumb: halving means log n, one pass means n, sorting means n log n, a loop inside a loop means n².', duration: 10000 },
    { caption: 'Interview answer: from fastest to slowest, O(1), O(log n), O(n), O(n log n), O(n²): array indexing, binary search, one pass, efficient sorting, all pairs. At n = 1,000 that is about 1, 10, 1,000, 10,000 and a million steps.', duration: 11000 },
  ],
  Scene,
});
