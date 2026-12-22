'use client';
import { Arrow, Box, Cells, Counter, Dim, Label, Meter, Place, SceneTitle, Sweep, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the prompt and its vectors info · empty-prompt prediction muted · the denoiser accent
 *   the guided step warning · the negative prompt danger · good prompting success
 * The 2D arrows stand for noise predictions; all values are illustrative.
 */

type V = readonly [number, number];
const O: Point = [150, 670];
const P = (v: V): Point => [O[0] + v[0] * 90, O[1] - v[1] * 90];
const U: V = [2.2, -0.1]; // empty prompt
const C: V = [2.4, 0.6]; // with the prompt
const N: V = [2.0, 1.2]; // negative prompt "blurry, text"
const guided = (base: V, s: number): V => [base[0] + s * (C[0] - base[0]), base[1] + s * (C[1] - base[1])];
const NEG_S = 3;

const OUTCOMES = [
  { t: 'scale 1: loose match', tone: 'muted' as const },
  { t: 'moderate: follows the prompt', tone: 'success' as const },
  { t: 'very high: rigid, harsh colours', tone: 'danger' as const },
];
const TIPS = ['subject: a red bicycle', 'setting: on a beach', 'style: watercolour', 'composition: wide shot', 'lighting: sunset light'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const plot = s >= 2 && s <= 6;
  const sValues = s === 4 ? [1, 3, 5, 8] : s === 5 ? [5] : [1];

  return (
    <>
      <SceneTitle sub="the prompt steers every denoising step">Text-to-image conditioning</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* step 0: prompt to vectors */}
        <Place show={s <= 1}>
          <Box x={260} y={220} w={400} h={64} label="“a red bicycle on a beach”" labelSize="sm" tone="info" fill="soft" />
          <Arrow from={[462, 220]} to={[540, 220]} tone="faint" delay={0.4} />
          <Box x={640} y={220} w={190} h={64} label="text encoder" labelSize="sm" tone="info" fill="surface" delay={0.6} />
          <Cells values={['v1', 'v2', 'v3', 'v4', 'v5']} x={570} y={320} cell={62} indices={false} mono highlight={{ 0: 'info', 1: 'info', 2: 'info', 3: 'info', 4: 'info' }} label="prompt vectors" delay={1} stagger={0.08} />
        </Place>

        {/* step 1: every step sees the prompt */}
        <Place show={s === 1}>
          <Box x={200} y={520} w={240} h={110} label="noisy image" sub="step 12 of 30" labelSize="sm" tone="ink" fill="surface" />
          <Arrow from={[322, 520]} to={[418, 520]} tone="faint" />
          <Box x={540} y={520} w={240} h={110} label="denoiser" sub="predicts noise to remove" labelSize="sm" tone="accent" fill="soft" glow />
          <Arrow from={[662, 520]} to={[758, 520]} tone="faint" />
          <Box x={850} y={520} w={170} h={110} label="cleaner" sub="step 13" labelSize="sm" tone="ink" fill="surface" />
          <Arrow from={[850, 576]} to={[200, 576]} bend={-0.25} tone="faint" dashed />
          <Label x={525} y={700} size="sm" tone="muted">repeat</Label>
        </Place>
        {s === 1 && <Travel key="pv" path={[[725, 355], [725, 420], [560, 465]]} tone="info" label="prompt" w={92} duration={1} delay={0.6} absorb />}

        {/* steps 2-6: the guidance plot */}
        <Place show={plot}>
          <Box x={O[0]} y={O[1]} w={14} h={14} radius={7} tone="ink" fill="solid" />
          <Label x={O[0] - 16} y={O[1]} anchor="end" size="xs" tone="faint">this step</Label>
        </Place>
        <Arrow from={O} to={P(U)} tone="muted" width="bold" show={plot && s !== 6} label="empty prompt" labelSize="xs" labelOffset={-24} />
        <Arrow from={O} to={P(C)} tone="info" width="bold" show={plot} label="with prompt" labelSize="xs" labelOffset={26} delay={0.5} />
        <Arrow from={P(U)} to={P(C)} tone="accent" show={s === 3} delay={0.4} />
        <Label x={400} y={560} size="sm" tone="accent" anchor="start" show={s === 3} delay={0.8}>c − u: what the prompt adds</Label>
        <Box x={810} y={300} w={300} h={70} label="u + s × (c − u)" labelSize="sm" mono tone="warning" fill="soft" show={s >= 3 && s <= 5} delay={s === 3 ? 1.2 : 0} />
        <Label x={810} y={360} size="xs" tone="muted" show={s >= 3 && s <= 5}>s = guidance scale</Label>

        <Sweep values={sValues} duration={4} delay={0.4} show={s === 4 || s === 5}>
          {(g) => (
            <>
              <Arrow from={O} to={P(guided(U, g))} tone="warning" width="bold" draw={false} />
              <Meter x={680} y={450} w={260} h={18} value={g / 8} tone="warning" label="guidance scale" duration={0.01} />
              <Counter x={810} y={520} value={g} format={(v) => `s = ${v.toFixed(1)}`} size="md" tone="warning" />
            </>
          )}
        </Sweep>
        <Place show={s === 5}>
          {OUTCOMES.map((o, i) => (
            <Label key={o.t} x={600} y={600 + i * 48} anchor="start" size="sm" tone={o.tone} delay={0.3 + i * 0.4}>
              {o.t}
            </Label>
          ))}
        </Place>

        {/* step 6: negative prompt */}
        <Arrow from={O} to={P(N)} tone="danger" width="bold" show={s === 6} />
        <Label x={P(N)[0] + 14} y={P(N)[1] - 18} anchor="start" size="xs" tone="danger" show={s === 6}>“blurry, text”</Label>
        <Arrow from={O} to={P(guided(N, NEG_S))} tone="warning" width="bold" show={s === 6} delay={0.8} />
        <Label x={680} y={420} anchor="start" size="sm" tone="danger" wrap={300} show={s === 6}>negative prompt replaces the empty prompt</Label>
        <Label x={680} y={520} anchor="start" size="sm" tone="warning" wrap={300} show={s === 6} delay={1.2}>the step is pushed away from it</Label>

        {/* step 7: writing prompts */}
        <Place show={s === 7}>
          <Label x={500} y={230} size="sm" weight={650}>the model learned from captions: use concrete visual words</Label>
          {TIPS.map((t, i) => (
            <Box key={t} x={500} y={310 + i * 74} w={560} h={58} label={t} labelSize="sm" tone="success" fill="soft" delay={0.3 + i * 0.25} />
          ))}
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={270} tone="ink" fill="surface" />
        <Label x={90} y={340} anchor="start" size="sm" weight={650}>Text-to-image: the prompt steers every step</Label>
        <Label x={90} y={395} anchor="start" size="sm" tone="info">text encoder → vectors the denoiser attends to</Label>
        <Label x={90} y={450} anchor="start" size="sm" tone="warning">guidance: u + s × (c − u), with and without prompt</Label>
        <Label x={90} y={505} anchor="start" size="sm" tone="danger">higher s: closer to the prompt, less variety</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Steer every step',
  steps: [
    { caption: 'A text-to-image model starts like any diffusion model, from noise. First the prompt is turned into vectors by a **text encoder**, a model trained to embed text.', duration: 9500 },
    { caption: 'The denoiser gets those prompt vectors at **every** step, next to the noisy image, and pays attention to them. Trained on images with captions, it removes the noise that doesn’t fit the caption.', duration: 12000 },
    { caption: 'That pull alone is weak, so each step makes **two** predictions: one with the prompt (c) and one with an **empty prompt** (u). The same network learned both, because captions were sometimes dropped in training.', duration: 12500 },
    { caption: 'The gap between them, c − u, is what the prompt adds. **Classifier-free guidance** takes the step u + s × (c − u), exaggerating that gap by a factor s, the **guidance scale**.', duration: 11500 },
    {
      caption: 'Turn s up from 1 to 8. At 1 the step is just the prompt’s prediction; as s grows, the step is pushed further and further in the prompt’s direction.',
      checkpoint: {
        prompt: 'You raise the guidance scale from 1 to 8. What happens to the step?',
        options: ['It is pushed much further in the prompt’s direction', 'It ignores the prompt', 'Nothing: the scale only changes speed'],
        answer: 0,
        explanation: 'The step is u + s × (c − u), so a bigger s multiplies what the prompt adds.',
      },
      duration: 11500,
    },
    { caption: 'In images: scale 1 matches the prompt loosely. Moderate values follow it clearly. Very high values follow it rigidly, with less variety between images and harsh, over-saturated colours.', duration: 11500 },
    { caption: 'A **negative prompt** reuses the trick. Put “blurry, text” where the empty prompt was, and each step is pushed **away** from those things and toward the prompt.', duration: 10500 },
    { caption: 'Writing prompts follows from the training: the model learned from captions, so concrete visual words work best: subject, setting, style, composition, lighting.', duration: 10000 },
    { caption: 'Interview answer: a text encoder turns the prompt into vectors that the denoiser attends to at every step. Classifier-free guidance predicts the noise with and without the prompt and exaggerates the difference; the guidance scale trades variety for prompt-following.', duration: 12500 },
  ],
  Scene,
});
