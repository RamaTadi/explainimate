'use client';
import { Box, CodeBlock, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   your own code ink · the framework layer accent · the model API info
 *   a request in flight warning · benefits success · downsides danger
 * The framework API shown is illustrative, not any real library's exact names.
 */

const LOOP = `for step in range(MAX_STEPS):
    reply = llm(messages)
    if reply["tool"] is None:
        return reply["text"]
    result = run_tool(reply["tool"])
    messages.append(result)`;

const FW = `agent = Agent(
    model=chat_model,
    tools=[get_weather, search_docs],
    memory=ConversationMemory(),
)
answer = agent.run("Is it hot in Pune?")`;

const EXTRAS = ['tool descriptions', 'retries on errors', 'memory', 'logging, tracing', 'model + DB connectors'];
const LAYERS = [
  { id: 'you', label: 'your code', sub: 'agent.run(...)', tone: 'ink' as const, y: 240, h: 80 },
  { id: 'fw', label: 'framework', sub: 'loop · tools · memory · templates · retries', tone: 'accent' as const, y: 400, h: 120 },
  { id: 'api', label: 'model API', sub: 'the actual model call', tone: 'info' as const, y: 560, h: 80 },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const codeStep = s <= 1;

  return (
    <>
      <SceneTitle sub="ready-made parts, extra layers">Agent frameworks</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* 0: by hand */}
        <Place show={s === 0}>
          <CodeBlock code={LOOP} x={30} y={160} w={600} lineH={44} title="the loop: a few lines you write" />
        </Place>
        {/* 1: with a framework */}
        <Place show={s === 1}>
          <CodeBlock code={FW} x={20} y={160} w={665} lineH={44} highlight={[3, 4, 6]} title="a framework (illustrative API)" />
        </Place>
        <Place show={codeStep}>
          <Label x={710} y={185} anchor="start" size="sm" tone={s === 0 ? 'ink' : 'success'} weight={650}>
            {s === 0 ? 'you also write:' : 'provided for you:'}
          </Label>
          {EXTRAS.map((e, i) => (
            <Label key={e} x={710} y={245 + i * 58} anchor="start" size="sm" tone={s === 0 ? 'ink' : 'success'} delay={s === 0 ? 0.6 + i * 0.35 : 0.3 + i * 0.2}>
              {`${s === 0 ? '•' : '✓'} ${e}`}
            </Label>
          ))}
          <Label x={500} y={600} size="sm" tone="muted" wrap={880} show={s === 0} delay={2.6}>
            the loop is easy; the code around it is the real work
          </Label>
          <Label x={500} y={600} size="sm" tone="success" wrap={880} show={s === 1} delay={1.4}>
            each function becomes a tool description; the loop runs inside agent.run
          </Label>
        </Place>

        {/* 2–3: the layers */}
        <Place show={s === 2 || s === 3}>
          {LAYERS.map((l, i) => (
            <Box key={l.id} x={s === 3 ? 230 : 500} y={l.y} w={s === 3 ? 380 : 620} h={l.h} label={l.label} sub={s === 3 && l.id === 'fw' ? 'loop · tools · memory · templates' : l.sub} tone={l.tone} fill="soft" delay={s === 2 ? i * 0.3 : 0} glow={s === 2 && l.id === 'fw'} />
          ))}
        </Place>
        {s === 2 && <Travel key="down" path={[[500, 282], [500, 340], [500, 518]]} tone="warning" label="request" w={110} delay={1.1} duration={1.6} absorb />}
        <Label x={905} y={400} size="sm" tone="accent" wrap={150} show={s === 2} delay={2}>
          + hidden prompt text
        </Label>

        {/* 3: what actually reached the model */}
        <Place show={s === 3}>
          <Label x={720} y={225} size="sm" tone="muted">
            the prompt the model received
          </Label>
          <Box x={720} y={420} w={480} h={330} tone="accent" fill="surface" dashed />
          <Label x={720} y={300} size="sm" tone="accent" wrap={430}>
            framework template: role, rules, tool format…
          </Label>
          <Box x={720} y={420} w={400} h={70} tone="ink" fill="soft" label="your prompt" labelSize="sm" delay={0.6} />
          <Label x={720} y={530} size="sm" tone="accent" wrap={430}>
            …memory, formatting rules
          </Label>
          <Label x={500} y={680} size="sm" tone="warning" wrap={880} delay={1.2}>
            trace it: log the exact prompt and tool calls of every run
          </Label>
        </Place>

        {/* 4–5: benefits and downsides */}
        <Place show={s === 4 || s === 5}>
          <Label x={270} y={190} size="sm" tone="success" weight={650}>
            benefits
          </Label>
          {['working prototype in a few lines', 'swap models or vector DBs easily', 'retrieval, memory, tracing built in'].map((t, i) => (
            <Place key={t} delay={s === 4 ? 0.3 + i * 0.4 : 0}>
              <Box x={270} y={270 + i * 120} w={440} h={96} tone="success" fill="surface" />
              <Label x={270} y={270 + i * 120} size="sm" wrap={400}>
                {t}
              </Label>
            </Place>
          ))}
        </Place>
        <Place show={s === 5}>
          <Label x={730} y={190} size="sm" tone="danger" weight={650}>
            downsides
          </Label>
          {['hidden prompts and behaviour', 'more layers to debug', 'interface changes; lock-in', 'overkill for one model call'].map((t, i) => (
            <Place key={t} delay={0.3 + i * 0.4}>
              <Box x={730} y={260 + i * 100} w={440} h={80} tone="danger" fill="surface" />
              <Label x={730} y={260 + i * 100} size="sm" wrap={400}>
                {t}
              </Label>
            </Place>
          ))}
        </Place>

        {/* 6: rule of thumb */}
        <Place show={s === 6}>
          {[
            { t: '1. understand the plain loop', d: 'it is only a few lines', tone: 'ink' as const },
            { t: '2. framework for prototypes', d: 'and ready integrations', tone: 'accent' as const },
            { t: '3. own the core when control matters', d: 'prompts, costs, failure handling', tone: 'info' as const },
          ].map((r, i) => (
            <Place key={r.t} delay={0.2 + i * 0.6}>
              <Box x={500} y={250 + i * 125} w={880} h={100} tone={r.tone} fill="soft" />
              <Label x={500} y={232 + i * 125} size="sm" weight={650}>
                {r.t}
              </Label>
              <Label x={500} y={270 + i * 125} size="sm" tone="muted">
                {r.d}
              </Label>
            </Place>
          ))}
          <Label x={500} y={650} size="sm" tone="warning" delay={2.2}>
            either way: log every prompt and tool call
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={450} w={880} h={260} tone="ink" fill="surface" />
        <Label x={90} y={365} anchor="start" size="sm" weight={650}>
          Agent frameworks
        </Label>
        <Label x={90} y={420} anchor="start" size="sm" tone="accent">
          loop, tool wiring, memory, templates, connectors
        </Label>
        <Label x={90} y={470} anchor="start" size="sm" tone="success">
          fast prototypes and integrations
        </Label>
        <Label x={90} y={520} anchor="start" size="sm" tone="danger">
          hidden prompts, more layers: trace what is sent
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Your loop vs a framework',
  steps: [
    { caption: 'By hand, the agent loop is a few lines. But a real app also needs tool descriptions, retries, memory, logging and connectors to models and vector databases. That surrounding code is the real work.', duration: 11500 },
    { caption: 'An **orchestration framework**, such as LangChain, provides those parts ready-made. You pass plain functions as tools and call `agent.run`; the loop, tool wiring and memory run inside. (The API shown is illustrative.)', duration: 12000 },
    { caption: 'Now there are **layers**: your code calls the framework, and the framework calls the model’s API. On the way down, the framework adds behaviour you did not write, including its own **prompt text**.', duration: 11000 },
    {
      caption: 'So the prompt the model actually received is the framework’s template wrapped around yours. When the agent misbehaves, first **trace** the run: log the exact prompt and tool calls.',
      checkpoint: {
        prompt: 'Your framework-built agent keeps calling the wrong tool. Where do you look first?',
        options: ['Rewrite your own prompt', 'Log the exact prompt and tool calls the model received', 'Switch to another framework'],
        answer: 1,
        explanation: 'Part of the prompt comes from the framework’s templates. Until you see exactly what reached the model, you are guessing.',
      },
      duration: 12000,
    },
    { caption: 'The benefits are real: a working prototype in a few lines, easy swapping of models or vector databases, and common patterns like retrieval, memory and tracing built in.', duration: 10000 },
    { caption: 'The downsides: hidden prompts and behaviour, more layers to debug, an interface that changes often and ties you to its way of working, and it is overkill for a single model call.', duration: 11000 },
    { caption: 'Rule of thumb: understand the plain loop first. Use a framework for prototypes and integrations. Keep the core in your own code when you need tight control. Always log what reaches the model.', duration: 11000 },
    { caption: 'Interview answer: a framework like LangChain provides the loop, tool wiring, memory, templates and connectors, so prototyping is fast. The cost is abstraction: hidden prompts and more layers, so I understand the loop and trace every run.', duration: 11500 },
  ],
  Scene,
});
