'use client';
import { Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

const BOTTOM = 722;
const LANE = { t1: 200, t2: 540, w: 300, h: 44, top: 330, gap: 56 };
const TBL = { x: 712, y: 330, rowH: 44 };
const NOTE_Y = 650;

const TAGS = ['dirty read', 'non-repeatable', 'phantom read', 'lost update'];

interface Stmt {
  lane: 1 | 2;
  text: string;
  /** step at which it appears */
  at: number;
  /** tone once it has appeared (and on its own step) */
  tone?: Tone;
}

/** Scenario per anomaly: shown on steps [from, to]. */
const SCEN: { from: number; to: number; stmts: Stmt[] }[] = [
  {
    from: 1,
    to: 2,
    stmts: [
      { lane: 1, text: 'BEGIN;', at: 1 },
      { lane: 1, text: 'UPDATE Asha → 400', at: 1, tone: 'warning' },
      { lane: 2, text: 'SELECT Asha → 400', at: 2, tone: 'danger' },
      { lane: 1, text: 'ROLLBACK;', at: 2, tone: 'danger' },
    ],
  },
  {
    from: 3,
    to: 4,
    stmts: [
      { lane: 2, text: 'BEGIN;', at: 3 },
      { lane: 2, text: 'SELECT Asha → 500', at: 3 },
      { lane: 1, text: 'UPDATE Asha → 400', at: 3 },
      { lane: 1, text: 'COMMIT;', at: 3 },
      { lane: 2, text: 'SELECT Asha → 400', at: 4, tone: 'danger' },
    ],
  },
  {
    from: 5,
    to: 6,
    stmts: [
      { lane: 2, text: 'BEGIN;', at: 5 },
      { lane: 2, text: 'COUNT(≥ 100) → 2', at: 5 },
      { lane: 1, text: 'INSERT Chen 300', at: 5 },
      { lane: 1, text: 'COMMIT;', at: 5 },
      { lane: 2, text: 'COUNT(≥ 100) → 3', at: 6, tone: 'danger' },
    ],
  },
  {
    from: 7,
    to: 8,
    stmts: [
      { lane: 1, text: 'read Asha → 500', at: 7 },
      { lane: 2, text: 'read Asha → 500', at: 7 },
      { lane: 1, text: 'SET 400; COMMIT;', at: 7 },
      { lane: 2, text: 'SET 450; COMMIT;', at: 8, tone: 'danger' },
    ],
  },
  {
    from: 9,
    to: 9,
    stmts: [
      { lane: 1, text: 'SET balance - 100', at: 9 },
      { lane: 2, text: 'SET balance - 50', at: 9, tone: 'warning' },
      { lane: 1, text: 'COMMIT;', at: 9 },
      { lane: 2, text: '… then 400 - 50', at: 9, tone: 'success' },
    ],
  },
];

const SUMMARY: { name: string; what: string }[] = [
  { name: 'dirty read', what: 'sees data that is not committed' },
  { name: 'non-repeatable', what: 'same row, reread, new value' },
  { name: 'phantom read', what: 'same query, rerun, new rows' },
  { name: 'lost update', what: 'two writes from old reads; one vanishes' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const tagIdx = s >= 1 && s <= 9 ? Math.min(3, Math.floor((s - 1) / 2)) : -1;
  const summary = s >= 10;
  const sc = SCEN.find((x) => s >= x.from && s <= x.to);

  const asha = c.pick<number>({ 0: 500, 3: 400, 5: 500, 7: 400, 8: 450, 9: 350 });
  const rows: (string | number)[][] = [
    [1, 'Asha', asha],
    [2, 'Ben', 200],
  ];
  if (s >= 5 && s <= 6) rows.push([3, 'Chen', 300]);
  const tint: Record<number, Tone> = s === 3 ? { 0: 'accent' } : s === 5 ? { 2: 'accent' } : s === 8 ? { 0: 'danger' } : s === 9 ? { 0: 'success' } : {};

  return (
    <>
      <SceneTitle sub="when transactions running at once interfere">Four concurrency anomalies</SceneTitle>

      {TAGS.map((t, i) => (
        <Box key={t} x={130 + i * 247} y={172} w={220} h={56} label={t} labelSize="sm" tone={summary || s === 0 ? 'ink' : tagIdx === i ? 'accent' : 'faint'} fill={tagIdx === i ? 'soft' : 'surface'} opacity={!summary && s !== 0 && tagIdx !== i ? 0.5 : 1} />
      ))}

      {/* lanes */}
      <Label x={LANE.t1} y={262} size="sm" weight={650} show={!!sc}>
        T1
      </Label>
      <Label x={LANE.t2} y={262} size="sm" weight={650} tone="info" show={!!sc}>
        T2
      </Label>
      <Label x={40} y={292} anchor="start" size="xs" tone="faint" show={!!sc}>
        time ↓
      </Label>
      {SCEN.map((scn, si) =>
        scn.stmts.map((st, ri) => {
          const visible = sc === scn && s >= st.at;
          const tone: Tone = st.tone && s >= st.at ? st.tone : 'ink';
          return (
            <Box key={`${si}-${ri}`} x={st.lane === 1 ? LANE.t1 : LANE.t2} y={LANE.top + ri * LANE.gap} w={LANE.w} h={LANE.h} label={st.text} labelSize="sm" mono tone={tone} fill={tone === 'ink' ? 'surface' : 'soft'} show={visible} />
          );
        }),
      )}

      <Table x={TBL.x} y={TBL.y} columns={['id', 'owner', 'balance']} colW={[50, 100, 110]} rowH={TBL.rowH} rows={rows} rowKeys={rows.map((r) => r[0] as number)} label="committed rows" highlightRows={tint} show={!summary} />

      <Label x={370} y={NOTE_Y} size="sm" tone="danger" wrap={680} show={s === 2}>
        T2 used 400, a value that never existed (PostgreSQL never allows this)
      </Label>
      <Label x={370} y={NOTE_Y} size="sm" tone="danger" wrap={680} show={s === 4}>
        one transaction, one row, two different answers
      </Label>
      <Label x={370} y={NOTE_Y} size="sm" tone="danger" wrap={680} show={s === 6}>
        no row changed; a new row now matches: a phantom
      </Label>
      <Label x={370} y={NOTE_Y} size="sm" tone="danger" wrap={680} show={s === 8}>
        should be 350: the withdrawal of 100 is lost
      </Label>
      <Label x={370} y={NOTE_Y} size="sm" tone="success" wrap={680} show={s === 9}>
        T2 waits for T1&apos;s commit, then subtracts from the new value: 350
      </Label>

      {/* summary */}
      {SUMMARY.map((r, i) => (
        <g key={r.name}>
          <Label x={70} y={300 + i * 80} anchor="start" size="md" weight={650} tone={s === 11 && (i === 1 || i === 2) ? 'accent' : 'ink'} show={summary} delay={i * 0.12}>
            {r.name}
          </Label>
          <Label x={380} y={300 + i * 80} anchor="start" size="md" tone="muted" show={summary} delay={i * 0.12}>
            {r.what}
          </Label>
        </g>
      ))}

      <Label x={500} y={BOTTOM} size="sm" tone="muted" wrap={900} show={s === 0}>
        bank table: Asha 500, Ben 200; T1 and T2 run in different sessions
      </Label>
      <Label x={500} y={BOTTOM} size="sm" tone="accent" wrap={900} show={s === 11}>
        non-repeatable: a row changes · phantom: new rows match
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Four ways transactions interfere',
  steps: [
    { caption: 'Perfect isolation is slow, so databases relax it. Then two transactions running at the same time can **interfere**. There are four classic ways, each with a name. Same bank table: Asha 500, Ben 200.', duration: 9000 },
    { caption: '**Dirty read**, setup: T1 begins and sets Asha to 400, but has not committed.', duration: 5500 },
    { caption: 'T2 reads Asha and gets **400**, then T1 **rolls back**. T2 acted on a value that never officially existed. That is a dirty read: seeing uncommitted data. PostgreSQL never allows it; some databases do at their weakest setting.', duration: 10000 },
    { caption: '**Non-repeatable read**, setup: T2 begins and reads Asha: 500. Meanwhile T1 updates Asha to 400 and **commits**.', duration: 7000 },
    { caption: 'T2 reads Asha again, in the **same** transaction, and gets **400**. One row, read twice, two different answers. Any calculation that used both reads is now inconsistent.', duration: 8500 },
    { caption: '**Phantom read**, setup: T2 counts accounts with `balance >= 100` (shown as `COUNT(≥ 100)`): 2. T1 inserts Chen with 300 and commits.', duration: 7000 },
    { caption: 'T2 runs the same count: **3**. No row it saw has changed, but a **new row** now matches the condition. That newcomer is the **phantom**.', duration: 8000 },
    { caption: '**Lost update**, setup: T1 (withdraw 100) and T2 (withdraw 50) both read Asha\'s 500 and compute the new balance in the application. T1 writes 400 and commits.', duration: 9000 },
    {
      caption: 'T2 writes the value it computed from its old read, **450**, and commits. The final balance is 450, but two withdrawals from 500 should leave **350**. T1\'s withdrawal has been silently **lost**.',
      checkpoint: {
        prompt: 'Both read 500. T1 writes 400 (500 - 100) and commits, then T2 writes 450 (500 - 50) and commits. Final balance?',
        options: ['350', '400', '450'],
        answer: 2,
        explanation: 'The last write wins. T2 computed 450 from a stale read, so it overwrote T1\'s 400 and the withdrawal of 100 vanished.',
      },
      duration: 11000,
    },
    { caption: 'A quick fix: let the database compute from the **current** value, `SET balance = balance - 50`. T2\'s update waits for T1 to commit, then subtracts from 400: **350**. Isolation levels and locks (next lessons) handle the general case.', duration: 11000 },
    { caption: 'The four, side by side. Dirty: seeing uncommitted data. Non-repeatable: a reread row has a new value. Phantom: a rerun query has new rows. Lost update: two read-compute-write cycles overwrite each other.', duration: 10000 },
    { caption: 'Interview trap: non-repeatable vs phantom. Non-repeatable is an **existing row changing**; phantom is the **set of matching rows changing**. And remember the lost update comes from the everyday pattern "read, compute in code, write back".', duration: 10500 },
  ],
  Scene,
});
