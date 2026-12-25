'use client';
import { Arrow, Box, CodeBlock, Label, NetNode, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source systems ink · pipeline warning (and the copies it carries) · warehouse accent
 *   data marts info · a problem (disagreeing ids, deleted history) danger · trusted answers success
 */

const SOURCES = [
  { id: 'shop', kind: 'db' as const, label: 'shop DB', fmt: 'cust C-7', y: 240 },
  { id: 'crm', kind: 'server' as const, label: 'customers', fmt: 'id 007', y: 380 },
  { id: 'pay', kind: 'server' as const, label: 'payments', fmt: '03/12/26', y: 520 },
  { id: 'web', kind: 'storage' as const, label: 'web events', fmt: 'user=7', y: 660 },
];
const SRC_X = 90;
const PIPE: Point = [400, 450];
const WH = { x: 600, y: 150, w: 370, h: 570 };
const SHELVES = ['orders', 'customers', 'payments', 'web_events'];
const shelfY = (i: number) => 260 + i * 72;
const SHELF_X = WH.x + WH.w / 2;

const QUERY = `SELECT c.city,
       SUM(o.amount) AS revenue
FROM orders AS o
JOIN customers AS c
  ON c.id = o.customer_id
GROUP BY c.city;`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const sources = s <= 3;
  const shelves = s >= 2;

  return (
    <>
      <SceneTitle sub="many systems in, one trusted place to ask out">Data warehouse</SceneTitle>

      {/* sources and their disagreeing formats */}
      {SOURCES.map((src, i) => (
        <NetNode key={src.id} kind={src.kind} x={SRC_X} y={src.y} size={70} label={src.label} tone="ink" show={sources} delay={s === 0 ? i * 0.15 : 0} />
      ))}
      {SOURCES.map((src, i) => (
        <Label key={`f-${src.id}`} x={SRC_X + 70} y={src.y - 10} anchor="start" size="sm" mono tone="danger" show={s <= 1} delay={s === 0 ? 0.6 + i * 0.15 : 0}>
          {src.fmt}
        </Label>
      ))}
      <Box x={680} y={420} w={500} h={190} tone="accent" fill="soft" show={s === 0} delay={1.2}>
        <Label y={-50} size="sm" weight={650} tone="accent">revenue per city?</Label>
        <Label y={0} size="sm" tone="muted">orders live in one system,</Label>
        <Label y={36} size="sm" tone="muted">cities in another, ids disagree</Label>
      </Box>

      {/* the pipeline */}
      <Box x={PIPE[0]} y={PIPE[1]} w={170} h={110} label="pipeline" sub="nightly" tone="warning" fill="soft" show={s >= 1 && s <= 3} />
      <Label x={PIPE[0]} y={PIPE[1] + 90} size="xs" tone="warning" wrap={190} show={s === 1} delay={1.6}>
        extract · clean · combine
      </Label>
      {s === 1 && SOURCES.map((src, i) => <Travel key={`x-${src.id}`} path={[[SRC_X + 40, src.y + 25], [PIPE[0] - 85, PIPE[1]]]} label={src.fmt} delay={0.3 + i * 0.3} duration={1.1} absorb />)}

      {/* warehouse */}
      <Swimlane {...WH} title="data warehouse" sub="cleaned · combined · kept" tone="accent" active={s === 2 || s === 4 || s === 6} show={shelves} />
      {SHELVES.map((t, i) => (
        <Box key={t} x={SHELF_X} y={shelfY(i)} w={320} h={56} label={t} mono labelSize="sm" tone="accent" fill="surface" show={shelves} delay={s === 2 ? 1.2 + i * 0.2 : 0} opacity={s === 3 && i !== 0 ? 0.3 : 1} />
      ))}
      {s === 2 && SHELVES.map((t, i) => <Travel key={`l-${t}`} path={[[PIPE[0] + 85, PIPE[1]], [SHELF_X - 160, shelfY(i)]]} label={i === 1 ? 'customer 7' : 'rows'} delay={0.3 + i * 0.25} duration={1} absorb />)}
      <Label x={PIPE[0]} y={PIPE[1] + 90} size="xs" tone="success" wrap={190} show={s === 2} delay={0.8}>
        one id · one date format
      </Label>

      {/* history: the shop forgets, the warehouse keeps */}
      <Label x={SRC_X + 70} y={SOURCES[0]!.y - 10} anchor="start" size="sm" tone="danger" show={s === 3}>
        keeps 90 days
      </Label>
      <Table x={625} y={545} columns={['year', 'orders']} colW={[150, 170]} rowH={38} rows={[['2024', '41,200'], ['2025', '52,900'], ['2026', '60,100']]} highlightRows={{ 0: 'success', 1: 'success' }} show={s === 3} delay={0.4} />
      <Label x={PIPE[0]} y={PIPE[1] + 100} size="xs" tone="faint" show={s === 3} delay={0.6}>
        counts are illustrative
      </Label>

      {/* the query */}
      <CodeBlock x={40} y={150} w={530} lang="sql" code={QUERY} highlight={[3, 4]} show={s === 4} />
      <Table x={60} y={490} label="result" columns={['city', 'revenue']} colW={[170, 170]} rowH={46} rows={[['Mumbai', '18,400'], ['Pune', '12,950']]} highlightRows={{ 0: 'success' }} show={s === 4} delay={0.6} />
      <Label x={300} y={700} size="sm" tone="muted" wrap={560} show={s === 4} delay={0.9}>
        heavy reports run here, never on the live apps
      </Label>

      {/* data marts */}
      <NetNode kind="db" x={260} y={300} size={86} label="sales mart" tone="info" show={s === 5} delay={0.3} />
      <NetNode kind="db" x={260} y={560} size={86} label="finance mart" tone="info" show={s === 5} delay={0.5} />
      <Arrow from={[SHELF_X - 160, shelfY(0)]} to={[260, 300]} trim={[10, 60]} tone="info" draw show={s === 5} delay={0.3} />
      <Arrow from={[SHELF_X - 160, shelfY(2)]} to={[260, 560]} trim={[10, 60]} tone="info" draw show={s === 5} delay={0.5} />
      <Label x={260} y={680} size="sm" tone="muted" wrap={380} show={s === 5} delay={0.8}>
        one team's slice of the warehouse
      </Label>

      {/* the four properties */}
      {['integrated: many sources, one shape', 'historical: keeps years of data', 'organised by subject', 'read-optimised: big scans and totals'].map((p, i) => (
        <Box key={p} x={300} y={250 + i * 110} w={520} h={80} label={p} labelSize="sm" tone="accent" fill="soft" show={s === 6} delay={0.2 + i * 0.25} />
      ))}
    </>
  );
}

export default defineChapter({
  title: 'One tidy place to ask questions',
  steps: [
    { caption: 'Every application keeps its own database, and they disagree: customer 7 is `C-7` in one, `007` in another, dates have different formats. "Revenue per city?" needs orders from one system and cities from another.', duration: 10000 },
    { caption: 'A **pipeline** (a program that moves data) runs on a schedule, say every night. It **extracts** a copy of the new data from each source system.', duration: 8000 },
    { caption: 'On the way it **cleans and combines**: one id per customer, one date format. The result loads into the **data warehouse**, a separate database organised by subject: orders, customers, payments, web events.', duration: 10500 },
    {
      caption: 'The warehouse keeps **history**. The shop database deletes old orders to stay fast, but each nightly load added them to the warehouse first, so years of orders are still there.',
      duration: 10000,
      checkpoint: {
        prompt: 'The shop database keeps only the last 90 days of orders. Can the warehouse still report last year\'s revenue?',
        options: ['No, the orders are gone', 'Yes, the warehouse kept its own copy'],
        answer: 1,
        explanation: 'Each load copied the orders into the warehouse, which keeps them. A source can forget; the warehouse remembers.',
      },
    },
    { caption: 'Now one ordinary query joins orders from the shop with cities from the customer system. Analysts run their heavy reports here, so checkouts on the live apps never slow down. (Numbers are illustrative.)', duration: 10000 },
    { caption: 'A warehouse can hold hundreds of tables. A **data mart** is a smaller slice of it for one team or subject: a sales mart, a finance mart, with only the tables that team needs.', duration: 9000 },
    { caption: 'The interview answer: a data warehouse is a central analytical database, loaded by pipelines with cleaned data from many sources. It is **integrated, historical, organised by subject and read-optimised**.', duration: 10000 },
  ],
  Scene,
});
