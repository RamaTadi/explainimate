'use client';
import { Arrow, Box, Dim, Label, Meter, Place, SceneTitle, Swimlane, Table, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   workflow (code decides) accent · agent (model decides) info · tickets and tool calls in flight warning
 *   handled well success · missed or failed danger
 * Tickets and the 95% per-step figure are illustrative.
 */

const WX = 265;
const AX = 735;
const TOOLS = [
  { id: 'look', label: 'look up order', x: 630, y: 445 },
  { id: 'refund', label: 'refund', x: 840, y: 445 },
  { id: 'reship', label: 'reship', x: 630, y: 530 },
  { id: 'email', label: 'send email', x: 840, y: 530 },
];
const tool = (id: string) => TOOLS.find((t) => t.id === id)!;
const MODEL: [number, number] = [AX, 320];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const lanes = s >= 1 && s <= 3;
  const odd = s === 3;
  // workflow path: which branch lights up

  const agentOrder = odd ? ['look', 'refund', 'reship', 'email'] : ['look', 'email'];

  return (
    <>
      <SceneTitle sub="same model and tools, different control">Workflow vs agent</SceneTitle>

      <Dim when={final} to={0.08}>
        <Box x={500} y={175} w={900} h={56} tone="ink" fill="soft" show={s <= 3} />
        <Label x={500} y={175} size="sm" show={s <= 3}>
          {odd ? 'ticket: “Arrived broken, and I was charged twice.”' : 'ticket: “Where is my order?”'}
        </Label>
        <Label x={500} y={300} size="sm" tone="muted" wrap={820} show={s === 0} delay={0.5}>
          two ways to build the same support feature: who decides what happens next?
        </Label>

        <Swimlane x={40} y={220} w={450} h={420} title="workflow: code decides" tone="accent" show={lanes} active={s === 1 || odd} />
        <Swimlane x={510} y={220} w={450} h={420} title="agent: the model decides" tone="info" show={lanes && s >= 2} active={s >= 2} />

        {/* the workflow flowchart */}
        <Place show={lanes}>
          <Box x={WX} y={320} w={240} h={60} label="classify (LLM)" labelSize="sm" tone="accent" fill="soft" />
          <Arrow from={[WX - 40, 352]} to={[150, 408]} tone={odd ? 'accent' : 'faint'} draw={false} />
          <Arrow from={[WX + 40, 352]} to={[380, 408]} tone={odd ? 'faint' : 'accent'} draw={false} />
          <Box x={150} y={440} w={190} h={60} label="refund steps" labelSize="sm" tone={odd ? 'accent' : 'muted'} fill={odd ? 'soft' : 'surface'} />
          <Box x={380} y={440} w={190} h={60} label="tracking steps" labelSize="sm" tone={odd ? 'muted' : 'accent'} fill={odd ? 'surface' : 'soft'} />
          <Arrow from={[150, 472]} to={[WX - 40, 528]} tone="faint" draw={false} />
          <Arrow from={[380, 472]} to={[WX + 40, 528]} tone="faint" draw={false} />
          <Box x={WX} y={560} w={240} h={60} label="draft reply (LLM)" labelSize="sm" tone="accent" fill="soft" />
        </Place>
        {s === 1 && <Travel key="w1" path={[[WX, 270], [WX, 320], [380, 440], [WX, 560]]} tone="warning" w={26} h={26} duration={2.2} absorb />}
        {odd && <Travel key="w3" path={[[WX, 270], [WX, 320], [150, 440], [WX, 560]]} tone="warning" w={26} h={26} duration={2.2} absorb />}
        <Label x={WX} y={680} size="sm" tone="danger" wrap={440} show={odd} delay={2.4}>
          one label: the double charge is missed
        </Label>

        {/* the agent */}
        <Place show={lanes && s >= 2}>
          <Box x={MODEL[0]} y={MODEL[1]} w={240} h={70} label="LLM in a loop" labelSize="sm" tone="info" fill="soft" />
          {TOOLS.map((t) => (
            <Box key={t.id} x={t.x} y={t.y} w={190} h={60} label={t.label} labelSize="sm" tone={agentOrder.includes(t.id) ? 'info' : 'muted'} fill="surface" />
          ))}
        </Place>
        {s >= 2 &&
          s <= 3 &&
          agentOrder.map((id, i) => (
            <Travel key={`${s}-${id}`} path={[[MODEL[0], MODEL[1] + 35], [tool(id).x, tool(id).y - 30]]} tone="warning" w={22} h={22} delay={0.4 + i * 0.7} duration={0.6} absorb />
          ))}
        <Label x={AX} y={680} size="sm" tone="success" wrap={440} show={odd} delay={3.4}>
          sees both problems and handles each
        </Label>
        <Label x={AX} y={605} size="sm" tone="muted" wrap={420} show={s === 2} delay={1.8}>
          it picks which tools, in which order
        </Label>

        {/* 4: the comparison */}
        <Table
          show={s === 4 || s === 5}
          x={70}
          y={230}
          colW={[320, 270, 270]}
          rowH={62}
          columns={['', 'workflow', 'agent']}
          rows={[
            ['predictable', 'yes', 'less'],
            ['cost, speed', 'fewer calls', 'more calls'],
            ['debugging', 'easy', 'harder'],
            ['unusual cases', 'missed', 'adapts'],
          ]}
          highlightCols={{ 1: 'accent', 2: 'info' }}
          stagger={0.25}
        />
        <Place show={s === 5}>
          <Box x={500} y={630} w={880} h={70} tone="warning" fill="soft" />
          <Label x={500} y={630} size="sm" wrap={840}>
            every invoice: extract fields → validate → store. Known steps, every time.
          </Label>
        </Place>

        {/* 6: errors compound */}
        <Place show={s === 6}>
          <Label x={70} y={220} anchor="start" size="sm" tone="muted">
            chance every model decision is right, at 95% each (illustrative)
          </Label>
          {[
            { n: 1, p: 0.95 },
            { n: 3, p: 0.857 },
            { n: 10, p: 0.599 },
          ].map((r, i) => (
            <Meter key={r.n} x={70} y={290 + i * 95} w={860} h={22} value={r.p} tone={i === 2 ? 'danger' : 'info'} label={`${r.n} step${r.n > 1 ? 's' : ''}`} valueLabel={`${Math.round(r.p * 100)}%`} delay={0.3 + i * 0.5} />
          ))}
          <Box x={500} y={640} w={880} h={70} tone="success" fill="soft" delay={2} />
          <Label x={500} y={640} size="sm" wrap={840} delay={2}>
            one call → workflow → agent: add autonomy only when you must
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={450} w={880} h={260} tone="ink" fill="surface" />
        <Label x={90} y={365} anchor="start" size="sm" weight={650}>
          Workflow vs agent
        </Label>
        <Label x={90} y={420} anchor="start" size="sm" tone="accent">
          workflow: code fixes the steps; predictable, cheap
        </Label>
        <Label x={90} y={470} anchor="start" size="sm" tone="info">
          agent: model picks the steps; flexible, costly
        </Label>
        <Label x={90} y={520} anchor="start" size="sm" tone="success">
          use an agent only when steps can’t be known ahead
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Who decides the next step?',
  steps: [
    { caption: 'Two ways to build a support feature with the same model and the same tools. The only real difference: **who decides what happens next**.', duration: 8500 },
    { caption: 'A **workflow**: code fixes the steps in advance. The LLM classifies the ticket, code follows the matching branch, and the LLM drafts a reply. The path is a flowchart someone drew.', duration: 11000 },
    { caption: 'An **agent**: the model gets the ticket and the tools, and decides in a loop which tools to call and in which order. For “where is my order?” it looks the order up and emails the answer.', duration: 11500 },
    { caption: 'An unusual ticket: broken *and* charged twice. The workflow’s classifier picks one label, so the double charge is missed. The agent sees both problems and calls the tools for each.', duration: 12000 },
    { caption: 'So the trade-off: a workflow is **predictable**, cheaper, faster and easy to debug. An agent **adapts** to unplanned cases, but costs more calls and its path varies from run to run.', duration: 11000 },
    {
      caption: 'A monthly invoice job always does the same three steps. Known steps every time means a **workflow**: an agent would only add cost and new ways to fail.',
      checkpoint: {
        prompt: 'Every invoice goes through the same steps: extract fields, validate, store. Workflow or agent?',
        options: ['Workflow', 'Agent'],
        answer: 0,
        explanation: 'The steps are known in advance and never change, so fixing them in code is cheaper, faster and more reliable.',
      },
      duration: 10000,
    },
    { caption: 'Agents are also less reliable because model decisions **compound**. At 95% right per step, ten steps in a row all go right only about 60% of the time. Start simple; add autonomy only when you must.', duration: 12500 },
    { caption: 'Interview answer: a workflow fixes the steps in code and is predictable and cheap; an agent lets the model choose and is flexible but costly and less reliable. I use an agent only when the steps can’t be known in advance.', duration: 11500 },
  ],
  Scene,
});
