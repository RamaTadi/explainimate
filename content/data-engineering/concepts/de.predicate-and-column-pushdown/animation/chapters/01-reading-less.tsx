'use client';
import { Box, CodeBlock, Counter, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   column chunks muted · chunks the reader loads accent · footer statistics warning
 *   skipped (pruned) chunks dimmed · matching rows success
 */

const COLS = ['order_id', 'customer', 'country', 'amount'];
const NEEDED = [1, 3];
const AMOUNT = 3;
const SQL = 'SELECT customer, amount FROM orders WHERE amount > 500';

type Stats = { min: number; max: number }[];
// Real statistics of the 9-order example file (3 rows per row group).
const REAL: Stats = [
  { min: 5, max: 120 },
  { min: 80, max: 640 },
  { min: 20, max: 300 },
];
// Illustrative: another file where large orders are scattered through every group.
const SCATTERED: Stats = [
  { min: 5, max: 610 },
  { min: 20, max: 640 },
  { min: 8, max: 720 },
];
// The same 9 orders sorted by amount before writing.
const SORTED: Stats = [
  { min: 5, max: 40 },
  { min: 80, max: 150 },
  { min: 300, max: 640 },
];

const chunkX = (ci: number) => 205 + ci * 148;
const groupY = (g: number) => 315 + g * 115;

const PY = `pd.read_parquet("orders.parquet",
    columns=["customer", "amount"],   # column pruning
    filters=[("amount", ">", 500)])   # predicate pushdown`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const grid = s <= 3 || s === 6 || s === 7;
  const pruned = s >= 1;
  const statsShown = s >= 2;
  const stats = s === 6 ? SCATTERED : s === 7 ? SORTED : REAL;
  const pushdown = s === 3 || s === 6 || s === 7;
  const groupRead = (g: number) => !pushdown || stats[g]!.max > 500;
  const chunkRead = (g: number, ci: number) => (!pruned || NEEDED.includes(ci)) && groupRead(g);
  const reads = [0, 1, 2].reduce((n, g) => n + COLS.filter((_, ci) => chunkRead(g, ci)).length, 0);

  return (
    <>
      <SceneTitle sub="skip columns, then skip row groups">Reading less from Parquet</SceneTitle>
      <CodeBlock x={60} y={125} w={880} lang="sql" code={SQL} lineNumbers={false} highlight={c.pick({ 0: [], 1: [1] })} highlightTone={s >= 3 ? 'warning' : 'accent'} show={s <= 4 || s === 6 || s === 7} />

      {/* the file: 3 row groups x 4 column chunks */}
      {COLS.map((col, ci) => (
        <Label key={col} x={chunkX(ci)} y={250} size="sm" mono tone={pruned && !NEEDED.includes(ci) ? 'faint' : 'muted'} show={grid}>
          {col}
        </Label>
      ))}
      {[0, 1, 2].map((g) => (
        <g key={g}>
          <Label x={30} y={groupY(g)} anchor="start" size="sm" tone={groupRead(g) ? 'ink' : 'faint'} show={grid}>
            {`group ${g + 1}`}
          </Label>
          {COLS.map((col, ci) => {
            const read = chunkRead(g, ci);
            const tone: Tone = read && pruned ? 'accent' : 'muted';
            return (
              <g key={col} opacity={read ? 1 : 0.22} style={{ transition: 'opacity 0.6s' }}>
                <Box x={chunkX(ci)} y={groupY(g)} w={136} h={84} tone={tone} fill={read && pruned ? 'soft' : 'surface'} glow={read && s === 3} show={grid} />
              </g>
            );
          })}
          <Box
            key={`st-${s >= 6 ? s : 0}-${g}`}
            x={870}
            y={groupY(g)}
            w={170}
            h={84}
            tone={pushdown && !groupRead(g) ? 'muted' : 'warning'}
            fill="soft"
            mono
            labelSize="sm"
            label={`${stats[g]!.min}–${stats[g]!.max}`}
            sub="min–max"
            show={statsShown && grid}
            delay={s === 2 ? 0.3 + g * 0.25 : 0.2}
          />
        </g>
      ))}
      <Label x={870} y={250} size="sm" weight={650} tone="warning" show={statsShown && grid}>
        amount stats
      </Label>

      <Counter x={250} y={672} value={reads} size="xl" tone={reads <= 2 ? 'accent' : 'ink'} label="chunks read of 12" show={grid} />
      <Label x={640} y={672} size="sm" tone="muted" wrap={540} show={grid}>
        {
          {
            0: 'read everything, then filter',
            1: 'column pruning: only customer and amount',
            2: 'the footer stores min and max per chunk',
            3: 'max ≤ 500: no row can match, skip the group',
            6: 'big orders everywhere: every max > 500, nothing skipped',
            7: 'sorted by amount: tight ranges, one group read',
          }[s as 0 | 1 | 2 | 3 | 6 | 7]
        }
      </Label>
      <Label x={60} y={210} anchor="start" size="xs" tone="faint" show={s === 6}>
        illustrative: another day's file, large orders scattered (unsorted)
      </Label>
      <Label x={60} y={210} anchor="start" size="xs" tone="faint" show={s === 7}>
        the same 9 orders, sorted by amount before writing
      </Label>

      {/* step 4: inside group 2, rows are still checked */}
      <Table
        x={140}
        y={260}
        label="group 2: customer, amount"
        columns={['customer', 'amount', 'amount > 500?']}
        colW={[220, 200, 300]}
        rowH={56}
        rows={[
          ['Di', '80.0', 'no'],
          ['Ed', '640.0', 'yes'],
          ['Flo', '300.0', 'no'],
        ]}
        highlightRows={{ 1: 'success' }}
        dimRows={[0, 2]}
        show={s === 4}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 4} delay={0.4}>
        statistics skip whole groups; rows inside a read group are still checked one by one
      </Label>

      {/* step 5: pandas */}
      <CodeBlock x={60} y={200} w={880} code={PY} highlight={[2, 3]} show={s === 5} />
      <Table x={60} y={420} label="result" columns={['customer', 'amount']} colW={[200, 200]} rowH={52} rows={[['Ed', '640.0']]} highlightRows={{ 0: 'success' }} show={s === 5} delay={0.4} />

      {/* step 8: summary */}
      <Box x={270} y={330} w={420} h={200} tone="accent" fill="soft" show={s >= 8}>
        <Label y={-50} size="md" weight={650} tone="accent">column pruning</Label>
        <Label y={10} size="sm" wrap={360}>read only the columns</Label>
        <Label y={45} size="sm" wrap={360}>the query names</Label>
      </Box>
      <Box x={730} y={330} w={420} h={200} tone="warning" fill="soft" show={s >= 8} delay={0.2}>
        <Label y={-50} size="md" weight={650} tone="warning">predicate pushdown</Label>
        <Label y={10} size="sm">skip row groups whose</Label>
        <Label y={45} size="sm">min/max cannot match</Label>
      </Box>
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s >= 8} delay={0.4}>
        works best when data is sorted or clustered by the filtered column
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Reading less',
  steps: [
    { caption: 'A Parquet file with 4 columns and 3 row groups holds 12 column chunks. A naive reader loads all 12, then filters. Two tricks let it read far less.', duration: 8500 },
    { caption: '**Column pruning**: the query names only `customer` and `amount`. The footer says where each chunk sits, so the reader skips `order_id` and `country` entirely. 12 chunks become 6.', duration: 10000 },
    { caption: 'Now the filter. A **predicate** is the filter condition, `amount > 500`. The footer also stores each chunk\'s **minimum and maximum** value: group 1 holds amounts from 5 to 120.', duration: 10000 },
    {
      caption: '**Predicate pushdown**: the engine hands the filter down to the file reader, which checks the stats first. Groups 1 and 3 top out at 120 and 300, so no row can match; they are skipped unread. **2 chunks** remain.',
      duration: 12000,
      checkpoint: {
        prompt: 'The filter is `amount > 500`. Using only the min–max stats, which row groups must be read?',
        options: ['All three: stats cannot rule anything out', 'Only group 2 (max 640)', 'Groups 2 and 3'],
        answer: 1,
        explanation: 'A group whose maximum is 500 or less cannot contain a matching row. Only group 2 reaches above 500.',
      },
    },
    { caption: 'Inside group 2 the rows are still checked one by one: Ed\'s 640 matches, the others do not. Statistics skip **whole groups**, never single rows.', duration: 8500 },
    { caption: 'In pandas both tricks are arguments: `columns=` prunes columns, `filters=` pushes the predicate down. The result is one row: Ed, 640.', duration: 8000 },
    { caption: 'The catch: on another file where big orders are scattered, every group\'s max is above 500. The stats rule nothing out, so **every group is read**. Pushdown only helps when ranges are narrow.', duration: 10500 },
    { caption: 'The fix: **sort or cluster** the data by the column you filter on before writing. The same 9 orders sorted by amount give tight ranges, and only the last group is read.', duration: 9500 },
    { caption: 'The interview answer: column pruning reads only the columns a query uses; predicate pushdown sends the filter to the reader, which skips row groups using min/max stats. Sort by the filter column to make it work.', duration: 10000 },
  ],
  Scene,
});
