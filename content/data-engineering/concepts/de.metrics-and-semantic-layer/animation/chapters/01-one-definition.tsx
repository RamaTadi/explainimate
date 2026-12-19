'use client';
import { Arrow, Box, CodeBlock, Counter, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   orders table muted · sales dashboard warning · finance dashboard info
 *   the semantic layer success · a mismatch danger
 */

const ORDERS = [
  ['1', '100', 'completed'],
  ['2', '50', 'refunded'],
  ['3', '30', 'completed'],
  ['4', '20', 'cancelled'],
];

const GENERATED = `select country, sum(amount) from orders
where status = 'completed' group by country`;

const METRIC = `metric: revenue
  measure:    sum(amount)
  filter:     status = 'completed'
  dimensions: [day, country]`;


type Dash = { x: number; title: string; tone: Tone; sql: string; own: number };
const DASH: Dash[] = [
  { x: 255, title: 'sales dashboard', tone: 'warning', sql: 'select sum(amount)\nfrom orders', own: 200 },
  { x: 745, title: 'finance dashboard', tone: 'info', sql: "select sum(amount)\nfrom orders\nwhere status = 'completed'", own: 130 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const layer = s >= 3 && s <= 5;
  const shared = s >= 4 && s <= 5;
  const clash = s === 2;

  return (
    <>
      <SceneTitle sub="define a metric once, ask for it by name everywhere">Metrics and the semantic layer</SceneTitle>

      <Table
        x={30}
        y={190}
        label="orders"
        columns={['id', 'amount', 'status']}
        colW={[60, 120, 180]}
        rowH={46}
        rows={ORDERS}
        highlightRows={s === 1 || shared ? { 1: 'danger', 3: 'danger' } : {}}
        dimRows={s === 1 || shared ? [1, 3] : []}
        show={s <= 5}
      />

      {/* the semantic layer */}
      <CodeBlock code={METRIC} lang="text" x={440} y={180} w={530} lineH={36} title="semantic layer: revenue" lineNumbers={false} highlight={s === 3 ? [3] : []} highlightTone="success" show={layer} />

      {DASH.map((d, i) => {
        const appear = i === 0 ? s >= 0 : s >= 1;
        const value = shared ? 130 : d.own;
        const tone: Tone = clash ? 'danger' : shared ? 'success' : d.tone;
        return (
          <g key={d.title}>
            <Box x={d.x} y={470} w={450} h={56} label={d.title} labelSize="sm" tone={d.tone} fill="soft" show={appear && s <= 5} />
            <CodeBlock code={d.sql} lang="sql" x={d.x - 225} y={505} w={450} lineH={34} lineNumbers={false} show={appear && s <= 3} delay={0.3} />
            <Label x={d.x} y={560} size="sm" tone="success" show={shared} delay={0.6}>
              {s === 5 ? 'asks: revenue by country' : 'asks: revenue'}
            </Label>
            <Counter x={d.x} y={680} value={value} size="xl" tone={tone} label="revenue" show={appear && s <= 4 && s !== 3} delay={shared ? 1.2 : 0.8} />
            <Arrow from={[d.x < 500 ? 560 : 800, 400]} to={[d.x, 440]} tone="success" show={shared} delay={0.3} />
          </g>
        );
      })}

      <Label x={500} y={680} size="sm" tone="danger" wrap={200} show={clash}>
        same name, two formulas
      </Label>
      <Label x={705} y={300} size="sm" tone="danger" wrap={500} show={clash} delay={0.4}>
        the definition was copied into each tool, and the copies differ
      </Label>
      <CodeBlock code={GENERATED} lang="sql" x={170} y={600} w={660} lineH={36} title="SQL written by the layer" lineNumbers={false} show={s === 5} delay={0.8} />

      {/* summary: where it sits */}
      <Box x={500} y={250} w={640} h={80} label="dashboards · notebooks · other tools" labelSize="sm" tone="ink" fill="soft" show={s === 6} />
      <Box x={500} y={380} w={640} h={80} label="semantic layer: metric definitions" labelSize="sm" tone="success" fill="soft" glow glowTone="success" show={s === 6} delay={0.3} />
      <Box x={500} y={510} w={640} h={80} label="warehouse marts" labelSize="sm" tone="muted" fill="soft" show={s === 6} delay={0.6} />
      <Arrow from={[500, 470]} to={[500, 420]} tone="faint" show={s === 6} delay={0.6} />
      <Arrow from={[500, 340]} to={[500, 290]} tone="faint" show={s === 6} delay={0.3} />
      <Label x={500} y={640} size="sm" tone="muted" wrap={860} show={s === 6} delay={1}>
        It adds no data, only shared meaning, and someone must own each definition.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One definition, one number',
  steps: [
    { caption: 'Four orders. The sales team\'s dashboard computes **revenue** as the sum of every amount: 200.', duration: 8000 },
    { caption: 'The finance dashboard also computes revenue, but only for completed orders, leaving out the refund and the cancellation: 130.', duration: 9000 },
    { caption: 'Same name, two numbers. Nobody made a typo: each tool has its **own copy** of the formula, and the copies differ. Meetings start with arguing about whose revenue is right.', duration: 10500 },
    { caption: 'A **semantic layer** stores the metric once, as code: what to calculate, which rows count (the filter), and which **dimensions**, the columns you may group by, are allowed.', duration: 11000 },
    {
      caption: 'Both dashboards now ask the layer for `revenue` by name. The layer generates the SQL, filter included, and both show **130**.',
      duration: 10000,
      checkpoint: {
        prompt: 'Both dashboards now ask the semantic layer for "revenue". What do they show?',
        options: ['Sales 200, finance 130, as before', 'Both 130: the one definition includes the filter', 'Both 200'],
        answer: 1,
        explanation: 'Neither dashboard holds a formula any more. The layer applies the single definition, with its status filter, for every caller.',
      },
    },
    { caption: 'Asking for "revenue by country" works the same way: the layer writes the grouping and the filter. If finance later changes the definition, it changes in **one place**, reviewed like any code change.', duration: 11000 },
    { caption: 'The interview answer: a semantic layer sits between the marts and the tools, defines each metric once and generates the SQL, so every report shows the same number. The cost is owning the definitions.', duration: 10500 },
  ],
  Scene,
});
