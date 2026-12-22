'use client';
import { Arrow, Box, Cells, Label, Matrix, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   stream events ink · the event being processed accent · sketch counters ink
 *   an item's counters accent · a collision-inflated counter warning · heap entries info
 *   an evicted entry danger · the final answer success
 * The hash columns are illustrative; every counter and estimate below is computed from them.
 */

const STREAM = ['cat', 'dog', 'cat', 'sun', 'sun', 'sun', 'fox', 'owl'];
const COLS: Record<string, [number, number, number]> = { cat: [1, 3, 0], dog: [3, 0, 2], sun: [1, 4, 2], fox: [4, 1, 3], owl: [1, 0, 4] };
function sketchAfter(n: number): number[][] {
  const m = [0, 1, 2].map(() => [0, 0, 0, 0, 0]);
  STREAM.slice(0, n).forEach((e) => COLS[e]!.forEach((col, r) => (m[r]![col]! += 1)));
  return m;
}
const counters = (m: number[][], item: string) => COLS[item]!.map((col, r) => m[r]![col]!);

const SX = 60;
const SY = 200;
const SC = 74;
const MX = 170;
const MY = 330;
const MC = 76;
const evX = (i: number) => SX + i * (SC + 6) + SC / 2;
const cellC = (r: number, col: number): [number, number] => [MX + col * MC + MC / 2, MY + r * MC + MC / 2];
const HX = 830;
const ROOT_Y = 390;
const CHILD_Y = 530;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;
  const done = c.pick<number>({ 0: 0, 1: 1, 2: 4, 4: 5, 5: 8 });
  const cur = c.pick<number>({ 0: -1, 1: 0, 2: 3, 4: 4, 5: -1 });
  const m = sketchAfter(done);
  const item = s === 5 ? 'cat' : cur >= 0 ? STREAM[cur]! : 'cat';
  const mine = counters(m, item);
  const hl = s >= 1 && main ? COLS[item]!.map((col, r) => ({ r, c: col, tone: (s === 5 && r === 0 ? 'warning' : 'accent') as Tone })) : [];
  // heap positions per step (computed with the same stream): [item, count, slot]
  const heap = c.pick<[string, number, 'root' | 'child' | 'out'][]>({
    0: [],
    3: [['dog', 1, 'root'], ['cat', 2, 'child']],
    4: [['dog', 1, 'out'], ['cat', 2, 'root'], ['sun', 2, 'child']],
    5: [['cat', 2, 'root'], ['sun', 3, 'child']],
  });

  return (
    <>
      <SceneTitle sub="approximate counts in fixed memory, plus the k leaders">Top-k and heavy hitters</SceneTitle>

      <Cells x={SX} y={SY} cell={SC} values={STREAM} indices={false} label="stream of hashtag events" highlight={cur >= 0 ? { [cur]: 'accent' } : {}} dim={STREAM.map((_, i) => i).filter((i) => i < done && i !== cur)} show={main} />
      <Box x={500} y={450} w={600} h={160} dashed tone="danger" label="one exact counter per distinct hashtag" sub="cat 2 · dog 1 · sun 3 · ... hundreds of millions more" show={s === 0} delay={0.6} />

      {/* the sketch */}
      <Matrix x={MX} y={MY} cell={MC} data={m} highlight={hl} label="count-min sketch: 3 rows × 5 counters" show={main && s >= 1} />
      {['hash 1', 'hash 2', 'hash 3'].map((h, r) => (
        <Label key={h} x={MX - 60} y={MY + r * MC + MC / 2} size="xs" mono tone="muted" show={main && s >= 1}>
          {h}
        </Label>
      ))}
      {(s === 1 || s === 2 || s === 4) &&
        COLS[item]!.map((col, r) => <Travel key={`t${s}-${r}`} path={[[evX(cur), SY + SC / 2], cellC(r, col)]} label="+1" size="xs" tone="accent" absorb delay={0.3 + r * 0.2} duration={0.8} />)}
      <Label x={MX + 190} y={630} size="sm" mono tone={s === 5 ? 'success' : 'accent'} show={main && s >= 2} delay={s === 2 || s === 4 ? 1.4 : 0.4}>
        {`${item}: min(${mine.join(', ')}) = ${Math.min(...mine)}`}
      </Label>
      <Label x={MX + 190} y={675} size="xs" tone="warning" show={s === 5} delay={1}>
        6 = cat 2 + sun 3 + owl 1 sharing one counter
      </Label>

      {/* the heap */}
      <Label x={HX} y={300} size="sm" tone="info" show={main && s >= 3}>
        top-2 min-heap
      </Label>
      <Arrow from={[HX, ROOT_Y + 34]} to={[HX, CHILD_Y - 36]} tone="muted" head="none" show={main && s >= 3} />
      {heap.map(([name, n, slot]) => (
        <Box
          key={name}
          x={slot === 'out' ? HX + 60 : HX}
          y={slot === 'child' ? CHILD_Y : slot === 'out' ? 660 : ROOT_Y}
          w={190}
          h={70}
          label={`${name} ${n}`}
          mono
          sub={slot === 'root' ? 'smallest' : slot === 'out' ? 'evicted' : undefined}
          tone={slot === 'out' ? 'danger' : s === 5 ? 'success' : 'info'}
          fill="soft"
          dashed={slot === 'out'}
          show={main}
          delay={s === 4 ? 1.6 : 0}
        />
      ))}
      <Label x={HX} y={640} size="xs" tone="muted" wrap={300} show={s === 3} delay={0.8}>
        sun 1 is not bigger than dog 1: stays out
      </Label>

      <Table
        x={70}
        y={220}
        columns={['', 'exact counters', 'sketch + heap']}
        colW={[200, 330, 330]}
        rowH={64}
        rows={[
          ['memory', 'grows per item', 'fixed size'],
          ['answer', 'exact', 'may overcount'],
          ['how', 'shard, merge top-k', 'min of counters'],
        ]}
        highlightRows={{ 0: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={390} size="md" wrap={840} show={s === 7} delay={0.2}>
        A count-min sketch counts every item in fixed memory (estimate = smallest counter, never too low); a size-k min-heap keeps the leaders, replacing its smallest when a bigger estimate arrives.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Sketch plus heap',
  steps: [
    { caption: 'Find the top trending hashtags in a stream of billions of events. Items far more frequent than the rest are **heavy hitters**. Exact counting needs one counter per distinct hashtag, and there are hundreds of millions: memory keeps growing.', duration: 12500 },
    { caption: 'A **count-min sketch** is a small grid of counters (real ones are much wider). Each row has its own hash function that turns an item into a column. The event `cat` adds 1 to one counter in every row.', duration: 11500 },
    { caption: 'Three more events arrive: `dog`, `cat`, `sun`. To estimate a count, read the item\'s counter in every row and take the **minimum**. `sun` has been seen once, and its estimate is 1.', duration: 11500 },
    { caption: 'The sketch counts everything but cannot list the leaders. So keep a **min-heap** of size k (here 2): a structure whose smallest entry sits on top. Now `dog 1` is on top. `sun`\'s estimate 1 is not bigger, so it stays out.', duration: 13000 },
    {
      caption: '`sun` arrives again. Its estimate becomes 2, which beats the heap\'s smallest, `dog 1`. So `dog` is evicted and `sun` enters. One comparison with the top decides it.',
      duration: 12000,
      checkpoint: {
        prompt: 'The heap holds dog 1 (on top) and cat 2. sun\'s estimate rises to 2. What happens?',
        options: ['Nothing: sun was rejected before', 'sun replaces dog', 'sun replaces cat'],
        answer: 1,
        explanation: 'Compare with the smallest entry only. 2 is bigger than dog\'s 1, so dog is evicted. The sketch remembered sun\'s count even while it was outside the heap.',
      },
    },
    { caption: 'After the whole stream the heap holds `sun 3` and `cat 2`, the true top 2. Look at `cat`\'s counters: 6, 2, 2. The 6 is a **collision**: `sun` and `owl` share that counter. Collisions only add, so the minimum is the best estimate: never too low, sometimes too high.', duration: 15000 },
    { caption: 'The trade-off: exact counting (shard the counters across workers, merge their local top-k lists) is exact but memory grows with every new item. The sketch stays one fixed size and may overcount slightly, fine for "trending".', duration: 12500 },
    { caption: 'The interview answer: count every item in a count-min sketch, whose estimate is the smallest of its counters; keep a size-k min-heap of leaders and replace its smallest entry whenever a bigger estimate arrives.', duration: 11000 },
  ],
  Scene,
});
