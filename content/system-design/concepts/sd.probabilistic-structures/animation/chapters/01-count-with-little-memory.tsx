'use client';
import { Box, Cells, Counter, Label, Matrix, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   data ink · the row or cell being read now accent · the running maximum info
 *   a correct estimate success · an overestimate warning · exact-set memory danger
 * Hashes, bucket values and hash columns are illustrative.
 * HLL: leading zeros 0,1,2,0,3 -> max 3 -> about 2^3 = 8 (true 4).
 * Count-min (python3): stream A,A,A,B,B,C with columns A[1,4,2] B[3,4,0] C[1,2,5]
 *   -> rows [0,4,0,2,0,0] [0,0,1,0,5,0] [2,0,3,0,0,1]; A -> min(4,5,3)=3; D[1,4,0] -> min(4,5,2)=2 (true 0).
 */

const HLL_ROWS = [
  ['u1', '10110010', '0'],
  ['u2', '01101001', '1'],
  ['u3', '00101100', '2'],
  ['u1 again', '10110010', '0'],
  ['u4', '00010111', '3'],
];
const GRID = [
  [0, 4, 0, 2, 0, 0],
  [0, 0, 1, 0, 5, 0],
  [2, 0, 3, 0, 0, 1],
];
const EMPTY = GRID.map((r) => r.map(() => 0));
const MX = 220;
const MY = 250;
const CELL = 80;
const QUERY: Record<number, { key: string; cols: number[]; tone: Tone; result: string }> = {
  6: { key: 'A', cols: [1, 4, 2], tone: 'success', result: 'min(4, 5, 3) = 3: exactly right' },
  7: { key: 'D', cols: [1, 4, 0], tone: 'warning', result: 'min(4, 5, 2) = 2, but D was never seen' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const hll = s >= 1 && s <= 4;
  const rows = c.pick({ 1: 3, 2: 4, 3: 5 });
  const maxRun = c.pick({ 1: 2, 3: 3 });
  const cms = s >= 5 && s <= 7;
  const q = QUERY[s];

  return (
    <>
      <SceneTitle sub="close answers from tiny, fixed memory">HyperLogLog and count-min sketch</SceneTitle>

      {/* step 0: the exact way */}
      <Label x={500} y={200} size="sm" tone="muted" show={s === 0}>
        how many unique visitors today?
      </Label>
      {s === 0 && ['u1', 'u2', 'u1', 'u3', 'u4'].map((u, i) => <Travel key={`v${i}`} path={[[80, 330], [330, 330]]} label={u} size="xs" tone="ink" absorb delay={i * 0.4} duration={0.8} />)}
      <Box x={540} y={330} w={400} h={110} label="exact set" sub="one entry per visitor, forever" tone="danger" fill="soft" show={s === 0} />
      <Label x={540} y={480} size="sm" tone="danger" wrap={600} show={s === 0} delay={1.4}>
        A billion visitors means a billion stored ids.
      </Label>

      {/* steps 1-4: HyperLogLog */}
      <Table x={60} y={170} columns={['visitor', 'hash', 'leading 0s']} colW={[170, 230, 170]} rowH={56} rows={HLL_ROWS.slice(0, hll ? rows : 0)} highlightRows={{ [rows - 1]: 'accent' }} show={hll} />
      <Box x={820} y={250} w={240} h={110} tone="info" fill="soft" tag="kept in memory" show={hll} />
      <Label x={820} y={225} size="sm" tone="info" show={hll}>
        longest run
      </Label>
      <Counter x={820} y={275} value={hll ? maxRun : 0} size="lg" tone="info" show={hll} />
      <Label x={820} y={360} size="xs" tone="muted" wrap={240} show={s === 2} delay={0.6}>
        same visitor, same hash: no change
      </Label>
      <Counter x={820} y={430} value={s >= 3 && s <= 4 ? 8 : 0} format={(v) => `≈ 2³ = ${Math.round(v)}`} size="md" tone="accent" show={s >= 3 && s <= 4} delay={0.8} />
      <Label x={820} y={480} size="xs" tone="muted" wrap={260} show={s === 3} delay={1.4}>
        a run of k zeros shows up about once per 2ᵏ values (truth here: 4)
      </Label>
      <Cells values={[3, 5, 2, 4, 6, 3, 2, 5, 4, 3, 7, 2, 4, 3, 5, 4]} x={60} y={640} cell={50} gap={6} indices={false} label="one longest run per bucket, then averaged" show={s === 4} stagger={0.03} />
      <Label x={820} y={520} size="sm" tone="success" wrap={280} show={s === 4} delay={1}>
        thousands of buckets: about 1% error in a few KB
      </Label>

      {/* steps 5-7: count-min sketch */}
      <Label x={MX} y={190} anchor="start" size="sm" mono tone="muted" show={cms}>
        stream: A A A B B C
      </Label>
      {['row 1', 'row 2', 'row 3'].map((r, i) => (
        <Label key={r} x={MX - 20} y={MY + i * CELL + CELL / 2} anchor="end" size="xs" tone="faint" show={cms}>
          {r}
        </Label>
      ))}
      <Matrix data={s >= 5 ? GRID : EMPTY} x={MX} y={MY} cell={CELL} highlight={q ? q.cols.map((col, r) => ({ r, c: col, tone: q.tone })) : []} show={cms} />
      <Label x={MX + 240} y={MY + 280} size="xs" tone="muted" wrap={480} show={s === 5} delay={0.6}>
        each event adds 1 to one counter per row; each row has its own hash
      </Label>
      {q && (
        <g key={`q${s}`}>
          <Box x={850} y={MY + 120} w={170} h={80} label={`count(${q.key})?`} mono labelSize="sm" tone={q.tone} fill="soft" />
          <Label x={500} y={600} size="md" tone={q.tone} wrap={820} delay={0.8}>
            {q.result}
          </Label>
        </g>
      )}
      <Label x={500} y={660} size="sm" tone="muted" wrap={820} show={s === 7} delay={1.6}>
        Shared counters only add counts: it can overcount, never undercount.
      </Label>

      <Table
        x={60}
        y={180}
        columns={['sketch', 'answers', 'error']}
        colW={[260, 300, 320]}
        rowH={72}
        rows={[
          ['Bloom filter', 'is it in the set?', 'false "maybe"'],
          ['HyperLogLog', 'how many distinct?', 'about ±1%'],
          ['count-min', 'how often?', 'too high, never low'],
        ]}
        show={s === 8}
      />
      <Label x={500} y={420} size="md" wrap={840} show={s === 9} delay={0.2}>
        HyperLogLog estimates distinct counts from the longest run of leading zeros in hashes. Count-min estimates frequencies as the minimum of a few hashed counters: it may overcount, never undercount.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Count with little memory',
  steps: [
    { caption: 'How many unique visitors did the site have today? The exact way keeps a set with every visitor id. Memory grows with every new visitor: a billion visitors means a billion stored ids.', duration: 11000 },
    { caption: '**HyperLogLog** keeps almost nothing. Hash each visitor id so its bits look random, count the zeros at the start, and remember only the **longest run** so far. After three visitors it is 2.', duration: 12000 },
    { caption: 'Visitor u1 comes back. Same id, same hash, 0 leading zeros: the longest run does not change. Duplicates are ignored for free, which is exactly what counting distinct visitors needs.', duration: 11000 },
    { caption: 'u4\'s hash starts with 3 zeros. A run of k zeros shows up about once in every 2ᵏ different values, so a run of 3 suggests about 2³ = 8 visitors. The truth is 4: one run is a rough guess.', duration: 12500 },
    { caption: 'So HyperLogLog splits hashes into thousands of buckets, keeps a longest run in each and averages them. That gives about **1% error in a few kilobytes**, however many visitors there are. Sketches from different servers merge by taking the larger value per bucket.', duration: 14000 },
    { caption: 'A different question: how often was each item seen? A **count-min sketch** is a small grid of counters: 3 rows, each with its own hash function. Each event adds 1 to one counter in every row. Here the stream is A, A, A, B, B, C.', duration: 13500 },
    { caption: 'To estimate count(A), find A\'s counter in each row: 4, 5 and 3. Other items share some of those counters, which only adds to them. So take the **minimum**: 3, which is right.', duration: 11500 },
    {
      caption: 'Now count(D), an item never seen. Its counters are 4, 5 and 2, all filled by other items. The minimum is 2, but the truth is 0. A count-min sketch can **overcount**, but it never undercounts.',
      duration: 12500,
      checkpoint: {
        prompt: 'D was never in the stream. Its counters in the three rows hold 4, 5 and 2. What does the sketch estimate?',
        options: ['0, because D was never seen', '2, the minimum of its counters', '11, the sum of its counters'],
        answer: 1,
        explanation: 'The sketch cannot tell whose counts filled a counter. It returns the minimum, 2: an overestimate caused by collisions. It can never be too low, because D\'s own events would add to all its counters.',
      },
    },
    { caption: 'The family: a Bloom filter answers "is it in the set?" with false maybes; HyperLogLog answers "how many distinct?" within about 1%; count-min answers "how often?" and can only overcount. Use them where close is good enough, not for billing.', duration: 13500 },
    { caption: 'The interview answer: HyperLogLog estimates distinct counts from the longest run of leading zeros in hashes, about 1% error in kilobytes. Count-min estimates frequencies as the minimum of a few hashed counters: it may overcount, never undercount.', duration: 12500 },
  ],
  Scene,
});
