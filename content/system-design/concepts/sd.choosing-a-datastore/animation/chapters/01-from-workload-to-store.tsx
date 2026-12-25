'use client';
import { Arrow, Box, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   workload questions ink · the question being answered accent · datastore choices info
 *   a workload travelling down the flow warning · the chosen store success
 * The workloads are illustrative.
 */

const Q_X = 290;
const O_X = 800;
const ROW_Y = [200, 270, 340, 410, 480, 550, 620];
const QS = [
  'changes must succeed together?',
  'totals over millions of rows?',
  'always one key, read whole?',
  'whole records, varying shape?',
  'huge writes, read by key + time?',
  'queries hop through relationships?',
  'none of these',
];
const OUT = ['relational (SQL)', 'analytics warehouse', 'key-value', 'document', 'wide-column', 'graph', 'relational (default)'];

/** Down the flow to row k, then right to its store. */
const route = (k: number): Point[] => [
  [Q_X, 150],
  [Q_X, ROW_Y[k]!],
  [O_X - 150, ROW_Y[k]!],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const flow = s <= 4;
  // which row each step lands on
  const hit = c.pick<number>({ 0: -1, 1: 0, 2: 4, 3: -1, 4: 1, 5: -1 });
  const qTone = (k: number): Tone => (k === hit ? 'accent' : 'ink');
  const showOut = (k: number) => s === 0 ? false : s >= 4 ? true : [0, 4].includes(k) && (k === 0 || s >= 2);

  return (
    <>
      <SceneTitle sub="start from the workload, not the brand">Choosing a datastore</SceneTitle>

      {QS.map((q, k) => (
        <Box key={`q${k}`} x={Q_X} y={ROW_Y[k]!} w={520} h={56} label={q} labelSize="sm" tone={qTone(k)} fill={k === hit ? 'soft' : 'surface'} dashed={k === 6} show={flow} delay={s === 0 ? k * 0.15 : 0} />
      ))}
      {QS.map((_, k) => (
        <Arrow key={`a${k}`} from={[Q_X + 262, ROW_Y[k]!]} to={[O_X - 152, ROW_Y[k]!]} tone={k === hit ? 'success' : 'muted'} label={k === 6 ? undefined : 'yes'} labelSize="xs" labelOffset={14} show={flow && showOut(k)} />
      ))}
      {OUT.map((o, k) => (
        <Box key={`o${k}`} x={O_X} y={ROW_Y[k]!} w={300} h={56} label={o} labelSize="sm" tone={k === hit ? 'success' : 'info'} fill="soft" glow={k === hit} glowTone="success" show={flow && showOut(k)} delay={k === hit ? 1.6 : 0.2} />
      ))}
      <Label x={Q_X} y={690} size="xs" tone="faint" show={s === 0}>
        ask in order; the first "yes" picks the store
      </Label>

      {s === 1 && <Travel key="ledger" path={route(0)} label="bank ledger" tone="warning" delay={0.3} duration={1.4} absorb />}
      {s === 2 && <Travel key="chat" path={route(4)} label="chat messages" tone="warning" delay={0.3} duration={2.2} absorb />}
      <Box x={Q_X} y={690} w={560} h={56} label="revenue per month, 3 years of orders" labelSize="sm" tone="warning" fill="soft" show={s === 3} />
      {s === 4 && <Travel key="report" path={route(1)} label="revenue report" tone="warning" delay={0.3} duration={1.4} absorb />}
      <Label x={O_X} y={690} size="xs" tone="muted" show={s === 4} delay={1.8} wrap={300}>
        stores each column together, so totals read only the columns they need
      </Label>

      {/* step 5: one app, several stores */}
      <Box x={500} y={200} w={300} h={70} label="chat app" labelSize="md" tone="ink" show={s === 5} />
      {[
        ['accounts, billing', 'relational', 180],
        ['messages', 'wide-column', 500],
        ['sessions', 'key-value', 820],
      ].map(([what, store, x], i) => (
        <g key={String(store)}>
          <Arrow from={[500, 238]} to={[Number(x), 372]} tone="muted" show={s === 5} delay={0.4 + i * 0.3} />
          <Box x={Number(x)} y={420} w={270} h={90} label={String(store)} sub={String(what)} labelSize="sm" tone="info" fill="soft" show={s === 5} delay={0.6 + i * 0.3} />
        </g>
      ))}
      <Label x={500} y={560} size="sm" tone="muted" show={s === 5} delay={1.6} wrap={800}>
        Each part of the app gets the store that fits its own workload.
      </Label>

      {/* step 6: say why */}
      <Box x={500} y={300} w={820} h={90} label="default: relational" sub="leave it only when a requirement forces you" labelSize="md" tone="success" fill="soft" show={s === 6} />
      <Label x={500} y={460} size="sm" tone="ink" show={s === 6} delay={0.6} wrap={820}>
        In an interview, name the requirement: "messages arrive at a huge rate and are read by chat and time, so a wide-column store."
      </Label>

      <Label x={500} y={400} size="md" wrap={820} show={s === 7} delay={0.2}>
        Pick a datastore from the workload: transactions, query shape, write volume, relationships. Default to relational, and move a part elsewhere only when a stated requirement demands it.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'From workload to store',
  steps: [
    { caption: 'There is no best database, only a best fit for a **workload**: what the app writes, how often, and which questions it asks. Ask a few questions in order; the first "yes" points to a store.', duration: 11500 },
    { caption: 'A bank **ledger**: moving money changes two balances that must succeed together. First question, yes: a **relational** database with transactions.', duration: 10500 },
    { caption: 'A chat app\'s **messages**: no multi-row transactions, no reports, not read whole by one key. But they arrive at a huge rate and are read by chat and time. That is a **wide-column** store\'s shape.', duration: 13000 },
    {
      caption: 'A new workload: a dashboard showing revenue per month over three years of orders. It reads millions of rows and adds them up.',
      duration: 9500,
      checkpoint: {
        prompt: 'Revenue per month over three years of orders: which kind of store fits best?',
        options: ['A key-value store', 'An analytics warehouse', 'A graph database'],
        answer: 1,
        explanation: 'The query scans and totals millions of rows, which is what an analytics warehouse is built for.',
      },
    },
    { caption: 'Totals over millions of rows go to an **analytics warehouse**: a database built for big scans, which stores each column together so a total reads only the columns it needs.', duration: 11500 },
    { caption: 'Real systems use **several stores**. The chat app keeps accounts and billing in relational, messages in wide-column, and sessions in key-value. Each part of the app picks for its own workload.', duration: 12000 },
    { caption: 'A safe default is **relational**: it handles transactions, joins and new questions you did not plan for. Leave it only when a requirement forces you, and say that requirement out loud.', duration: 11000 },
    { caption: 'Interview answer: choose a datastore from the workload: whether changes must succeed together, the shape of the queries, the write volume and the relationships. Default to relational and justify every move away from it.', duration: 12000 },
  ],
  Scene,
});
