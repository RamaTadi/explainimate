'use client';
import { Box, Label, SceneTitle, Swimlane, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   partition folders info · buckets success · what a query reads accent
 *   what a query must skip dimmed · cost (shuffle, too many folders) danger
 */

/* 8 orders as customer@day. Illustrative hash: hash(id) = id, so bucket = id % 4. */
const FOLDERS = [
  { name: 'dt=2025-01-01/', rows: 'c7 · c2' },
  { name: 'dt=2025-01-02/', rows: 'c5 · c4 · c7' },
  { name: 'dt=2025-01-03/', rows: 'c1 · c6 · c3' },
];
const BUCKETS = [
  { name: 'bucket 0', rows: 'c4 (02)', hasDay2: true },
  { name: 'bucket 1', rows: 'c5 (02) · c1 (03)', hasDay2: true },
  { name: 'bucket 2', rows: 'c2 (01) · c6 (03)', hasDay2: false },
  { name: 'bucket 3', rows: 'c7 (01) · c7 (02) · c3 (03)', hasDay2: true },
];
const FY = [275, 385, 495];
const BY = [262, 352, 442, 532];
const TINY = Array.from({ length: 48 }, (_, i) => i);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5;
  const filter = s === 3;
  const join = s === 4;
  const many = s === 5;

  return (
    <>
      <SceneTitle sub="same 8 orders, two ways to split them">Partitioning vs bucketing</SceneTitle>

      <Swimlane x={40} y={140} w={440} h={470} tone="info" title="partitioned by dt" sub={many ? 'by customer_id instead' : 'one folder per day'} active={s === 1 || filter} show={lanes} />
      <Swimlane x={520} y={140} w={440} h={470} tone="success" title="bucketed by customer_id" sub="hash(id) % 4: always 4 files" active={s === 2 || join} show={lanes} />

      {/* partition folders */}
      {FOLDERS.map((f, i) => {
        const read = filter && i === 1;
        const tone: Tone = read ? 'accent' : 'info';
        return (
          <g key={f.name} opacity={filter && !read ? 0.3 : 1}>
            <Box x={260} y={FY[i]} w={380} h={84} label={f.name} sub={f.rows} mono labelSize="sm" tone={tone} fill="soft" glow={read} show={lanes && !many} delay={s === 0 ? 0.2 + i * 0.2 : 0} />
          </g>
        );
      })}

      {/* buckets */}
      {BUCKETS.map((b, i) => {
        const tone: Tone = filter ? 'accent' : 'success';
        return (
          <Box key={b.name} x={740} y={BY[i]} w={380} h={72} label={b.name} sub={b.rows} mono labelSize="sm" tone={tone} fill="soft" glow={join && i === 3} glowTone="success" show={lanes} delay={s === 0 ? 0.4 + i * 0.2 : 0} />
        );
      })}

      {/* query 1: a date filter */}
      <Label x={500} y={655} size="sm" mono tone="accent" show={filter}>
        WHERE dt = &apos;2025-01-02&apos;
      </Label>
      <Label x={260} y={700} size="sm" tone="accent" show={filter} delay={0.8}>
        reads 1 folder
      </Label>
      <Label x={740} y={700} size="sm" tone="danger" show={filter} delay={1.4}>
        reads all 4 buckets
      </Label>

      {/* query 2: a join on customer_id */}
      <Label x={500} y={655} size="sm" mono tone="accent" show={join}>
        JOIN customers ON customer_id
      </Label>
      <Label x={260} y={700} size="sm" tone="danger" show={join} delay={1.4}>
        c7 in 2 folders: shuffle
      </Label>
      <Label x={740} y={700} size="sm" tone="success" show={join} delay={0.8}>
        bucket i joins bucket i
      </Label>

      {/* too many folders when partitioning by a many-valued key */}
      {TINY.map((i) => (
        <Box key={`t${i}`} x={88 + (i % 8) * 49} y={262 + Math.floor(i / 8) * 46} w={38} h={32} radius={5} tone="danger" fill="soft" show={many} delay={i * 0.02} />
      ))}
      <Label x={260} y={655} size="sm" tone="danger" wrap={420} show={many} delay={1}>
        one folder per customer: millions of tiny folders (illustrative)
      </Label>
      <Label x={740} y={655} size="sm" tone="success" wrap={420} show={many} delay={1.4}>
        still 4 files
      </Label>

      {/* both: partition by day, bucket inside each day */}
      {FOLDERS.map((f, i) => (
        <Box key={`both${i}`} x={190 + i * 310} y={380} w={280} h={240} tone="info" fill="soft" tag={f.name} show={s === 6} delay={i * 0.2} />
      ))}
      {s === 6 &&
        FOLDERS.flatMap((_, i) =>
          [0, 1, 2, 3].map((b) => (
            <Box key={`mini${i}${b}`} x={190 + i * 310 + (b % 2 ? 62 : -62)} y={330 + Math.floor(b / 2) * 100} w={110} h={72} label={`b${b}`} mono labelSize="sm" tone="success" fill="surface" delay={0.6 + i * 0.2 + b * 0.08} />
          )),
        )}
      <Label x={500} y={580} size="sm" tone="muted" wrap={860} show={s === 6} delay={1.4}>
        a date filter prunes folders; a customer join pairs buckets
      </Label>

      {/* the comparison */}
      <Table
        x={60}
        y={170}
        columns={['', 'partitioning', 'bucketing']}
        colW={[200, 340, 340]}
        rowH={62}
        rows={[
          ['how', 'folder per value', 'hash(key) % N'],
          ['file count', 'grows with values', 'fixed N'],
          ['best column', 'few values', 'many values'],
          ['speeds up', 'filters', 'joins, lookups'],
        ]}
        highlightCols={{ 1: 'info', 2: 'success' }}
        show={s >= 7}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.3}>
        Partition by what you filter on; bucket by what you join on.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Folders vs buckets',
  steps: [
    { caption: 'The same 8 orders, split two ways. Each order is written as customer and day: `c7 (02)` is customer 7 on day 02. Left: **partitioned** by date. Right: **bucketed** by customer.', duration: 9500 },
    { caption: '**Partitioning** makes one folder per distinct value of `dt`. Three days give three folders; a year of days would give 365. The folder count follows the number of values.', duration: 9000 },
    { caption: '**Bucketing** sends each row to file `hash(customer_id) % 4`. There are always exactly 4 files, and both orders of customer 7 share bucket 3.', duration: 8500 },
    {
      caption: 'Query one filters on the date. The partitioned table reads **one folder** and skips the rest. The bucketed table must read all 4 buckets: any bucket may hold that day.',
      duration: 10500,
      checkpoint: {
        prompt: 'A query filters `WHERE dt = \'2025-01-02\'`. How many files must the **bucketed** table read?',
        options: ['Just one bucket', 'All 4 buckets', 'None: buckets store dates in their names'],
        answer: 1,
        explanation: 'Buckets are chosen by customer, not by date, so rows from that day are spread across the buckets. Only a date-partitioned layout can skip by date.',
      },
    },
    { caption: 'Query two joins on `customer_id`. Now the buckets win: bucket i of orders meets bucket i of a customers table bucketed alike. The date folders scatter customer 7 across days, so the engine must **shuffle** rows across the network.', duration: 11500 },
    { caption: 'Why not partition by `customer_id` instead? One folder per customer means millions of tiny folders, which is slow to list and read. Bucketing keeps the count fixed at 4.', duration: 9500 },
    { caption: 'They combine well: **partition** by date, then **bucket** by customer inside each date folder. A date filter prunes folders, and a customer join pairs buckets.', duration: 9000 },
    { caption: 'The interview answer: partitioning makes a folder per value of a few-valued column, so filters skip folders. Bucketing hashes a many-valued key into fixed files, so joins avoid a shuffle.', duration: 9500 },
  ],
  Scene,
});
