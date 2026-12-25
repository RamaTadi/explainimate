'use client';
import { Box, Label, Meter, SceneTitle, Sweep, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   partition folders info · folders the query reads accent
 *   a filter that cannot prune danger · the fix and the check success
 */

const DAYS = ['01', '02', '03', '04', '05', '06', '07'];
const FX = 220;
const fy = (i: number) => 215 + i * 64;
const QX = 450;

type Q = { sql: string; keep: (d: number) => boolean; tone: Tone; note: string };
const Q: Record<number, Q> = {
  0: { sql: 'SELECT SUM(amount) FROM sales', keep: () => true, tone: 'accent', note: 'no filter: every folder is read' },
  1: { sql: "WHERE dt = '2026-12-03'", keep: (d) => d === 3, tone: 'accent', note: 'names checked first; only one folder opened' },
  2: { sql: "WHERE dt BETWEEN '2026-12-02'\n           AND '2026-12-04'", keep: (d) => d >= 2 && d <= 4, tone: 'accent', note: 'a range keeps a run of folders' },
  3: { sql: "WHERE order_time >= '2026-12-03'\n  AND order_time <  '2026-12-04'", keep: () => true, tone: 'danger', note: 'order_time is inside the files: the names cannot rule anything out' },
  4: { sql: "WHERE order_time >= '2026-12-03'\n  AND order_time <  '2026-12-04'\n  AND dt = '2026-12-03'", keep: (d) => d === 3, tone: 'success', note: 'add a filter on dt: pruning is back' },
};

function Folders({ q, v }: { q: Q; v: number }) {
  return (
    <>
      {DAYS.map((d, i) => {
        const decided = i < v;
        const keep = q.keep(i + 1);
        const tone: Tone = !decided ? 'info' : keep ? q.tone : 'muted';
        return (
          <Box key={d} x={FX} y={fy(i)} w={320} h={52} label={`dt=2026-12-${d}/`} mono labelSize="sm" tone={tone} fill={decided && keep ? 'soft' : 'surface'} opacity={decided && !keep ? 0.3 : 1} from="none" />
        );
      })}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 4;
  const q = Q[Math.min(s, 4)]!;
  const read = DAYS.filter((_, i) => q.keep(i + 1)).length;

  return (
    <>
      <SceneTitle sub="skip folders that cannot match, before opening any file">Partition pruning</SceneTitle>

      {main && (
        <Sweep key={`sw${s}`} values={[0, 7]} duration={2.4} ease="linear" delay={0.5}>
          {(v) => <Folders q={q} v={v} />}
        </Sweep>
      )}
      <Label x={FX} y={160} size="xs" tone="faint" show={main}>
        sales/ partitioned by dt
      </Label>

      <Label key={`q${s}`} x={QX} y={250} anchor="start" size="sm" mono tone={q.tone} show={main}>
        {q.sql}
      </Label>
      <Meter key={`m${s}`} x={QX} y={380} w={480} value={read / 7} tone={q.tone} label="folders read" valueLabel={`${read} of 7`} delay={3} show={main} />
      <Label key={`n${s}`} x={QX + 240} y={470} size="sm" tone={q.tone === 'accent' ? 'muted' : q.tone} wrap={480} show={main} delay={3.2}>
        {q.note}
      </Label>

      {/* verify with the plan */}
      <Box x={500} y={300} w={760} h={190} tone="success" fill="surface" show={s === 5}>
        <Label x={-350} y={-60} anchor="start" size="sm" tone="muted" mono>
          EXPLAIN SELECT … (simplified)
        </Label>
        <Label x={-350} y={-5} anchor="start" size="sm" mono delay={0.5}>
          partition filter: dt = 2026-12-03
        </Label>
        <Label x={-350} y={45} anchor="start" size="sm" mono tone="success" delay={1}>
          partitions read: 1 of 7
        </Label>
      </Box>
      <Label x={500} y={480} size="sm" tone="muted" wrap={860} show={s === 5} delay={1.6}>
        or compare the bytes scanned before and after: prove the pruning happened
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={190}
        columns={['filter', 'folders read']}
        colW={[640, 240]}
        rowH={64}
        rows={[
          ['none', '7 of 7'],
          ["dt = '2026-12-03'", '1 of 7'],
          ['dt BETWEEN 02 AND 04', '3 of 7'],
          ['order_time on that day', '7 of 7'],
          ['order_time … AND dt = …', '1 of 7'],
        ]}
        highlightRows={{ 1: 'accent', 2: 'accent', 3: 'danger', 4: 'success' }}
        show={s === 6}
      />
    </>
  );
}

export default defineChapter({
  title: 'Skipping folders by name',
  steps: [
    { caption: 'A `sales` table partitioned by `dt`, one folder per day of a week. A query with no filter must read every folder: 7 of 7.', duration: 8000 },
    { caption: 'Add `WHERE dt = \'2026-12-03\'`. Before reading any data, the engine checks each **folder name** against the filter and drops those that cannot match. Only one folder is opened. This is **partition pruning**.', duration: 11500 },
    { caption: 'A range works too. `dt BETWEEN \'2026-12-02\' AND \'2026-12-04\'` keeps three folders. Checking a name is nearly free; reading files is what costs time and money.', duration: 10000 },
    {
      caption: 'Now filter on `order_time`, the exact moment of each sale, stored **inside** the files. It asks for the same day, but the folder names say nothing about `order_time`, so no folder can be ruled out: 7 of 7.',
      duration: 12500,
      checkpoint: {
        prompt: 'The table is partitioned by dt. A query filters only on order_time for 3 December. How many of the 7 folders are read?',
        options: ['1: it is the same day', '7: the folder names say nothing about order_time', '0: the query fails'],
        answer: 1,
        explanation: 'Pruning compares the filter with folder names, and those only carry dt. A filter on another column cannot rule out any folder.',
      },
    },
    { caption: 'The fix: also filter on the partition column. Adding `AND dt = \'2026-12-03\'` gives the engine something to compare with the names, and it is back to 1 of 7.', duration: 10000 },
    { caption: '**Verify, do not assume.** `EXPLAIN` shows the engine\'s plan, including the partition filter and how many partitions it will read. Comparing bytes scanned before and after proves it too.', duration: 10500 },
    { caption: 'The interview answer: partition pruning skips folders whose names cannot match the filter, before opening any file. It only works when the filter is on the partition column itself, so filter on it directly and confirm with the plan.', duration: 11500 },
  ],
  Scene,
});
