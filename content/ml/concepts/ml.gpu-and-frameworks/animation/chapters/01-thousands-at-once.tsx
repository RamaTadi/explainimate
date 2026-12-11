'use client';
import { Box, Cells, CodeBlock, Label, Matrix, Meter, Place, SceneTitle, Swimlane, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   CPU info · GPU success · output cells being computed accent · tensors ink
 * Colour says WHO; brightness says WHERE TO LOOK.
 * The 16-cell output grid stands for millions of multiply-adds; timings are relative, not measured.
 */

const G = 4; // output grid is G × G
const CELL = 52;
function OutGrid({ x, y, wave, step, tone, show }: { x: number; y: number; wave: (i: number) => number; step: number; tone: 'info' | 'success'; show: boolean }) {
  return (
    <Place show={show}>
      {Array.from({ length: G * G }, (_, i) => {
        const r = Math.floor(i / G);
        const col = i % G;
        return (
          <Box key={`${step}-${i}`} x={x + (col - (G - 1) / 2) * (CELL + 6)} y={y + (r - (G - 1) / 2) * (CELL + 6)} w={CELL} h={CELL} radius={6} tone={tone} fill="solid" delay={0.3 + wave(i) * 0.8} />
        );
      })}
    </Place>
  );
}
function EmptyGrid({ x, y }: { x: number; y: number }) {
  return (
    <>
      {Array.from({ length: G * G }, (_, i) => (
        <Box key={i} x={x + ((i % G) - (G - 1) / 2) * (CELL + 6)} y={y + (Math.floor(i / G) - (G - 1) / 2) * (CELL + 6)} w={CELL} h={CELL} radius={6} tone="faint" fill="none" dashed />
      ))}
    </>
  );
}

const CODE = `import torch
x = torch.randn(64, 784, device="cuda")  # on the GPU
W = torch.randn(784, 10, device="cuda", requires_grad=True)
loss = (x @ W).pow(2).mean()   # forward pass
loss.backward()                # autograd fills W.grad`;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const race = s <= 3;
  return (
    <>
      <SceneTitle sub="a layer is a matrix multiplication: many independent multiply-adds">Why GPUs</SceneTitle>

      <Place show={race}>
        <Swimlane x={30} y={130} w={460} h={570} title="CPU: a few powerful cores" tone="info" active={s === 1} dim={s === 2} />
        <Swimlane x={510} y={130} w={460} h={570} title="GPU: thousands of simple cores" tone="success" active={s === 2} dim={s === 1} />
        {/* cores */}
        {[0, 1, 2, 3].map((i) => (
          <Box key={i} x={125 + i * 90} y={245} w={74} h={56} label="core" labelSize="xs" tone="info" fill="soft" />
        ))}
        {Array.from({ length: 48 }, (_, i) => (
          <Box key={i} x={565 + (i % 16) * 23.5} y={222 + Math.floor(i / 16) * 23} w={17} h={17} radius={3} tone="success" fill="soft" strokeWidth="hair" />
        ))}
        <Label x={740} y={308} size="xs" tone="faint">
          … and thousands more
        </Label>

        <EmptyGrid x={260} y={470} />
        <EmptyGrid x={740} y={470} />
        <OutGrid x={260} y={470} step={s} tone="info" wave={(i) => Math.floor(i / 4)} show={s === 1 || s === 3} />
        <OutGrid x={740} y={470} step={s} tone="success" wave={() => 0} show={s >= 2} />
        <Label x={260} y={345} size="xs" tone="muted" show={s >= 1}>
          4 cells at a time, 4 rounds
        </Label>
        <Label x={740} y={345} size="xs" tone="muted" show={s >= 2}>
          all 16 cells in one round
        </Label>
        <Meter x={70} y={650} w={380} value={s === 1 || s === 3 ? 1 : 0} tone="info" duration={3.4} delay={0.3} label="time" valueLabel={s === 1 || s === 3 ? 'slow' : ''} />
        <Meter x={550} y={650} w={380} value={s >= 2 ? 0.25 : 0} tone="success" duration={0.85} delay={0.3} label="time" valueLabel={s >= 2 ? 'fast' : ''} />
        {[260, 740].map((x) => (
          <Label key={x} x={x} y={345} size="xs" tone="ink" show={s === 0}>
            16 independent dot products
          </Label>
        ))}
      </Place>

      {/* tensors */}
      <Place show={s === 4}>
        <Box x={130} y={400} w={70} h={70} label="5" mono tone="ink" fill="surface" />
        <Label x={130} y={550} size="sm" tone="muted">
          0-D: a number
        </Label>
        <Cells values={[3, 1, 4]} x={220} y={400} cell={62} indices={false} />
        <Label x={312} y={550} size="sm" tone="muted">
          1-D: vector
        </Label>
        <Matrix data={[[1, 0, 2], [3, 1, 0], [2, 2, 1]]} x={460} y={320} cell={54} delay={0.3} />
        <Label x={541} y={550} size="sm" tone="muted" delay={0.3}>
          2-D: matrix
        </Label>
        <Matrix data={[[9, 4, 7], [2, 8, 1], [5, 3, 6]]} x={730} y={340} cell={54} depth={3} delay={0.6} />
        <Label x={811} y={550} size="sm" tone="muted" delay={0.6}>
          3-D and up
        </Label>
        <Label x={500} y={620} size="sm" tone="ink" wrap={820} delay={0.9}>
          a batch of colour images: images × height × width × colour channels
        </Label>
      </Place>

      {/* framework */}
      <Place show={s >= 5}>
        <CodeBlock x={50} y={220} w={900} code={CODE} highlight={s === 5 ? [2, 3] : [5]} focus />
        <Label x={500} y={540} size="sm" tone="success" wrap={800} show={s === 5}>
          tensors live on the GPU, so the multiply runs in parallel
        </Label>
        <Label x={500} y={540} size="sm" tone="accent" wrap={800} show={s >= 6}>
          autograd recorded every operation and works backward: gradients for free
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Thousands at once',
  steps: [
    { caption: 'A dense layer computes inputs × weights. Each output number is one **dot product**: multiply pairs of numbers and add them up. The key fact: every output cell is **independent** of the others. Here 16 cells stand for the millions in a real network.', duration: 12000 },
    { caption: 'A **CPU** (central processing unit) has a few powerful cores, built for complicated step-by-step programs. With 4 cores it fills the grid 4 cells at a time: four rounds.', duration: 10000 },
    {
      caption: 'A **GPU** (graphics processing unit) has thousands of simple cores, built to compute every pixel of a screen the same way. It computes **all 16 cells in one round**.',
      checkpoint: {
        prompt: 'Why can a GPU compute all the output cells at the same time?',
        options: ['Each cell is an independent dot product', 'GPUs have a faster clock than CPUs', 'The cells depend on each other in order'],
        answer: 0,
        explanation: 'No output cell needs another’s result, so thousands of simple cores can each take one. That is why matrix multiplication suits a GPU so well.',
      },
      duration: 9500,
    },
    { caption: 'Same work, very different time. Scale this up to millions of multiply-adds per example and training that takes weeks on a CPU can take hours on a GPU.', duration: 9000 },
    { caption: 'To feed the GPU, everything is stored as a **tensor**: a grid of numbers with any number of dimensions. A number is 0-D, a vector 1-D, a matrix 2-D. A batch of colour images is 4-D.', duration: 11000 },
    { caption: 'Frameworks such as **PyTorch** give you tensors that live on the GPU (`device="cuda"`). The matrix multiply `x @ W` then runs in parallel there.', duration: 9000 },
    { caption: 'And **autograd** (automatic differentiation): the framework records every operation of the forward pass, and `loss.backward()` works backward through that record to compute every weight’s gradient. You never write the calculus.', duration: 11500 },
    { caption: 'Interview answer: a network is mostly matrix multiplications, huge numbers of independent multiply-adds. A GPU’s thousands of simple cores do them in parallel, far faster than a CPU. Frameworks store data as tensors on the GPU and compute gradients with autograd.', duration: 12000 },
  ],
  Scene,
});
