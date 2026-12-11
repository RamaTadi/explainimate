'use client';
import { Arrow, Box, Dim, Label, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   policy network accent · action probabilities info, the action just taken accent
 *   above-baseline push up success · below-baseline push down danger · baseline warning
 * REINFORCE on a 3-action softmax, learning rate 0.15, baseline 6 (illustrative); computed below.
 */

const ACTIONS = ['left', 'stay', 'right'];
const LR = 0.15;
const BASELINE = 6;
const softmax = (z: readonly number[]) => {
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp(v - m));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / s);
};
// one REINFORCE step: θ += lr · advantage · ∇ log π(a) where ∇ log π(a) = onehot(a) − π
const step = (theta: readonly number[], a: number, adv: number) => {
  const p = softmax(theta);
  return theta.map((t, i) => t + LR * adv * ((i === a ? 1 : 0) - p[i]!));
};
const EPS = [
  { a: 0, ret: 10 },
  { a: 1, ret: 2 },
];
const T0 = [0, 0, 0];
const WITH = [T0, step(T0, EPS[0]!.a, EPS[0]!.ret - BASELINE)];
WITH.push(step(WITH[1]!, EPS[1]!.a, EPS[1]!.ret - BASELINE));
const WITHOUT = [T0, step(T0, EPS[0]!.a, EPS[0]!.ret)];
WITHOUT.push(step(WITHOUT[1]!, EPS[1]!.a, EPS[1]!.ret));
const P_WITH = WITH.map(softmax);
const P_WITHOUT = WITHOUT.map(softmax);
const pct = (v: number) => `${Math.round(v * 100)}%`;

const BASE_Y = 600;
const BAR_MAX = 360;
const bx = (i: number) => 470 + i * 170;
const NET: [number, number] = [160, 420];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const noBase = s === 5;
  const after = c.pick<number>({ 0: 0, 3: 1, 4: 2 });
  const probs = noBase ? P_WITHOUT[2]! : P_WITH[after]!;
  const taken = s === 1 || s === 2 || s === 3 ? 0 : s === 4 || s === 5 ? 1 : -1;
  const adv = taken === 0 ? EPS[0]!.ret - BASELINE : taken === 1 ? EPS[1]!.ret - BASELINE : 0;
  const push = s === 3 || s === 4;

  return (
    <>
      <SceneTitle sub="raise the odds of actions in good episodes">Policy gradients</SceneTitle>

      <Dim when={c.during(6, 6) || final} to={final ? 0.08 : 0.15}>
        {/* policy network */}
        <Box x={NET[0]} y={NET[1]} w={210} h={150} fill="soft" tone="accent" label="policy network" labelSize="sm" sub="state → odds" glow={push} />
        <Label x={NET[0]} y={NET[1] - 110} size="xs" tone="muted">
          the learner is the policy itself
        </Label>
        <Arrow from={[NET[0] + 105, NET[1]]} to={[bx(0) - 90, NET[1]]} tone="accent" />

        {/* action probabilities */}
        {ACTIONS.map((a, i) => {
          const h = probs[i]! * BAR_MAX;
          const isTaken = taken === i;
          return (
            <Box key={a} x={bx(i)} y={BASE_Y - h / 2} w={110} h={h} radius={6} fill={isTaken ? 'solid' : 'soft'} tone={isTaken ? (push ? (adv > 0 ? 'success' : 'danger') : 'accent') : 'info'} delay={push || noBase ? 1.2 : 0} />
          );
        })}
        {ACTIONS.map((a, i) => (
          <Label key={`v${a}`} x={bx(i)} y={BASE_Y - probs[i]! * BAR_MAX - 24} size="sm" weight={650} tone={taken === i ? 'accent' : 'ink'} delay={push || noBase ? 1.2 : 0}>
            {pct(probs[i]!)}
          </Label>
        ))}
        {ACTIONS.map((a, i) => (
          <Label key={`n${a}`} x={bx(i)} y={BASE_Y + 28} size="sm" tone="muted">
            {a}
          </Label>
        ))}

        {/* episode card */}
        {taken >= 0 && (
          <Travel key={`ep${taken}`} path={[[bx(taken), BASE_Y + 70], [bx(taken), 225]]} label={`return ${EPS[taken]!.ret}`} tone={EPS[taken]!.ret >= BASELINE ? 'success' : 'danger'} duration={0.9} delay={0.3} />
        )}
        <Label x={470} y={160} anchor="start" size="sm" tone="warning" weight={650} show={s >= 3 && !noBase}>
          {`baseline (average return) = ${BASELINE}`}
        </Label>
        <Box x={185} y={640} w={340} h={90} fill="soft" tone={adv > 0 ? 'success' : 'danger'} label={`${EPS[taken < 0 ? 0 : taken]!.ret} − ${BASELINE} = ${adv > 0 ? '+' : ''}${adv}`} labelSize="md" sub={adv > 0 ? 'beat the baseline: push up' : 'below the baseline: push down'} show={push} />
        <Box x={185} y={640} w={340} h={90} fill="soft" tone="danger" label="no baseline: 2 > 0" labelSize="sm" sub={`stay rises ${pct(P_WITHOUT[1]![1]!)} → ${pct(P_WITHOUT[2]![1]!)}`} show={noBase} glow glowTone="danger" />
        <Label x={180} y={650} size="sm" wrap={320} tone="muted" show={s === 2}>
          change ∝ (return − baseline) × gradient of log P(action)
        </Label>
      </Dim>

      {/* value vs policy, uses */}
      <Box x={270} y={400} w={420} h={330} fill="soft" tone="info" show={s === 6} />
      <Label x={270} y={270} size="md" weight={650} tone="info" show={s === 6}>
        value-based (Q-learning)
      </Label>
      <Label x={270} y={420} size="sm" wrap={380} lineHeight={1.5} show={s === 6}>
        {'learns a score per action\nthen picks the best\nneeds a small set of actions'}
      </Label>
      <Box x={730} y={400} w={420} h={330} fill="soft" tone="accent" show={s === 6} delay={0.2} />
      <Label x={730} y={270} size="md" weight={650} tone="accent" show={s === 6} delay={0.2}>
        policy-based
      </Label>
      <Label x={730} y={420} size="sm" wrap={380} lineHeight={1.5} show={s === 6} delay={0.2}>
        {'learns the odds directly\nhandles continuous actions\nbase of chat-model tuning'}
      </Label>

      <Box x={500} y={420} w={840} h={220} fill="soft" tone="accent" show={final} />
      <Label x={500} y={370} size="md" wrap={780} show={final}>
        Make actions from good episodes more likely
      </Label>
      <Label x={500} y={460} size="sm" tone="muted" wrap={780} show={final} delay={0.2}>
        Push each taken action by (return − baseline); the baseline keeps the direction and cuts the noise.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Make good episodes more likely',
  steps: [
    { caption: 'A **policy network** takes the state and outputs a probability for each action: here left, stay and right, 33% each. **Policy gradient** methods train these odds directly, instead of learning a score per action like Q-learning.', duration: 11000 },
    { caption: 'The agent samples an action from the odds and plays an episode. It went left, and the episode’s total reward, its **return**, is 10 (illustrative numbers).', duration: 9000 },
    { caption: 'The update: change the weights in proportion to (return − baseline) × the gradient of log P(action taken). That gradient points toward making the action more likely; backpropagation computes it.', duration: 11000 },
    { caption: 'The **baseline** is the average return so far: 6. This episode beat it by 4, so one gradient step pushes "left" **up**, from 33% to 48%.', duration: 9500 },
    {
      caption: 'Episode 2 took "stay" and returned only 2: 4 below the baseline. The same rule now pushes "stay" **down**, from 26% to 15%.',
      checkpoint: {
        prompt: 'Episode 2 took “stay” and returned 2, below the baseline of 6. What happens to the probability of “stay”?',
        options: ['It goes up', 'It goes down', 'It stays the same'],
        answer: 1,
        explanation: 'return − baseline = −4 is negative, so the step moves against the gradient of log P(stay): stay becomes less likely.',
      },
      duration: 10000,
    },
    { caption: 'Without a baseline, both returns are positive, so every taken action is pushed **up**: "stay" rises from 15% to 22% after a poor episode. Updates swing with luck: high **variance**. The baseline keeps the average direction but cuts that noise.', duration: 12500 },
    { caption: 'Value-based methods learn a score per action and pick the best. Policy-based methods learn the odds directly, which suits continuous actions, and are the base of the methods that fine-tune chat models from human feedback.', duration: 11000 },
    { caption: 'Interview answer: policy gradients learn action probabilities directly, raising the log-probability of taken actions in proportion to how much the return beat a baseline. The baseline leaves the expected update unchanged but cuts its variance.', duration: 10500 },
  ],
  Scene,
});
