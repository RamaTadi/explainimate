'use client';
import { Arrow, Box, Label, Place, SceneTitle, Swimlane, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   normal gradient success · exploding gradient danger · clipped gradient accent
 *   clip-by-value result warning · threshold circle muted
 * Colour says WHO; brightness says WHERE TO LOOK.
 * Exact numbers: threshold c = 5. Normal g = (1.8, 2.4), length 3. Exploding g = (30, 40), length 50,
 * clipped by norm to (3, 4); clipped by value to (5, 5). The exploding arrow is drawn cut short (it is 10× the circle).
 */

const O: Point = [230, 540];
const SC = 30; // pixels per gradient unit
const pt = (gx: number, gy: number): Point => [O[0] + gx * SC, O[1] - gy * SC];
const BIG = pt(0.6 * 14.3, 0.8 * 14.3); // drawn length ~430 px, direction of (30, 40)

const MAIN: Record<number, { to: Point; tone: Tone; label: string }> = {
  0: { to: pt(1.8, 2.4), tone: 'success', label: 'length 3' },
  1: { to: BIG, tone: 'danger', label: 'length 50 (cut short)' },
  4: { to: pt(3, 4), tone: 'accent', label: 'length 5' },
  5: { to: pt(1.8, 2.4), tone: 'success', label: 'length 3: unchanged' },
  6: { to: pt(3, 4), tone: 'accent', label: '' },
};
const PANEL: Record<number, [string, string, Tone]> = {
  0: ['a normal gradient', 'g = (1.8, 2.4), length 3', 'success'],
  1: ['a cliff: the gradient explodes', 'g = (30, 40), length √(30² + 40²) = 50', 'danger'],
  2: ['update = learning rate × g', 'one step throws the weights far away: loss spikes or NaN', 'danger'],
  3: ['clip by norm, threshold c = 5', 'if length(g) > c:  g ← g × c / length(g)', 'accent'],
  4: ['50 > 5, so scale by 5 / 50 = 0.1', 'g = (3, 4): length 5, same direction', 'accent'],
  5: ['below the threshold', 'normal gradients pass through untouched', 'success'],
  6: ['clip by value: clamp each number to ±5', '(30, 40) → (5, 5): the direction changes', 'warning'],
  7: ['cap the length, keep the direction', 'for RNNs, deep nets, loss spikes and NaN', 'ink'],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const m = c.pick(MAIN);
  const [head, body, tone] = PANEL[s] ?? PANEL[7]!;
  return (
    <>
      <SceneTitle sub="threshold c = 5 on the gradient’s length">Gradient clipping</SceneTitle>
      <Swimlane x={30} y={130} w={560} h={580} title="the gradient as an arrow" tone="muted" />
      {/* axes */}
      <Arrow from={[O[0] - 40, O[1]]} to={[560, O[1]]} tone="faint" width="hair" draw={false} />
      <Arrow from={[O[0], O[1] + 40]} to={[O[0], 180]} tone="faint" width="hair" draw={false} />

      {/* threshold circle */}
      <Box x={O[0]} y={O[1]} w={2 * 5 * SC} h={2 * 5 * SC} radius={5 * SC} tone="muted" fill="none" dashed show={s >= 3} glow={s === 3} glowTone="muted" />
      <Label x={O[0] - 120} y={O[1] + 135} size="xs" tone="muted" show={s >= 3}>
        c = 5
      </Label>

      {/* the gradient */}
      <Arrow from={O} to={m.to} tone={m.tone} width="bold" label={m.label} labelSize="xs" labelOffset={30} />
      {/* ghost of the exploding gradient after clipping */}
      <Arrow from={O} to={BIG} tone="danger" width="hair" dashed head="none" show={s === 4 || s === 6} draw={false} />
      {/* clip-by-value result */}
      <Arrow from={O} to={pt(5, 5)} tone="warning" width="bold" dashed show={s === 6} delay={0.4} />
      <Label x={pt(3, 4)[0] - 16} y={pt(3, 4)[1] - 24} anchor="end" size="xs" tone="accent" show={s === 6}>
        by norm (3, 4)
      </Label>
      <Label x={pt(5, 5)[0] + 18} y={pt(5, 5)[1] + 10} anchor="start" size="xs" tone="warning" show={s === 6} delay={0.4}>
        by value (5, 5)
      </Label>

      {/* the weights flying away */}
      <Place show={s === 2}>
        <Box x={O[0]} y={O[1]} w={26} h={26} radius={13} tone="ink" fill="solid" />
        <Box x={BIG[0]} y={BIG[1]} w={26} h={26} radius={13} tone="danger" fill="soft" glow glowTone="danger" delay={0.6} />
        <Label x={BIG[0] - 20} y={BIG[1] + 50} size="xs" anchor="end" tone="danger" delay={0.6}>
          weights after one step
        </Label>
      </Place>

      {/* explanation panel */}
      <Swimlane x={610} y={130} w={360} h={580} tone={tone} active />
      <Label key={`h${s}`} x={790} y={300} size="sm" tone={tone} weight={650} wrap={320}>
        {head}
      </Label>
      <Label key={`b${s}`} x={790} y={430} size="sm" tone="ink" wrap={320} mono={s === 3} delay={0.4}>
        {body}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Cap the length',
  steps: [
    { caption: 'A gradient is a vector, one number per weight. Here just two weights, so we can draw it as an arrow. A normal gradient, (1.8, 2.4), has length 3. The update moves the weights by learning rate × this arrow.', duration: 11000 },
    { caption: 'Now the loss surface has a **cliff**, or gradients **explode** while being multiplied back through many layers or time steps. The gradient becomes (30, 40): length 50, far too long to even draw.', duration: 10500 },
    { caption: 'One update with it throws the weights far from where they were. All the progress is lost: the loss **spikes**, or overflows into NaN (not a number).', duration: 9000 },
    { caption: '**Clipping by norm.** The norm is the gradient’s length. Pick a threshold, c = 5, drawn as the dashed circle. If the gradient reaches outside the circle, rescale it to length c.', duration: 10000 },
    {
      caption: 'The exploding gradient is scaled by 5 / 50 = 0.1, giving **(3, 4)**. It lands exactly on the circle: length 5, and it still points in the **same direction**. The update is safe, and still goes the right way.',
      checkpoint: {
        prompt: 'With threshold c = 5, what does clipping by norm turn the gradient (30, 40) into?',
        options: ['(3, 4)', '(5, 5)', '(30, 40), unchanged'],
        answer: 0,
        explanation: 'Its length is 50, above 5, so it is multiplied by 5 / 50 = 0.1. The result (3, 4) has length 5 and the same direction.',
      },
      duration: 12000,
    },
    { caption: 'A normal gradient, length 3, is inside the circle, so it **passes unchanged**. Clipping only acts on the rare huge gradients.', duration: 7500 },
    { caption: 'The cruder alternative, **clipping by value**, clamps each number to ±5 separately: (30, 40) becomes (5, 5), which points somewhere else. That is why clipping by norm is usually preferred.', duration: 10000 },
    { caption: 'Interview answer: gradient clipping rescales the gradient when its length exceeds a threshold, keeping its direction, so one exploding gradient can’t throw the weights away or cause NaN. Use it for RNNs, very deep nets, or when the loss spikes. It does not fix vanishing gradients.', duration: 12500 },
  ],
  Scene,
});
