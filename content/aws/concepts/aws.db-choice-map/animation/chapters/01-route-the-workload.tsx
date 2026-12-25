'use client';
import { Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   workload cards ink · the card being routed and its path warning
 *   the matching database accent once chosen, then success · trade-off panel: DynamoDB info, Aurora success
 * Workloads are illustrative examples.
 */

const PAIRS = [
  { w: 'orders + payments: joins, transactions', db: 'RDS / Aurora', step: 1 },
  { w: 'shopping carts: get by key, huge spikes', db: 'DynamoDB', step: 2 },
  { w: 'sessions, leaderboard: sub-ms reads', db: 'ElastiCache', step: 3 },
  { w: 'product catalog as JSON documents', db: 'DocumentDB', step: 4 },
  { w: 'fraud rings: links many hops deep', db: 'Neptune (graph)', step: 4 },
  { w: 'sensor readings over time', db: 'Timestream', step: 5 },
  { w: 'yearly sales reports over history', db: 'Redshift (warehouse)', step: 5 },
];
const rowY = (k: number) => 205 + k * 74;
const CARD_X = 235;
const DB_X = 765;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const map = s <= 5;

  const cardTone = (k: number): Tone => (PAIRS[k]!.step === s ? 'warning' : 'ink');
  const dbTone = (k: number): Tone => (PAIRS[k]!.step === s ? 'accent' : PAIRS[k]!.step < s ? 'success' : 'faint');

  return (
    <>
      <SceneTitle sub="match the data's shape to a purpose-built store">Picking a database</SceneTitle>

      <Label x={CARD_X} y={160} size="sm" tone="muted" show={map}>
        workload
      </Label>
      <Label x={DB_X} y={160} size="sm" tone="muted" show={map}>
        AWS service
      </Label>
      {PAIRS.map((p, k) => (
        <Box key={`w${k}`} x={CARD_X} y={rowY(k)} w={420} h={58} label={p.w} labelSize="xs" tone={cardTone(k)} fill={cardTone(k) === 'warning' ? 'soft' : 'surface'} show={map} delay={s === 0 ? k * 0.2 : 0} />
      ))}
      {PAIRS.map((p, k) => (
        <Box key={`d${k}`} x={DB_X} y={rowY(k)} w={330} h={58} label={p.step <= s ? p.db : '?'} labelSize="sm" tone={dbTone(k)} fill={p.step <= s ? 'soft' : 'surface'} glow={p.step === s} glowTone="accent" show={map} delay={p.step === s ? 1.3 : 0} />
      ))}
      {map && PAIRS.map((p, k) =>
        p.step === s ? (
          <Travel key={`t${k}`} path={[[CARD_X + 210, rowY(k)], [DB_X - 165, rowY(k)]]} size="xs" tone="warning" delay={0.3 + (k % 2) * 0.4} duration={1} absorb />
        ) : null,
      )}
      <Label x={500} y={735} size="xs" tone="muted" show={s === 0} delay={1.6}>
        first ask: what is stored, and what exact questions does the app ask?
      </Label>

      {/* step 6: DynamoDB vs Aurora */}
      <Label x={270} y={210} size="md" tone="info" show={s === 6}>
        DynamoDB
      </Label>
      <Label x={730} y={210} size="md" tone="success" show={s === 6}>
        Aurora
      </Label>
      {['known, simple lookups by key', 'huge or unpredictable traffic', 'steady ms reads, no servers to size'].map((t, i) => (
        <Box key={`y${i}`} x={270} y={300 + i * 100} w={420} h={76} label={t} labelSize="sm" tone="info" fill="soft" show={s === 6} delay={i * 0.3} />
      ))}
      {['joins, multi-table transactions', 'reports and ad-hoc SQL', 'questions still changing'].map((t, i) => (
        <Box key={`a${i}`} x={730} y={300 + i * 100} w={420} h={76} label={t} labelSize="sm" tone="success" fill="soft" show={s === 6} delay={1 + i * 0.3} />
      ))}
      <Label x={500} y={630} size="sm" tone="muted" wrap={820} show={s === 6} delay={2}>
        unsure? start relational; using two stores side by side is normal
      </Label>

      <Label x={500} y={420} size="md" wrap={820} show={s === 7} delay={0.2}>
        Start from the data's shape and access patterns, pick the purpose-built store that fits, and default to relational unless a clear need says otherwise.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Route each workload to its database',
  steps: [
    { caption: 'An online shop has seven kinds of data, each with its own shape and questions. AWS has a **purpose-built** database for each common shape. The first question is always: what is stored, and what does the app ask?', duration: 13000 },
    { caption: 'Orders and payments are tables linked together, need joins and must update several rows in one **transaction**. That is relational: **RDS or Aurora**.', duration: 10500 },
    { caption: 'Shopping carts are fetched by one key, the user id, and traffic spikes hugely in a sale. Simple lookups at any scale: **DynamoDB**.', duration: 10500 },
    { caption: 'Sessions and a live leaderboard must answer in well under a millisecond. Data kept in memory: **ElastiCache**, in front of the main store.', duration: 10500 },
    {
      caption: 'Catalog entries are JSON documents queried by their fields: **DocumentDB**. Fraud rings are about links, account to card to device, followed many hops: a **graph** database, **Neptune**.',
      duration: 13500,
      checkpoint: {
        prompt: 'Fraud detection must follow links from an account to its cards, to other accounts using those cards, several hops deep. Which kind of database fits?',
        options: ['A key-value store such as DynamoDB', 'A graph database such as Neptune', 'A cache such as ElastiCache'],
        answer: 1,
        explanation: 'A graph database stores things and the links between them, so following links many steps away is its core strength.',
      },
    },
    { caption: 'Sensor readings stamped with time, queried as "average per minute": a **time-series** database, **Timestream**. Yearly reports scanning all history belong in a **data warehouse**, **Redshift**, away from the app\'s database.', duration: 13500 },
    { caption: 'The classic follow-up: DynamoDB or Aurora? DynamoDB for known, simple key lookups at huge or unpredictable scale. Aurora for joins, transactions, reporting, or questions that are still changing. When unsure, start relational.', duration: 14000 },
    { caption: 'The interview answer: start from the data\'s shape and access patterns, then pick the purpose-built store: Aurora for relational, DynamoDB for key-value at scale, ElastiCache for speed, Neptune for graphs, Timestream for time-series, Redshift for analytics.', duration: 13500 },
  ],
  Scene,
});
