'use client';
import { Arrow, BarChart, Box, Cells, Dim, Label, Meter, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   original 16-bit weights info · quantized grid levels / integers warning
 *   rounding error and lost information danger · memory saved success · the step in focus accent
 * Weight values are illustrative; numbers computed with round(w / scale), scale = max|w| / 7.
 */

const W = [0.12, -0.53, 0.91, -0.07, 0.3];
const SCALE = 0.91 / 7;
const Q = W.map((w) => Math.round(w / SCALE));
const x = (v: number) => 500 + v * 420;
const LINE_Y = 470;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;

  return (
    <>
      <SceneTitle sub="round each weight to a few levels, keep one scale per group">Quantization</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* 0–1: memory */}
        <Place show={s <= 1}>
          <Label x={100} y={230} anchor="start" size="sm" weight={650}>weights of a 7-billion-parameter model</Label>
          <BarChart x={140} y={300} w={560} h={300} max={14} format={(v) => (v ? `${v} GB` : '')} bars={[
            { label: '16-bit', value: 14, tone: 'info' },
            { label: '8-bit', value: s >= 1 ? 7 : 0, tone: 'success' },
            { label: '4-bit', value: s >= 1 ? 3.5 : 0, tone: 'success' },
          ]} />
          <Label x={760} y={420} anchor="start" size="sm" tone="success" wrap={220} show={s === 1} delay={0.8}>2× and 4× smaller</Label>
        </Place>

        {/* 2: snapping onto the grid */}
        <Place show={s === 2}>
          <Arrow from={[x(-1), LINE_Y]} to={[x(1), LINE_Y]} head="none" tone="faint" />
          {Array.from({ length: 15 }, (_, i) => i - 7).map((q) => (
            <Box key={`t${q}`} x={x(q * SCALE)} y={LINE_Y} w={4} h={q === 0 ? 36 : 24} radius={1} tone="warning" fill="solid" />
          ))}
          <Label x={x(-7 * SCALE)} y={LINE_Y + 45} size="xs" tone="warning" mono>−7</Label>
          <Label x={x(0)} y={LINE_Y + 45} size="xs" tone="warning" mono>0</Label>
          <Label x={x(7 * SCALE)} y={LINE_Y + 45} size="xs" tone="warning" mono>7</Label>
          <Label x={500} y={LINE_Y + 100} size="sm" tone="warning">15 levels, spaced by scale = 0.91 ÷ 7 = 0.13</Label>
          {W.map((w, i) => (
            <Travel key={`w${i}`} path={[[x(w), i >= 3 ? 290 : 340], [x(w), LINE_Y - (i >= 3 ? 80 : 30)], [x(Q[i]! * SCALE), LINE_Y - (i >= 3 ? 80 : 30)]]} label={w.toFixed(2)} size="xs" tone="info" duration={1.6} delay={0.4 + i * 0.3} />
          ))}
        </Place>

        {/* 3: integers and the error */}
        <Place show={s === 3}>
          <Table
            x={90}
            y={230}
            colW={[170, 200, 220, 200]}
            rowH={56}
            columns={['weight', 'stored int', 'int × 0.13', 'error']}
            rows={W.map((w, i) => [w.toFixed(2), String(Q[i]), (Q[i]! * SCALE).toFixed(2), (w - Q[i]! * SCALE).toFixed(2)])}
            highlightCols={{ 1: 'warning', 3: 'danger' }}
            stagger={0.15}
          />
          <Label x={500} y={600} size="sm" tone="muted" wrap={820} delay={1.2}>store 4-bit integers + one scale; small rounding errors remain</Label>
        </Place>

        {/* 4: the outlier */}
        <Place show={s === 4}>
          <Table
            x={90}
            y={230}
            colW={[170, 200, 220, 200]}
            rowH={52}
            columns={['weight', 'stored int', 'int × 1.14', 'lost?']}
            rows={[
              ['0.12', '0', '0.00', 'yes'],
              ['-0.53', '0', '0.00', 'yes'],
              ['0.91', '1', '1.14', 'distorted'],
              ['-0.07', '0', '0.00', 'yes'],
              ['0.30', '0', '0.00', 'yes'],
              ['8.00', '7', '8.00', 'no'],
            ]}
            highlightRows={{ 5: 'accent' }}
            highlightCols={{ 3: 'danger' }}
            stagger={0.12}
          />
          <Label x={500} y={640} size="sm" tone="danger" wrap={820} delay={1.2}>one outlier stretches the scale to 8.0 ÷ 7 ≈ 1.14; small weights round to 0</Label>
        </Place>

        {/* 5: small groups */}
        <Place show={s === 5}>
          <Cells x={36} y={330} cell={104} gap={12} values={['0.12', '-0.53', '0.91', '-0.07', '0.30', '8.00', '0.05', '-0.21']} highlight={{ 0: 'info', 1: 'info', 2: 'info', 3: 'info', 4: 'danger', 5: 'accent', 6: 'danger', 7: 'danger' }} indices={false} />
          <Box x={262} y={330} w={460} h={134} tone="success" fill="none" dashed tag="group 1: scale 0.13" />
          <Box x={726} y={330} w={460} h={134} tone="danger" fill="none" dashed tag="group 2: scale 1.14" />
          <Label x={262} y={440} size="sm" tone="success" delay={0.6}>precise</Label>
          <Label x={726} y={440} size="sm" tone="danger" delay={0.9}>damage stays here</Label>
          <Label x={500} y={560} size="sm" tone="muted" wrap={860} delay={1.4}>real groups hold 64 or 128 weights, each with its own scale</Label>
        </Place>

        {/* 6: trade-off */}
        <Place show={s === 6}>
          <Label x={80} y={220} anchor="start" size="xs" tone="muted">quality relative to 16-bit (illustrative)</Label>
          {[
            { b: '16-bit', q: 1, l: 'baseline' },
            { b: '8-bit', q: 0.99, l: 'almost the same' },
            { b: '4-bit', q: 0.94, l: 'small loss, popular' },
            { b: '2-bit', q: 0.55, l: 'much worse' },
          ].map((r, i) => (
            <Meter key={r.b} x={80} y={280 + i * 80} w={840} value={r.q} tone={i === 3 ? 'danger' : i === 2 ? 'accent' : 'info'} label={r.b} valueLabel={r.l} delay={0.2 + i * 0.3} />
          ))}
          <Label x={80} y={640} anchor="start" size="sm" tone="success" wrap={840} delay={1.6}>fewer bytes to read per token → memory-bound decoding often gets faster</Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>Quantization</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="success">fewer bits per weight: 16 → 8 → 4, memory 2–4× smaller</Label>
        <Label x={100} y={425} anchor="start" size="sm" tone="warning">int = round(weight ÷ scale); use int × scale</Label>
        <Label x={100} y={470} anchor="start" size="sm" tone="danger">rounding error grows as bits shrink</Label>
        <Label x={100} y={515} anchor="start" size="sm" tone="accent">small groups, own scale each, contain outliers</Label>
        <Label x={100} y={560} anchor="start" size="sm" tone="info">often faster decoding; check quality on your task</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Snap the weights to a coarser grid',
  steps: [
    { caption: 'A 7-billion-parameter model stores each weight as a 16-bit number, 2 bytes: about 14 GB just to hold the weights. That is more than many GPUs, and far more than a laptop, can spare.', duration: 11500 },
    { caption: '**Quantization** stores each weight with fewer bits. In 8 bits the same model needs about 7 GB; in 4 bits, about 3.5 GB. The question is what we lose.', duration: 10500 },
    { caption: 'A 4-bit integer has only 16 possible values; here we use −7 to 7. Set **scale** = largest weight ÷ 7, which puts 15 evenly spaced levels across the weights’ range. Each weight snaps to its nearest level.', duration: 14000 },
    { caption: 'We store the small integers plus one scale. To use a weight, multiply back: integer × 0.13. The results are close to the originals but not equal. That gap is the **rounding error**; fewer bits means a coarser grid and bigger errors.', duration: 14000 },
    {
      caption: 'Now one weight in the group is a large **outlier**, 8.0. The scale jumps to about 1.14, and every small weight rounds to **0**: their information is gone.',
      checkpoint: {
        prompt: 'One weight of 8.0 joins the group, so scale = 8.0 ÷ 7 ≈ 1.14. What happens to the weights 0.12, −0.53, −0.07 and 0.30?',
        options: ['They stay about the same', 'They all round to 0', 'They all become 8.0'],
        answer: 1,
        explanation: 'Each is less than half a level (0.57) away from 0, so round(weight ÷ 1.14) is 0 for all of them.',
      },
      duration: 12000,
    },
    { caption: 'The fix: quantize in **small groups**, each with its own scale. Group 1 keeps its fine grid and stays precise; the outlier only coarsens its own group. Real groups hold 64 or 128 weights.', duration: 12000 },
    { caption: 'The trade-off: 8-bit is usually almost the same as 16-bit; 4-bit costs a little quality and is very popular; lower degrades fast. Bonus: generating each token reads all the weights, so fewer bytes often means **faster** decoding.', duration: 14000 },
    { caption: 'Interview answer: quantization stores weights in fewer bits by rounding each to the nearest level of a grid, with a scale per small group. Memory drops 2–4× and decoding often speeds up; the price is rounding error, small at 8 bits and usually acceptable at 4.', duration: 13000 },
  ],
  Scene,
});
