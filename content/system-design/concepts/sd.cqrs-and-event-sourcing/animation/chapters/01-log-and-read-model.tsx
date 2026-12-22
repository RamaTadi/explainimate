'use client';
import { Arrow, Box, Cells, CodeBlock, Counter, Label, Pointer, SceneTitle, Swimlane, Table, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the event log ink cells · the write side accent · the read side info
 *   an event in flight warning · lost history danger · a computed balance success
 */

const LOG_X = 60;
const LOG_Y = 250;
const CELL = 120;
const EVENTS = ['opened', '+100', '-30', '+50', '-20'];
const RUNNING = [0, 100, 70, 120, 100];
const cx = (i: number) => cellX(LOG_X, i, CELL, 8);

const UPDATE = `UPDATE accounts SET balance = 120
WHERE id = 'A1';  -- the old balance is overwritten`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const logLen = s === 0 ? 0 : s <= 4 ? 4 : s <= 6 ? 5 : 0;
  const replayTo = c.pick<number>({ 0: -1, 2: 3, 3: 2, 4: -1 });
  const cqrs = s >= 4 && s <= 6;
  const balance = s >= 5 ? '100' : '120';
  const hl: Record<number, Tone> = {};
  if (replayTo >= 0) for (let i = 0; i <= replayTo; i++) hl[i] = 'success';
  if (s === 5) hl[4] = 'warning';

  return (
    <>
      <SceneTitle sub="store what happened; build views from it">CQRS and event sourcing</SceneTitle>

      {/* step 0: ordinary table, history lost */}
      <Table x={60} y={200} columns={['id', 'balance']} colW={[140, 200]} rowH={54} rows={[['A1', '120']]} highlightRows={{ 0: 'danger' }} show={s === 0} />
      <CodeBlock x={60} y={360} w={880} code={UPDATE} lang="sql" highlight={[1]} show={s === 0} delay={0.4} />
      <Label x={700} y={250} size="sm" tone="danger" wrap={440} show={s === 0} delay={1.2}>
        how did it reach 120? the earlier values are gone
      </Label>

      {/* the event log */}
      <Cells values={EVENTS.slice(0, logLen)} keys={EVENTS.slice(0, logLen)} x={LOG_X} y={LOG_Y} cell={CELL} gap={8} highlight={hl} label="event log for account A1 (append-only)" show={logLen > 0} stagger={s === 1 ? 0.35 : 0.04} />
      <Pointer x={cx(Math.max(replayTo, 0))} y={LOG_Y + 50} label="replay" dir="up" tone="success" show={(s === 2 || s === 3) && replayTo >= 0} />
      <Counter x={850} y={LOG_Y} value={replayTo >= 0 ? RUNNING[replayTo]! : 0} label="balance" size="lg" tone="success" show={s === 2 || s === 3} delay={s === 2 ? 0 : 0.3} />
      <Label x={500} y={420} size="sm" tone="muted" wrap={860} show={s === 1} delay={1.8}>
        never UPDATE, never DELETE: each change is a new event at the end
      </Label>
      <Label x={500} y={450} size="sm" tone="success" mono show={s === 2} delay={0.6}>
        0 → 100 → 70 → 120
      </Label>
      <Label x={500} y={450} size="sm" tone="success" wrap={860} show={s === 3} delay={0.6}>
        replay only the first three events: the balance was 70 at that moment
      </Label>

      {/* CQRS: separate write side and read side */}
      <Swimlane x={40} y={350} w={440} h={340} tone="accent" title="write side (commands)" sub="validate, then append" active={s === 5} show={cqrs} />
      <Swimlane x={520} y={350} w={440} h={340} tone="info" title="read side (queries)" sub="ready-made views" active={s === 6} show={cqrs} />
      <Box x={260} y={470} w={300} h={60} label="withdraw 20" mono labelSize="sm" tone="accent" fill="soft" show={cqrs} />
      <Label x={260} y={545} size="xs" tone="muted" show={cqrs}>
        balance 120 ≥ 20: allowed
      </Label>
      <Arrow from={[260, 565]} to={[260, 630]} tone="accent" show={cqrs} />
      <Box x={260} y={655} w={250} h={44} label="append -20" mono labelSize="sm" tone="accent" fill="soft" show={cqrs} />
      {s === 5 && <Travel key="append" path={[[260, 640], [180, 640], [180, 310], [cx(4), 310], [cx(4), LOG_Y + 40]]} label="-20" size="xs" tone="warning" absorb duration={1.6} delay={0.2} />}
      {s === 5 && <Travel key="project" path={[[cx(4), LOG_Y + 40], [cx(4), 330], [740, 330], [740, 440]]} label="-20" size="xs" tone="warning" absorb duration={1.4} delay={2} />}
      <Table x={560} y={440} columns={['account', 'balance']} colW={[190, 180]} rowH={50} rows={[['A1', balance]]} rowKeys={[`r${balance}`]} highlightRows={{ 0: 'info' }} show={cqrs} delay={s === 5 ? 3.3 : 0} />
      <Label x={740} y={570} size="xs" tone="muted" wrap={420} show={cqrs}>
        read model: a projection of the log
      </Label>
      <Label x={740} y={620} size="xs" tone="info" wrap={380} show={s === 6} delay={0.4}>
        more views from the same log: statement, search, reports
      </Label>
      <Label x={740} y={668} size="xs" tone="warning" show={s === 6} delay={1}>
        updated a moment after the write
      </Label>

      <Table
        x={40}
        y={170}
        columns={['you gain', 'you pay']}
        colW={[460, 460]}
        rowH={66}
        rows={[
          ['full history and audit', 'more moving parts'],
          ['rebuild or add views', 'reads lag the writes'],
          ['reads scale on their own', 'old event formats live on'],
          ['state at any past moment', 'long logs need snapshots'],
        ]}
        show={s >= 7}
      />
      <Label x={500} y={560} size="sm" tone="muted" wrap={880} show={s >= 7} delay={0.2}>
        CQRS and event sourcing often travel together, but each can be used alone.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The log and the read model',
  steps: [
    { caption: 'An ordinary table keeps only the **current** balance. Every `UPDATE` overwrites the old value, so if someone asks how account A1 reached 120, the table cannot say.', duration: 10500 },
    { caption: '**Event sourcing** stores every change instead: an append-only **event log** for the account. Opened, deposited 100, withdrew 30, deposited 50. Events are only ever added to the end.', duration: 11500 },
    {
      caption: 'The current balance is not stored anywhere; it is computed by **replaying** the events in order: 0, then 100, then 70, then 120.',
      duration: 11000,
      checkpoint: {
        prompt: 'Replay opened, +100, -30, +50 starting from 0. What is the balance?',
        options: ['150', '120', '50'],
        answer: 1,
        explanation: '0 + 100 - 30 + 50 = 120. The state is the result of applying every event in order.',
      },
    },
    { caption: 'Because history is kept, you can answer "what was the balance back then?" by replaying only part of the log. After the first three events it was 70. Audits and debugging get this for free.', duration: 11000 },
    { caption: '**CQRS** (command query responsibility segregation) splits the system in two. The **write side** handles commands such as "withdraw 20": it checks the rules against the current state, then appends an event.', duration: 12000 },
    { caption: 'The new event `-20` lands in the log. A **projector** reads the log and updates the **read side**: a table shaped for queries, here the balance, now 100.', duration: 11500 },
    { caption: 'Queries only touch read models, so reads scale separately and each screen gets a view built for it. Any number of views can be built from the same log. The catch: a view is updated a moment after the write.', duration: 12000 },
    { caption: 'The trade-offs. You gain full history, views you can rebuild by replaying, and independent read scaling. You pay with complexity, reads that lag writes, old event formats that must still be understood, and snapshots for very long logs.', duration: 12500 },
    { caption: 'The interview answer: event sourcing stores state as an append-only log of events and rebuilds state by replaying them; CQRS separates the write model that validates commands from read models built for queries. Use them where history and read scaling matter, not by default.', duration: 13000 },
  ],
  Scene,
});
