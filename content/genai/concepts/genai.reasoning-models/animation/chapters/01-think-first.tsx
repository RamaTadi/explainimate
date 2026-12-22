'use client';
import { Box, Counter, Label, Meter, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the question ink · quick model warning · reasoning model info
 *   hidden thinking tokens muted · right answer success · wrong answer danger
 * The puzzle arithmetic is checked: 0.05 + 1.05 = 1.10, while 0.10 + 1.10 = 1.20.
 * Token counts and waiting times are illustrative.
 */

const THINK = [
  { t: 'ball = 0.10? bat = 1.10', tone: 'muted' as const },
  { t: 'total 1.20 ✗  wait, redo', tone: 'danger' as const },
  { t: 'ball = x, bat = x + 1.00', tone: 'muted' as const },
  { t: '2x + 1.00 = 1.10 → x = 0.05', tone: 'muted' as const },
  { t: 'check: 0.05 + 1.05 = 1.10 ✓', tone: 'success' as const },
];
const LY = (i: number) => 380 + i * 50;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 4;
  const thinking = s >= 2 && s <= 4;

  return (
    <>
      <SceneTitle sub="spend tokens thinking before answering">Reasoning models</SceneTitle>

      <Place show={lanes}>
        <Box x={500} y={180} w={920} h={80} tone="ink" fill="surface" />
        <Label x={500} y={180} size="sm" wrap={880}>
          A bat and a ball cost $1.10. The bat costs $1.00 more than the ball. How much is the ball?
        </Label>
      </Place>

      {/* quick model */}
      <Swimlane x={40} y={240} w={400} h={470} title="quick model" sub="answers at once" tone="warning" active={s === 1} dim={s >= 2 && s <= 4} show={lanes} />
      <Place show={lanes && s >= 1 && s !== 3}>
        <Travel key={`q-${s}`} path={[[240, 350], [240, 530]]} tone="warning" w={26} h={26} duration={0.8} absorb />
        <Box x={240} y={560} w={200} h={64} label="$0.10" mono tone="danger" fill="soft" delay={0.8} />
        <Label x={240} y={640} size="sm" mono tone="danger" delay={1.3}>
          0.10 + 1.10 = 1.20 ✗
        </Label>
        <Label x={240} y={420} size="sm" tone="muted" wrap={340} delay={0.2}>
          0 thinking tokens
        </Label>
      </Place>

      {/* reasoning model */}
      <Swimlane x={470} y={240} w={490} h={470} title="reasoning model" sub="thinks first" tone="info" active={thinking} show={lanes} />
      <Place show={thinking}>
        <Box x={715} y={480} w={450} h={270} tone="muted" fill="none" dashed tag="thinking (hidden from the user)" />
        {THINK.map((ln, i) => (
          <Label key={ln.t} x={505} y={LY(i)} anchor="start" size="sm" mono tone={s === 4 || ln.tone !== 'success' ? ln.tone : 'muted'} delay={s === 2 ? 0.3 + i * 0.9 : 0} weight={i === 1 || (i === 4 && s === 4) ? 650 : 500}>
            {ln.t}
          </Label>
        ))}
        <Counter x={940} y={304} anchor="end" size="sm" tone="info" value={s >= 2 ? 180 : 0} format={(v) => `${Math.round(v)} thinking tokens`} />
      </Place>
      <Box x={715} y={665} w={220} h={56} label="$0.05" mono tone="success" fill="soft" show={s === 4} delay={0.6} glow glowTone="success" />

      {/* what makes it different */}
      <Place show={s === 3}>
        <Box x={250} y={470} w={360} h={250} tone="ink" fill="surface" />
        <Label x={250} y={410} size="sm" weight={650}>
          chain-of-thought prompt
        </Label>
        <Label x={250} y={490} size="sm" tone="muted" wrap={320}>
          you ask: “think step by step”
        </Label>
      </Place>

      {/* the cost */}
      <Place show={s === 5}>
        <Label x={80} y={200} anchor="start" size="sm" weight={650} tone="warning">
          quick model
        </Label>
        <Meter x={80} y={260} w={840} h={18} value={0.04} tone="warning" label="output tokens" valueLabel="≈ 8" />
        <Meter x={80} y={340} w={840} h={18} value={0.08} tone="warning" label="wait for the answer" valueLabel="under 1 s" />
        <Label x={80} y={430} anchor="start" size="sm" weight={650} tone="info" delay={0.6}>
          reasoning model
        </Label>
        <Meter x={80} y={490} w={840} h={18} value={1} tone="info" label="output tokens (thinking + answer)" valueLabel="≈ 190" delay={0.6} duration={1.6} />
        <Meter x={80} y={570} w={840} h={18} value={0.7} tone="info" label="wait for the answer" valueLabel="several s" delay={0.9} duration={1.6} />
        <Label x={500} y={660} size="sm" tone="muted" delay={2}>
          illustrative numbers · hidden thinking is still billed
        </Label>
      </Place>

      {/* when to use */}
      <Place show={s === 6}>
        <Box x={265} y={430} w={430} h={360} tone="info" fill="soft" />
        <Label x={265} y={285} size="sm" weight={650} tone="info">
          use a reasoning model
        </Label>
        <Label x={265} y={450} size="sm" wrap={380} lineHeight={1.6}>
          {'multi-step maths\ntricky code and debugging\nplanning\nhigh-stakes analysis'}
        </Label>
        <Box x={735} y={430} w={430} h={360} tone="warning" fill="soft" delay={0.4} />
        <Label x={735} y={285} size="sm" weight={650} tone="warning" delay={0.4}>
          use a quick model
        </Label>
        <Label x={735} y={450} size="sm" wrap={380} lineHeight={1.6} delay={0.4}>
          {'simple lookups\nextraction, classification\ncasual chat\nmust reply instantly'}
        </Label>
        <Label x={500} y={660} size="sm" tone="muted" wrap={860} delay={1}>
          a thinking budget caps how many tokens it may spend
        </Label>
      </Place>

      <Place show={s === 7} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={335} anchor="start" size="sm" weight={650}>
          Reasoning model
        </Label>
        <Label x={100} y={390} anchor="start" size="sm" tone="info">
          trained to think in hidden tokens, check, then answer
        </Label>
        <Label x={100} y={440} anchor="start" size="sm" tone="success">
          far better on multi-step problems
        </Label>
        <Label x={100} y={490} anchor="start" size="sm" tone="warning">
          thinking is billed and slow: not for simple tasks
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Think first, then answer',
  steps: [
    { caption: 'A classic trick question. The bat costs $1.00 **more** than the ball, and together they cost $1.10. Two models will try it.', duration: 8000 },
    { caption: 'A **quick model** answers straight away: $0.10. It sounds right, but then the bat is $1.10 and the total is $1.20. **Wrong.**', duration: 9000 },
    { caption: 'A **reasoning model** first writes **thinking tokens**: private working-out the user usually never sees. It tries $0.10, notices the total is wrong, and **starts again**.', duration: 11000 },
    { caption: 'With a plain model you would ask for this in the prompt (“think step by step”). A reasoning model was **trained** to think by itself, including checking and backtracking.', duration: 10000 },
    { caption: 'It sets ball = x, solves x = 0.05 and **checks** the total: 0.05 + 1.05 = 1.10. Only then does it write the visible answer, **$0.05**. Correct.', duration: 10000 },
    {
      caption: 'The thinking tokens are **output tokens**: you pay for them even though they are hidden, and they make you wait. Here roughly 190 tokens and several seconds instead of 8 tokens and under one (illustrative).',
      checkpoint: {
        prompt: 'The user never sees the 180 thinking tokens. Do they still cost money?',
        options: ['No, only the visible answer is billed', 'Yes, they are output tokens and also add waiting time', 'Only if the answer is wrong'],
        answer: 1,
        explanation: 'Thinking tokens are generated text like any other output, so they are billed as output tokens and take time to produce, even when hidden.',
      },
      duration: 12000,
    },
    { caption: 'So match the model to the task. Hard multi-step work earns the thinking; simple or instant tasks do not. Many services offer a **thinking budget** to cap the spend. Check the choice on an evaluation set.', duration: 11500 },
    { caption: 'Interview answer: a reasoning model is trained to write hidden thinking tokens and check itself before answering, so it solves multi-step problems better. The thinking is billed and slow, so use it only where accuracy is worth it.', duration: 11000 },
  ],
  Scene,
});
