'use client';
import { Arrow, Box, Label, Pipeline, SceneTitle, Table, Travel, defineChapter, useLessonClock, type PipelineStage, type StageStatus } from '@/lesson';

/*
 * Role tones, kept for the whole lesson (Pipeline status colours):
 *   step running accent · step finished success · step failed danger · step waiting muted · skipped faint
 *   order data in flight warning · fragile chain ink
 */

const PX = 40;
const PY = 300;
const COL = 235;
const W = 180;
const cx = (col: number) => PX + col * COL + W / 2;

type Id = 'validate' | 'charge' | 'stock' | 'ship' | 'refund';

const STATUS: Record<number, Partial<Record<Id, StageStatus>>> = {
  1: { validate: 'running' },
  2: { validate: 'done', charge: 'failed' },
  3: { validate: 'done', charge: 'done' },
  4: { validate: 'done', charge: 'done', stock: 'done', ship: 'skipped', refund: 'done' },
  5: { validate: 'done', charge: 'done', stock: 'done', ship: 'skipped', refund: 'done' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const machine = s >= 1 && s <= 5;
  const st = STATUS[s] ?? {};

  const stages: PipelineStage[] = [
    { id: 'validate', label: 'validate', col: 0, status: st.validate },
    { id: 'charge', label: 'charge card', col: 1, status: st.charge, sub: s === 2 ? 'error' : s === 3 ? 'try 3 ok' : undefined },
    { id: 'stock', label: 'in stock?', col: 2, status: st.stock, sub: 'choice' },
    { id: 'ship', label: 'ship', col: 3, row: -0.8, status: st.ship },
    { id: 'refund', label: 'refund', col: 3, row: 0.8, status: st.refund },
  ];

  return (
    <>
      <SceneTitle sub="a state machine instead of a chain of calls">Step Functions</SceneTitle>

      {/* step 0: the fragile chain */}
      {['A: validate', 'B: charge', 'C: stock'].map((l, i) => (
        <Box key={l} x={200 + i * 300} y={300} w={200} h={80} label={l} labelSize="sm" tone={i === 2 ? 'danger' : 'ink'} fill="surface" show={s === 0} delay={0.2 * i} />
      ))}
      <Arrow from={[302, 300]} to={[398, 300]} tone="faint" label="calls" labelSize="xs" show={s === 0} delay={0.4} />
      <Arrow from={[602, 300]} to={[698, 300]} tone="faint" label="calls" labelSize="xs" show={s === 0} delay={0.6} />
      <Label x={800} y={370} size="xs" tone="danger" show={s === 0} delay={1.2}>
        ✕ fails
      </Label>
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 0} delay={1.6}>
        A and B sit waiting (and billed). Card charged, but nothing records how far the order got, and who retries?
      </Label>

      {/* the state machine */}
      <Pipeline stages={stages} edges={[['validate', 'charge'], ['charge', 'stock'], ['stock', 'ship'], ['stock', 'refund']]} x={PX} y={PY} colGap={COL} w={W} h={76} rowGap={120} show={machine} />
      <Label x={cx(3)} y={PY - 150} size="xs" tone="muted" show={machine}>
        yes
      </Label>
      <Label x={cx(3)} y={PY + 150} size="xs" tone="muted" show={machine}>
        no
      </Label>

      {s === 1 && <Travel key="in" path={[[cx(0), PY - 150], [cx(0), PY - 40]]} label="order 17" size="xs" duration={1} delay={0.3} absorb />}
      {s === 2 && <Travel key="v2c" path={[[cx(0) + 90, PY], [cx(1) - 90, PY]]} label="order 17" size="xs" duration={0.9} delay={0.2} absorb />}
      <Label x={cx(1)} y={PY + 80} size="xs" tone="danger" show={s === 2} delay={1.2}>
        payment service blip
      </Label>

      {/* step 3: retry with backoff */}
      {s === 3 &&
        [0, 1, 2].map((i) => (
          <Label key={`try${i}`} x={cx(1)} y={PY + 80 + i * 30} size="xs" tone={i < 2 ? 'danger' : 'success'} show delay={0.4 + i * 1.1}>
            {['try 1 ✕ · wait 1 s', 'try 2 ✕ · wait 2 s', 'try 3 ✓'][i]!}
          </Label>
        ))}

      {/* step 4: choice */}
      {s === 4 && <Travel key="c2s" path={[[cx(1) + 90, PY], [cx(2) - 90, PY]]} label="charged" size="xs" duration={0.9} delay={0.2} absorb />}
      {s === 4 && <Travel key="s2r" path={[[cx(2) + 90, PY], [cx(3) - 90, PY + 96]]} label="out of stock" size="xs" duration={1} delay={1.4} absorb />}

      {/* step 5: history */}
      <Table
        x={60}
        y={530}
        columns={['step', 'result', 'output']}
        colW={[220, 300, 360]}
        rowH={44}
        rows={[
          ['charge card', '2 retries, then ok', 'payment p-881'],
          ['in stock?', 'no', 'branch: refund'],
          ['refund', 'ok', 'refund r-12'],
        ]}
        highlightRows={{ 1: 'accent' }}
        label="execution history (illustrative)"
        show={s === 5}
      />

      <Table
        x={60}
        y={200}
        columns={['', 'Standard', 'Express']}
        colW={[220, 330, 330]}
        rowH={64}
        rows={[
          ['runs for', 'up to a year', 'up to 5 minutes'],
          ['each step', 'runs once', 'may run again'],
          ['good for', 'orders, approvals', 'high-volume events'],
        ]}
        highlightCols={{ 1: 'accent' }}
        show={s === 6}
      />

      <Label x={500} y={390} size="md" wrap={860} show={s === 7} delay={0.2}>
        Step Functions keeps the workflow out of your functions: it passes data, retries, branches, catches errors and records every step.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A workflow that remembers',
  steps: [
    { caption: 'A chain of functions: A calls B, B calls C. Each caller waits, and is billed, while the next runs. When C fails, the card is already charged, nobody knows how far the order got, and retries are scattered through the code.', duration: 13000 },
    { caption: '**Step Functions** runs the same process as a **state machine**: named steps, called **states**, and arrows between them. Order 17 starts an **execution** at `validate`.', duration: 10500 },
    { caption: 'The service passes validate\'s output to `charge card`. The payment service has a brief outage and the step fails.', duration: 8500 },
    {
      caption: 'A **Retry** rule on the step tries again, waiting longer each time (**backoff**): 1 second, then 2. The third try succeeds. Your function contains no retry code at all.',
      duration: 12000,
      checkpoint: {
        prompt: 'The charge step fails with a temporary error. Who retries it?',
        options: ['The validate function, which called it', 'Step Functions, following the step\'s Retry rule', 'Nobody: the order is lost'],
        answer: 1,
        explanation: 'Retries with backoff are declared on the state, and the service runs them. Functions don\'t call each other.',
      },
    },
    { caption: 'A **Choice** state reads the data: out of stock, so the execution takes the `refund` branch instead of `ship`. A **Catch** rule can route errors to a fallback step the same way.', duration: 11000 },
    { caption: 'Every step\'s input, output and retries are **recorded** in the execution history, so you can see exactly where an order went and why.', duration: 9000 },
    { caption: 'Two types: **Standard** workflows run up to a year and run each step once; **Express** workflows are short and high-volume, and a step may run more than once.', duration: 10000 },
    { caption: 'The interview answer: use Step Functions for multi-step processes with branches, retries or waits, instead of Lambdas calling each other; it passes data, retries, catches errors and keeps a history.', duration: 11000 },
  ],
  Scene,
});
