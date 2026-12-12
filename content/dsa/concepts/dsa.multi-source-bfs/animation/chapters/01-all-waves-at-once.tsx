'use client';
import { Box, Counter, Highlight, Label, Queue, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   fresh oranges success · rotten oranges warning · empty cells faint
 *   items waiting in the queue info · the sources (minute 0) accent · problems danger
 */

const GRID = [
  [2, 1, 1, 1, 1],
  [1, 1, 0, 1, 1],
  [0, 1, 1, 1, 2],
];
// minute each cell rots (computed by the BFS); -1 = empty
const TIME = [
  [0, 1, 2, 3, 2],
  [1, 2, -1, 2, 1],
  [-1, 3, 2, 1, 0],
];
const GX = 60;
const GY = 200;
const CELL = 96;
const cx = (c: number) => GX + c * CELL + CELL / 2;
const cy = (r: number) => GY + r * CELL + CELL / 2;
const at = (r: number, c: number): Point => [cx(c), cy(r)];

// queue contents at the start of each minute, in BFS order
const FRONTIER: [number, number][][] = [
  [
    [0, 0],
    [2, 4],
  ],
  [
    [1, 0],
    [0, 1],
    [1, 4],
    [2, 3],
  ],
  [
    [1, 1],
    [0, 2],
    [0, 4],
    [1, 3],
    [2, 2],
  ],
  [
    [2, 1],
    [0, 3],
  ],
];
const FRESH_LEFT = [11, 7, 2, 0];

const QX = 40;
const QY = 650;
const SLOT = 92;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 8;
  // minute shown: -1 before the BFS starts
  const minute = c.pick<number>({ 0: -1, 2: 0, 3: 1, 4: 2, 5: 3 });
  const queue = minute >= 0 && s <= 5 ? FRONTIER[minute]! : [];

  return (
    <>
      <SceneTitle sub="every source starts in the queue at once">Multi-source BFS</SceneTitle>

      {!card && (
        <>
          {GRID.flatMap((row, r) =>
            row.map((v, cc) => {
              const t = TIME[r]![cc]!;
              const rotten = v !== 0 && t <= Math.max(minute, 0) && (t === 0 || minute >= t);
              const fresh = t === minute && t > 0;
              const tone: Tone = v === 0 ? 'faint' : rotten ? (t === 0 ? 'accent' : 'warning') : 'success';
              return (
                <Box
                  key={`${r}-${cc}`}
                  x={cx(cc)}
                  y={cy(r)}
                  w={CELL - 8}
                  h={CELL - 8}
                  radius={8}
                  label={v === 0 ? '0' : rotten ? '2' : '1'}
                  sub={rotten && minute >= 0 ? `min ${t}` : undefined}
                  mono
                  tone={tone}
                  fill={v === 0 ? 'none' : 'soft'}
                  glow={fresh}
                  glowTone="warning"
                  delay={fresh ? 1.1 : 0}
                />
              );
            }),
          )}

          {/* the slow way: one BFS per source */}
          <Highlight x={cx(0)} y={cy(0)} w={CELL + 6} h={CELL + 6} tone="danger" show={s === 1} />
          <Highlight x={cx(4)} y={cy(2)} w={CELL + 6} h={CELL + 6} tone="danger" show={s === 1} delay={0.5} />
          <Label x={60} y={560} anchor="start" size="sm" tone="danger" wrap={880} show={s === 1} delay={0.8}>
            one full BFS per rotten orange: k sources, k passes over the grid
          </Label>

          {/* the queue */}
          {s === 2 && FRONTIER[0]!.map(([r, cc], k) => <Travel key={`src${k}`} path={[at(r, cc), [QX + 8 + k * SLOT + SLOT / 2, QY]]} label={`${r},${cc}`} tone="accent" duration={1} delay={0.4 + k * 0.4} absorb />)}
          <Queue items={queue.map(([r, cc]) => ({ id: `${r}${cc}`, label: `${r},${cc}`, tone: (minute === 0 ? 'accent' : 'info') as Tone }))} x={QX} y={QY} slot={SLOT} capacity={6} label={minute >= 0 ? `queue: cells of minute ${minute}` : 'queue'} show={s >= 2 && s <= 5} />

          <Counter x={830} y={250} value={Math.max(minute, 0)} size="xl" tone="warning" label="minute" show={s >= 2 && s <= 7} />
          <Counter x={830} y={420} value={FRESH_LEFT[Math.max(minute, 0)] ?? 0} size="xl" tone="success" label="fresh left" show={s >= 2 && s <= 7} />

          <Label x={60} y={560} anchor="start" size="sm" tone="muted" wrap={880} show={s === 0} delay={0.5}>
            2 = rotten · 1 = fresh · 0 = empty · rot spreads up, down, left, right each minute
          </Label>
          <Label x={620} y={QY} anchor="start" size="sm" tone="accent" wrap={360} show={s === 2} delay={1.4}>
            both sources at minute 0
          </Label>
          <Label x={630} y={QY} anchor="start" size="sm" tone="warning" wrap={350} show={s === 5} delay={1.6}>
            the waves meet at (0, 3): minute 3 from either side
          </Label>
          <Label x={60} y={560} anchor="start" size="sm" tone="success" wrap={880} show={s === 6} delay={0.3}>
            queue empty, fresh left = 0: answer 3 minutes
          </Label>
          <Label x={60} y={620} anchor="start" size="sm" tone="danger" wrap={880} show={s === 6} delay={1.2}>
            a fresh orange walled off by empty cells never rots: return -1
          </Label>
          <Label x={60} y={560} anchor="start" size="sm" tone="ink" wrap={880} show={s === 7}>
            = one BFS from an imaginary start joined to every source
          </Label>
          <Label x={60} y={620} anchor="start" size="sm" tone="muted" wrap={880} show={s === 7} delay={0.8}>
            each cell queued once: O(rows x cols), however many sources
          </Label>
        </>
      )}

      {card && (
        <>
          <Label x={500} y={250} size="md" weight={650}>Multi-source BFS</Label>
          <Label x={500} y={320} size="sm" tone="accent" wrap={820}>queue every source at distance 0, then run normal BFS</Label>
          <Label x={500} y={380} size="sm" tone="warning" wrap={820}>waves grow together; each cell is reached first by its nearest source</Label>
          <Label x={500} y={440} size="sm" tone="success" wrap={820}>answer = time of the last cell · leftover fresh means -1</Label>
          <Label x={500} y={520} size="sm" tone="muted" wrap={820}>O(rows x cols) instead of one BFS per source</Label>
        </>
      )}
    </>
  );
}

export default defineChapter({
  title: 'All waves at once',
  steps: [
    { caption: '**Rotting oranges**: 2 is rotten, 1 is fresh, 0 is empty. Every minute, each rotten orange rots its fresh neighbours up, down, left and right. How many minutes until none are fresh?', duration: 10000 },
    { caption: 'The slow way runs one BFS per rotten orange and keeps the smallest time for each cell. With k rotten oranges, that is k full passes over the grid.', duration: 9000 },
    { caption: 'The trick: put **every** rotten orange in the queue before the loop starts, all at minute 0. Then run ordinary BFS. This is **multi-source BFS**.', duration: 9500 },
    { caption: 'Minute 1: popping the two sources rots their fresh neighbours, which join the queue with time 1. Two waves are now spreading at the same speed.', duration: 10000 },
    { caption: 'Minute 2: the minute-1 cells rot their fresh neighbours. Each orange is rotted, and so marked, the moment it is queued, so nothing is queued twice.', duration: 10000 },
    {
      caption: 'Minute 3: the waves meet. (0, 3) is reached at minute 3 whichever side gets there first, and (2, 1) rots too. Nothing fresh is left.',
      duration: 10500,
      checkpoint: {
        prompt: 'Cell (0, 3) is fresh. The left wave is at (0, 2) at minute 2, and the right wave is at (0, 4) and (1, 3) at minute 2. When does (0, 3) rot?',
        options: ['Minute 3', 'Minute 4', 'Minute 6, both waves add up'],
        answer: 0,
        explanation: 'It is one step from minute-2 cells on both sides, so it rots at minute 3. Whichever wave reaches it first marks it; the other then skips it.',
      },
    },
    { caption: 'The queue empties. The answer is the time of the last orange to rot: **3 minutes**. If any fresh orange were left, walled off by empty cells, the answer would be -1.', duration: 10000 },
    { caption: 'Why it works: it is ordinary BFS from an imaginary start joined to every source. The queue stays in time order, so each cell is reached first by its **nearest** source. Each cell is queued once: **O(rows x cols)**.', duration: 12000 },
    { caption: 'Interview answer: multi-source BFS seeds the queue with every source at distance 0, so one wave spreads from all of them together. Each cell gets its distance to the nearest source in O(rows x cols), instead of one BFS per source.', duration: 11000 },
  ],
  Scene,
});
