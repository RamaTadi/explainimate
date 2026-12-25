'use client';
import { Box, Label, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   bronze layer warning · silver layer info · gold layer success
 *   records in flight ink · bad rows and bugs danger · rebuild accent
 */

type LaneDef = { x: number; title: string; sub: string; tone: Tone };
const LANES: LaneDef[] = [
  { x: 30, title: 'bronze', sub: 'raw, as received', tone: 'warning' },
  { x: 352, title: 'silver', sub: 'clean, deduped, typed', tone: 'info' },
  { x: 674, title: 'gold', sub: 'business-ready', tone: 'success' },
];
const LW = 300;
const TOP = 140;
const TAB_Y = 270;

const BRONZE = [
  ['7', '"12.50"', '"in"'],
  ['7', '"12.50"', '"in"'],
  ['8', '"N/A"', '"IN"'],
  ['9', '"30"', '"In"'],
];
const SILVER = [
  ['7', '12.50', 'IN'],
  ['9', '30.00', 'IN'],
];
const SILVER_FIXED = [
  ['7', '12.50', 'IN'],
  ['8', '0.00', 'IN'],
  ['9', '30.00', 'IN'],
];

const across = (from: number, to: number, y: number): Point[] => [
  [LANES[from]!.x + LW - 40, y],
  [LANES[to]!.x + 40, y],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 5;
  const fixed = s >= 5;
  const bug = s === 4;
  const silverRows = fixed ? SILVER_FIXED : SILVER;

  return (
    <>
      <SceneTitle sub="each layer cleaner and closer to the business">Bronze, silver, gold</SceneTitle>

      {LANES.map((l, i) => (
        <Swimlane key={l.title} x={l.x} y={TOP} w={LW} h={440} title={l.title} sub={l.sub} tone={l.tone} active={s === i || (s === 5 && i > 0)} dim={s === 3 && i !== 2} show={lanes && s >= i} delay={0.1} focusDelay={s === 5 ? 1.4 : 0} />
      ))}

      {/* raw events arriving */}
      {s === 0 && BRONZE.map((_, i) => <Travel key={`in${i}`} path={[[LANES[0]!.x + LW / 2, 720], [LANES[0]!.x + LW / 2, TAB_Y + 80]]} label="event" tone="muted" absorb delay={i * 0.25} />)}

      {/* bronze: everything kept, problems included */}
      <Table
        x={40}
        y={TAB_Y}
        columns={['id', 'amt', 'country']}
        colW={[55, 120, 105]}
        rowH={46}
        rows={BRONZE}
        highlightRows={s === 0 ? { 1: 'danger', 2: 'danger' } : s === 5 ? { 2: 'accent' } : {}}
        show={lanes}
        dimRows={s === 3 ? [0, 1, 2, 3] : []}
        delay={s === 0 ? 1 : 0}
      />
      <Label x={180} y={540} size="sm" tone="danger" wrap={260} show={s === 0} delay={1.6}>
        a duplicate, a bad amount, text values
      </Label>

      {/* silver */}
      {s === 1 && <Travel key="clean" path={across(0, 1, TAB_Y - 30)} label="clean" tone="info" absorb />}
      <Table key={fixed ? 'fixed' : 'first'} x={362} y={TAB_Y} columns={['id', 'amount', 'country']} colW={[55, 115, 110]} dimRows={s === 3 ? [0, 1] : []} rowH={46} rows={silverRows} highlightRows={bug ? { 0: 'danger', 1: 'danger' } : fixed ? { 1: 'accent' } : {}} show={lanes && s >= 1} delay={s === 1 ? 1.1 : s === 5 ? 1.4 : 0} />
      <Box x={500} y={650} w={420} h={80} label="quarantine: id 8, amt N/A" labelSize="sm" mono tone="danger" fill="soft" dashed show={s === 1 || s === 2} delay={1.3} />
      <Label x={500} y={480} size="sm" tone="info" wrap={260} show={s === 1} delay={1.6}>
        deduped, typed, one country format
      </Label>

      {/* gold */}
      {s === 2 && <Travel key="agg" path={across(1, 2, TAB_Y - 30)} label="aggregate" tone="success" absorb />}
      <Table key={fixed ? 'gfixed' : 'gfirst'} x={679} y={TAB_Y} columns={['country', 'orders', 'revenue']} colW={[100, 90, 100]} rowH={46} rows={[['IN', fixed ? '3' : '2', '42.50']]} highlightRows={bug ? { 0: 'danger' } : fixed ? { 0: 'accent' } : { 0: 'success' }} show={lanes && s >= 2} delay={s === 2 ? 1.1 : s === 5 ? 2.2 : 0} />
      <Label x={815} y={420} size="sm" tone="success" wrap={260} show={s === 2} delay={1.6}>
        one row per country, ready for a dashboard
      </Label>

      {/* who reads which layer */}
      {[
        { x: 185, text: 'engineers: replay, debug', tone: 'warning' as Tone },
        { x: 500, text: 'analysts, data scientists', tone: 'info' as Tone },
        { x: 815, text: 'dashboards, reports', tone: 'success' as Tone },
      ].map((u, i) => (
        <Label key={u.text} x={u.x} y={610} size="sm" tone={u.tone} wrap={280} show={s === 3} delay={i * 0.2}>
          {u.text}
        </Label>
      ))}

      {/* a rule changes: rebuild from bronze */}
      <Box x={500} y={650} w={760} h={80} label="new rule: N/A means a free order (amount 0)" labelSize="sm" tone="danger" fill="soft" show={bug} delay={0.2} />
      <Label x={500} y={720} size="sm" tone="muted" show={bug} delay={0.8}>
        the source deleted that week of data long ago
      </Label>
      {s === 5 && <Travel key="r1" path={across(0, 1, TAB_Y - 30)} label="rebuild" tone="accent" glow absorb />}
      {s === 5 && <Travel key="r2" path={across(1, 2, TAB_Y - 30)} label="rebuild" tone="accent" glow absorb delay={1.3} />}
      <Label x={500} y={650} size="sm" tone="accent" wrap={800} show={s === 5} delay={2.4}>
        silver and gold rebuilt from bronze: no call to the source
      </Label>

      {/* summary */}
      <Table
        x={60}
        y={190}
        columns={['layer', 'holds', 'read by']}
        colW={[140, 470, 270]}
        rowH={66}
        rows={[
          ['bronze', 'raw data exactly as it arrived', 'engineers'],
          ['silver', 'cleaned, deduped, typed rows', 'analysts, DS'],
          ['gold', 'business-ready aggregates', 'dashboards'],
        ]}
        highlightRows={{ 0: 'warning', 1: 'info', 2: 'success' }}
        show={s === 6}
      />
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={s === 6} delay={0.4}>
        A naming convention, not a product: what matters is each layer's contract.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From raw to ready',
  steps: [
    { caption: 'Order events arrive and land in **bronze** exactly as the source sent them: a duplicate, an amount of `"N/A"`, numbers stored as text, three spellings of one country. Nothing is fixed here, only kept.', duration: 11000 },
    { caption: 'A job builds **silver** from bronze: duplicates removed, amounts cast to numbers, countries in one format. The bad row is set aside in a **quarantine** table for someone to check, not silently lost.', duration: 11000 },
    {
      caption: '**Gold** is built from silver for one purpose: here, orders and revenue per country. One small, ready table that a dashboard reads directly.',
      duration: 9500,
      checkpoint: {
        prompt: 'Silver now holds clean order rows. What belongs in the gold layer?',
        options: ['Another copy of the raw events', 'Business-ready tables, such as revenue per country', 'Only the quarantined rows'],
        answer: 1,
        explanation: 'Gold is shaped for its users: aggregates or models that a dashboard or report can read as they are.',
      },
    },
    { caption: 'Each layer has its own readers. Engineers use bronze to replay and debug, analysts and data scientists use detailed silver rows, dashboards read gold so every team sees the same numbers.', duration: 10500 },
    { caption: 'A month later the business explains that `"N/A"` meant a free order, worth 0. Silver and gold are now **wrong**: order 8 is missing. The source system deleted that week of data long ago.', duration: 10500 },
    { caption: 'Because bronze kept the raw rows, you fix the rule and **rebuild** silver and gold from bronze. Order 8 appears with amount 0 and gold now counts 3 orders. This replay is why bronze is never thrown away.', duration: 11500 },
    { caption: 'The interview answer: bronze keeps raw data as it arrived, silver holds cleaned and typed rows, gold holds business-ready tables. Keeping bronze lets you rebuild everything when a rule changes.', duration: 9500 },
  ],
  Scene,
});
