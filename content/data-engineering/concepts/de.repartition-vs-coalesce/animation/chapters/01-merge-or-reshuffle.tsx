'use client';
import { Arrow, Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   partitions info · executors (lanes) ink · shuffle traffic danger
 *   uneven result warning · even result success · key point accent
 * Row counts are illustrative.
 */

const SIZES = [3, 5, 2, 6, 4, 1, 5, 2];
const TOP_BASE = 330;
const BOT_BASE = 650;
const h = (rows: number) => 24 + rows * 11;
const topX = (i: number) => 215 + (i % 4) * 75 + (i >= 4 ? 350 : 0);

type Part = { x: number; rows: number };
const COALESCE: Part[] = [0, 1, 2, 3].map((k) => ({ x: (topX(2 * k) + topX(2 * k + 1)) / 2, rows: SIZES[2 * k]! + SIZES[2 * k + 1]! }));
const REP4: Part[] = [0, 1, 2, 3].map((k) => ({ x: 230 + k * 180, rows: 7 }));
const REP12: Part[] = Array.from({ length: 12 }, (_, k) => ({ x: 115 + k * 70, rows: k < 4 ? 3 : 2 }));
const SAME8: Part[] = SIZES.map((rows, i) => ({ x: topX(i), rows }));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const result = c.pick<Part[] | null>({ 0: null, 1: COALESCE, 3: REP4, 4: REP12, 5: SAME8, 6: null });
  const resultTone = s === 3 || s === 4 ? 'success' : s === 5 ? 'info' : 'warning';
  const code = c.pick({ 0: '', 1: 'df.coalesce(4)', 3: 'df.repartition(4)', 4: 'df.repartition(12)', 5: 'df.coalesce(12)', 6: '' });
  const shuffle = s === 3 || s === 4;

  return (
    <>
      <SceneTitle sub="change the number of partitions: merge, or reshuffle">repartition vs coalesce</SceneTitle>

      {/* executors */}
      <Swimlane x={160} y={150} w={340} h={540} title="executor A" tone="ink" active={s <= 2} dim={shuffle} show={diagram} />
      <Swimlane x={510} y={150} w={340} h={540} title="executor B" tone="ink" active={s <= 2} dim={shuffle} show={diagram} />

      {/* the 8 starting partitions */}
      {SIZES.map((rows, i) => (
        <Box key={`p${i}`} x={topX(i)} y={TOP_BASE - h(rows) / 2} w={62} h={h(rows)} label={String(rows)} labelSize="sm" tone="info" fill="soft" tag={`p${i}`} show={diagram} delay={i * 0.06} />
      ))}

      {/* coalesce: neighbours on the same executor merge, nothing crosses the middle */}
      {s === 1 &&
        SIZES.map((_, i) => (
          <Travel key={`c${i}`} path={[[topX(i), TOP_BASE + 10], [COALESCE[Math.floor(i / 2)]!.x, BOT_BASE - 120]]} tone="info" w={28} h={18} absorb delay={0.3 + i * 0.1} duration={1} />
        ))}

      {/* repartition: every partition sends rows everywhere */}
      {shuffle &&
        SIZES.flatMap((_, i) =>
          (s === 3 ? REP4 : REP12).filter((_, k) => s === 3 || k % 3 === 0).map((t, k) => (
            <Arrow key={`s${s}-${i}-${k}`} from={[topX(i), TOP_BASE + 8]} to={[t.x, BOT_BASE - 100]} tone="danger" dashed head="none" width="hair" delay={0.15 + i * 0.07} />
          )),
        )}
      <Label x={960} y={126} size="md" mono tone="accent" anchor="end" show={s >= 1 && s <= 5}>
        {code}
      </Label>

      {/* result row */}
      {result &&
        result.map((p, k) => (
          <Box
            key={`r${s >= 3 ? s : 1}-${k}`}
            x={p.x}
            y={BOT_BASE - h(p.rows) / 2}
            w={s === 4 ? 56 : 62}
            h={h(p.rows)}
            label={String(p.rows)}
            labelSize="sm"
            tone={resultTone}
            fill="soft"
            glow={s === 2 && (k === 0 || k === 2)}
            glowTone="warning"
            delay={s === 1 ? 1.3 : shuffle ? 1.2 + k * 0.05 : 0.3}
          />
        ))}
      <Label x={500} y={713} size="sm" tone="muted" show={s === 1} delay={1.6}>
        no shuffle: merge partitions already on the same executor
      </Label>
      <Label x={500} y={713} size="sm" tone="warning" show={s === 2} delay={0.3}>
        uneven: 8 rows next to 5 rows, and it can only go down
      </Label>
      <Label x={500} y={713} size="sm" tone="success" show={s === 3} delay={1.8}>
        full shuffle, then even: 7 rows each
      </Label>
      <Label x={500} y={713} size="sm" tone="success" show={s === 4} delay={1.8}>
        full shuffle: more partitions than before
      </Label>
      <Label x={500} y={713} size="sm" tone="accent" show={s === 5} delay={0.5}>
        unchanged: still 8 partitions, coalesce never adds
      </Label>

      {/* when to use which */}
      <Table
        x={60}
        y={175}
        columns={['', 'coalesce(n)', 'repartition(n)']}
        colW={[220, 330, 330]}
        rowH={62}
        rows={[
          ['shuffle?', 'no', 'yes, full'],
          ['direction', 'down only', 'up or down'],
          ['sizes', 'can be uneven', 'even, or by column'],
          ['typical use', 'fewer output files', 'more parallelism'],
        ]}
        highlightRows={{ 0: 'accent' }}
        show={s >= 6}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.3}>
        coalesce: cheap merge, down only, maybe uneven. repartition: full shuffle, any count, balanced.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Merge or reshuffle',
  steps: [
    { caption: 'A DataFrame has **8 partitions** on two executors (worker processes). The numbers are row counts, and they are uneven (illustrative). We want to change the count.', duration: 8500 },
    { caption: '`coalesce(4)` **merges neighbours**: partitions that already sit on the same executor are glued together. No row crosses the network, so there is **no shuffle**. It is cheap.', duration: 10500 },
    { caption: 'The catch: the merged partitions are **uneven** (8, 8, 5, 7), because coalesce only glues what is there. And it can only **reduce** the count.', duration: 9000 },
    { caption: '`repartition(4)` does a **full shuffle**: every partition sends rows to every new partition across the network. Expensive, but the result is **even**: 7 rows each.', duration: 10500 },
    { caption: '`repartition(12)` works the same way in the other direction: the shuffle can create **more** partitions than before, for more parallelism. (Only a few of the shuffle lines are drawn.)', duration: 10000 },
    {
      caption: '`coalesce(12)` on 8 partitions changes nothing: coalesce never adds partitions, so the DataFrame still has 8.',
      duration: 8500,
      checkpoint: {
        prompt: 'The DataFrame has 8 partitions. How many does `df.coalesce(12)` have?',
        options: ['12, with a shuffle', '12, without a shuffle', 'Still 8'],
        answer: 2,
        explanation: 'coalesce can only merge partitions, never split them, so asking for more leaves the count unchanged. Use repartition(12) to go up.',
      },
    },
    { caption: 'When to use which: **coalesce** to cut the number of output files before a write; **repartition** for more parallelism, even sizes, or rows grouped by a column. One trap: `coalesce(1)` can squeeze the work before it onto one core.', duration: 12000 },
    { caption: 'Interview answer: coalesce reduces partitions by merging ones on the same executor, so no shuffle, but sizes can be uneven and it cannot go up. repartition does a full shuffle: costlier, but any count and balanced rows.', duration: 11500 },
  ],
  Scene,
});
