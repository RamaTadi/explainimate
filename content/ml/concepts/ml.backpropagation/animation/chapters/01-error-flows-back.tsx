'use client';
import { Arrow, Box, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   nodes ink · weights accent · forward values in flight warning
 *   errors and gradients flowing back info · the loss danger · the improved loss success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 *
 * Numbers (checked in Python): x = 2, w1 = [0.5, 0.25], w2 = [1.0, 2.0], y = 3.
 * Forward: h = [1, 0.5], ŷ = 2, L = 1. Backward: dL/dŷ = −2; grad w2 = [−2, −1];
 * error at h = [−2, −4]; grad w1 = [−4, −8]. Update lr 0.01 → w1 = [0.54, 0.33],
 * w2 = [1.02, 2.01]; new ŷ = 2.4282, L = 0.327.
 */

const P: Record<string, Point> = { x: [110, 400], h1: [390, 260], h2: [390, 540], y: [670, 400], L: [890, 400] };
const R = 50;

interface W {
  id: string;
  from: string;
  to: string;
  w: string;
  next: string;
  grad: string;
  at: Point;
  gradAt: Point;
  step: number; // step where its gradient appears
}
const WEIGHTS: W[] = [
  { id: 'a', from: 'x', to: 'h1', w: '0.5', next: '0.54', grad: 'grad −4', at: [250, 330], gradAt: [200, 278], step: 6 },
  { id: 'b', from: 'x', to: 'h2', w: '0.25', next: '0.33', grad: 'grad −8', at: [250, 470], gradAt: [200, 522], step: 6 },
  { id: 'c', from: 'h1', to: 'y', w: '1.0', next: '1.02', grad: 'grad −2', at: [530, 330], gradAt: [580, 278], step: 4 },
  { id: 'd', from: 'h2', to: 'y', w: '2.0', next: '2.01', grad: 'grad −1', at: [530, 470], gradAt: [580, 522], step: 4 },
];

const VALUE: Record<string, [string, number]> = {
  x: ['2', 0],
  h1: ['1', 1],
  h2: ['0.5', 1],
  y: ['2', 1],
  L: ['1', 2],
};
const ERR: Record<string, [string, number]> = { y: ['err −2', 3], h1: ['err −2', 5], h2: ['err −4', 5] };

const edge = (a: string, b: string, tr = R + 4): [Point, Point] => {
  const p = P[a]!;
  const q = P[b]!;
  const d = Math.hypot(q[0] - p[0], q[1] - p[1]);
  const u = [(q[0] - p[0]) / d, (q[1] - p[1]) / d];
  return [
    [p[0] + u[0]! * tr, p[1] + u[1]! * tr],
    [q[0] - u[0]! * tr, q[1] - u[1]! * tr],
  ];
};

const FORMULA: Record<number, [string, Tone]> = {
  1: ['h = ReLU(w × x) · ŷ = 1.0 × 1 + 2.0 × 0.5 = 2', 'warning'],
  2: ['L = (ŷ − y)² = (2 − 3)² = 1 · every value is stored', 'danger'],
  3: ['error at the output = 2 × (ŷ − y) = −2', 'info'],
  4: ['grad of a weight = error at its output × input it saw', 'info'],
  5: ['error at a hidden unit = −2 × its outgoing weight', 'info'],
  6: ['first layer: −2 × x = −4 · −4 × x = −8', 'info'],
  7: ['w ← w − 0.01 × grad · new ŷ = 2.43, loss 1 → 0.33', 'success'],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const back = s >= 3 && s <= 6;
  const card = s >= 8;
  const f = FORMULA[s];
  return (
    <>
      <SceneTitle sub="forward to get the loss, backward to get every gradient">Backpropagation</SceneTitle>
      <Label x={940} y={160} anchor="end" size="sm" tone={back ? 'info' : 'warning'} show={s >= 1 && s <= 7} weight={650}>
        {s <= 2 ? 'forward pass →' : s <= 6 ? '← backward pass' : 'update, then forward again'}
      </Label>

      <Place opacity={card ? 0.25 : 1}>
        {/* edges */}
        {WEIGHTS.map((w) => {
          const [a, b] = edge(w.from, w.to);
          return <Arrow key={`e${w.id}`} from={a} to={b} tone={back && s >= w.step ? 'info' : 'muted'} width={back && s >= w.step ? 'bold' : 'base'} draw={false} />;
        })}
        {(() => {
          const [a, b] = edge('y', 'L');
          return <Arrow from={a} to={b} tone={s >= 2 ? 'danger' : 'muted'} draw={false} />;
        })()}

        {/* nodes */}
        {(['x', 'h1', 'h2', 'y', 'L'] as const).map((k) => {
          const [val, when] = VALUE[k]!;
          const name = { x: 'x', h1: 'h1', h2: 'h2', y: 'ŷ', L: 'L' }[k];
          const isL = k === 'L';
          return (
            <g key={k}>
              <Box x={P[k]![0]} y={P[k]![1]} w={R * 2} h={R * 2} radius={R} label={name} sub={s >= when ? `= ${val}` : undefined} mono tone={isL ? 'danger' : 'ink'} fill={isL && s >= 2 ? 'soft' : 'surface'} glow={(isL && s === 2) || (k === 'y' && s === 3)} glowTone={isL ? 'danger' : 'info'} delay={s === 1 && when === 1 ? (k === 'y' ? 1.4 : 0.8) : 0} />
            </g>
          );
        })}
        <Label x={P.x![0]} y={P.x![1] + 78} size="xs" tone="faint">
          input
        </Label>
        <Label x={P.h1![0]} y={400} size="xs" tone="faint">
          hidden (ReLU)
        </Label>
        <Label x={P.L![0]} y={P.L![1] + 78} size="xs" tone="faint">
          target y = 3
        </Label>

        {/* weights on the edges, updated at step 7 */}
        {WEIGHTS.map((w) => (
          <Box key={`w${w.id}`} x={w.at[0]} y={w.at[1]} w={s >= 7 ? 112 : 78} h={40} label={s >= 7 ? w.next : w.w} mono labelSize="sm" tone="accent" fill="surface" glow={s === 7} delay={s === 7 ? 0.4 : 0} />
        ))}
        {/* gradients for each weight */}
        {WEIGHTS.map((w) => (
          <Label key={`g${w.id}`} x={w.gradAt[0]} y={w.gradAt[1]} size="sm" mono tone="info" weight={650} show={s >= w.step && s <= 7} delay={s === w.step ? 1.4 : 0}>
            {w.grad}
          </Label>
        ))}
        {/* errors arriving at nodes */}
        {Object.entries(ERR).map(([k, [t, when]]) => (
          <Label key={`r${k}`} x={P[k]![0]} y={k === 'h2' ? P[k]![1] + 78 : k === 'h1' ? P[k]![1] - 78 : P[k]![1] - 78} size="sm" mono tone="info" weight={650} show={s >= when && s <= 7} delay={s === when ? 1.2 : 0}>
            {t}
          </Label>
        ))}

        {/* forward values in flight */}
        {s === 1 &&
          WEIGHTS.map((w, i) => {
            const [a, b] = edge(w.from, w.to);
            return <Travel key={`f${w.id}`} path={[a, b]} delay={i < 2 ? 0.2 : 0.9} duration={0.6} tone="warning" w={22} h={22} absorb />;
          })}
        {s === 2 && <Travel path={edge('y', 'L')} delay={0.2} duration={0.6} tone="warning" w={22} h={22} absorb />}
        {/* errors flowing back */}
        {s === 3 && <Travel path={[edge('y', 'L')[1], edge('y', 'L')[0]]} delay={0.3} duration={0.8} tone="info" label="−2" size="xs" absorb />}
        {s === 4 &&
          WEIGHTS.slice(2).map((w) => {
            const [a] = edge(w.from, w.to);
            return <Travel key={`b${w.id}`} path={[P.y!, w.at, a]} delay={0.3} duration={1} tone="info" w={22} h={22} absorb />;
          })}
        {s === 5 &&
          WEIGHTS.slice(2).map((w) => {
            const [a, b] = edge(w.from, w.to);
            return <Travel key={`h${w.id}`} path={[b, a]} delay={0.3} duration={0.9} tone="info" label={w.id === 'c' ? '×1.0' : '×2.0'} size="xs" absorb />;
          })}
        {s === 6 &&
          WEIGHTS.slice(0, 2).map((w) => {
            const [a, b] = edge(w.from, w.to);
            return <Travel key={`x${w.id}`} path={[b, a]} delay={0.3} duration={0.9} tone="info" label="×2" size="xs" absorb />;
          })}
      </Place>

      {f && (
        <Box key={`f${s}`} x={500} y={685} w={900} h={64} label={f[0]} mono labelSize="sm" tone={f[1]} fill="soft" delay={0.3} />
      )}

      {/* step 8–9: why it is efficient, and the one-liner */}
      <Place show={card} delay={0.3}>
        <Box x={500} y={430} w={740} h={250} tone="ink" fill="surface" />
        <Label x={160} y={345} anchor="start" size="sm" tone="ink" weight={650}>
          Why one backward pass is enough
        </Label>
        <Label x={160} y={395} anchor="start" size="sm" tone="warning">
          forward: compute and store every value
        </Label>
        <Label x={160} y={440} anchor="start" size="sm" tone="info">
          backward: each layer’s error is computed once
        </Label>
        <Label x={160} y={480} anchor="start" size="sm" tone="info">
          and reused by every weight below it
        </Label>
        <Label x={160} y={525} anchor="start" size="sm" tone="success">
          cost ≈ one more pass, for millions of weights
        </Label>
      </Place>
      <Label x={500} y={680} size="sm" tone="ink" wrap={900} show={s === 9}>
        forward stores values and the loss; backward applies the chain rule from loss to input
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The error flows back',
  steps: [
    { caption: 'A tiny network: one input x = 2, two hidden units, one output ŷ, and a target of 3. Each **weight** (orange) multiplies the value on its edge. The hidden units use **ReLU**: keep a positive number, turn a negative one into 0.', duration: 11000 },
    { caption: '**Forward pass.** Values flow left to right: h1 = ReLU(0.5 × 2) = 1, h2 = ReLU(0.25 × 2) = 0.5, then ŷ = 1.0 × 1 + 2.0 × 0.5 = **2**.', duration: 9500 },
    { caption: 'The loss compares ŷ with the target: (2 − 3)² = **1**. The forward pass **stores** every value on the way; the backward pass will need them.', duration: 8500 },
    { caption: '**Backward pass.** Start at the loss. Its slope with respect to ŷ is 2 × (ŷ − y) = **−2**: raising ŷ would lower the loss. This error now flows back, right to left.', duration: 9500 },
    { caption: 'For each output weight: **gradient = error at its output × the input it saw**. The weight 1.0 saw h1 = 1, so its gradient is −2. The weight 2.0 saw h2 = 0.5: gradient −1.', duration: 11000 },
    { caption: 'The error also passes back to each hidden unit, times the weight it crossed: −2 × 1.0 = **−2** at h1, −2 × 2.0 = **−4** at h2. ReLU lets it through unchanged, because its input was positive.', duration: 11000 },
    {
      caption: 'Same rule for the first layer: error × input x = 2. The weight 0.5 gets −2 × 2 = **−4**; the weight 0.25 gets −4 × 2 = **−8**. It feeds h2, whose outgoing weight is bigger, so it has more effect on the loss.',
      checkpoint: {
        prompt: 'h1 receives error −2 and h2 receives −4; both saw input x = 2. Which first-layer weight gets the larger gradient?',
        options: ['0.5, into h1', '0.25, into h2', 'They are equal'],
        answer: 1,
        explanation: 'Gradient = error at its output × input. For the weight into h2 that is −4 × 2 = −8, against −2 × 2 = −4 for the weight into h1. h2 matters more because its outgoing weight is 2.0.',
      },
      duration: 12000,
    },
    { caption: '**Update.** Gradient descent moves each weight against its gradient, w ← w − 0.01 × grad: 0.54, 0.33, 1.02, 2.01. A new forward pass gives ŷ ≈ 2.43, and the loss falls from 1 to about **0.33**.', duration: 11000 },
    { caption: 'Why it is efficient: each layer’s error is computed **once** and reused by every weight below it. One backward pass, costing about as much as a forward pass, yields every gradient, even for millions of weights.', duration: 10500 },
    { caption: 'Interview answer: backpropagation runs a forward pass that stores each layer’s values and the loss, then a backward pass that applies the chain rule from the loss towards the input. Each weight’s gradient is the error at its output times its input.', duration: 10000 },
  ],
  Scene,
});
