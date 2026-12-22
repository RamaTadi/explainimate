'use client';
import { Box, Cells, Dim, Label, Meter, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the agent and its tool calls warning · the sandbox environment (database) info
 *   the check being run accent · correct / passed success · wrong / failed danger
 * Run counts, step counts and rates are illustrative.
 */

const RUN_A = [
  ['1', 'get_order(123)', '✓'],
  ['2', 'check_policy("refund")', '✓'],
  ['3', 'issue_refund(123, $50)', '✓'],
  ['4', 'reply("Refunded!")', '✓'],
];
const RUN_B = [
  ['1', 'get_order(132)', '✗ wrong'],
  ['2', 'issue_refund(132, $50)', '✗ wrong'],
  ['3', 'get_order(123)', '✓'],
  ['4', 'check_policy("refund")', '✓'],
  ['5', 'issue_refund(123, $50)', '✓'],
  ['6', 'reply("Refunded!")', '✓'],
];
const RUNS = ['✓', '✓', '✗', '✓', '✓', '✓', '✗', '✓', '✓', '✓'];
const DBX = 785;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const runB = s >= 2 && s <= 3;
  const showTraj = s <= 3;
  const checks = s === 3;
  const rows = (runB ? RUN_B : RUN_A).map((r) => [r[0]!, r[1]!, checks ? r[2]! : '']);

  return (
    <>
      <SceneTitle sub="check the end state, the path, and repeat the runs">Evaluating agents</SceneTitle>

      <Dim when={final} to={0.08}>
        <Box x={500} y={185} w={920} h={56} tone="ink" fill="surface" label="task: refund order 123 ($50)   ·   run in a sandbox" labelSize="sm" show={s <= 6} />

        {/* the trajectory */}
        <Place show={showTraj}>
          <Label x={50} y={250} anchor="start" size="sm" tone="warning" weight={650}>{runB ? 'run B: trajectory' : 'run A: trajectory'}</Label>
          <Table
            key={runB ? 'b' : 'a'}
            x={50}
            y={275}
            colW={[44, 330, 130]}
            rowH={50}
            columns={['#', 'tool call', 'check']}
            rows={rows}
            highlightRows={checks ? { 0: 'danger', 1: 'danger' } : {}}
            stagger={0.12}
          />
        </Place>

        {/* the sandbox database */}
        <Place show={s <= 3}>
          <Box x={DBX} y={330} w={390} h={150} tone="info" fill="soft" tag="sandbox database" />
          <Label x={DBX} y={300} size="sm" mono>order 123: refunded $50</Label>
          <Label x={DBX} y={350} size="sm" mono tone="danger" show={checks} delay={1.4}>order 132: refunded $50</Label>
          <Box x={DBX} y={520} w={390} h={60} tone="warning" fill="soft" label="agent: “Done! Refunded.”" labelSize="sm" />
          <Label x={DBX} y={565} size="xs" tone="muted">a claim, not proof</Label>
        </Place>

        {/* 1: outcome check (run A) and 2: outcome check (run B) */}
        {(s === 1 || s === 2) && <Travel key={`oc-${s}`} path={[[DBX, 640], [DBX, 420]]} label="refunds[123] == 50 ?" tone="accent" duration={1.2} delay={0.4} absorb />}
        <Label x={DBX} y={650} size="sm" tone="success" weight={650} show={s === 1 || s === 2} delay={1.7}>outcome check: pass ✓</Label>

        {/* 3: trajectory check */}
        <Label x={DBX} y={650} size="sm" tone="danger" weight={650} wrap={360} show={checks} delay={1.8}>$50 sent to the wrong customer</Label>

        {/* 4: efficiency */}
        <Place show={s === 4}>
          <Label x={60} y={280} anchor="start" size="sm" weight={650}>steps to finish the same task</Label>
          <Meter x={60} y={350} w={600} value={4 / 6} tone="success" label="run A" valueLabel="4 steps" delay={0.2} />
          <Meter x={60} y={440} w={600} value={1} tone="danger" label="run B" valueLabel="6 steps" delay={0.6} duration={1.4} />
          <Label x={60} y={530} anchor="start" size="sm" tone="muted" wrap={860} delay={1.6}>more steps = more tokens, cost and time, and more chances to go wrong</Label>
        </Place>

        {/* 5: repeated runs */}
        <Place show={s === 5}>
          <Label x={60} y={290} anchor="start" size="sm" weight={650}>the same task, run 10 times</Label>
          <Cells x={60} y={380} cell={72} gap={10} values={RUNS} highlight={Object.fromEntries(RUNS.map((r, i) => [i, r === '✓' ? 'success' : 'danger']))} indices={false} stagger={0.15} />
          <Label x={60} y={500} anchor="start" size="md" tone="accent" weight={650} delay={1.8}>success rate: 8 / 10</Label>
          <Label x={60} y={560} anchor="start" size="sm" tone="muted" wrap={860} delay={2.2}>the model’s output varies, so one run proves little</Label>
        </Place>

        {/* 6: scorecard */}
        <Place show={s === 6}>
          <Table
            x={170}
            y={270}
            colW={[440, 220]}
            rowH={54}
            columns={['per task, over a fixed task set', 'example']}
            rows={[
              ['success rate (end state)', '8 / 10'],
              ['tool-call errors', '2 calls'],
              ['safety violations', '1'],
              ['steps per run', '4–6'],
              ['cost and time per run', 'tracked'],
            ]}
            highlightRows={{ 0: 'accent' }}
            stagger={0.15}
          />
          <Label x={500} y={640} size="sm" tone="muted" wrap={860} delay={1.4}>read the failed trajectories, fix tools or prompts, rerun the same set</Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>Evaluating an agent</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="info">outcome: check the sandbox’s end state, not the claim</Label>
        <Label x={100} y={425} anchor="start" size="sm" tone="warning">trajectory: right tool, right arguments, safe</Label>
        <Label x={100} y={470} anchor="start" size="sm" tone="warning">efficiency: steps, cost and time</Label>
        <Label x={100} y={515} anchor="start" size="sm" tone="accent">repeat each task: report a success rate</Label>
        <Label x={100} y={560} anchor="start" size="sm" tone="muted">a fixed task set doubles as a regression test</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Outcome, trajectory and repeated runs',
  steps: [
    { caption: 'An agent must refund order 123. It runs in a **sandbox**, a safe copy of the systems with a fake database, and takes four tool-calling steps. Its last message says “Done!” How do you know it really worked?', duration: 12500 },
    { caption: '**Outcome evaluation**: after the run, code checks the **final state** of the sandbox. Does the database show order 123 refunded $50? Yes. The agent’s own message is a claim, not proof; agents sometimes report success they did not achieve.', duration: 13500 },
    { caption: 'Run B on the same task. It also ends with “Done!”, and the outcome check on order 123 passes too. Judged on outcome alone, runs A and B look equally good.', duration: 10500 },
    {
      caption: '**Trajectory evaluation** checks every step. Run B first looked up order 132 and refunded it: wrong tool arguments, with a real side effect. $50 went to the wrong customer, and only the trajectory shows it.',
      checkpoint: {
        prompt: 'Run B passes the check “order 123 is refunded $50”. Can you call it a success?',
        options: ['Yes: the outcome check passed', 'Not yet: check each tool call and its side effects too', 'Yes, if the final message is polite'],
        answer: 1,
        explanation: 'An outcome check only tests what you thought to check. The trajectory, the list of tool calls, reveals wrong arguments and side effects such as a refund to the wrong order.',
      },
      duration: 13500,
    },
    { caption: 'Trajectories also show **efficiency**. Run A needed 4 steps; run B needed 6 for the same task. Extra steps cost tokens, money and time, and every extra step is another chance to go wrong.', duration: 11500 },
    { caption: 'Run the same task again and the result can change, because the model’s output varies from run to run. So run each task several times and report a **success rate**: here 8 of 10 (illustrative).', duration: 12000 },
    { caption: 'Put it together over a fixed set of realistic tasks with checkable end states: success rate, tool-call errors, safety violations, steps and cost. Read the failed trajectories, fix tools, prompts or limits, and rerun the same set.', duration: 13000 },
    { caption: 'Interview answer: evaluate the outcome by checking the sandbox’s final state, never the agent’s claim, and the trajectory by checking each tool call for correctness, safety and step count. Run each task several times and report success rates over a fixed task set.', duration: 13000 },
  ],
  Scene,
});
