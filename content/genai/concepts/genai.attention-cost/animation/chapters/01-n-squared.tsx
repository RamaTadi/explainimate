'use client';
import { Box, Counter, Label, LineChart, Matrix, Meter, Place, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   tokens ink · attention scores (pairs) accent · memory for the grid warning
 *   linear parts of the model (feed-forward) info · the quadratic problem danger
 * Score counts are exact (n × n). The cost chart is illustrative: shape only, no units.
 */

const SHORT = 'the cat sat down';
const LONG = 'the cat sat down on the warm mat';
const CELL = 40;
const GX = 110;
const GY = 260;
const grid = (n: number) => Array.from({ length: n }, () => Array.from({ length: n }, () => ''));
const allCells = (n: number) => Array.from({ length: n * n }, (_, k) => ({ r: Math.floor(k / n), c: k % n, tone: 'accent' as const }));
const RX = 600;

const xs = Array.from({ length: 21 }, (_, i) => i * 0.4); // thousands of tokens, 0..8
const LINEAR = xs.map((x) => [x, 4 * x] as const);
const QUAD = xs.map((x) => [x, x * x] as const);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const n = s >= 2 ? 8 : 4;
  const gridOn = s <= 2;

  return (
    <>
      <SceneTitle sub="every token compares itself with every token">Attention cost grows with length</SceneTitle>

      <Place show={gridOn}>
        <Label x={GX} y={GY - 50} anchor="start" size="sm" mono tone="ink">{n === 4 ? SHORT : LONG}</Label>
        <Matrix data={grid(n)} x={GX} y={GY} cell={CELL} highlight={allCells(n)} brackets={false} />
        <Label x={GX + (n * CELL) / 2} y={GY + n * CELL + 34} size="xs" tone="muted">{`${n} × ${n} grid: one cell per pair`}</Label>

        <Counter x={RX} y={GY + 10} value={n} anchor="start" size="lg" tone="ink" label="tokens" />
        <Counter x={RX} y={GY + 130} value={n * n} anchor="start" size="lg" tone="accent" label="attention scores" />
        <Meter x={RX} y={GY + 260} w={340} value={s >= 1 ? (n * n) / 64 : 0} tone="warning" label="grid memory" valueLabel={s >= 1 ? `${n * n} cells` : undefined} duration={1.2} delay={0.4} show={s >= 1} />
      </Place>
      <Label x={RX + 170} y={GY + 340} size="sm" tone="danger" weight={650} show={s === 2} delay={1.2}>2× tokens → 4× scores</Label>

      {/* step 3: big numbers */}
      <Table
        columns={['tokens (n)', 'scores (n × n)']}
        rows={[
          ['1,000', '1,000,000'],
          ['2,000', '4,000,000'],
          ['4,000', '16,000,000'],
          ['8,000', '64,000,000'],
        ]}
        x={200}
        y={230}
        colW={[260, 340]}
        rowH={66}
        highlightCols={{ 1: 'accent' }}
        show={s === 3}
        stagger={0.25}
      />
      <Label x={500} y={620} size="sm" tone="muted" wrap={800} show={s === 3} delay={1.2}>
        for one attention head in one layer; real models repeat this many times
      </Label>

      {/* step 4: linear vs quadratic */}
      <Place show={s === 4 || s === 5}>
        <LineChart
          x={160}
          y={220}
          w={560}
          h={340}
          xDomain={[0, 8]}
          yDomain={[0, 64]}
          xLabel="input length →"
          yLabel="work per layer (illustrative)"
          series={[
            { id: 'ffn', points: LINEAR, tone: 'info', label: 'feed-forward: ×2' },
            { id: 'attn', points: QUAD, tone: 'danger', label: 'attention: ×4' },
          ]}
        />
      </Place>
      <Label x={440} y={640} size="sm" tone="ink" wrap={760} show={s === 4} delay={1.4}>
        short inputs: feed-forward dominates. Long inputs: attention takes over.
      </Label>

      {/* step 5: what it means */}
      <Place show={s === 5} delay={0.3}>
        <Box x={500} y={655} w={860} h={90} tone="danger" fill="soft" />
        <Label x={500} y={655} size="sm" wrap={800}>long prompts: slower and pricier, and every model has a maximum context length</Label>
      </Place>

      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={420} w={840} h={260} tone="ink" fill="surface" />
        <Label x={120} y={340} anchor="start" size="md" weight={650}>Attention is quadratic in length</Label>
        <Label x={120} y={400} anchor="start" size="sm" tone="accent">n tokens → n × n scores, per head, per layer</Label>
        <Label x={120} y={450} anchor="start" size="sm" tone="warning">the grid is stored for the softmax: memory grows too</Label>
        <Label x={120} y={500} anchor="start" size="sm" tone="info">feed-forward grows only linearly</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Twice the tokens, four times the work',
  steps: [
    { caption: 'Take a 4-token sentence. In **self-attention** each token compares its query with every token\'s key, one score per pair. Rows are the token looking, columns the token looked at: a 4 × 4 grid of **16 scores**.', duration: 11500 },
    { caption: 'A simple implementation keeps the whole grid in memory, because the softmax runs along each row before the values are mixed. So the grid costs **memory** as well as arithmetic.', duration: 9500 },
    {
      caption: 'Double the sentence to 8 tokens. The grid becomes 8 × 8: **64 scores**, four times as many, and four times the memory. Twice the tokens, four times the work: cost grows with the **square** of the length.',
      checkpoint: {
        prompt: 'The sentence doubles from 4 tokens to 8. How many attention scores are there now?',
        options: ['32, twice as many', '64, four times as many', '16, the same'],
        answer: 1,
        explanation: 'Every token is compared with every token: 8 × 8 = 64. The number of pairs grows with n², so doubling n multiplies it by 4.',
      },
      duration: 12500,
    },
    { caption: 'At real lengths the numbers explode. 1,000 tokens need a million scores; 8,000 tokens need 64 million. And that is for **one head in one layer**; a model repeats it for many heads and many layers.', duration: 11000 },
    { caption: 'The **feed-forward** layers handle each token on its own, so their work grows **linearly**: twice the tokens, twice the work. On short inputs they dominate; on long inputs the quadratic attention curve overtakes everything.', duration: 11500 },
    { caption: 'That is why long prompts are slower and cost more, and why every model has a maximum context length. Tricks such as FlashAttention avoid storing the whole grid, but comparing all pairs is the root cost.', duration: 11000 },
    { caption: 'Interview answer: self-attention compares every token with every other, so n tokens need an n × n score grid. Doubling the length quadruples attention compute and, naively, memory, while feed-forward layers grow only linearly.', duration: 11000 },
  ],
  Scene,
});
