'use client';
import { Box, Dim, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   manager (orchestrator) info · specialist agents accent · briefs and summaries in flight warning
 *   merged answer success · failures danger
 * Laptops, prices and results are illustrative.
 */

const MGR: [number, number] = [500, 250];
const WX = [190, 500, 810];
const WY = 450;
const NAMES = ['laptop A', 'laptop B', 'laptop C'];
const SUMS = ['A: best battery', 'B: lightest', 'C: best value'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const team = s >= 1 && s <= 4;
  const bad = s === 4;

  return (
    <>
      <SceneTitle sub="split, delegate, merge">Multi-agent systems</SceneTitle>

      <Dim when={final} to={0.08}>
        <Label x={500} y={170} size="sm" tone="muted" show={s <= 4}>
          task: “Compare three laptops for a student, budget ₹60,000.”
        </Label>

        {/* 0: one agent, one crowded context */}
        <Place show={s === 0}>
          <Box x={500} y={300} w={300} h={80} label="one agent" tone="info" fill="soft" />
          <Meter x={200} y={420} w={600} h={24} value={0.97} tone="danger" label="context: results for A, B and C" valueLabel="nearly full" duration={2.4} delay={0.4} />
          <Box x={500} y={560} w={760} h={80} tone="danger" fill="surface" delay={2.6} />
          <Label x={500} y={560} size="sm" wrap={720} delay={2.6}>
            details get mixed: A’s battery life credited to B
          </Label>
        </Place>

        {/* the team */}
        <Place show={team}>
          <Box x={MGR[0]} y={MGR[1]} w={300} h={84} label="manager" sub="splits, briefs, merges" tone="info" fill="soft" glow={s === 3} glowTone="info" />
          {WX.map((x, i) => (
            <Box key={x} x={x} y={WY} w={280} h={84} label={`research ${NAMES[i]}`} sub="own prompt, tools, context" labelSize="sm" tone={bad && i === 1 ? 'danger' : 'accent'} fill="soft" delay={s === 1 ? 0.8 + i * 0.2 : 0} glow={bad && i === 1} glowTone="danger" />
          ))}
        </Place>
        {s === 1 &&
          WX.map((x, i) => <Travel key={`brief${i}`} path={[[MGR[0], MGR[1] + 42], [x, WY - 42]]} tone="warning" label="brief" w={80} delay={0.3 + i * 0.2} duration={0.8} absorb />)}

        {/* 2: parallel work */}
        <Place show={s === 2}>
          {WX.map((x, i) => (
            <Meter key={x} x={x - 110} y={540} w={220} h={18} value={1} tone="accent" label="working" valueLabel="done" duration={[2, 2.6, 2.2][i]!} delay={0.2} />
          ))}
          <Label x={500} y={630} size="sm" tone="muted" delay={0.4}>
            all three at the same time
          </Label>
        </Place>

        {/* 3: summaries go back and are merged */}
        {s === 3 && WX.map((x, i) => <Travel key={`sum${i}`} path={[[x, WY - 42], [MGR[0] + (i - 1) * 80, MGR[1] + 42]]} tone="warning" label="summary" w={110} delay={0.2 + i * 0.25} duration={0.9} absorb />)}
        <Place show={s === 3} delay={1.4}>
          <Box x={500} y={630} w={860} h={100} tone="success" fill="soft" />
          <Label x={500} y={612} size="sm" mono>
            {SUMS.join('  ·  ')}
          </Label>
          <Label x={500} y={652} size="sm" weight={650} tone="success">
            recommendation: laptop C
          </Label>
        </Place>

        {/* 4: a brief that dropped the budget */}
        <Place show={bad}>
          <Box x={500} y={585} w={460} h={56} tone="warning" fill="surface" />
          <Label x={500} y={585} size="sm" mono>
            brief: “research laptop B”
          </Label>
          <Box x={500} y={670} w={860} h={60} tone="danger" fill="soft" delay={1} />
          <Label x={500} y={670} size="sm" delay={1}>
            back: the ₹95,000 version. The budget never reached it.
          </Label>
        </Place>

        {/* 5: costs */}
        <Place show={s === 5}>
          {[
            { t: 'lost context in handoffs', d: 'each agent knows only its brief', tone: 'danger' as Tone },
            { t: 'cost multiplies', d: 'every agent makes its own model calls', tone: 'danger' as Tone },
            { t: 'conflicts and duplicates', d: 'two agents disagree or redo the same work', tone: 'danger' as Tone },
            { t: 'harder debugging', d: 'trace every agent and every handoff', tone: 'danger' as Tone },
          ].map((r, i) => (
            <Place key={r.t} delay={0.2 + i * 0.5}>
              <Box x={500} y={230 + i * 110} w={880} h={90} tone={r.tone} fill="surface" />
              <Label x={90} y={230 + i * 110} anchor="start" size="sm" weight={650} tone={r.tone}>
                {r.t}
              </Label>
              <Label x={430} y={230 + i * 110} anchor="start" size="sm">
                {r.d}
              </Label>
            </Place>
          ))}
        </Place>

        {/* 6: when it is worth it */}
        <Place show={s === 6}>
          <Box x={500} y={270} w={880} h={90} tone="info" fill="soft" label="start with one agent with good tools" labelSize="sm" />
          <Label x={90} y={380} anchor="start" size="sm" tone="muted" delay={0.5}>
            split only when:
          </Label>
          {['subtasks are independent and can run in parallel', 'one context would overflow', 'parts need different tools or permissions'].map((t, i) => (
            <Label key={t} x={120} y={440 + i * 60} anchor="start" size="sm" tone="accent" delay={0.8 + i * 0.4}>
              {`• ${t}`}
            </Label>
          ))}
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={450} w={880} h={260} tone="ink" fill="surface" />
        <Label x={90} y={365} anchor="start" size="sm" weight={650}>
          Multi-agent systems
        </Label>
        <Label x={90} y={420} anchor="start" size="sm" tone="info">
          manager splits, briefs specialists, merges results
        </Label>
        <Label x={90} y={470} anchor="start" size="sm" tone="accent">
          focus, parallel work, specialised tools
        </Label>
        <Label x={90} y={520} anchor="start" size="sm" tone="danger">
          lost context, more cost, harder debugging
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'A manager and its specialists',
  steps: [
    { caption: 'One agent researching three laptops piles every search result into **one message list**. The context fills up, and details get mixed: one laptop’s battery life credited to another.', duration: 10500 },
    { caption: 'A **multi-agent system** splits the work. A **manager** agent (also called an orchestrator) writes a brief for each laptop and starts three **specialist agents**, each with its own prompt, tools and fresh context.', duration: 12000 },
    { caption: 'The specialists work **at the same time**. Each context holds only its own laptop, so it stays small and focused.', duration: 8500 },
    { caption: 'Each specialist returns a **short summary**, not its whole history. The manager merges the three into a comparison and a recommendation.', duration: 10000 },
    {
      caption: 'But laptop B’s agent came back with a ₹95,000 model. Its brief said only “research laptop B”: the budget was **lost in the handoff**. A specialist knows only what its brief tells it.',
      checkpoint: {
        prompt: 'Laptop B’s agent returns a ₹95,000 model, far over budget. What most likely went wrong?',
        options: ['The specialist’s model is weaker', 'The manager’s brief left out the budget', 'Running agents in parallel'],
        answer: 1,
        explanation: 'Each specialist starts with a fresh context, so it knows only its brief. Every brief needs the goal, the constraints and the output format.',
      },
      duration: 12000,
    },
    { caption: 'Other costs: every agent makes its own model calls, so **cost multiplies**. Agents can duplicate work or disagree. And a wrong answer could come from any agent or handoff, so **debugging** needs a trace of all of them.', duration: 12500 },
    { caption: 'So start with **one agent with good tools**. Split only when subtasks are independent and can run in parallel, when one context would overflow, or when parts need different tools or permissions.', duration: 11000 },
    { caption: 'Interview answer: a manager splits the task, gives each specialist a complete brief and fresh context, and merges results. It helps with independent or context-heavy work, but costs more and loses details in handoffs.', duration: 11500 },
  ],
  Scene,
});
