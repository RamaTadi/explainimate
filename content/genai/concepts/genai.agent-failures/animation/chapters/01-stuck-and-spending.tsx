'use client';
import { Box, Dim, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   agent turns ink · tool calls info · cost and steps warning
 *   failures danger · guards in app code success · the human approver accent
 * Turns, costs and tools are illustrative.
 */

const TURN_Y = (i: number) => 215 + i * 74;
const LOOP_TURNS = ['search("refund policy") → no results', 'search("refund policy") → no results', 'search("refund policy") → no results', 'search("refund policy") → no results', 'search("refund policy") → no results'];
// each turn resends the whole history, so cost per turn grows (illustrative units)
const COST = LOOP_TURNS.map((_, i) => i + 1).map((n, i, a) => a.slice(0, i + 1).reduce((x, y) => x + y, 0));
const MAX_COST = COST[COST.length - 1]!;
const GUARDS = ['max 10 steps', 'budget cap', 'time limit', 'same call ×3 → stop'];
const DAMAGE = ['least privilege: only needed tools', 'read-only by default', 'sandbox for code', 'reversible: drafts, soft deletes', 'log every step'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const loop = s <= 3;
  const shown = c.pick<number>({ 0: 1, 1: 4, 2: 5, 3: 3 });
  const guard = s === 3;
  const costShown = s >= 2 && s <= 3;
  const used = Math.min(shown, LOOP_TURNS.length);

  return (
    <>
      <SceneTitle sub="nothing in the loop forces it to stop, stay cheap or stay safe">Why agents fail</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* failure 1 + 2: loop and runaway cost */}
        <Place show={loop}>
          <Label x={60} y={170} anchor="start" size="sm" tone="muted">
            goal: answer a refund question
          </Label>
          {LOOP_TURNS.slice(0, shown).map((t, i) => (
            <Box key={`t${i}`} x={330} y={TURN_Y(i)} w={540} h={58} label={`${i + 1}  ${t}`} labelSize="xs" mono tone={i >= 1 && s >= 1 ? 'danger' : 'info'} fill="soft" delay={s === 1 ? 0.3 + i * 0.5 : 0} />
          ))}
          <Label x={330} y={TURN_Y(shown) + 4} size="sm" tone="danger" weight={650} show={s === 1} delay={2.2}>
            same call, same result, forever
          </Label>
          <Place show={costShown}>
            <Meter x={660} y={250} w={300} value={COST[used - 1]! / MAX_COST} tone="warning" label="cost so far" valueLabel={`${COST[used - 1]} units`} duration={2} />
            <Meter x={660} y={340} w={300} value={used / 10} tone="warning" label="steps" valueLabel={`${used}`} duration={1.5} />
            <Label x={810} y={420} size="sm" tone="warning" wrap={300} show={s === 2} delay={1}>
              each turn resends the growing history: each step costs more
            </Label>
          </Place>
          <Place show={guard}>
            {GUARDS.map((g, i) => (
              <Box key={g} x={810} y={460 + i * 62} w={300} h={50} label={g} labelSize="sm" tone="success" fill="soft" delay={0.3 + i * 0.25} />
            ))}
            <Box x={330} y={TURN_Y(3) + 6} w={540} h={58} label="stopped: same call 3 times → report back" labelSize="sm" tone="success" fill="surface" glow glowTone="success" delay={1.6} />
          </Place>
        </Place>

        {/* failure 3: destructive action, approval gate */}
        <Place show={s === 4}>
          <Box x={170} y={300} w={260} h={80} label="agent" sub="“clean up duplicates”" labelSize="md" tone="ink" fill="surface" />
          <Travel path={[[300, 300], [555, 300]]} label="delete_customer(42)" tone="danger" w={250} h={46} size="xs" delay={0.4} duration={1} />
          <Box x={790} y={300} w={200} h={90} label="approval" sub="app code pauses" labelSize="sm" tone="accent" fill="soft" glow delay={0.2} />
          <Box x={790} y={470} w={320} h={70} label="person sees exact action" labelSize="sm" tone="accent" fill="surface" delay={1.4} />
          <Label x={640} y={570} size="sm" tone="danger" weight={650} delay={2}>
            rejected → sent back as the tool result
          </Label>
          <Label x={500} y={660} size="sm" tone="muted" wrap={860} delay={2.4}>
            approve only irreversible or costly actions: delete, send, pay, deploy
          </Label>
        </Place>

        {/* failure 4: compounding error, false done */}
        <Place show={s === 5}>
          {['assume table is “users”', 'write query on “users”', 'build report from it', 'model: “Done!”'].map((t, i) => (
            <Box key={t} x={170 + i * 220} y={300} w={200} h={80} tone={i === 3 ? 'warning' : 'danger'} fill="soft" delay={0.2 + i * 0.3} />
          ))}
          {['assume table is “users”', 'write query on “users”', 'build report from it', 'model: “Done!”'].map((t, i) => (
            <Label key={`l${t}`} x={170 + i * 220} y={300} size="sm" wrap={180} delay={0.2 + i * 0.3}>
              {t}
            </Label>
          ))}
          <Label x={390} y={390} size="xs" tone="danger" delay={1.2}>
            one early mistake carries through every step
          </Label>
          <Box x={500} y={500} w={600} h={70} label="check: run the tests → 3 failed" labelSize="sm" tone="success" fill="surface" glow glowTone="success" delay={1.8} />
          <Label x={500} y={590} size="sm" tone="success" delay={2.2}>
            trust a real check, not the model’s word
          </Label>
        </Place>

        {/* limit the blast radius */}
        <Place show={s === 6}>
          <Label x={500} y={190} size="sm" tone="muted" wrap={860}>
            assume some mistakes slip through; keep them small
          </Label>
          {DAMAGE.map((d, i) => (
            <Box key={d} x={500} y={260 + i * 80} w={620} h={62} label={d} labelSize="sm" tone="success" fill="soft" delay={0.2 + i * 0.25} />
          ))}
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>
          Agents fail; guards live in app code
        </Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="danger">
          loops, runaway cost, wrong actions, false “done”
        </Label>
        <Label x={90} y={435} anchor="start" size="sm" tone="warning">
          step, cost and time limits; repeat detection
        </Label>
        <Label x={90} y={485} anchor="start" size="sm" tone="accent">
          human approval for irreversible actions; verify done
        </Label>
        <Label x={90} y={535} anchor="start" size="sm" tone="success">
          least privilege, sandbox, reversible actions, logs
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Stuck, spending and the guards that stop it',
  steps: [
    { caption: 'An agent runs a loop: the model picks a tool, the app runs it, the result goes back. Here it searches for the refund policy and finds nothing.', duration: 8500 },
    { caption: 'Failure 1, the **loop**. Nothing it sees changes, so it makes the same call again and again. The model has no built-in reason to stop.', duration: 9000 },
    { caption: 'Failure 2, **runaway cost**. Every turn is another model call that resends the whole growing conversation, so each step costs more than the last (illustrative units).', duration: 10000 },
    {
      caption: 'The guards live in the **app code** running the loop: a step limit, a budget, a time limit, and **repeat detection**. The same call three times ends the run with a clear “stopped” report.',
      checkpoint: {
        prompt: 'The agent has made the same search with the same empty result three times. What should stop it?',
        options: ['A line in the prompt saying “don’t repeat yourself”', 'Code in the loop that detects the repeat and stops or redirects it'],
        answer: 1,
        explanation: 'A prompt is a request the model may ignore. Code that counts identical calls is enforced every time.',
      },
      duration: 11500,
    },
    { caption: 'Failure 3, a **destructive action**: to “clean up duplicates” it calls delete_customer(42). An **approval gate** pauses, shows a person the exact action, and a rejection goes back to the model as the result.', duration: 11500 },
    { caption: 'Failure 4, **compounding errors**: one wrong guess early, the wrong table name, carries through every step, and the model still says “Done!”. Verify with a real check, such as the tests.', duration: 11000 },
    { caption: 'Finally, **limit the damage** when something slips through: only the tools the task needs, read-only by default, a **sandbox** for code, reversible actions, and a log of every step.', duration: 10500 },
    { caption: 'Interview answer: agents loop, run up cost, take wrong actions and compound errors. I enforce step, cost and time limits and repeat detection in code, require human approval for irreversible actions, verify “done” with real checks, and use least privilege to limit damage.', duration: 12500 },
  ],
  Scene,
});
