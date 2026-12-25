'use client';
import { Box, Label, NetNode, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   ACID side info · BASE side accent · data values ink
 *   a write in flight warning · a crash or stale read danger · a settled, correct state success
 * Balances and like counts are illustrative.
 */

const L = { x: 40, w: 440 };
const R = { x: 520, w: 440 };
const LANE_Y = 160;
const LANE_H = 560;
const DB: Point = [260, 270];
const ACC_Y = 400;
const REP_X = [600, 740, 880];
const REP_Y = 270;
const VAL_Y = 380;
const CLIENT: Point = [740, 620];

const ACID = [
  ['A', 'Atomicity', 'all steps or none'],
  ['C', 'Consistency', 'rules always hold'],
  ['I', 'Isolation', 'no half-done views'],
  ['D', 'Durability', 'commits survive crashes'],
];
const BASE = [
  ['BA', 'Basically Available', 'always answers'],
  ['S', 'Soft state', 'copies may differ'],
  ['E', 'Eventually consistent', 'copies converge'],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const acidOn = s <= 2 || s === 7;
  const baseOn = s >= 3 && s <= 6;

  const after0 = s === 0;
  // likes on each replica
  const likes = c.pick<number[]>({ 0: [10, 10, 10], 3: [11, 10, 10], 6: [11, 11, 11] });
  const likeTone = (i: number): Tone => (s === 4 && i === 2 ? 'danger' : s >= 6 ? 'success' : i === 0 && s >= 3 ? 'warning' : 'ink');

  return (
    <>
      <SceneTitle sub="two promises a datastore can make">ACID vs BASE</SceneTitle>

      <Swimlane x={L.x} y={LANE_Y} w={L.w} h={LANE_H} title="ACID: one database" tone="info" active={s <= 2 || s === 7} dim={s >= 3 && s <= 6} show={s <= 7} />
      <Swimlane x={R.x} y={LANE_Y} w={R.w} h={LANE_H} title="BASE: three replicas" tone="accent" active={s >= 3} dim={s <= 2} show={s >= 3 && s <= 7} />

      {/* ACID: a money transfer */}
      <NetNode kind="db" x={DB[0]} y={DB[1]} size={80} tone="info" show={s <= 1} />
      <Box x={160} y={ACC_Y} w={150} h={70} label={after0 ? '400' : '500'} sub="account A" mono labelSize="md" tone={s === 1 ? 'success' : 'ink'} show={s <= 1} delay={after0 ? 1.8 : 0} />
      <Box x={360} y={ACC_Y} w={150} h={70} label={after0 ? '200' : '100'} sub="account B" mono labelSize="md" tone={s === 1 ? 'success' : 'ink'} show={s <= 1} delay={after0 ? 2.1 : 0} />
      <Box x={260} y={520} w={380} h={50} label="1  take 100 from A" labelSize="sm" tone={s === 1 ? 'muted' : 'warning'} fill="soft" show={s <= 1} delay={0.3} />
      <Box x={260} y={585} w={380} h={50} label="2  add 100 to B" labelSize="sm" tone={s === 1 ? 'danger' : 'warning'} fill="soft" show={s <= 1} delay={0.6} />
      <Label x={260} y={660} size="sm" tone="success" show={s === 0} delay={2.4}>
        commit: both changes appear together
      </Label>
      <Label x={260} y={650} size="sm" tone="danger" show={s === 1} delay={0.6}>
        crash before step 2
      </Label>
      <Label x={260} y={690} size="sm" tone="success" show={s === 1} delay={1.4}>
        rolled back: A is 500 again
      </Label>
      {ACID.map(([k, name, what], i) => (
        <Box key={k} x={260} y={275 + i * 100} w={390} h={84} label={`${k} · ${name}`} sub={what} labelSize="sm" tone="info" fill="soft" show={s === 2 || s === 7} delay={0.2 + i * 0.25} />
      ))}

      {/* BASE: a like counter copied to three replicas */}
      {REP_X.map((x, i) => (
        <NetNode key={`r${i}`} kind="db" x={x} y={REP_Y} size={72} tone="accent" label={`replica ${i + 1}`} show={baseOn} delay={i * 0.15} />
      ))}
      {REP_X.map((x, i) => (
        <Box key={`v${i}-${likes[i]}`} x={x} y={VAL_Y + 20} w={120} h={70} label={String(likes[i])} sub="likes" mono labelSize="md" tone={likeTone(i)} fill="soft" glow={(s === 3 && i === 0) || (s === 6 && i > 0)} glowTone={likeTone(i)} show={baseOn} delay={s === 3 && i === 0 ? 1.4 : s === 6 && i > 0 ? 0.8 + i * 0.4 : 0} />
      ))}
      <NetNode kind="client" x={CLIENT[0]} y={CLIENT[1]} size={70} label="app" tone="ink" show={s >= 3 && s <= 5} />
      {s === 3 && <Travel key="like" path={[[CLIENT[0] - 30, CLIENT[1] - 40], [REP_X[0]!, VAL_Y + 50]]} label="+1 like" tone="warning" delay={0.3} duration={1} absorb />}
      {s === 3 && <Travel key="ok" path={[[REP_X[0]!, VAL_Y + 50], [CLIENT[0] - 30, CLIENT[1] - 40]]} label="ok" tone="success" delay={1.6} duration={0.9} absorb />}
      {s === 4 && <Travel key="read" path={[[CLIENT[0] + 30, CLIENT[1] - 40], [REP_X[2]!, VAL_Y + 50]]} label="read" tone="ink" delay={0.3} duration={1} absorb />}
      <Label x={880} y={490} size="sm" tone="danger" show={s === 4} delay={1.4}>
        old value
      </Label>
      {s === 6 && <Travel key="rep1" path={[[REP_X[0]!, VAL_Y + 50], [REP_X[1]!, VAL_Y + 50]]} label="+1" size="xs" tone="warning" delay={0.2} duration={0.8} absorb />}
      {s === 6 && <Travel key="rep2" path={[[REP_X[0]!, VAL_Y + 50], [REP_X[2]!, VAL_Y + 50]]} label="+1" size="xs" tone="warning" delay={0.3} duration={1.4} absorb />}
      {BASE.map(([k, name, what], i) => (
        <Box key={k} x={740} y={(s === 7 ? 275 : 530) + i * (s === 7 ? 100 : 64)} w={390} h={s === 7 ? 86 : 56} label={`${k} · ${name}`} sub={s === 7 ? what : undefined} labelSize="sm" tone="accent" fill="soft" show={s >= 6 && s <= 7} delay={s === 6 ? 1.8 + i * 0.25 : 0.2 + i * 0.25} />
      ))}
      <Label x={740} y={640} size="sm" tone="muted" show={s === 7} delay={1.2} wrap={400}>
        likes, feeds, view counts
      </Label>
      <Label x={260} y={690} size="sm" tone="muted" show={s === 7} delay={1}>
        money, orders, stock
      </Label>

      <Box x={500} y={400} w={860} h={150} tone="ink" show={s === 8}>
        <Label x={0} y={0} size="md" wrap={800}>
          ACID: a transaction is all-or-nothing and correct at once. BASE: stay available, let copies differ briefly, converge later.
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'All-or-nothing vs converge later',
  steps: [
    { caption: 'Moving 100 from account A to B is two changes. In a **transaction** (a group of changes treated as one) on one database, both land together at **commit**: A becomes 400, B becomes 200.', duration: 11500 },
    { caption: 'Now the server crashes after step 1. The database **rolls back** the half-done transaction: A is 500 again. Money never vanishes, because the transfer is **all or nothing**.', duration: 11000 },
    { caption: 'That promise is **ACID**: **A**tomicity (all steps or none), **C**onsistency (rules such as "no negative balance" always hold), **I**solation (others never see half-done work), **D**urability (a commit survives a crash).', duration: 14000 },
    { caption: 'Many NoSQL systems keep **replicas**: copies of the data on several servers. A like is written to replica 1, which says "ok" at once without waiting for the others. The system stays **available**.', duration: 12000 },
    { caption: 'Right after, a read lands on replica 3. The like has not reached it yet, so it answers 10. For a moment the copies **disagree**.', duration: 10000 },
    {
      caption: 'No more likes arrive. Replica 1 keeps sending its change to the others in the background.',
      duration: 8500,
      checkpoint: {
        prompt: 'No new likes arrive. What will the three replicas show a moment later?',
        options: ['11 on every replica', '11, 10, 10 forever', '10 on every replica'],
        answer: 0,
        explanation: 'The change keeps spreading until every replica has it, so they all converge to 11.',
      },
    },
    { caption: 'The change reaches every replica and they all show 11. That is **BASE**: **B**asically **A**vailable (always answers), **S**oft state (copies may differ for a while), **E**ventually consistent (they converge once writes stop).', duration: 14000 },
    { caption: 'Choose per operation: ACID where a wrong or half-done result costs money, such as payments, orders and stock; BASE where brief staleness is harmless, such as likes and feeds. Many NoSQL databases also offer transactions now, often for a single record.', duration: 14500 },
    { caption: 'Interview answer: ACID means a transaction is all-or-nothing, correct and durable at once. BASE trades that for availability: replicas may disagree briefly and converge later.', duration: 10500 },
  ],
  Scene,
});
