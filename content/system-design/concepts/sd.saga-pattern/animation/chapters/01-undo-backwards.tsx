'use client';
import { Arrow, Box, Label, NetNode, SceneTitle, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   services ink · committed local step success · the failing step danger
 *   compensating (undo) step warning · event passed along info
 */

const SX = [200, 500, 800];
const SVC = ['Orders', 'Payments', 'Inventory'];
const FWD = ['T1 create order', 'T2 charge $100', 'T3 reserve item'];
const BACK = ['C1 cancel order', 'C2 refund $100'];
const SY = 260;
const TY = 430;
const CY = 560;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = s <= 5;
  const done = (i: number) => (i === 0 && s >= 1) || (i === 1 && s >= 2);
  const tTone = (i: number): Tone => (i === 2 && s >= 3 ? 'danger' : done(i) ? 'success' : 'muted');
  const comp = s >= 4;

  return (
    <>
      <SceneTitle sub="local commits forward, compensations backward">Saga pattern</SceneTitle>

      {SX.map((x, i) => (
        <NetNode key={SVC[i]} kind="server" x={x} y={SY} size={90} label={SVC[i]} sub="own database" tone="ink" show={main} />
      ))}

      {/* forward local transactions */}
      {SX.map((x, i) => (
        <Box key={`t${i}`} x={x} y={TY} w={220} h={64} label={FWD[i]} labelSize="sm" tone={tTone(i)} fill={tTone(i) === 'muted' ? 'surface' : 'soft'} dashed={tTone(i) === 'muted'} glow={(s === 3 && i === 2)} glowTone="danger" show={main} delay={s === i + 1 ? 1 : 0} />
      ))}
      {[0, 1].map((i) => (
        <Arrow key={`f${i}`} from={[SX[i]! + 115, TY]} to={[SX[i + 1]! - 115, TY]} tone="info" show={main && s >= i + 2} />
      ))}
      {s === 2 && <Travel key="ev1" path={[[SX[0]! + 115, TY - 40], [SX[1]! - 115, TY - 40]]} label="created" size="xs" tone="info" absorb delay={0.2} duration={1} />}
      {s === 3 && <Travel key="ev2" path={[[SX[1]! + 115, TY - 40], [SX[2]! - 115, TY - 40]]} label="charged" size="xs" tone="info" absorb delay={0.2} duration={1} />}
      <Label x={SX[2]!} y={TY + 60} size="sm" tone="danger" weight={650} show={s >= 3 && s <= 5} delay={s === 3 ? 1.4 : 0}>
        out of stock
      </Label>

      {/* compensations run backward */}
      {[0, 1].map((i) => (
        <Box key={`c${i}`} x={SX[i]!} y={CY} w={220} h={64} label={BACK[i]} labelSize="sm" tone="warning" fill="soft" show={main && comp} delay={s === 4 ? (i === 1 ? 0.9 : 2.4) : 0} />
      ))}
      {s === 4 && <Travel key="b2" path={[[SX[2]! - 30, TY + 90], [SX[2]! - 30, CY], [SX[1]! + 115, CY]]} label="undo" size="xs" tone="warning" absorb delay={0.2} duration={0.8} />}
      {s === 4 && <Travel key="b1" path={[[SX[1]! - 115, CY], [SX[0]! + 115, CY]]} label="undo" size="xs" tone="warning" absorb delay={1.7} duration={0.8} />}
      <Arrow from={[SX[1]! - 115, CY]} to={[SX[0]! + 115, CY]} tone="warning" show={main && comp} delay={s === 4 ? 2.4 : 0} />
      <Label x={500} y={665} size="sm" tone="warning" weight={650} wrap={860} show={s === 4} delay={3}>
        order #7 ends CANCELLED, money returned
      </Label>
      <Label x={500} y={655} size="sm" tone="muted" wrap={900} show={s === 5} delay={0.4}>
        between T2 and C2, others see a charged card for a doomed order
      </Label>
      <Label x={500} y={715} size="sm" tone="muted" wrap={860} show={s === 5} delay={1.2}>
        a refund is a new action, so retries must not refund twice
      </Label>

      <Table
        x={60}
        y={170}
        columns={['', 'two-phase commit', 'saga']}
        colW={[260, 310, 310]}
        rowH={66}
        rows={[
          ['each step', 'waits, locked', 'commits at once'],
          ['on failure', 'roll back', 'compensate'],
          ['in-between states', 'hidden', 'visible'],
          ['coordinator crash', 'blocks', 'resume and retry'],
        ]}
        highlightCols={{ 2: 'accent' }}
        show={s === 6}
      />
      <Label x={500} y={380} size="md" wrap={840} show={s === 7} delay={0.2}>
        A saga is a chain of local transactions; when a step fails, compensating actions undo the earlier steps in reverse order. No cross-service locks, but in-between states are visible and compensations must be retry-safe.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Undo backwards',
  steps: [
    { caption: 'Placing an order touches three services, each with its **own database**. Locking all three with two-phase commit is slow and fragile, so a **saga** instead runs a chain of small local transactions, each committing on its own.', duration: 12500 },
    { caption: '**T1**: Orders creates order #7 with status PENDING and commits in its own database. It is final there.', duration: 8500 },
    { caption: 'Orders announces "created". **T2**: Payments charges the card $100 and commits.', duration: 8000 },
    {
      caption: 'Payments passes "charged" along. **T3**: Inventory tries to reserve the item, but it is out of stock. T3 fails.',
      duration: 9500,
      checkpoint: {
        prompt: 'T1 and T2 have already committed in their own databases. What should happen now?',
        options: ['Roll back their database transactions', 'Run undo steps for T2, then T1', 'Leave them; the order is just stuck'],
        answer: 1,
        explanation: 'A committed transaction cannot be rolled back. The saga runs a compensating action for each completed step, newest first: refund, then cancel.',
      },
    },
    { caption: 'The saga runs **compensating actions** backward: C2 refunds the $100, then C1 marks the order CANCELLED. Each is a new local transaction that semantically undoes an earlier one.', duration: 12000 },
    { caption: 'Two things to accept. Other users can see the in-between state, such as a charged card for a doomed order. And a compensation is a new action that must eventually succeed, so it is retried and must be safe to repeat.', duration: 13000 },
    { caption: 'Compared with two-phase commit: saga steps commit at once instead of waiting with locks, failures are compensated instead of rolled back, in-between states are visible, and a crashed saga resumes instead of blocking.', duration: 12500 },
    { caption: 'The interview answer: a saga is a chain of local transactions; if one fails, compensating actions undo the completed steps in reverse order. It avoids cross-service locks but gives up isolation, so compensations must be retry-safe.', duration: 12000 },
  ],
  Scene,
});
