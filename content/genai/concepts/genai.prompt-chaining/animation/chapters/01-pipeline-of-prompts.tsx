'use client';
import { Arrow, Box, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   prompts (stages) info · data flowing between steps warning · code checks accent
 *   a good result success · a dropped requirement or bad step danger
 * The email, facts and reply are illustrative.
 */

const SX = [130, 370, 630, 870];
const SY = 300;
const OY = 465;
const STAGES = ['1 · extract facts', '2 · classify', '3 · draft reply', '4 · check reply'];
const OUTS = ['order 1042, not arrived, 12 days', 'delivery', 'Sorry order 1042 is late…', 'short ✓ has order no. ✓'];
// in the debugging step, the extract step misreads the order number (illustrative)
const hop = (k: number): [number, number][] => [
  [SX[k]! + 100, OY],
  [SX[k]! + 120, OY],
  [SX[k]! + 120, SY],
  [SX[k + 1]! - 103, SY],
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const big = s === 0;
  const chain = s >= 1 && s <= 7;
  // step at which each stage has produced its output
  const doneAt = [2, 3, 5, 5];
  const debug = s === 6;
  const outTone = (k: number): Tone => (debug && k === 0 ? 'danger' : debug && k === 2 ? 'warning' : k === 3 && !debug ? 'success' : 'warning');

  return (
    <>
      <SceneTitle sub="one job per prompt, outputs feed the next">Prompt chaining</SceneTitle>

      {/* one big prompt */}
      <Place show={big}>
        <Box x={290} y={420} w={480} h={300} tone="info" fill="soft" />
        {['read the email', 'list the facts', 'label: refund or delivery?', 'polite reply, under 80 words'].map((t, i) => (
          <Label key={t} x={80} y={330 + i * 60} anchor="start" size="sm">
            {`• ${t}`}
          </Label>
        ))}
        <Label x={290} y={240} size="sm" tone="info" weight={650}>
          one prompt, four jobs
        </Label>
        <Arrow from={[535, 420]} to={[620, 420]} tone="faint" />
        <Box x={800} y={420} w={320} h={180} tone="danger" fill="soft" delay={0.8} />
        <Label x={800} y={400} size="sm" wrap={280} delay={0.8}>
          Sorry about your parcel! We will look into it…
        </Label>
        <Label x={800} y={560} size="sm" tone="danger" wrap={320} delay={1.4}>
          no order number, no label
        </Label>
      </Place>

      <Dim when={final || s === 7} to={final ? 0.08 : 0.15}>
        {/* the chain of stages */}
        <Place show={chain}>
          {STAGES.map((t, k) => (
            <Box key={t} x={SX[k]!} y={SY} w={206} h={84} label={t} labelSize="sm" tone="info" fill={s >= doneAt[k]! ? 'soft' : 'surface'} delay={k * 0.25} glow={debug && k === 0} glowTone="danger" />
          ))}
          {[0, 1, 2].map((k) => (
            <Arrow key={k} from={[SX[k]! + 103, SY]} to={[SX[k + 1]! - 103, SY]} tone="faint" draw={false} />
          ))}
          <Label x={SX[0]!} y={SY - 80} size="sm" tone="muted" delay={0.8}>
            email →
          </Label>
        </Place>

        {/* outputs */}
        {OUTS.map((t, k) => (
          <Place key={t} show={chain && s >= doneAt[k]!} delay={s === doneAt[k] ? 1.1 + (k === 3 ? 1.4 : 0) : 0}>
            <Box x={SX[k]!} y={OY} w={210} h={k === 1 ? 60 : 100} tone={outTone(k)} fill="soft" />
            <Label x={SX[k]!} y={OY} size="sm" wrap={180} mono={k === 1}>
              {debug && k !== 1 ? t.replace('1042', '1024') : t}
            </Label>
          </Place>
        ))}
        {s === 2 && <Travel key="email" path={[[SX[0]!, SY - 60], [SX[0]!, SY - 40], [SX[0]!, OY - 50]]} tone="warning" w={26} h={26} duration={1} absorb />}
        {s === 3 && <Travel key="f1" path={hop(0)} tone="warning" label="facts" duration={1.1} absorb />}
        {s === 5 && <Travel key="f2" path={hop(1)} tone="warning" label="label + facts" duration={1.1} absorb />}
        {s === 5 && <Travel key="f3" path={hop(2)} tone="warning" label="reply" duration={1.1} delay={1.4} absorb />}

        {/* code check between steps */}
        <Place show={chain && s >= 4}>
          <Box x={SX[1]!} y={580} w={250} h={70} tone="accent" fill="surface" glow={s === 4} />
          <Label x={SX[1]!} y={580} size="sm" mono tone="accent">
            code: label ok?
          </Label>
          <Arrow from={[SX[1]!, OY + 32]} to={[SX[1]!, 545]} tone="accent" draw={s === 4} />
        </Place>
        <Label x={720} y={610} size="sm" tone="muted" wrap={420} show={s === 4} delay={0.6}>
          plain code can validate, retry or branch (a refund goes to a different prompt)
        </Label>
        <Label x={720} y={620} size="sm" tone="danger" wrap={420} show={debug} delay={0.4}>
          the wrong order number started here: fix only this prompt
        </Label>
      </Dim>

      {/* trade-offs */}
      <Place show={s === 7}>
        <Box x={290} y={470} w={400} h={190} tone="warning" fill="surface" />
        <Label x={290} y={470} size="sm" wrap={350}>
          4 calls instead of 1: more latency and cost
        </Label>
        <Box x={710} y={470} w={400} h={190} tone="danger" fill="surface" delay={0.4} />
        <Label x={710} y={470} size="sm" wrap={350} delay={0.4}>
          an early mistake flows into every later step unless a check catches it
        </Label>
      </Place>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={345} anchor="start" size="sm" weight={650}>
          Prompt chaining
        </Label>
        <Label x={100} y={400} anchor="start" size="sm" tone="info">
          one job per prompt; outputs feed the next
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="accent">
          code checks between steps; debug one step at a time
        </Label>
        <Label x={100} y={500} anchor="start" size="sm" tone="danger">
          cost: more calls, more latency; errors flow downstream
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'A pipeline of small prompts',
  steps: [
    { caption: 'One big prompt asks for four jobs at once: read the email, list the facts, label the issue, write a short reply. The model juggles them and **drops some**: no order number, no label.', duration: 11000 },
    { caption: '**Prompt chaining** splits the task into a pipeline of small prompts, each with **one job**: extract the facts, classify, draft the reply, check the reply. Splitting like this is called **task decomposition**.', duration: 11000 },
    { caption: 'Step 1 reads the email and only lists the facts: order 1042, not arrived, ordered 12 days ago.', duration: 8000 },
    { caption: 'Its output becomes the input of step 2, which only has to pick a label: **delivery**. A one-word job is easy to get right.', duration: 8500 },
    { caption: 'Between steps, ordinary **code** can check the output. Is the label one of the three allowed words? If not, retry or fall back. Code can also branch: a refund could go to a different prompt.', duration: 11000 },
    { caption: 'The facts and the label feed step 3, which drafts the reply. Step 4 checks it: short enough, order number present. Each prompt did one thing well.', duration: 10000 },
    {
      caption: 'Debugging becomes easy. Suppose the reply names the wrong order. Read each step’s saved output: the mistake is already in step 1’s facts. Fix **only that prompt**.',
      checkpoint: {
        prompt: 'The final reply names the wrong order number. Where do you look first?',
        options: ['Rewrite all four prompts', 'The saved output of each step, starting from step 1', 'Raise the temperature and retry'],
        answer: 1,
        explanation: 'Each step’s output is visible, so you trace back to the first step whose output is wrong. Here the facts already had the wrong number, so only the extract prompt needs fixing.',
      },
      duration: 11500,
    },
    { caption: 'The trade-offs: four calls instead of one means more **latency and cost**, and an early mistake flows into every later step unless a check catches it. For a simple task, one prompt is fine.', duration: 11000 },
    { caption: 'Interview answer: prompt chaining splits a task into small prompts whose outputs feed the next. Each step is simpler, checkable by code and debuggable on its own; the price is more calls, more latency, and errors that flow downstream.', duration: 11000 },
  ],
  Scene,
});
