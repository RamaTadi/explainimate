'use client';
import { Arrow, BarChart, Box, CodeBlock, Dim, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   think (the model) info · act (a tool) accent · observe (a result) warning
 *   goal met success · limit hit danger · the app's loop code ink
 * The file contents and test results are illustrative.
 */

const NODES: { id: string; label: string; sub: string; x: number; y: number; tone: Tone }[] = [
  { id: 'think', label: 'think', sub: 'call the model', x: 270, y: 270, tone: 'info' },
  { id: 'act', label: 'act', sub: 'run the tool', x: 410, y: 520, tone: 'accent' },
  { id: 'obs', label: 'observe', sub: 'append result', x: 130, y: 520, tone: 'warning' },
];
const LOOP: [number, number][] = [[300, 312], [400, 478], [320, 520], [220, 520], [130, 478], [240, 312]];

const MSGS = [
  { at: 0, text: 'goal: make the failing test pass', tone: 'ink' as Tone },
  { at: 1, text: 'read_file → expects add(2, 3) == 5', tone: 'warning' as Tone },
  { at: 2, text: 'edit_file → file saved', tone: 'warning' as Tone },
  { at: 3, text: 'run_tests → 1 passed', tone: 'warning' as Tone },
  { at: 4, text: 'answer: “Fixed: 1 test passes”', tone: 'success' as Tone },
];
const MX = 745;
const MY = (i: number) => 250 + i * 66;

const CODE = `MAX_STEPS = 10
def run_agent(goal, llm, run_tool):
    messages = [goal]
    for step in range(MAX_STEPS):
        reply = llm(messages)              # think
        if reply["tool"] is None:
            return reply["text"]           # goal met
        result = run_tool(reply["tool"])   # act
        messages.append(result)            # observe
    return "stopped: step limit reached"`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const run = s <= 4;
  const turn = c.pick({ 0: 0, 1: 1, 2: 2, 3: 3, 4: 4, 6: 10 });

  return (
    <>
      <SceneTitle sub="repeat until done, or until a limit">The agent loop</SceneTitle>
      <Label x={950} y={60} anchor="end" size="sm" mono tone={s === 6 ? 'danger' : 'muted'} show={s >= 1 && s <= 6 && s !== 5}>
        {`turn ${turn} / 10`}
      </Label>

      <Dim when={final} to={0.08}>
        {/* the cycle */}
        <Place show={s !== 5 && s !== 7}>
          {NODES.map((n) => (
            <Box key={n.id} x={n.x} y={n.y} w={190} h={84} label={n.label} sub={n.sub} tone={n.tone} fill="soft" glow={s === 4 && n.id === 'think'} glowTone="info" />
          ))}
          <Arrow from={[300, 312]} to={[400, 478]} tone="faint" draw={false} />
          <Arrow from={[315, 520]} to={[225, 520]} tone="faint" draw={false} />
          <Arrow from={[130, 478]} to={[240, 312]} tone="faint" draw={false} />
        </Place>
        {s >= 1 && s <= 3 && <Travel key={`lap${s}`} path={LOOP} tone="info" w={26} h={26} duration={2.6} absorb />}
        {s === 6 && <Travel key="lap-limit" path={LOOP} tone="danger" w={26} h={26} duration={2.6} absorb />}
        <Label x={270} y={650} size="sm" tone="success" wrap={440} show={s === 4} delay={0.8}>
          no tool request: the loop ends with the answer
        </Label>

        {/* the message list the model sees */}
        <Place show={run || s === 7}>
          <Label x={530} y={190} anchor="start" size="sm" tone="muted">
            messages (all sent on every call)
          </Label>
          {MSGS.map((m, i) => (
            <Place key={m.text} show={s >= m.at && (s !== 7 || i < 4)} delay={s === m.at && s > 0 ? 2.2 : 0}>
              <Box x={MX} y={MY(i)} w={440} h={54} tone={m.tone} fill={s === m.at && s > 0 ? 'soft' : 'surface'} />
              <Label x={MX} y={MY(i)} size="sm">
                {m.text}
              </Label>
            </Place>
          ))}
        </Place>

        {/* the code */}
        <Place show={s === 5}>
          <CodeBlock code={CODE} x={40} y={150} w={920} lineH={40} highlight={[5, 8, 9]} title="the whole loop, in the app" />
          <Label x={500} y={680} size="sm" tone="success" wrap={880} delay={0.6}>
            two exits: no tool request (goal met) or the for-loop runs out (limit)
          </Label>
        </Place>

        {/* hitting the limit */}
        <Place show={s === 6}>
          {[0, 1, 2].map((i) => (
            <Place key={i} delay={0.3 + i * 0.3}>
              <Box x={MX} y={MY(i)} w={440} h={54} tone="danger" fill="surface" />
              <Label x={MX} y={MY(i)} size="sm">
                {i === 2 ? '… the same, 10 times' : 'run_tests → 1 failed'}
              </Label>
            </Place>
          ))}
          <Meter x={530} y={480} w={430} h={20} value={1} tone="danger" label="steps used" valueLabel="10 / 10" duration={2.4} delay={0.4} />
          <Box x={MX} y={580} w={440} h={60} tone="danger" fill="soft" label="stopped: step limit reached" labelSize="sm" delay={2.8} />
        </Place>

        {/* the list grows */}
        <BarChart
          show={s === 7}
          x={60}
          y={300}
          w={400}
          h={260}
          max={4}
          bars={[1, 2, 3, 4].map((v) => ({ label: `call ${v}`, value: v, tone: v === 4 ? ('warning' as Tone) : undefined }))}
          yLabel="messages sent per call"
          delay={0.4}
        />
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={280} tone="ink" fill="surface" />
        <Label x={90} y={340} anchor="start" size="sm" weight={650}>
          The agent loop
        </Label>
        <Label x={90} y={395} anchor="start" size="sm" tone="info">
          think → act → observe, repeat
        </Label>
        <Label x={90} y={445} anchor="start" size="sm" tone="success">
          exit 1: model answers with no tool call
        </Label>
        <Label x={90} y={495} anchor="start" size="sm" tone="danger">
          exit 2: step, cost or time limit
        </Label>
        <Label x={90} y={545} anchor="start" size="sm" tone="warning">
          messages grow every turn: slower and costlier
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Think, act, observe, repeat',
  steps: [
    { caption: 'Goal: “make the failing test pass”. One tool call is not enough: the agent must read, edit and check. So it runs a **loop** with three moves: **think**, **act**, **observe**.', duration: 10500 },
    { caption: 'Turn 1. **Think**: the app sends the model all messages so far, and the model asks to read the test file. **Act**: the app runs `read_file`. **Observe**: the result is appended to the messages.', duration: 12000 },
    { caption: 'Turn 2. The model now sees what the test expects, so it asks to edit `add()`. The app runs `edit_file` and appends “file saved”.', duration: 9500 },
    { caption: 'Turn 3. The model asks to run the tests to check its edit. The result, “1 passed”, joins the messages.', duration: 9000 },
    {
      caption: 'Turn 4. The model replies with plain text and **no tool request**: “Fixed: 1 test passes.” That is the first way the loop ends: **goal met**.',
      checkpoint: {
        prompt: 'The tests now pass and the result is in the messages. What does the model do on the next call?',
        options: ['Asks for another tool, forever', 'Answers in plain text with no tool request, so the loop ends', 'Nothing: the app stops the loop when tests pass'],
        answer: 1,
        explanation: 'The model decides it is done and answers without a tool call. The app sees no tool request and returns that text as the final answer.',
      },
      duration: 10500,
    },
    { caption: 'The whole loop is a few lines of app code. Each pass calls the model (think), runs the tool (act) and appends the result (observe). The model keeps no memory: the message list is everything it knows.', duration: 12500 },
    { caption: 'The second exit: a **limit**. If the agent keeps retrying a failing fix, the step limit stops it after 10 turns. Real agents also set a cost budget and a time limit.', duration: 11000 },
    { caption: 'Every turn adds a message, and every call sends them all. So each call is bigger than the last: long runs get slower and costlier, and can outgrow the context window.', duration: 10500 },
    { caption: 'Interview answer: the agent loop is think, act, observe: call the model with all messages, run its tool, append the result, repeat. It stops when the model answers without a tool call, or at a step, cost or time limit.', duration: 11500 },
  ],
  Scene,
});
