'use client';
import { Arrow, Box, Cells, CodeBlock, Label, Pipeline, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source, ingest, dashboard ink · bronze warning · silver info · gold accent
 *   passing checks / correct result success · failures and double counts danger
 */

const BLOCKS: { id: string; label: string; tone: Tone; from: number }[] = [
  { id: 'src', label: 'orders DB', tone: 'ink', from: 1 },
  { id: 'ing', label: 'ingest', tone: 'ink', from: 1 },
  { id: 'brz', label: 'bronze', tone: 'warning', from: 2 },
  { id: 'slv', label: 'silver', tone: 'info', from: 3 },
  { id: 'gld', label: 'gold', tone: 'accent', from: 4 },
  { id: 'dash', label: 'dashboard', tone: 'ink', from: 4 },
];
const bx = (i: number) => 85 + i * 163;
const CHAIN_Y = 250;
const focusBlock: Record<number, string[]> = { 1: ['src', 'ing'], 2: ['brz'], 3: ['slv'], 4: ['gld', 'dash'], 6: ['gld'], 7: ['gld'], 8: ['gld'] };

const INGEST = `SELECT * FROM orders
WHERE updated_at > :last_watermark;  -- changed rows`;
const OVERWRITE = `DELETE FROM gold.daily_sales WHERE order_date = :day;
INSERT INTO gold.daily_sales SELECT ... WHERE order_date = :day;`;

const DAYS = ['12', '13', '14', '15', '16', '17', '18'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chain = s >= 1;
  const failCheck = s === 7;

  return (
    <>
      <SceneTitle sub="build it block by block, and say why each exists">Designing a daily sales pipeline</SceneTitle>

      {/* step 0: requirements */}
      <Table
        x={90}
        y={170}
        label="0. clarify first"
        columns={['question', 'answer (example)']}
        colW={[260, 560]}
        rowH={62}
        rows={[
          ['source', 'orders table in the app database'],
          ['consumer', 'finance dashboard: sales per store'],
          ['freshness', "yesterday's numbers by 06:00"],
          ['history', 'any past day can be rebuilt'],
        ]}
        show={s === 0}
      />
      <Label x={500} y={540} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.8}>
        the answers decide the design: a daily deadline means a batch pipeline
      </Label>

      {/* the chain */}
      {BLOCKS.map((b, i) => {
        const built = s >= b.from;
        const goldFailed = failCheck && b.id === 'gld';
        return (
          <g key={b.id}>
            <Box
              x={bx(i)}
              y={CHAIN_Y}
              w={136}
              h={74}
              tone={goldFailed ? 'danger' : built ? b.tone : 'faint'}
              fill={built ? 'soft' : 'surface'}
              dashed={!built}
              label={b.label}
              labelSize="sm"
              glow={(focusBlock[s] ?? []).includes(b.id)}
              glowTone={goldFailed ? 'danger' : b.tone}
              show={chain}
            />
            {i < BLOCKS.length - 1 && <Arrow from={[bx(i), CHAIN_Y]} to={[bx(i + 1), CHAIN_Y]} trim={[70, 72]} tone={s >= BLOCKS[i + 1]!.from ? 'muted' : 'faint'} show={chain} />}
          </g>
        );
      })}
      <Label x={bx(4)} y={CHAIN_Y + 56} size="xs" tone="danger" weight={650} show={failCheck} delay={1}>
        not updated
      </Label>

      {/* step 1: incremental ingest */}
      <CodeBlock x={60} y={360} w={880} lang="sql" code={INGEST} highlight={[2]} title="1. ingest incrementally" show={s === 1} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 1} delay={0.8}>
        save the largest updated_at seen; the next run starts from it
      </Label>

      {/* step 2: bronze partitions */}
      {['2026-12-16', '2026-12-17', '2026-12-18'].map((d, i) => (
        <Box key={d} x={500} y={390 + i * 70} w={520} h={56} mono labelSize="sm" tone="warning" fill={i === 2 ? 'soft' : 'surface'} glow={i === 2} glowTone="warning" label={`bronze/orders/load_date=${d}/`} show={s === 2} delay={i * 0.2} />
      ))}
      <Label x={500} y={630} size="sm" tone="muted" wrap={860} show={s === 2} delay={0.8}>
        raw and unchanged, append-only: replay from here if a later step has a bug
      </Label>

      {/* step 3: silver */}
      <Table x={40} y={370} label="bronze rows" columns={['order_id', 'status', 'amount']} colW={[130, 130, 130]} rowH={50} rows={[['7', 'pending', '20.00'], ['7', 'paid', '20.00'], ['9', 'paid', 'N/A']]} dimRows={[0]} highlightRows={{ 2: 'danger' }} show={s === 3} />
      <Arrow from={[450, 470]} to={[560, 470]} tone="info" show={s === 3} delay={0.6} />
      <Table x={580} y={370} label="silver.orders" columns={['order_id', 'status', 'amount']} colW={[120, 120, 120]} rowH={50} rows={[['7', 'paid', '20.00']]} highlightRows={{ 0: 'info' }} show={s === 3} delay={0.8} />
      <Label x={760} y={520} size="xs" tone="danger" show={s === 3} delay={1.2}>
        order 9: bad amount, set aside in quarantine
      </Label>
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 3} delay={1.4}>
        cast types, set bad rows aside, keep the latest version of each order (upsert)
      </Label>

      {/* step 4: gold */}
      <Table x={200} y={370} label="gold.daily_sales (illustrative)" columns={['order_date', 'store', 'revenue']} colW={[220, 160, 220]} rowH={52} rows={[['2026-12-18', 'S1', '48,200'], ['2026-12-18', 'S2', '31,900']]} highlightRows={{ 0: 'accent', 1: 'accent' }} show={s === 4} />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 4} delay={0.8}>
        the dashboard reads only gold, so every team sees the same numbers
      </Label>

      {/* step 5: schedule */}
      <Pipeline
        x={60}
        y={450}
        colGap={175}
        w={150}
        h={68}
        stages={[
          { id: 'e', label: 'extract', col: 0, status: 'done' },
          { id: 'b', label: 'bronze', col: 1, status: 'done' },
          { id: 's', label: 'silver', col: 2, status: 'done' },
          { id: 'c', label: 'checks', col: 3, status: 'running' },
          { id: 'g', label: 'gold', col: 4, status: 'idle' },
        ]}
        edges={[['e', 'b'], ['b', 's'], ['s', 'c'], ['c', 'g']]}
        show={s === 5}
      />
      <Label x={500} y={370} size="sm" weight={650} show={s === 5}>
        one daily DAG · starts 02:00 · retries on failure
      </Label>
      <Label x={500} y={560} size="sm" tone="muted" wrap={860} show={s === 5} delay={0.6}>
        deadline 06:00: alert if the run is late, not only if it fails
      </Label>

      {/* step 6: idempotent overwrite */}
      <Box x={270} y={420} w={400} h={130} tone="danger" fill="soft" show={s === 6}>
        <Label y={-36} size="sm" weight={650} tone="danger">append, then retry</Label>
        <Label y={6} size="sm">Dec 18 written twice</Label>
        <Label y={42} size="md" mono weight={650} tone="danger">96,400</Label>
      </Box>
      <Box x={730} y={420} w={400} h={130} tone="success" fill="soft" show={s === 6} delay={0.6}>
        <Label y={-36} size="sm" weight={650} tone="success">overwrite the day</Label>
        <Label y={6} size="sm">same result every run</Label>
        <Label y={42} size="md" mono weight={650} tone="success">48,200</Label>
      </Box>
      <CodeBlock x={40} y={520} w={920} lang="sql" size="xs" lineH={36} lineNumbers={false} code={OVERWRITE} title="in one transaction" show={s === 6} delay={1.2} />

      {/* step 7: quality checks */}
      <Table
        x={140}
        y={360}
        label="checks before gold"
        columns={['check', 'result']}
        colW={[420, 300]}
        rowH={52}
        rows={[
          ['order_id unique', 'pass'],
          ['amount not null', 'pass'],
          ['row count vs normal', 'FAIL: 40% of usual'],
        ]}
        highlightRows={{ 0: 'success', 1: 'success', 2: 'danger' }}
        show={failCheck}
      />
      <Label x={500} y={600} size="sm" tone="danger" weight={650} wrap={860} show={failCheck} delay={0.8}>
        stop, keep yesterday&apos;s good gold, alert the owner
      </Label>
      <Label x={500} y={650} size="xs" tone="muted" wrap={860} show={failCheck} delay={1.2}>
        wrong numbers on a dashboard do more harm than late ones
      </Label>

      {/* step 8: lookback and backfill */}
      <Cells values={DAYS} x={160} y={400} keys={DAYS} indices={false} label="gold partitions, Dec 12-18: each run rebuilds the last 3" highlight={{ 4: 'accent', 5: 'accent', 6: 'accent' }} show={s === 8} />
      <Cells values={DAYS} x={160} y={560} keys={DAYS.map((d) => `b${d}`)} indices={false} label="backfill after a logic fix: rerun every past day" highlight={{ 0: 'warning', 1: 'warning', 2: 'warning', 3: 'warning', 4: 'warning', 5: 'warning', 6: 'warning' }} show={s === 8} delay={1.2} />

      {/* step 9: summary */}
      <Table
        x={90}
        y={350}
        columns={['block', 'why']}
        colW={[350, 500]}
        rowH={44}
        rows={[
          ['requirements', 'sources, consumers, deadline'],
          ['incremental ingest', 'read only what changed'],
          ['bronze, silver, gold', 'raw, clean, business-ready'],
          ['daily DAG + retries', 'runs itself, on time'],
          ['overwrite per day', 'retries and backfills are safe'],
          ['checks + alerts', 'bad data never reaches gold'],
        ]}
        show={s >= 9}
      />
    </>
  );
}

export default defineChapter({
  title: 'A daily sales pipeline',
  steps: [
    {
      caption: 'Design a daily sales pipeline. Start with questions, not tools: where the data comes from, who reads it, how fresh it must be, and whether the past must be rebuildable.',
      duration: 10000,
    },
    {
      caption: '**Ingest incrementally**: extract only rows changed since the last run, using the `updated_at` watermark. The source is not fully scanned every night.',
      duration: 9500,
    },
    {
      caption: 'Land the extract in **bronze**, unchanged and append-only, one folder per load date. If a later step has a bug, you replay from here instead of asking the source again.',
      duration: 9500,
    },
    {
      caption: '**Silver** cleans: cast types, set bad rows aside, and keep only the latest version of each order with an upsert. Order 7 appears once, as paid.',
      duration: 9500,
    },
    {
      caption: '**Gold** aggregates silver into `daily_sales` per date and store. The dashboard reads only gold, so finance always sees one agreed number.',
      duration: 8500,
    },
    {
      caption: 'Schedule it as one daily **DAG**, the scheduler\'s graph of tasks, starting at 02:00 with retries. Alert if it runs late too, because the promise is "by 06:00".',
      duration: 9500,
    },
    {
      caption: 'The gold task crashes after writing, and the scheduler retries it. If it **appends**, 18 December is counted twice. If it **overwrites that day\'s partition** in one transaction, the retry gives the same answer.',
      duration: 12000,
      checkpoint: {
        prompt: 'The gold task writes 18 December, crashes, and is retried. What keeps the dashboard from showing double revenue?',
        options: ['Retrying fewer times', 'Each run deletes and rewrites that day\'s partition, in one transaction', 'Appending with a new timestamp'],
        answer: 1,
        explanation: 'An overwrite of the day\'s partition is idempotent: running it twice leaves the same rows as running it once.',
      },
    },
    {
      caption: '**Quality checks** run before gold. Today the row count is 40% of normal, so the run stops, gold keeps yesterday\'s good numbers, and the owner is alerted.',
      duration: 10000,
    },
    {
      caption: 'Orders change after their day, like refunds, so each run rebuilds the last 3 days of gold: a **lookback window**. After a logic fix, **backfill** by rerunning past days. Overwrites make both safe.',
      duration: 11000,
    },
    {
      caption: 'The interview answer: clarify requirements, ingest incrementally, bronze, silver, gold, one daily DAG with retries, tasks that overwrite their day, and checks with alerts that guard gold.',
      duration: 10000,
    },
  ],
  Scene,
});
