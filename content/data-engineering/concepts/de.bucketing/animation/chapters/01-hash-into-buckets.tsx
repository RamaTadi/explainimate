'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   orders rows / buckets info · customers buckets success · the hash function ink
 *   customer 7 (the key we follow) and local joins accent · shuffle traffic danger
 */

/* Illustrative hash: for this demo hash(id) = id, so bucket = id % 4. */
const ORDERS = [7, 2, 5, 4, 7, 1, 6, 3];
const N = 4;
const ROW_X = 188;
const ROW_Y = 200;
const BX = [140, 380, 620, 860];
const OB_Y = 450;
const CB_Y = 640;
const ORDER_BUCKETS = ['4', '5 · 1', '2 · 6', '7 · 7 · 3'];
const CUST_BUCKETS = ['4 · 8', '1 · 5', '2 · 6', '3 · 7'];
const CUST_RANDOM = ['8 · 3', '1 · 6', '4 · 2', '7 · 5'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const diagram = s <= 5;
  const follow = s === 2;
  const shuffle = s === 5;

  return (
    <>
      <SceneTitle sub="bucket = hash(key) % N">Bucketing: a fixed number of files</SceneTitle>

      {/* the orders rows, by customer_id */}
      <Cells
        x={ROW_X}
        y={ROW_Y}
        values={ORDERS}
        keys={ORDERS.map((_, i) => `o${i}`)}
        label="orders · customer_id per row"
        indices={false}
        highlight={follow ? { 0: 'accent', 4: 'accent' } : {}}
        dim={s >= 3 ? ORDERS.map((_, i) => i) : []}
        show={diagram}
      />

      {/* the hash function */}
      <Box x={500} y={312} w={560} h={62} label="bucket = hash(customer_id) % 4" labelSize="sm" mono tone="ink" fill="surface" show={s >= 1 && s <= 2} />
      <Label x={500} y={360} size="xs" tone="faint" show={s === 1} delay={0.3}>
        illustrative hash: here hash(id) = id
      </Label>
      {s === 1 &&
        ORDERS.map((id, i) => (
          <Travel
            key={`t${i}`}
            path={[[cellX(ROW_X, i), ROW_Y + 40], [500, 290], [BX[id % N]!, OB_Y - 30]]}
            label={String(id)}
            tone="info"
            absorb
            delay={0.3 + i * 0.35}
            duration={1.3}
          />
        ))}

      {/* orders buckets */}
      {BX.map((x, b) => (
        <Box
          key={`ob${b}`}
          x={x}
          y={OB_Y}
          w={200}
          h={80}
          tone={follow && b === 3 ? 'accent' : 'info'}
          fill="soft"
          tag={`orders bucket ${b}`}
          glow={follow && b === 3}
          show={diagram && s >= 1}
        />
      ))}
      {BX.map((x, b) => (
        <Label key={`obl${b}`} x={x} y={OB_Y} size="sm" mono show={diagram && s >= 1} delay={s === 1 ? 3.4 : 0}>
          {ORDER_BUCKETS[b]!}
        </Label>
      ))}
      <Label x={500} y={535} size="sm" tone="accent" show={follow} delay={0.4}>
        same key, same bucket: always 4 files, however many customers
      </Label>

      {/* customers buckets: bucketed alike (or not, in the shuffle step) */}
      {BX.map((x, b) => (
        <Box
          key={`cb${b}`}
          x={x}
          y={CB_Y}
          w={200}
          h={80}
          tone={shuffle ? 'muted' : 'success'}
          fill="soft"
          tag={shuffle ? `customers file ${b + 1}` : `customers bucket ${b}`}
          show={diagram && s >= 3}
          delay={s === 3 ? b * 0.2 : 0}
        />
      ))}
      {BX.map((x, b) => (
        <Label key={`cbl${b}-${shuffle}`} x={x} y={CB_Y} size="sm" mono show={diagram && s >= 3} delay={s === 3 ? 0.4 + b * 0.2 : 0.2}>
          {shuffle ? CUST_RANDOM[b]! : CUST_BUCKETS[b]!}
        </Label>
      ))}

      {/* local joins: bucket i meets bucket i */}
      {BX.map((x, b) => (
        <Arrow key={`j${b}`} from={[x, OB_Y + 45]} to={[x, CB_Y - 70]} head="both" tone="accent" label="join" labelSize="xs" show={s === 4} delay={0.3 + b * 0.25} />
      ))}

      {/* the shuffle: every task needs every file */}
      {shuffle &&
        BX.flatMap((x1, i) =>
          BX.map((x2, j) => <Arrow key={`s${i}${j}`} from={[x1, OB_Y + 45]} to={[x2, CB_Y - 70]} tone="danger" dashed head="none" delay={0.2 + (i * 4 + j) * 0.05} />),
        )}
      <Label x={500} y={712} size="sm" tone={shuffle ? 'danger' : 'accent'} show={s === 4 || shuffle} delay={s === 4 ? 1.4 : 1}>
        {shuffle ? 'not bucketed: customer 7 could be anywhere, so rows cross the network' : 'each pair joins locally: no shuffle'}
      </Label>

      {/* the rules */}
      <Table
        x={60}
        y={170}
        columns={['rule', 'why']}
        colW={[340, 560]}
        rowH={64}
        rows={[
          ['same key column', 'key lands in the same bucket no.'],
          ['same bucket count', 'bucket i holds the same keys'],
          ['count fixed at write', 'changing N = full rewrite'],
          ['best for', 'many-valued keys, joined often'],
        ]}
        highlightRows={{ 0: 'accent', 1: 'accent' }}
        show={s >= 6}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s >= 7} delay={0.2}>
        Hash a column into N files; same key, same bucket; matching buckets join without a shuffle.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Hash rows into buckets',
  steps: [
    { caption: 'Eight orders, each with a `customer_id`. We want to split them into a **fixed number of files**, so that later joins on `customer_id` get cheap.', duration: 7500 },
    { caption: 'Each row goes through a **hash function**, which turns its key into a number. The bucket is that number modulo 4. Here the hash is illustrative: it just returns the id, so customer 6 goes to bucket 2.', duration: 11000 },
    { caption: 'Both orders of customer 7 land in bucket 3. The same key **always** lands in the same bucket, and there are always exactly 4 files, even with millions of customers.', duration: 9500 },
    { caption: 'Now bucket the `customers` table the same way: same column, same hash, same 4 buckets. Customer 7 sits in bucket 3 here too.', duration: 8000 },
    {
      caption: 'Joining `orders` with `customers`: bucket 3 of orders only needs bucket 3 of customers. Each pair joins **locally**, and no rows travel between machines.',
      duration: 10000,
      checkpoint: {
        prompt: 'Both tables are bucketed by `customer_id` into 4 buckets. To join them, which customers buckets does orders bucket 3 need?',
        options: ['All four customers buckets', 'Only customers bucket 3', 'None: bucketing stores the join result'],
        answer: 1,
        explanation: 'A key hashes to the same bucket number in both tables, so matching rows can only be in bucket 3 on the other side.',
      },
    },
    { caption: 'Without bucketing on the other side, customer 7 could be in any file. The engine must **shuffle**: send rows across the network so equal keys meet on one machine. That is usually the slowest step of a job.', duration: 11000 },
    { caption: 'The rules: same key column and same bucket count on both tables. The count is fixed when you write, so changing it means rewriting. It suits keys with many distinct values that are joined or grouped often.', duration: 10500 },
    { caption: 'The interview answer: bucketing hashes a column into a fixed number of files, so each key always lands in the same bucket. Tables bucketed alike join bucket by bucket, without a shuffle.', duration: 9000 },
  ],
  Scene,
});
