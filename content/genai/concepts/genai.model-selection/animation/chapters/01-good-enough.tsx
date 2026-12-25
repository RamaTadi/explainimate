'use client';
import { Arrow, Box, Label, LineChart, Meter, Place, Travel, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   small model success · medium model info · large model accent
 *   a task's quality bar warning · overspend danger
 * Colour says WHO; brightness says WHERE TO LOOK.
 * All qualities, costs and speeds are illustrative: small 70% / 1×, medium 82% / 5×, large 90% / 25×.
 */

const CX = 150;
const CY = 190;
const CW = 680;
const CH = 360;
const sx = (cost: number) => CX + (cost / 30) * CW;
const sy = (q: number) => CY + CH - ((q - 50) / 50) * CH;

const MODELS: { id: string; cost: number; q: number; speed: number; tone: Tone }[] = [
  { id: 'small', cost: 1, q: 70, speed: 0.9, tone: 'success' },
  { id: 'medium', cost: 5, q: 82, speed: 0.55, tone: 'info' },
  { id: 'large', cost: 25, q: 90, speed: 0.2, tone: 'accent' },
];
const TASKS = [
  { step: 2, bar: 65, name: 'sort tickets into 5 labels', pick: 'small' },
  { step: 3, bar: 80, name: 'answer from retrieved docs', pick: 'medium' },
  { step: 4, bar: 88, name: 'multi-step coding agent', pick: 'large' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chart = s >= 1 && s <= 4;
  const task = TASKS.find((t) => t.step === s);
  return (
    <>
      <SceneTitle sub="the smallest model that clears the bar">Choosing a model size</SceneTitle>

      {/* step 0: three models, three dials */}
      <Place show={s === 0}>
        {MODELS.map((m, i) => (
          <g key={m.id}>
            <Box x={200 + i * 300} y={260} w={220} h={80} tone={m.tone} fill="soft" label={`${m.id} model`} labelSize="sm" delay={i * 0.2} />
            <Meter x={100 + i * 300} y={380} w={200} value={(m.q - 50) / 50} tone={m.tone} label="quality" valueLabel={`${m.q}%`} delay={0.4 + i * 0.2} />
            <Meter x={100 + i * 300} y={460} w={200} value={m.cost / 25} tone="danger" label="cost" valueLabel={`${m.cost}×`} delay={0.6 + i * 0.2} />
            <Meter x={100 + i * 300} y={540} w={200} value={m.speed} tone="muted" label="speed" valueLabel={i === 0 ? 'fast' : i === 1 ? 'medium' : 'slow'} delay={0.8 + i * 0.2} />
          </g>
        ))}
        <Label x={500} y={640} size="sm" tone="faint">illustrative numbers, quality measured on your own test set</Label>
      </Place>

      {/* the chart */}
      <Place show={chart}>
        <LineChart x={CX} y={CY} w={CW} h={CH} xDomain={[0, 30]} yDomain={[50, 100]} xLabel="cost per request (relative) →" yLabel="quality on your test set" draw={false} series={task ? [{ id: 'bar', points: [[0, task.bar], [30, task.bar]], tone: 'warning', dashed: true, label: `${task.bar}%` }] : []} />
        {MODELS.map((m) => {
          const chosen = task?.pick === m.id;
          const below = task ? m.q < task.bar : false;
          const flip = task ? task.bar > m.q && task.bar - m.q < 8 : false;
          return (
            <g key={m.id}>
              <Box x={sx(m.cost)} y={sy(m.q)} w={chosen ? 34 : 26} h={chosen ? 34 : 26} radius={17} tone={m.tone} fill={below ? 'none' : 'solid'} glow={chosen} glowTone={m.tone} />
              <Label x={sx(m.cost) + (m.id === 'large' ? -26 : flip ? 30 : 26)} y={sy(m.q) + (flip ? 0 : -30)} anchor={m.id === 'large' ? 'end' : 'start'} size="sm" tone={m.tone} weight={650}>
                {`${m.id} (${m.q}%, ${m.cost}×)`}
              </Label>
            </g>
          );
        })}
      </Place>
      <Label x={500} y={640} size="sm" tone="warning" show={!!task} delay={0.3}>
        {task ? `task: ${task.name}, needs ${task.bar}%` : ''}
      </Label>
      <Label x={500} y={685} size="sm" tone="danger" show={s === 2} delay={1}>
        the large model here = 25× the cost for quality nobody needs
      </Label>

      {/* step 5: how to choose */}
      <Place show={s === 5}>
        {['1  define good enough: test set + pass bar + latency', '2  run the strongest model: what is possible?', '3  step down until quality drops below the bar', '4  keep the cheapest that passes; re-check later'].map((t, i) => (
          <Box key={t} x={500} y={230 + i * 100} w={820} h={70} tone={i === 3 ? 'success' : 'ink'} fill="soft" label={t} labelSize="sm" delay={i * 0.4} />
        ))}
      </Place>

      {/* step 6: routing */}
      <Place show={s === 6}>
        <Box x={180} y={380} w={220} h={80} tone="ink" fill="surface" label="router" labelSize="sm" />
        <Arrow from={[290, 360]} to={[550, 280]} tone="success" />
        <Arrow from={[290, 400]} to={[550, 480]} tone="accent" />
        {s === 6 && <Travel key="e1" path={[[60, 380], [290, 360], [550, 280]]} tone="success" label="easy" duration={1.4} delay={0.6} absorb />}
        {s === 6 && <Travel key="h1" path={[[60, 380], [290, 400], [550, 480]]} tone="accent" label="hard" duration={1.4} delay={1.6} absorb />}
        <Box x={700} y={270} w={300} h={80} tone="success" fill="soft" label="small: easy requests" labelSize="sm" delay={0.3} />
        <Box x={700} y={490} w={300} h={80} tone="accent" fill="soft" label="large: hard requests" labelSize="sm" delay={0.6} />
        <Label x={500} y={640} size="sm" tone="muted" wrap={800} delay={1}>
          most traffic pays the small price; only hard cases pay the large one
        </Label>
      </Place>

      {/* step 7: interview card */}
      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>pick the smallest model that clears the bar</Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="warning">bar = quality on real examples + needed latency</Label>
        <Label x={90} y={440} anchor="start" size="sm" tone="success">simple tasks (classify, extract): often small</Label>
        <Label x={90} y={495} anchor="start" size="sm" tone="accent">hard multi-step reasoning: may need the largest</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'The cheapest model that clears the bar',
  steps: [
    { caption: 'Three models (illustrative numbers). The bigger one scores higher on your test set, but it costs **25×** the small one per request and answers more slowly.', duration: 10000 },
    { caption: 'Put them on one chart: quality against cost per request. Bigger buys quality, with diminishing returns: the last 8 points cost 20× more.', duration: 10000 },
    { caption: 'Task one: sort support tickets into five labels. It needs **65%**. All three clear the bar, so pick the **small** model: the cheapest one that passes.', duration: 10500 },
    {
      caption: 'Task two: answer questions from retrieved documents. It needs **80%**. The small model falls below the line; the **medium** model is the cheapest that clears it.',
      checkpoint: {
        prompt: 'This task needs 80% on the test set. Which model do you pick?',
        options: ['Small (70%, 1×)', 'Medium (82%, 5×)', 'Large (90%, 25×)'],
        answer: 1,
        explanation: 'Small fails the bar. Medium and large both pass, and medium costs a fifth of large. Pick the cheapest model that passes.',
      },
      duration: 11000,
    },
    { caption: 'Task three: a multi-step coding agent. It needs **88%**, and only the **large** model gets there. Here the extra cost buys something the task truly needs.', duration: 10000 },
    { caption: 'How to choose in practice: define good enough with a **test set** of real examples and the speed the product needs, try the strongest model, then step down until quality drops. Keep the cheapest that passes.', duration: 12500 },
    { caption: 'Many apps do both: a **router** sends easy requests to the small model and only hard ones to the large model, so most traffic pays the small price.', duration: 9500 },
    { caption: 'Interview answer: I pick the smallest model that clears the quality bar on real examples, within the latency the product needs. Classification and extraction often need a small model; complex reasoning may need the largest.', duration: 11500 },
  ],
  Scene,
});
