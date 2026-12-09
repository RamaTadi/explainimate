'use client';
import { Arrow, Box, Cells, Label, SceneTitle, Table, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

// Grid: origin and size of one unit (stage units).
const OX = 260;
const OY = 500;
const U = 68;
const P = (x: number, y: number): Point => [OX + x * U, OY - y * U];

const A = [3, 1] as const;
const B = [2, 2] as const;
const C = [-1, 3] as const;
const D = [-2, -1] as const;
// Shadow of b on a's direction: (a·b / a·a) a = 0.8 × [3, 1].
const PROJ = [2.4, 0.8] as const;

const RX = 640;

function Scene() {
  const c = useLessonClock();
  const second = c.pick<{ name: string; v: readonly [number, number]; tone: Tone }>({
    2: { name: 'b', v: B, tone: 'info' },
    5: { name: 'c', v: C, tone: 'warning' },
    7: { name: 'b', v: B, tone: 'info' },
    8: { name: 'd', v: D, tone: 'danger' },
  });
  const line1 = c.pick<string>({ 0: '', 3: '3 × 2 = 6', 5: '', 6: '3 × (−1) = −3', 7: '', 8: '3 × (−2) = −6' });
  const line2 = c.pick<string>({ 0: '', 4: '1 × 2 = 2', 5: '', 6: '1 × 3 = 3', 7: '', 8: '1 × (−1) = −1' });
  const result = c.pick<{ t: string; tone: Tone } | null>({
    0: null,
    4: { t: 'a · b = 6 + 2 = 8', tone: 'accent' },
    5: null,
    6: { t: 'a · c = −3 + 3 = 0', tone: 'warning' },
    7: null,
    8: { t: 'a · d = −6 − 1 = −7', tone: 'danger' },
  });
  const hi0 = c.during(3, 3) || c.during(6, 6) || c.during(8, 8);
  const hi1 = c.during(4, 4) || c.during(6, 6) || c.during(8, 8);
  const grid = c.during(0, 8);
  const hl = (t: Tone): Record<number, Tone> => {
    const h: Record<number, Tone> = {};
    if (hi0) h[0] = t;
    if (hi1) h[1] = t;
    return h;
  };
  return (
    <>
      <SceneTitle sub="a list of numbers, drawn as an arrow">Vectors and the dot product</SceneTitle>

      {/* axes */}
      <Arrow from={P(-3.2, 0)} to={P(4.5, 0)} tone="faint" width="hair" show={grid} draw={false} />
      <Arrow from={P(0, -2)} to={P(0, 3.7)} tone="faint" width="hair" show={grid} draw={false} />
      {[1, 2, 3, 4].map((n) => (
        <Label key={`x${n}`} x={P(n, 0)[0]} y={OY + 26} size="xs" tone="faint" mono show={grid}>
          {String(n)}
        </Label>
      ))}
      {[1, 2, 3].map((n) => (
        <Label key={`y${n}`} x={OX + 18} y={P(0, n)[1]} size="xs" tone="faint" mono show={grid}>
          {String(n)}
        </Label>
      ))}

      {/* vector a */}
      <Arrow from={P(0, 0)} to={P(A[0], A[1])} tone="accent" width="bold" show={c.during(1, 8)} />
      <Label x={P(A[0], A[1])[0] + 22} y={P(A[0], A[1])[1] - 4} anchor="start" size="sm" tone="accent" weight={650} mono show={c.during(1, 8)}>
        a
      </Label>

      {/* the second vector (b, c or d) */}
      <Arrow from={P(0, 0)} to={P(second.v[0], second.v[1])} tone={second.tone} width="bold" show={c.during(2, 8)} />
      <Label x={P(second.v[0], second.v[1])[0] + (second.v[0] < 0 ? -22 : 22)} y={P(second.v[0], second.v[1])[1] - 10} anchor={second.v[0] < 0 ? 'end' : 'start'} size="sm" tone={second.tone} weight={650} mono show={c.during(2, 8)}>
        {second.name}
      </Label>

      {/* right angle marker for c */}
      <Label x={OX + 34} y={OY - 30} anchor="start" size="xs" tone="warning" show={c.during(6, 6)}>
        90°
      </Label>

      {/* projection: the shadow of b on a */}
      <Arrow from={P(B[0], B[1])} to={P(PROJ[0], PROJ[1])} tone="muted" dashed head="none" width="hair" show={c.during(7, 7)} />
      <Arrow from={P(0, 0)} to={P(PROJ[0], PROJ[1])} tone="success" head="none" width="bold" show={c.during(7, 7)} />
      <Label x={P(1.2, 0)[0]} y={OY + 56} size="xs" tone="success" weight={650} show={c.during(7, 7)}>
        shadow of b
      </Label>

      {/* right panel: the numbers */}
      <Cells values={[...A]} x={RX} y={210} cell={64} label="a" highlight={hl('accent')} indices={false} show={grid} />
      <Cells values={[...second.v]} keys={['p', 'q']} x={RX} y={330} cell={64} label={second.name} highlight={hl(second.tone)} indices={false} show={c.during(2, 8)} />
      <Label x={RX} y={430} anchor="start" size="md" mono show={grid && line1 !== ''}>
        {line1}
      </Label>
      <Label x={RX} y={480} anchor="start" size="md" mono show={grid && line2 !== ''}>
        {line2}
      </Label>
      <Box x={RX + 160} y={565} w={330} h={70} label={result?.t ?? ''} mono labelSize="sm" tone={result?.tone ?? 'accent'} fill="soft" glow={c.during(4, 4)} show={grid && result !== null} />

      <Label x={RX} y={430} anchor="start" size="sm" tone="muted" show={c.during(7, 7)}>
        length of a ≈ 3.16
      </Label>
      <Label x={RX} y={475} anchor="start" size="sm" tone="success" show={c.during(7, 7)}>
        shadow of b ≈ 2.53
      </Label>
      <Box x={RX + 160} y={565} w={330} h={70} label="3.16 × 2.53 ≈ 8" labelSize="sm" mono tone="success" fill="soft" show={c.during(7, 7)} />

      {/* ML: a linear model's score is a dot product */}
      <Table
        columns={['', 'size (m²)', 'bedrooms']}
        rows={[
          ['x  house', 120, 3],
          ['w  weights', 2, 10],
        ]}
        x={150}
        y={190}
        colW={[220, 240, 240]}
        highlightRows={{ 1: 'accent' }}
        label="features x and learned weights w (illustrative)"
        show={c.at(9)}
      />
      <Box x={500} y={430} w={600} h={80} label="score = w · x = 2×120 + 10×3 = 270" mono labelSize="sm" tone="accent" fill="soft" glow={c.during(9, 9)} show={c.at(9)} />

      <Box x={200} y={600} w={260} h={80} label="same way" sub="positive" tone="accent" fill="soft" show={c.at(10)} />
      <Box x={500} y={600} w={260} h={80} label="right angle" sub="zero" tone="warning" fill="soft" show={c.at(10)} delay={0.1} />
      <Box x={800} y={600} w={260} h={80} label="opposite" sub="negative" tone="danger" fill="soft" show={c.at(10)} delay={0.2} />
    </>
  );
}

export default defineChapter({
  title: 'Arrows, and how much they agree',
  steps: [
    { caption: 'A **vector** is an ordered list of numbers. In machine learning every example becomes one: a house might be [size, bedrooms]. Here is a small one, `a = [3, 1]`.' },
    { caption: 'Each number is a coordinate, so a vector can be drawn as an **arrow** from the origin: 3 steps right, 1 step up.' },
    { caption: 'A second vector, `b = [2, 2]`, is another arrow. How can we measure how much the two agree?' },
    { caption: 'The **dot product** answers that. Step one: multiply the first entries. 3 × 2 = 6.' },
    { caption: 'Then multiply the second entries, 1 × 2 = 2, and add everything up. `a · b = 8`. Multiply matching entries, then sum: that is the whole recipe.', duration: 8000 },
    {
      caption: 'Now take `c = [−1, 3]`, which points up and slightly left.',
      checkpoint: {
        prompt: 'What is a · c, with a = [3, 1] and c = [−1, 3]?',
        options: ['0', '2', '−3'],
        answer: 0,
        explanation: '3 × (−1) + 1 × 3 = −3 + 3 = 0.',
      },
    },
    { caption: '3 × (−1) + 1 × 3 = **0**. And look: `c` sits at a right angle to `a`. A dot product of zero means the two arrows share no direction at all.', duration: 8000 },
    { caption: 'The geometric meaning: drop the shadow of `b` onto `a`. The dot product is the length of `a` times that shadow, 3.16 × 2.53 ≈ 8. The more `b` leans along `a`, the bigger it gets.', duration: 9000 },
    { caption: 'Point an arrow the other way, `d = [−2, −1]`, and the products turn negative: `a · d = −7`. Opposite directions give a negative dot product.' },
    { caption: 'Why ML cares: a simple model gives each feature a **weight** and scores an example with `w · x`. Here 2 × 120 + 10 × 3 = 270. That score is a dot product.', duration: 8000 },
    { caption: 'The interview line: a vector is an ordered list of numbers; the dot product multiplies matching entries and sums them. It measures how much two vectors point the same way, and it is the core operation inside linear models.' },
  ],
  Scene,
});
