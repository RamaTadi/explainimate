'use client';
import { Box, Label, Meter, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   Query and what it reads info · Scan and what it reads warning
 *   partitions and stored items ink · items kept by the filter success · cost that is wasted danger
 * The table and its size are illustrative.
 */

const LANES = [
  ['c7 · 12-05 · 99', 'c7 · 11-02 · 15', 'c9 · 12-01 · 20', 'c9 · 12-09 · 64'],
  ['c42 · 11-20 · 12', 'c42 · 12-03 · 30', 'c42 · 12-15 · 45', 'c5 · 12-02 · 8'],
  ['c19 · 10-02 · 70', 'c19 · 12-11 · 22', 'c3 · 12-07 · 5', 'c3 · 12-20 · 18'],
];
const LANE_X = [60, 370, 680];
const LANE_W = 260;
const LANE_Y = 390;
const slotY = (k: number) => LANE_Y + 82 + k * 58;
const cx = (l: number) => LANE_X[l]! + LANE_W / 2;
const total = (t: string) => Number(t.split(' · ')[2]);
const QUERY_HIT = (l: number, k: number) => l === 1 && (k === 1 || k === 2);
const SCAN_PATH: Point[] = LANES.flatMap((items, l) => items.map((_, k) => [cx(l), slotY(k)] as Point));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const table = s <= 3;
  const query = s === 1;
  const scan = s === 2 || s === 3;
  const filtered = s === 3;

  const itemTone = (l: number, k: number): Tone => {
    if (query && QUERY_HIT(l, k)) return 'info';
    if (filtered) return total(LANES[l]![k]!) > 50 ? 'success' : 'faint';
    return 'ink';
  };

  return (
    <>
      <SceneTitle sub="jump to one key, or read the whole table">Query vs Scan</SceneTitle>

      <Box x={500} y={210} w={860} h={56} label={query ? 'Query: customer_id = c42 AND order_date begins_with 2026-12' : scan ? 'Scan with filter: total > 50' : 'table orders · partition key customer_id · sort key order_date'} mono={s >= 1} labelSize="xs" tone={query ? 'info' : scan ? 'warning' : 'ink'} fill="soft" show={table} />

      {LANE_X.map((x, l) => (
        <Swimlane key={`p${l}`} x={x} y={LANE_Y} w={LANE_W} h={320} title={`partition ${l + 1}`} active={query && l === 1} dim={query && l !== 1} show={table} />
      ))}
      {LANES.map((items, l) =>
        items.map((t, k) => (
          <Box key={`i${l}${k}`} x={cx(l)} y={slotY(k)} w={236} h={46} label={t} mono labelSize="xs" tone={itemTone(l, k)} fill={itemTone(l, k) === 'ink' || itemTone(l, k) === 'faint' ? 'surface' : 'soft'} glow={filtered && itemTone(l, k) === 'success'} glowTone="success" show={table} />
        )),
      )}

      {/* Query: straight to partition 2, two items read */}
      {query && <Travel key="q" path={[[500, 238], [cx(1), LANE_Y + 10], [cx(1), slotY(1)]]} label="hash(c42)" size="xs" tone="info" delay={0.4} duration={1.6} absorb />}
      {query &&
        [1, 2].map((k) => <Box key={`qh${k}`} x={cx(1)} y={slotY(k)} w={248} h={56} fill="none" tone="info" show delay={2 + (k - 1) * 0.4} />)}

      {/* Scan: a cursor visits every item in turn */}
      {s === 2 && <Travel key="scan" path={SCAN_PATH} label="read" size="xs" tone="warning" delay={0.4} duration={6} />}
      {s === 2 &&
        SCAN_PATH.map((p, i) => <Box key={`sh${i}`} x={p[0]} y={p[1]} w={248} h={56} fill="none" tone="warning" show delay={0.4 + (i / (SCAN_PATH.length - 1)) * 6} />)}

      <Meter x={100} y={300} w={800} value={query ? 2 / 12 : scan ? 1 : 0} tone={query ? 'info' : filtered ? 'danger' : 'warning'} label="items read (you pay for these)" valueLabel={query ? '2 of 12' : scan ? '12 of 12' : ''} duration={query ? 1 : 6} delay={query ? 2 : s === 2 ? 0.4 : 0} show={s >= 1 && table} />
      <Label x={500} y={735} size="sm" tone="success" show={filtered} delay={0.6}>
        the filter keeps 3 items; it threw 9 away after paying to read them
      </Label>

      {/* step 4: at scale */}
      <Label x={500} y={230} size="sm" tone="muted" show={s === 4}>
        the same questions on a table of 1 million orders (illustrative)
      </Label>
      <Meter x={120} y={340} w={760} value={0.004} tone="info" label="Query: reads only c42's matching items" valueLabel="a handful" duration={0.8} show={s === 4} delay={0.4} />
      <Meter x={120} y={460} w={760} value={1} tone="danger" label="Scan: reads every item, filter or not" valueLabel="1,000,000" duration={3} show={s === 4} delay={1} />
      <Label x={500} y={580} size="sm" wrap={780} show={s === 4} delay={3.2}>
        Query cost follows the result size. Scan cost follows the table size.
      </Label>

      {/* step 5: what to do */}
      <Box x={500} y={280} w={860} h={80} label="asked often? shape the keys so it is a Query" labelSize="sm" tone="info" fill="soft" show={s === 5} />
      <Box x={500} y={390} w={860} h={80} label="a different question? add a secondary index keyed for it" labelSize="sm" tone="info" fill="soft" show={s === 5} delay={0.4} />
      <Box x={500} y={500} w={860} h={80} label="Scan only for small tables, exports, rare admin jobs" labelSize="sm" tone="warning" fill="soft" show={s === 5} delay={0.8} />

      <Label x={500} y={420} size="md" wrap={820} show={s === 6} delay={0.2}>
        Query: one partition key, reads only the matching items. Scan: reads the whole table, and a filter only hides results after paying for them.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Jump to a key, or walk the table',
  steps: [
    { caption: 'An `orders` table spread over three partitions. Each item shows customer, date and total. We will ask it two questions and count how many items DynamoDB has to **read**, because reads are what you pay for.', duration: 12000 },
    { caption: 'A **Query** must give one partition key value: `customer_id = c42`. DynamoDB hashes it, jumps to partition 2, and the sort key condition picks December. It reads **2 items**.', duration: 12000 },
    { caption: 'Now "all orders over 50". No partition key is given, so this is a **Scan**: DynamoDB walks every item in every partition, page by page. The read meter climbs all the way.', duration: 13000 },
    {
      caption: 'The **filter** `total > 50` runs only **after** each item is read. It keeps 3 items, but all 12 were read, and you pay for all 12.',
      duration: 12000,
      checkpoint: {
        prompt: 'The Scan\'s filter keeps only 3 of the 12 items. How many items do you pay to read?',
        options: ['3, only the matches', '12, every item in the table', 'None, filters are free'],
        answer: 1,
        explanation: 'A filter is applied after the read. It shrinks the response, not the work: the whole table was read.',
      },
    },
    { caption: 'Grow the table to a million orders. The Query still reads a handful of items. The Scan reads all million. Query cost follows the **result**; Scan cost follows the **table**.', duration: 12000 },
    { caption: 'So any question the app asks often must be a Query: shape the keys around it, or add a **secondary index**, a copy of the table keyed differently. Keep Scans for small tables, exports and rare admin jobs.', duration: 12500 },
    { caption: 'The interview answer: a Query uses one partition key value to go straight to one partition and read only matching items. A Scan reads every item; a filter drops results only after reading, so you still pay for the whole table.', duration: 12000 },
  ],
  Scene,
});
