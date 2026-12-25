'use client';
import { Arrow, BarChart, Box, CodeBlock, Label, Meter, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   normal keys / tasks info · the hot key (customer 42) danger
 *   salted pieces warning · balanced result success · key point accent
 * All row counts and times are illustrative.
 */

const X0 = 200;
const PX = 0.62; // pixels per row
const LANE_Y = [235, 325, 415, 505];
const BEFORE = [100, 110, 1000, 90]; // p2 holds the hot key: 900 rows + 100 others
const AFTER = [325, 335, 325, 315]; // the hot key's 900 rows split into 4 × 225
const EIGHT = [50, 55, 950, 45, 50, 55, 50, 45]; // doubling partitions: key 42 still in one

function Lanes({ rows, tone, hot, show, slow }: { rows: number[]; tone: 'info' | 'success'; hot?: number; show: boolean; slow?: boolean }) {
  return (
    <>
      {rows.map((r, i) => (
        <g key={`l${i}`}>
          <Label x={X0 - 30} y={LANE_Y[i]! + 8} size="sm" mono tone="muted" anchor="end" show={show}>{`task p${i}`}</Label>
          <Meter x={X0} y={LANE_Y[i]!} w={r * PX} h={18} value={show ? 1 : 0} duration={slow ? r / 220 : 0.8} delay={0.3} tone={i === hot ? 'danger' : tone} show={show} />
          <Label x={X0 + r * PX + 14} y={LANE_Y[i]! + 9} size="sm" mono anchor="start" tone={i === hot ? 'danger' : tone} show={show} delay={slow ? 0.3 + r / 220 : 1}>{`${r} rows`}</Label>
        </g>
      ))}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;

  return (
    <>
      <SceneTitle sub="one key with far more rows than the rest">Data skew and salting</SceneTitle>

      {/* the data: rows per customer */}
      <BarChart
        x={140}
        y={200}
        w={720}
        h={330}
        max={1150}
        yLabel="orders per customer_id (illustrative)"
        bars={[
          { label: '7', value: 40, tone: 'info' },
          { label: '13', value: 30, tone: 'info' },
          { label: '42', value: 900, tone: 'danger' },
          { label: '21', value: 35, tone: 'info' },
          { label: '88', value: 25, tone: 'info' },
          { label: '…', value: 30, tone: 'info' },
        ]}
        show={s === 0}
      />

      {/* after the shuffle: one task per partition */}
      <Lanes rows={BEFORE} tone="info" hot={2} show={s === 1} slow />
      <Label x={X0 + 1000 * PX} y={LANE_Y[2]! - 24} size="sm" tone="danger" anchor="end" show={s === 1} delay={1.2}>
        all 900 rows of customer 42
      </Label>
      <Label x={500} y={600} size="sm" tone="danger" wrap={900} show={s === 1} delay={2}>
        three tasks finish and wait; the stage ends when the straggler ends
      </Label>

      {/* doubling partitions does not help */}
      {EIGHT.map((r, i) => (
        <g key={`e${i}`}>
          <Label x={X0 - 30} y={205 + i * 45 + 7} size="xs" mono tone="muted" anchor="end" show={s === 2}>{`p${i}`}</Label>
          <Meter x={X0} y={205 + i * 45} w={r * PX} h={14} value={s === 2 ? 1 : 0} duration={0.8} delay={0.2} tone={i === 2 ? 'danger' : 'info'} show={s === 2} />
        </g>
      ))}
      <Label x={500} y={600} size="sm" tone="danger" wrap={900} show={s === 2} delay={0.8}>
        8 partitions: customer 42 still hashes to one partition
      </Label>

      {/* symptoms */}
      <Table
        x={100}
        y={190}
        label="Spark UI, stage summary (illustrative)"
        columns={['task metric', 'min', 'median', 'max']}
        colW={[260, 180, 180, 180]}
        rowH={62}
        rows={[
          ['duration', '2 s', '3 s', '41 min'],
          ['input rows', '40 K', '60 K', '9 M'],
          ['spill to disk', '0', '0', '12 GB'],
        ]}
        highlightCols={{ 3: 'danger' }}
        show={s === 3}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s === 3} delay={0.4}>
        max far above median = skew
      </Label>

      {/* the fixes */}
      <Table
        x={60}
        y={180}
        columns={['fix', 'when']}
        colW={[330, 560]}
        rowH={62}
        rows={[
          ['broadcast join', 'other side is small: no shuffle at all'],
          ['adaptive execution', 'let Spark split the big partition'],
          ['handle the hot value', 'e.g. NULL keys that never match'],
          ['salting', 'both sides large'],
        ]}
        highlightRows={{ 3: 'accent' }}
        show={s === 4}
      />

      {/* salting: hot key spread over all tasks */}
      <Lanes rows={AFTER} tone="success" show={s === 5} />
      {s === 5 &&
        [0, 1, 2, 3].map((k) => (
          <Travel key={`salt${k}`} path={[[X0 + 840, 170], [X0 + 840, LANE_Y[k]! - 26], [X0 + 330, LANE_Y[k]! - 26]]} label={`42·${k}`} tone="warning" absorb delay={0.2 + k * 0.25} duration={1.1} />
        ))}
      <Label x={500} y={600} size="sm" tone="success" wrap={900} show={s === 5} delay={1.6}>
        key + random salt 0..3: customer 42 becomes 4 keys on 4 tasks, 225 rows each
      </Label>

      {/* the other side: one copy per salt */}
      <Box x={180} y={370} w={230} h={62} label="customer 42" labelSize="sm" mono tone="danger" fill="soft" show={s === 6} />
      {[0, 1, 2, 3].map((k) => (
        <g key={`copy${k}`}>
          <Arrow from={[300, 370]} to={[560, LANE_Y[k]! + 8]} tone="warning" show={s === 6} delay={0.3 + k * 0.2} />
          <Box x={690} y={LANE_Y[k]! + 8} w={240} h={56} label={`42 · salt ${k}`} labelSize="sm" mono tone="warning" fill="soft" show={s === 6} delay={0.5 + k * 0.2} />
        </g>
      ))}
      <Label x={500} y={600} size="sm" tone="warning" wrap={900} show={s === 6} delay={1.4}>
        small side copied once per salt, so every (key, salt) still finds its match
      </Label>

      <CodeBlock
        x={50}
        y={170}
        w={900}
        code={'N = 4\nsalt = (F.rand() * N).cast("int")       # 0..N-1\nbig = orders.withColumn("salt", salt)\nsalts = spark.range(N).withColumnRenamed("id", "salt")\nsmall = customers.crossJoin(salts)\njoined = big.join(small, ["customer_id", "salt"])'}
        highlight={c.pick({ 7: [2, 3, 4, 5, 6], 8: [5] })}
        focus={s === 8}
        show={s >= 7 && s <= 8}
      />
      <Label x={500} y={470} size="sm" tone="muted" wrap={860} show={s === 7} delay={0.3}>
        random salt on the big side; every salt value on the small side; join on both
      </Label>
      <Label x={500} y={470} size="sm" tone="warning" wrap={860} show={s === 8} delay={0.3}>
        cost: the small side is now N times bigger. For a skewed groupBy: aggregate by (key, salt), then by key
      </Label>

      <Label x={500} y={380} size="md" tone="ink" wrap={860} show={s >= 9} delay={0.3}>
        One hot key, one partition, one straggler. Broadcast, let AQE split it, or salt the key.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One hot key, one slow task',
  steps: [
    { caption: 'Orders are joined to customers on `customer_id`. Most customers have a few dozen orders. Customer **42**, a huge reseller, has **900**. That uneven spread is **data skew** (numbers illustrative).', duration: 10500 },
    { caption: 'The join shuffles rows to partition `hash(customer_id) % 4`. The same key always goes to the same partition, so all 900 rows of customer 42 land in **one partition**, processed by **one task**. Three tasks finish and wait for this **straggler**.', duration: 13000 },
    {
      caption: 'Doubling the partitions changes nothing for the hot key: customer 42 still hashes to a single partition, so the slow task stays just as slow.',
      duration: 9500,
      checkpoint: {
        prompt: 'You double the number of shuffle partitions from 4 to 8. Does the slow task get faster?',
        options: ['Yes, it gets about twice as fast', 'No: every row of customer 42 still goes to one partition', 'The skew disappears completely'],
        answer: 1,
        explanation: 'More partitions spread different keys more thinly, but one key always maps to one partition, so its 900 rows stay together.',
      },
    },
    { caption: 'How you spot it: in the Spark UI, one task\'s duration, input and spill are far above the median. Max far above median means skew.', duration: 9000 },
    { caption: 'The fixes, simplest first: **broadcast** the other side if it is small (no shuffle at all), let **adaptive execution** split the big partition, handle a junk hot value like NULL separately, or **salt** the key.', duration: 12000 },
    { caption: '**Salting**: add a random **salt** from 0 to 3 to every big-side row and join on key plus salt. Customer 42 becomes four keys, `42·0` to `42·3`, which hash to different partitions: 225 rows each, and every task does a similar amount.', duration: 13000 },
    { caption: 'The other side must match every salt, so each small-side row is **copied once per salt value**. Customer 42\'s row appears four times, one for each salted key.', duration: 10000 },
    { caption: 'In code: a random salt column on the big side, a cross join with the salt values 0 to N−1 on the small side, then a join on both columns.', duration: 9000 },
    { caption: 'The cost: the copied side grows N times, so pick a small N. For a skewed `groupBy`, use the same trick in two steps: aggregate by key and salt, then aggregate those partial results by key.', duration: 11000 },
    { caption: 'Interview answer: skew is one key with far more rows; the shuffle sends them all to one partition, so one task straggles and more executors don\'t help. Broadcast the small side, let AQE split it, or salt the key and replicate the other side per salt.', duration: 12500 },
  ],
  Scene,
});
