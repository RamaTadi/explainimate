'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const COLS = ['id', 'customer_id'];
const COLW = [80, 170];
const TW = 250;
const NODE_Y = 345;
const TABLE_Y = 470;
const ROW_H = 44;
const BOTTOM = 728;

type Row = readonly [string, string];
const ALL: Row[] = [
  ['101', '1'],
  ['102', '3'],
  ['103', '1'],
  ['104', '2'],
];
const SHARD1 = ALL.filter((r) => r[1] === '1' || r[1] === '2');
const SHARD2 = ALL.filter((r) => r[1] === '3' || r[1] === '4');
const S1X = 270;
const S2X = 730;

const QUERY: Record<number, string> = {
  3: 'SELECT * FROM orders WHERE customer_id = 3;',
  4: 'SELECT * FROM orders WHERE amount > 10;',
  5: 'one transaction: customer 1 pays customer 3',
};

function Server({ x, label, sub, rows, tone = 'ink', active, hl }: { x: number; label: string; sub?: string; rows: Row[]; tone?: Tone; active?: boolean; hl?: Record<number, Tone> }) {
  return (
    <>
      <NetNode kind="db" x={x} y={NODE_Y} size={90} label={label} sub={sub} tone={tone} active={active} />
      <Table columns={COLS} colW={COLW} rowH={ROW_H} x={x - TW / 2} y={TABLE_Y} rows={rows} rowKeys={rows.map((r) => r[0])} highlightRows={hl} />
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sharded = s >= 2 && s <= 5;
  const q = QUERY[s];
  const s1Tone: Tone = s === 4 || s === 5 ? (s === 5 ? 'warning' : 'accent') : 'ink';
  const s2Tone: Tone = s === 3 || s === 4 ? 'accent' : s === 5 ? 'warning' : 'ink';

  return (
    <>
      <SceneTitle sub="split on one server, copy everywhere, or split across servers">Sharding</SceneTitle>

      {/* step 0: one server */}
      {s === 0 && <Server x={500} label="one server" sub="every read, write, byte" rows={ALL} />}

      {/* step 1: replication recap */}
      {s === 1 && (
        <>
          <Server x={180} label="primary" sub="all rows" rows={ALL} tone="accent" />
          <Server x={500} label="replica" sub="all rows" rows={ALL} />
          <Server x={820} label="replica" sub="all rows" rows={ALL} />
        </>
      )}

      {/* steps 2-5: sharding */}
      {sharded && (
        <>
          <Box x={500} y={200} w={600} h={q ? 80 : 56} label="app routes by customer_id" labelSize="sm" sub={q} mono={false} tone={s >= 3 ? 'accent' : 'muted'} />
          <Server x={S1X} label="shard 1" sub="customers 1 and 2" rows={SHARD1} tone={s1Tone} active={s === 4} hl={s === 4 ? { 0: 'success', 2: 'success' } : s === 5 ? { 0: 'warning' } : {}} />
          <Server x={S2X} label="shard 2" sub="customers 3 and 4" rows={SHARD2} tone={s2Tone} active={s === 3 || s === 4} hl={s === 3 || s === 4 ? { 0: 'success' } : s === 5 ? { 0: 'warning' } : {}} />
          <Arrow from={[440, 238]} to={[S1X, NODE_Y]} trim={[4, 52]} tone={s === 5 ? 'warning' : 'accent'} show={s === 4 || s === 5} />
          <Arrow from={[560, 238]} to={[S2X, NODE_Y]} trim={[4, 52]} tone={s === 5 ? 'warning' : 'accent'} show={s >= 3} />
          <Label x={500} y={TABLE_Y + 60} size="sm" tone="success" show={s === 3} wrap={200}>
            only shard 2 is asked
          </Label>
          <Label x={500} y={TABLE_Y + 60} size="sm" tone="accent" show={s === 4} wrap={200}>
            every shard asked, results merged
          </Label>
          <Label x={500} y={TABLE_Y + 60} size="sm" tone="warning" show={s === 5} wrap={200}>
            two servers must agree to commit
          </Label>
        </>
      )}

      {/* step 6: comparison */}
      <Table
        show={s === 6}
        label="three ways to spread data"
        columns={['', 'servers', 'each holds', 'scales']}
        colW={[200, 130, 170, 420]}
        rowH={60}
        x={40}
        y={200}
        rows={[
          ['partitioning', 'one', 'some rows', 'big-table queries, clean-up'],
          ['replication', 'many', 'all rows', 'reads, surviving a crash'],
          ['sharding', 'many', 'some rows', 'writes and storage'],
        ]}
        highlightRows={{ 2: 'accent' }}
      />
      <Label x={40} y={500} anchor="start" size="sm" tone="muted" wrap={920} show={s === 6}>
        often combined: replicate each shard, partition inside it
      </Label>
      <Label x={40} y={570} anchor="start" size="sm" tone="warning" wrap={920} show={s === 6}>
        shard last: fix queries, scale up, add replicas first
      </Label>
      <Label x={40} y={640} anchor="start" size="sm" tone="accent" wrap={920} show={s === 6}>
        shard key: in most queries, and spreads load evenly
      </Label>

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={940} show={s === 0}>
        one server does all the writing and holds all the data
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="info" wrap={940} show={s === 1}>
        replication: full copies; reads spread, writes still hit one primary
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={940} show={s === 2}>
        sharding: different rows on different servers, split by a shard key
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="success" wrap={940} show={s === 3}>
        the shard key is in the query: one shard answers
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={940} show={s === 4}>
        no shard key: ask every shard and merge the answers
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="warning" wrap={940} show={s === 5}>
        cross-shard joins and transactions need coordination
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Rows split across servers',
  steps: [
    { caption: 'One database server handles every read and every write, and stores every row. At some size it runs out of write capacity or disk.', duration: 7500 },
    { caption: 'Recall **replication**: full copies on several servers. Reads spread over the replicas, but each server still holds **all** rows and every write still goes to the one primary. (And **partitioning** splits a table into pieces on **one** server.)', duration: 10500 },
    { caption: '**Sharding** puts **different rows** on different servers, called **shards**. A column, the **shard key**, decides where each row lives: here customers 1 and 2 on shard 1, customers 3 and 4 on shard 2. Each shard writes and stores only its share.', duration: 11000 },
    { caption: 'A query that includes the shard key, `customer_id = 3`, is routed to the one shard that owns customer 3. Shard 1 does no work at all.', duration: 8000 },
    {
      caption: 'This query filters on `amount`, not on the shard key. Matching rows could be anywhere, so it is sent to **every** shard and the answers are merged. Orders 101, 104 (shard 1) and 102 (shard 2) come back.',
      checkpoint: {
        prompt: 'Orders are sharded by customer_id. Which shards must answer WHERE amount > 10?',
        options: ['Only shard 1', 'Only shard 2', 'Every shard, with the results merged'],
        answer: 2,
        explanation: 'The filter does not mention the shard key, so the app cannot know where matching rows live. It asks all shards and combines the answers.',
      },
      duration: 10500,
    },
    { caption: 'A payment from customer 1 to customer 3 changes rows on **both** shards in one transaction. The two servers must coordinate to commit together, which is slow and complex. Also: a very busy key makes a **hot shard**, and adding a shard means moving rows.', duration: 11000 },
    { caption: 'Interview answer: partitioning splits on one server, replication copies everything, sharding splits rows across servers. They are often combined. **Shard last**, and pick a key that most queries include and that spreads load evenly.', duration: 10500 },
  ],
  Scene,
});
