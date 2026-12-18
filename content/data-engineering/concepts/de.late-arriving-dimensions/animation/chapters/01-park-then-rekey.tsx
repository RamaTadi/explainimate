'use client';
import { BarChart, CodeBlock, Highlight, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   dimension ink · facts ink · incoming sale warning · missing / lost revenue danger
 *   Unknown member muted · real customer row success · re-key move accent · inferred placeholder info
 */

const DX = 50;
const FX = 520;
const TY = 200;
const RH = 46;
const dRow = (i: number) => TY + RH * (i + 1) + RH / 2;

const UNKNOWN = [-1, '—', 'Unknown', 'Unknown'];
const ASHA = [10, 201, 'Asha', 'Pune'];
const BEN = [11, 202, 'Ben', 'London'];
const RIYA = [12, 205, 'Riya', 'Delhi'];
const PLACEHOLDER = [12, 205, 'Unknown', 'Unknown'];

const REKEY = `UPDATE fact_sales f
SET customer_key = d.customer_key
FROM dim_customer d
WHERE f.customer_key = -1
  AND d.customer_id = f.customer_id
  AND f.sale_date >= d.valid_from AND f.sale_date < d.valid_to;`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const inferred = s === 6 || s === 7;
  const dim = s <= 1 ? [ASHA, BEN] : s === 2 ? [UNKNOWN, ASHA, BEN] : inferred ? [UNKNOWN, ASHA, BEN, s === 6 ? PLACEHOLDER : RIYA] : [UNKNOWN, ASHA, BEN, RIYA];
  const s9key = s === 0 ? '?' : s === 1 ? null : s <= 3 ? -1 : 12;
  const facts = [
    ['s7', 201, 10, 30],
    ['s8', 202, 11, 25],
    ['s9', 205, s9key, 40],
  ];
  const dimTones: Record<number, 'muted' | 'success' | 'info'> = s === 2 ? { 0: 'muted' } : s === 3 ? { 3: 'success' } : s === 6 ? { 3: 'info' } : s === 7 ? { 3: 'success' } : {};
  const factTones: Record<number, 'danger' | 'muted' | 'accent' | 'info'> = s <= 1 ? { 2: 'danger' } : s <= 3 ? { 2: 'muted' } : s === 4 ? { 2: 'accent' } : inferred ? { 2: 'info' } : {};
  const tables = s <= 7 && s !== 5;

  return (
    <>
      <SceneTitle sub="the fact is here, its customer row is not (yet)">Late-arriving dimension</SceneTitle>

      <Table x={DX} y={TY} columns={['key', 'id', 'name', 'city']} colW={[80, 80, 120, 130]} rowH={RH} rows={dim} rowKeys={dim.map((r) => r[0] as number)} highlightRows={dimTones} label={inferred ? 'dim_customer (inferred member)' : 'dim_customer'} show={tables} delay={s === 3 ? 0.9 : 0} />
      <Table x={FX} y={TY} columns={['sale', 'cust_id', 'cust_key', 'amt']} colW={[90, 120, 130, 90]} rowH={RH} rows={facts} rowKeys={['s7', 's8', 's9']} highlightRows={factTones} highlightCols={s === 2 ? { 1: 'muted' } : {}} label="fact_sales" show={tables} />

      {/* lookup fails */}
      {s === 0 && <Travel path={[[FX - 10, dRow(2)], [DX + 450, dRow(2)]]} label="205?" tone="warning" duration={1.2} delay={0.3} />}
      <Label x={DX + 210} y={dRow(1) + 70} size="sm" tone="danger" show={s === 0} delay={1.9}>
        no row for customer 205
      </Label>

      {/* wrong answers */}
      <Label x={500} y={510} size="sm" tone="danger" wrap={860} show={s === 1} delay={0.3}>
        Drop the sale → revenue is short by 40.
      </Label>
      <Label x={500} y={580} size="sm" tone="danger" wrap={860} show={s === 1} delay={0.9}>
        Store NULL as the key → an inner join to the dimension silently drops it, so revenue is still short.
      </Label>

      {/* revenue by city */}
      <Label x={500} y={500} size="sm" tone="muted" show={(s >= 2 && s <= 4) || inferred} delay={0.2}>
        revenue by city
      </Label>
      <BarChart
        x={220}
        y={545}
        w={560}
        h={130}
        max={45}
        bars={[
          { label: 'Pune', value: 30 },
          { label: 'London', value: 25 },
          { label: 'Unknown', value: s <= 3 || s === 6 ? 40 : 0, tone: 'muted' },
          { label: 'Delhi', value: s === 4 || s === 7 ? 40 : 0, tone: 'success' },
        ]}
        format={(v) => (v ? String(v) : '')}
        show={(s >= 2 && s <= 4) || inferred}
        delay={s === 4 ? 1.4 : 0}
      />

      {/* re-key */}
      {s === 4 && <Travel path={[[DX + 205, dRow(3)], [FX - 30, dRow(3)], [FX - 30, dRow(2)], [FX + 275, dRow(2)]]} label="12" tone="accent" duration={1.2} delay={0.2} absorb glow />}
      <Highlight x={FX + 275} y={dRow(2)} w={130} h={RH} tone="accent" show={s === 4} delay={1.3} />

      <CodeBlock x={40} y={170} w={920} size="xs" lineH={34} lang="sql" code={REKEY} title="the re-key job (runs after each dimension load)" highlight={[4, 5, 6]} show={s === 5} />
      <Label x={500} y={530} size="sm" tone="accent" wrap={880} show={s === 5} delay={0.5}>
        The date condition picks the version that was valid on the sale date.
      </Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={880} show={s === 5} delay={1}>
        Watch the count of facts still at -1: a growing number means a broken feed.
      </Label>

      <Label x={DX + 210} y={dRow(3) + 46} size="sm" tone="info" show={s === 6} delay={0.4}>
        placeholder: real key, unknown details
      </Label>
      <Label x={DX + 210} y={dRow(3) + 46} size="sm" tone="success" show={s === 7} delay={0.4}>
        filled in place, facts untouched
      </Label>

      <Label x={500} y={240} size="md" tone="ink" wrap={880} show={s === 8} delay={0.3}>
        Never drop the fact, never leave a NULL key.
      </Label>
      <Label x={500} y={330} size="md" tone="muted" wrap={880} show={s === 8} delay={0.6}>
        Unknown member (-1) + keep the natural key → re-key later
      </Label>
      <Label x={500} y={410} size="md" tone="info" wrap={880} show={s === 8} delay={0.9}>
        or inferred member: placeholder now → fill in later
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Park it, then re-key it',
  steps: [
    { caption: 'To load a sale, the pipeline looks up the customer\'s **surrogate key** (the warehouse-made id) from its **natural key** (`customer_id`). Sale s9 is for customer 205, but the customer feed is late: the lookup finds no row.', duration: 11000 },
    { caption: 'Two tempting answers, both wrong. Dropping the sale loses 40 of revenue. Storing a NULL key looks safe, but reports that inner join to the dimension drop the row anyway.', duration: 10000 },
    { caption: 'Fix 1: every dimension gets one special **Unknown member**, key -1. The sale loads now and points at it, and it **keeps its natural key**, 205, so it can be fixed later. Totals are right; 40 shows as Unknown.', duration: 11500 },
    { caption: 'Next day the customer feed delivers customer 205, Riya from Delhi. She gets surrogate key 12. The sale still points at -1.', duration: 8500 },
    {
      caption: 'A fix-up job **re-keys** the waiting facts: find rows with key -1, look up their saved `customer_id`, and write the real key, 12. The 40 moves from Unknown to Delhi.',
      duration: 11000,
      checkpoint: {
        prompt: 'Riya now has key 12, but sale s9 still says -1. What must happen?',
        options: ['Nothing: joins will find her automatically', 'Re-key: replace -1 with 12 using the saved customer_id 205', 'Delete and reload the whole fact table'],
        answer: 1,
        explanation: 'The fact still points at the Unknown row. Because it kept the natural key 205, a small update can swap in the real key 12.',
      },
    },
    { caption: 'The re-key job as SQL. With a Type 2 dimension a customer can have several versions, so the date condition picks the version that was valid on the sale date.', duration: 10000 },
    { caption: 'Fix 2, the **inferred member**: when the lookup fails, insert a placeholder row for 205 at once. It gets a real key, 12, with unknown details, and the sale uses 12 straight away.', duration: 10500 },
    { caption: 'When the real customer row arrives, the placeholder is **filled in place**. It was never a real version, so there is no history to keep, and the facts need no update at all.', duration: 10000 },
    { caption: 'Interview answer: load the fact anyway. Point it at an Unknown member and keep its natural key, then re-key it to the version valid on its date when the row arrives. Or insert an inferred placeholder row and fill it in later.', duration: 11500 },
  ],
  Scene,
});
