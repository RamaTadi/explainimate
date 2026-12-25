'use client';
import { Arrow, Box, Label, Place, SceneTitle, Swimlane, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   weights the data supports info · weights that only fit noise warning
 *   the decay (shrink) accent · the gradient push success · augmented copies info
 * Colour says WHO; brightness says WHERE TO LOOK.
 * ILLUSTRATIVE numbers: lr·λ = 0.1 so the shrink is visible (real values are far smaller).
 * 0.9 × [1.6, −1.2, 0.9, −0.5] = [1.44, −1.08, 0.81, −0.45]; after 20 updates with no push 0.9 → 0.11 and −0.5 → −0.06.
 */

const NAMES = ['w1', 'w2', 'w3', 'w4'];
const SUPPORTED = [true, true, false, false];
const W: Record<number, number[]> = {
  0: [1.6, -1.2, 0.9, -0.5],
  1: [1.44, -1.08, 0.81, -0.45],
  2: [1.6, -1.2, 0.81, -0.45],
  3: [1.6, -1.2, 0.11, -0.06],
};
const AX = 265;
const SC = 80;
const BY = (i: number) => 270 + i * 70;

// a 7 × 6 pixel picture of a cat, tail on the right (1 = body, 2 = eye)
const CAT = ['1000100', '1111100', '1212100', '1111101', '0111001', '1111111'];
const PX = 15;
function Pixels({ x, y, flip = false, crop = false, delay = 0 }: { x: number; y: number; flip?: boolean; crop?: boolean; delay?: number }) {
  const rows = crop ? CAT.slice(0, 4) : CAT;
  const cols = crop ? 5 : 7;
  const p = crop ? (PX * 7) / 5 : PX;
  const cells: { k: string; cx: number; cy: number; tone: Tone }[] = [];
  rows.forEach((row, r) =>
    row
      .slice(0, cols)
      .split('')
      .forEach((ch, col) => {
        if (ch === '0') return;
        const cc = flip ? cols - 1 - col : col;
        cells.push({ k: `${r}-${col}`, cx: x + (cc - (cols - 1) / 2) * p, cy: y + (r - (rows.length - 1) / 2) * p, tone: ch === '2' ? 'accent' : 'info' });
      }),
  );
  return (
    <Place delay={delay}>
      {cells.map((q) => (
        <Box key={q.k} x={q.cx} y={q.cy} w={p - 2} h={p - 2} radius={2} tone={q.tone} fill="solid" strokeWidth="hair" />
      ))}
    </Place>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const w = c.pick(W);
  const decayOn = s >= 1 && s <= 3;
  const aug = s >= 4;
  return (
    <>
      <SceneTitle sub="two everyday fixes for an overfitting deep net">Weight decay and augmentation</SceneTitle>
      <Swimlane x={30} y={130} w={470} h={560} title="weight decay" sub={s === 1 ? 'every weight × 0.9 (illustrative)' : s === 2 ? 'then the gradient pushes' : s === 3 ? 'after 20 updates' : 'four weights of a trained net'} tone="accent" active={decayOn} dim={aug && s < 5} />
      <Swimlane x={520} y={130} w={450} h={560} title="data augmentation" sub="same label, new pixels" tone="info" active={aug} dim={!aug} />

      {/* weight bars */}
      <Arrow from={[AX, 235]} to={[AX, 515]} tone="faint" width="hair" head="none" draw={false} />
      {NAMES.map((n, i) => {
        const v = w[i]!;
        const tone: Tone = SUPPORTED[i] ? 'info' : 'warning';
        const pushed = s === 2 && SUPPORTED[i];
        return (
          <Place key={n} y={BY(i)}>
            <Label x={60} y={0} size="sm" tone={tone} mono anchor="start">
              {n}
            </Label>
            <Box x={AX + (v * SC) / 2} y={0} w={Math.max(4, Math.abs(v) * SC)} h={34} radius={6} tone={tone} fill="soft" glow={pushed || (s === 3 && !SUPPORTED[i])} glowTone={pushed ? 'success' : 'warning'} />
            <Label x={480} y={0} size="sm" tone={tone} mono anchor="end">
              {v.toFixed(2)}
            </Label>
          </Place>
        );
      })}
      <Label x={150} y={555} size="xs" tone="info" show={s >= 2}>
        data keeps pushing
      </Label>
      <Label x={380} y={555} size="xs" tone="warning" show={s >= 2}>
        only fits noise
      </Label>
      <Label x={265} y={555} size="xs" tone="faint" show={s < 2}>
        bar length = size of the weight
      </Label>
      <Place show={decayOn || s >= 5}>
        <Label x={265} y={615} size="sm" tone="accent" mono>
          w ← (1 − lr·λ)·w − lr·gradient
        </Label>
        <Label x={265} y={655} size="xs" tone="muted">
          shrink a little, then let the data push
        </Label>
      </Place>

      {/* augmentation */}
      <Place show={s >= 4}>
        <Pixels x={630} y={290} />
        <Label x={630} y={375} size="xs" tone="muted">
          original · cat
        </Label>
        <Arrow from={[630, 400]} to={[630, 450]} tone="faint" width="hair" />
        <Pixels x={630} y={530} flip delay={0.5} />
        <Label x={630} y={615} size="xs" tone="info" delay={0.5}>
          flipped · cat
        </Label>
        <Pixels x={850} y={530} crop delay={1.1} />
        <Label x={850} y={615} size="xs" tone="info" delay={1.1}>
          cropped · cat
        </Label>
        <Label x={850} y={300} size="sm" tone="ink" wrap={190} delay={1.6}>
          a new random version every epoch
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Shrink the weights, vary the data',
  steps: [
    { caption: 'Four weights of an overfitting network. **w1** and **w2** capture real patterns. **w3** and **w4** grew large only to fit a few noisy training examples.', duration: 9000 },
    { caption: '**Weight decay**: at every update, each weight is first multiplied by slightly less than 1. Here ×0.9 so you can see it; real decay is far gentler. Every bar shrinks by the same fraction.', duration: 10000 },
    { caption: 'Then the usual gradient step. The data keeps pushing **w1** and **w2** back, because the loss rises without them. **w3** and **w4** get no steady push.', duration: 9500 },
    {
      caption: 'After 20 updates the supported weights hold their size, while **w3** and **w4** have decayed close to **zero**. The network is left with a simpler function that generalizes better. With plain gradient descent this is exactly L2 regularization.',
      checkpoint: {
        prompt: 'After many updates with weight decay, which weights end up near zero?',
        options: ['All weights equally', 'Weights the data does not keep pushing', 'The largest weights'],
        answer: 1,
        explanation: 'Decay shrinks every weight a little each step, but the gradient restores weights that reduce the loss. Weights that only fit noise get no steady push, so they decay toward zero.',
      },
      duration: 12500,
    },
    { caption: '**Data augmentation** attacks overfitting from the data side. The same cat photo is flipped and cropped into new training examples, each still labelled **cat**. A fresh random version appears every epoch, so the net cannot memorize exact pixels.', duration: 12000 },
    { caption: 'In practice you combine them: augmentation, weight decay and dropout, plus early stopping on a validation set. Weight decay limits how complex the function gets; augmentation effectively enlarges the dataset.', duration: 10500 },
    { caption: 'Interview answer: weight decay multiplies every weight by slightly less than 1 each update, so only weights the data supports stay large. Data augmentation trains on label-preserving variations. Both reduce overfitting and are used with dropout and early stopping.', duration: 11500 },
  ],
  Scene,
});
