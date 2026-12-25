'use client';
import { Arrow, Box, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the user's goal ink · the model (LLM) info · tools accent
 *   requests and results in flight warning · goal met success · the chatbot's dead end danger
 * Order number, delay and refund id are illustrative.
 */

const LLM: [number, number] = [300, 390];
const TOOL_Y = [300, 470];
const TOOLS = ['lookup_order(1042)', 'start_refund(1042)'];
const RESULTS = ['not delivered after 12 days', 'refund R-77 created'];
const LOG = [
  { at: 3, act: '1 · lookup_order(1042)', res: 'not delivered, 12 days' },
  { at: 4, act: '2 · start_refund(1042)', res: 'refund R-77 created' },
  { at: 5, act: '3 · answer the user', res: 'goal met' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const agent = s >= 2 && s <= 6;

  return (
    <>
      <SceneTitle sub="same model, different job">What is an LLM agent</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the goal */}
        <Box x={500} y={175} w={900} h={60} tone="ink" fill="soft" glow={s === 6} glowTone="ink" />
        <Label x={500} y={175} size="sm">
          “Has order 1042 shipped? If it is late, start a refund.”
        </Label>
        <Label x={500} y={260} size="sm" tone="muted" show={s === 0} delay={0.6}>
          answering needs live data, and doing it needs a real action
        </Label>

        {/* the chatbot: one call, text only */}
        <Place show={s === 1}>
          <Travel key="q" path={[[500, 210], [500, 320]]} tone="warning" w={30} h={30} duration={0.6} absorb />
          <Box x={500} y={380} w={260} h={100} label="LLM" sub="one call" tone="info" fill="soft" delay={0.3} />
          <Arrow from={[500, 432]} to={[500, 510]} tone="info" delay={0.9} />
          <Box x={500} y={570} w={820} h={90} tone="danger" fill="soft" delay={1.2} />
          <Label x={500} y={570} size="sm" wrap={780} delay={1.2}>
            “I can’t see your order, but orders usually arrive in 5 to 7 days.”
          </Label>
          <Label x={500} y={665} size="sm" tone="danger" delay={1.8}>
            text only: it cannot look anything up or act
          </Label>
        </Place>

        {/* the agent: model + tools + loop */}
        <Place show={agent}>
          <Box x={LLM[0]} y={LLM[1]} w={230} h={110} label="LLM" sub="chooses the next step" tone="info" fill="soft" glow={s === 4 || s === 6} glowTone="info" />
          <Arrow from={[LLM[0] - 90, LLM[1] + 62]} to={[LLM[0] + 90, LLM[1] + 62]} bend={0.3} tone="info" dashed label="loop" labelOffset={-28} />
          <Label x={780} y={225} size="sm" tone="accent" weight={650}>
            tools
          </Label>
          {TOOLS.map((t, i) => (
            <Box key={t} x={780} y={TOOL_Y[i]!} w={330} h={70} label={t.split('(')[0]} mono labelSize="sm" tone="accent" fill={s >= 3 + i ? 'soft' : 'surface'} delay={0.2 + i * 0.2} glow={s === 6} />
          ))}
        </Place>

        {/* tool calls travel out, results come back */}
        {[3, 4].map((st, i) =>
          s === st ? (
            <Place key={st}>
              <Travel path={[[LLM[0] + 115, LLM[1] - 20], [615, TOOL_Y[i]!]]} tone="warning" label={TOOLS[i]} w={250} duration={1} absorb />
              <Travel path={[[615, TOOL_Y[i]! + 25], [LLM[0] + 115, LLM[1] + 20]]} tone="warning" label="result" w={100} delay={1.4} duration={1} absorb />
              <Label x={780} y={TOOL_Y[i]! + 56} size="sm" tone="warning" delay={1.2}>
                {RESULTS[i]}
              </Label>
            </Place>
          ) : null,
        )}

        {/* log of what the agent did */}
        <Place show={agent && s >= 3}>
          <Box x={500} y={640} w={900} h={160} tone="ink" fill="surface" />
          {LOG.map((l, i) => (
            <Place key={l.act} show={s >= l.at} delay={s === l.at ? (l.at === 5 ? 0.4 : 2.2) : 0}>
              <Label x={80} y={595 + i * 45} anchor="start" size="sm" mono tone={l.at === 5 ? 'success' : 'ink'}>
                {l.act}
              </Label>
              <Label x={600} y={595 + i * 45} anchor="start" size="sm" tone={l.at === 5 ? 'success' : 'warning'}>
                {`→ ${l.res}`}
              </Label>
            </Place>
          ))}
        </Place>
        <Label x={300} y={265} size="sm" tone="success" wrap={480} show={s === 5} delay={0.8}>
          “Your order is 12 days late. I started refund R-77.”
        </Label>

        {/* the four parts */}
        <Place show={s === 6}>
          <Label x={300} y={265} size="sm" tone="info" wrap={480} delay={0.4}>
            nobody wrote “look up, then refund” in the code: the model chose it
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={260} tone="ink" fill="surface" />
        <Label x={90} y={345} anchor="start" size="sm" weight={650}>
          Chatbot vs agent
        </Label>
        <Label x={90} y={400} anchor="start" size="sm" tone="danger">
          chatbot: one call, replies with text
        </Label>
        <Label x={90} y={450} anchor="start" size="sm" tone="info">
          agent: goal + tools + loop; the model picks each step
        </Label>
        <Label x={90} y={500} anchor="start" size="sm" tone="muted">
          flexible for open tasks; slower, costlier, less predictable
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'A chatbot answers, an agent acts',
  steps: [
    { caption: 'A customer asks: “Has order 1042 shipped? If it is late, start a refund.” Answering needs live data from the order system, and finishing the job needs a real action.', duration: 9500 },
    { caption: 'A **chatbot** makes one large language model (LLM) call and replies with text. It cannot see the order system, so it can only guess, and nothing happens.', duration: 9500 },
    { caption: 'An **agent** uses the same model, plus **tools** and a **loop**. A tool is an ordinary function in the app, here `lookup_order` and `start_refund`, that the model may ask the app to run.', duration: 11000 },
    { caption: 'The model decides its first step: look up the order. The app runs the tool and hands the result back: shipped 12 days ago, **not delivered**.', duration: 10000 },
    {
      caption: 'The model reads that result and decides the next step itself: the order is late, so it calls `start_refund`. The refund is created.',
      checkpoint: {
        prompt: 'The lookup says “shipped 12 days ago, not delivered”. What does the agent do next?',
        options: ['Answer the user straight away', 'Call start_refund, because the goal says refund if late', 'Call lookup_order again'],
        answer: 1,
        explanation: 'The goal said to start a refund if the order is late. The result shows it is late, so the model chooses the refund tool before answering.',
      },
      duration: 10500,
    },
    { caption: 'With the goal met, the model stops calling tools and answers the user: the order is 12 days late, and refund R-77 has been started.', duration: 9000 },
    { caption: 'That is an agent: a **goal**, **tools** and a **loop**, where the **model chooses each step**. In a fixed workflow, ordinary code would decide the steps in advance instead.', duration: 11000 },
    { caption: 'Interview answer: an agent is an LLM in a loop with tools and a goal; it picks an action, the app runs it, and the model reads the result to choose the next step. A chatbot only replies once.', duration: 11000 },
  ],
  Scene,
});
