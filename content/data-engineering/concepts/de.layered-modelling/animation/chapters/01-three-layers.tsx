'use client';
import { Arrow, Box, Brace, CodeBlock, Label, SceneTitle, Swimlane, Table, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   raw sources warning · staging info · intermediate muted · marts success
 *   a source change danger · the one fix accent
 */

type LaneDef = { x: number; title: string; sub: string; tone: Tone };
const LANES: LaneDef[] = [
  { x: 20, title: 'raw', sub: 'as loaded', tone: 'warning' },
  { x: 266, title: 'staging', sub: 'one clean copy', tone: 'info' },
  { x: 512, title: 'intermediate', sub: 'joins, reshaping', tone: 'muted' },
  { x: 758, title: 'marts', sub: 'business tables', tone: 'success' },
];
const LW = 222;
const TOP = 140;
const cx = (i: number) => LANES[i]!.x + LW / 2;
const BW = 200;
const BH = 64;

// model rows: orders, payments, customers
const Y = { orders: 270, payments: 380, customers: 520, int: 325 };

type Model = { id: string; lane: number; y: number; label: string; sub: string };
const MODELS: Model[] = [
  { id: 'r-o', lane: 0, y: Y.orders, label: 'orders', sub: 'o_id, cust, ts' },
  { id: 'r-p', lane: 0, y: Y.payments, label: 'payments', sub: 'o_id, amt_cents' },
  { id: 'r-c', lane: 0, y: Y.customers, label: 'customers', sub: 'c_id, nm' },
  { id: 's-o', lane: 1, y: Y.orders, label: 'stg_orders', sub: 'renamed, typed' },
  { id: 's-p', lane: 1, y: Y.payments, label: 'stg_payments', sub: 'amount, typed' },
  { id: 's-c', lane: 1, y: Y.customers, label: 'stg_customers', sub: 'renamed, typed' },
  { id: 'i-o', lane: 2, y: Y.int, label: 'int_orders', sub: '+ payments' },
  { id: 'm-f', lane: 3, y: Y.int, label: 'fct_orders', sub: 'fact' },
  { id: 'm-d', lane: 3, y: Y.customers, label: 'dim_customers', sub: 'dimension' },
];
const EDGES: [string, string][] = [
  ['r-o', 's-o'],
  ['r-p', 's-p'],
  ['r-c', 's-c'],
  ['s-o', 'i-o'],
  ['s-p', 'i-o'],
  ['i-o', 'm-f'],
  ['s-c', 'm-d'],
];
const byId = new Map(MODELS.map((m) => [m.id, m]));
const right = (m: Model): Point => [cx(m.lane) + BW / 2, m.y];
const left = (m: Model): Point => [cx(m.lane) - BW / 2, m.y];

const STG_SQL = `select pay_id as payment_id, o_id as order_id,
       amt_cents / 100.0 as amount
from {{ source('shop', 'payments') }}`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 5;
  const change = s === 4;

  const toneOf = (m: Model): Tone => {
    if (change && m.id === 'r-p') return 'danger';
    if (change && m.id === 's-p') return 'accent';
    return LANES[m.lane]!.tone;
  };

  return (
    <>
      <SceneTitle sub="each layer has one job and reads only the layer before it">Staging, intermediate, marts</SceneTitle>

      {LANES.map((l, i) => (
        <Swimlane key={l.title} x={l.x} y={TOP} w={LW} h={460} title={l.title} sub={l.sub} tone={l.tone} active={s === i} dim={change && i === 2} show={flow && s >= i} />
      ))}

      {EDGES.map(([a, b]) => {
        const ma = byId.get(a)!;
        const mb = byId.get(b)!;
        return <Arrow key={`${a}-${b}`} from={right(ma)} to={left(mb)} trim={[4, 6]} tone={change && (a === 'r-p' || a === 's-p') ? 'accent' : 'faint'} show={flow && s >= mb.lane} delay={0.4} />;
      })}

      {MODELS.map((m) => (
        <Box
          key={m.id}
          x={cx(m.lane)}
          y={m.y}
          w={BW}
          h={BH}
          label={m.id === 'r-p' && s === 4 ? 'payments' : m.label}
          sub={m.id === 'r-p' && s === 4 ? 'amount_cents' : m.sub}
          mono
          labelSize="sm"
          tone={toneOf(m)}
          fill="soft"
          glow={change && m.id === 's-p'}
          glowTone="accent"
          show={flow && s >= m.lane}
          delay={m.lane === s ? 0.3 : 0}
        />
      ))}

      {/* step 0: raw is messy */}
      <Label x={500} y={650} size="sm" tone="warning" wrap={900} show={s === 0} delay={0.6}>
        cryptic names, amounts in cents, dates stored as text
      </Label>

      {/* step 1: a staging model */}
      <CodeBlock code={STG_SQL} lang="sql" x={30} y={612} w={940} lineH={36} title={undefined} lineNumbers={false} show={s === 1} delay={0.6} />

      {/* step 2 */}
      <Label x={500} y={650} size="sm" tone="muted" wrap={900} show={s === 2} delay={0.6}>
        {"int_orders = ref('stg_orders') joined with ref('stg_payments')"}
      </Label>

      {/* step 3 */}
      <Label x={500} y={650} size="sm" tone="success" wrap={900} show={s === 3} delay={0.8}>
        a star schema: dashboards and analysts read only this layer
      </Label>

      {/* step 4: source change */}
      <Label x={500} y={650} size="sm" tone="accent" wrap={900} show={change} delay={0.8}>
        edit stg_payments only: everything downstream is untouched
      </Label>

      {/* step 5: medallion mapping */}
      <Brace x1={30} x2={232} y={615} label="bronze" tone="warning" show={s === 5} />
      <Brace x1={276} x2={724} y={615} label="silver" tone="info" show={s === 5} delay={0.3} />
      <Brace x1={768} x2={970} y={615} label="gold" tone="success" show={s === 5} delay={0.6} />

      {/* summary */}
      <Table
        x={40}
        y={190}
        columns={['layer', 'job', 'reads from']}
        colW={[230, 430, 260]}
        rowH={66}
        rows={[
          ['staging', 'one clean 1:1 copy per source', 'raw (source)'],
          ['intermediate', 'joins and reshaping', 'staging'],
          ['marts', 'facts and dimensions', 'earlier layers'],
        ]}
        highlightRows={{ 0: 'info', 1: 'muted', 2: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.4}>
        Marts never read raw tables, and staging never joins.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three layers, three jobs',
  steps: [
    { caption: 'Three **raw** tables land in the warehouse exactly as the shop app wrote them: cryptic column names like `o_id`, amounts in cents, dates stored as text.', duration: 9000 },
    { caption: 'The **staging** layer makes exactly one model per raw table. It renames columns, casts types and converts cents to currency. No joins, no business rules. Only staging reads raw tables, through `source()`.', duration: 12000 },
    { caption: 'The **intermediate** layer joins and reshapes staging models into reusable building blocks. `int_orders` joins each order with its payments, using `ref()` to read the staging models.', duration: 10500 },
    {
      caption: 'The **marts** layer holds the business-facing tables, usually a star schema: the fact table `fct_orders` and the dimension `dim_customers`. Dashboards and analysts read only these.',
      duration: 10500,
      checkpoint: {
        prompt: 'A revenue dashboard needs order amounts per customer. Which layer should it read?',
        options: ['The raw payments table', 'The staging model stg_payments', 'The marts: fct_orders and dim_customers'],
        answer: 2,
        explanation: 'Dashboards read marts, the business-facing facts and dimensions. Raw and staging are inputs that the project shapes for them.',
      },
    },
    { caption: 'The shop renames `amt_cents` to `amount_cents`. Only `stg_payments` reads that column, so you edit **one file**. Every model downstream still sees `amount` and keeps working.', duration: 11500 },
    { caption: 'This is the medallion idea with different names: raw sources are **bronze**, staging and intermediate are **silver**, marts are **gold**.', duration: 9000 },
    { caption: 'The interview answer: staging makes one clean copy per source, intermediate joins and reshapes, marts hold the facts and dimensions people query. Each layer reads only the one before it.', duration: 10000 },
  ],
  Scene,
});
