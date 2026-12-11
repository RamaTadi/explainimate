'use client';
import { Arrow, Box, Label, Place, SceneTitle, Swimlane, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   neurons ink · dropped neurons faint (dashed) · kept and scaled ×2 accent
 *   test time (all on) success · inputs and output muted
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * Dropout rate p = 0.5 on both hidden layers; the masks are fixed examples of random draws.
 */

const LX = [110, 270, 430, 590];
const COUNTS = [4, 5, 5, 1];
const ys = (n: number) => Array.from({ length: n }, (_, i) => 435 + (i - (n - 1) / 2) * 86);
const POS: Point[][] = COUNTS.map((n, l) => ys(n).map((y) => [LX[l]!, y] as Point));
const R = 26;

// dropped neurons per training step: [hidden layer 1, hidden layer 2]
const MASKS: Record<number, [number[], number[]]> = {
  0: [[], []],
  1: [[1, 3], [0, 3, 4]],
  2: [[0, 2, 4], [1, 2]],
  3: [[2, 4], [0, 3]],
  4: [[], []],
};
const LABEL: Record<number, string> = { 1: 'training step 1', 2: 'training step 2', 3: 'training step 3', 4: 'test time', 5: 'test time', 6: 'test time' };

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const mask = c.pick(MASKS);
  const training = s >= 1 && s <= 3;
  const test = s >= 4;
  const off = (l: number, i: number) => (l === 1 ? mask[0].includes(i) : l === 2 ? mask[1].includes(i) : false);
  return (
    <>
      <SceneTitle sub="a different random half of the neurons is off at every training step">Dropout</SceneTitle>
      <Swimlane x={30} y={130} w={640} h={560} title={LABEL[s] ?? 'a small network'} sub={training ? 'dropout rate p = 0.5' : test ? 'dropout off: every neuron on' : ''} tone={training ? 'accent' : test ? 'success' : 'muted'} active={s >= 1} />

      {/* edges: an edge carries signal only if both ends are on */}
      {POS.slice(0, 3).map((layer, l) =>
        layer.flatMap((a, i) =>
          POS[l + 1]!.map((b, j) => {
            const live = !off(l, i) && !off(l + 1, j);
            return <Arrow key={`${l}-${i}-${j}`} from={a} to={b} trim={[R + 2, R + 2]} head="none" width="hair" tone={live ? (test ? 'success' : 'muted') : 'faint'} dashed={!live} draw={false} />;
          }),
        ),
      )}

      {/* neurons */}
      {POS.map((layer, l) =>
        layer.map((p, i) => {
          const hidden = l === 1 || l === 2;
          const dropped = off(l, i);
          const scaled = hidden && training && !dropped;
          return (
            <Box key={`${l}-${i}`} x={p[0]} y={p[1]} w={R * 2} h={R * 2} radius={R} tone={dropped ? 'faint' : scaled ? 'accent' : test && hidden ? 'success' : hidden ? 'ink' : 'muted'} fill={dropped ? 'none' : 'soft'} dashed={dropped} label={dropped ? '0' : scaled ? '×2' : undefined} labelSize="xs" mono glow={test && hidden && s === 4} glowTone="success" />
          );
        }),
      )}
      <Label x={LX[0]!} y={672} size="xs" tone="faint">
        input
      </Label>
      <Label x={(LX[1]! + LX[2]!) / 2} y={672} size="xs" tone="faint">
        hidden layers (dropout)
      </Label>
      <Label x={LX[3]!} y={672} size="xs" tone="faint">
        output
      </Label>

      {/* right panel: what is happening */}
      <Place show={s === 0}>
        <Label x={830} y={330} size="sm" tone="muted" wrap={260}>
          a big network can memorize its training data
        </Label>
        <Label x={830} y={450} size="sm" tone="muted" wrap={260}>
          neurons co-adapt: each learns to patch a partner’s mistakes
        </Label>
      </Place>
      <Place show={training}>
        <Label x={830} y={250} size="sm" tone="faint" wrap={260}>
          dropped: output 0, no update this step
        </Label>
        <Label x={830} y={350} size="sm" tone="accent" wrap={260}>
          kept: ×2, that is 1/(1 − p)
        </Label>
        <Label key={`m${s}`} x={830} y={460} size="sm" tone="ink" wrap={260} delay={0.6}>
          {s === 1 ? 'one thinned network trains' : s === 2 ? 'a new random mask: a different network' : 'no neuron can count on a partner'}
        </Label>
      </Place>
      <Place show={s === 4} delay={0.4}>
        <Label x={830} y={300} size="sm" tone="success" wrap={260}>
          all neurons on, nothing scaled
        </Label>
        <Label x={830} y={400} size="sm" tone="success" wrap={260}>
          same input, same prediction every time
        </Label>
      </Place>
      <Place show={s === 5} delay={0.3}>
        <Box x={830} y={400} w={270} h={260} tone="ink" fill="surface" />
        <Label x={830} y={300} size="sm" tone="ink" weight={650}>
          4 inputs of 1.0
        </Label>
        <Label x={830} y={355} size="sm" tone="accent">
          training: 2 kept, ×2
        </Label>
        <Label x={830} y={395} size="md" mono tone="accent">
          ≈ 4
        </Label>
        <Label x={830} y={450} size="sm" tone="success">
          test: 4 × 1
        </Label>
        <Label x={830} y={490} size="md" mono tone="success">
          = 4
        </Label>
      </Place>
      <Label x={830} y={400} size="sm" tone="ink" wrap={260} show={s === 6}>
        random zeroing in training, off at inference
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Switch off at random',
  steps: [
    { caption: 'A small network with two hidden layers. A big network can **overfit**: neurons **co-adapt**, each learning to patch a specific partner’s mistakes, a fragile pattern that memorizes the training data.', duration: 10000 },
    { caption: '**Dropout** with rate p = 0.5: at this training step, each hidden neuron is switched off with probability 0.5. Dropped neurons output 0 and get no update. The kept ones are scaled **×2**, that is 1/(1 − p).', duration: 11500 },
    { caption: 'Next step, a **fresh random mask**: a different half is off. The forward and backward pass run on a different thinned network each time, all sharing the same weights.', duration: 9500 },
    { caption: 'And again. Because any partner may be missing, no neuron can rely on another: each must be **useful on its own**. The network learns redundant, more general features, like an average of many networks.', duration: 11000 },
    {
      caption: 'At **test time dropout is off**: every neuron is on, and nothing is scaled. The same input always gives the same prediction. In code this is switching the model from training mode to evaluation mode.',
      checkpoint: {
        prompt: 'Training is done and you run the model on new data. What does dropout do now?',
        options: ['Still drops half the neurons at random', 'Nothing: all neurons are on and unscaled', 'Drops the same neurons every time'],
        answer: 1,
        explanation: 'Dropout is only for training. At inference every neuron is used and no scaling is applied, so predictions are deterministic.',
      },
      duration: 10500,
    },
    { caption: 'Why the ×2 in training? It keeps the **expected** input the same. Four inputs of 1.0: in training about two survive, doubled, giving about 4. At test time all four count once: 4. So test needs no correction.', duration: 11000 },
    { caption: 'Interview answer: dropout randomly zeroes a fraction p of neurons at each training step and scales the rest by 1/(1 − p), so neurons cannot co-adapt and the network generalizes better. At inference it is turned off: all neurons, no scaling.', duration: 10500 },
  ],
  Scene,
});
