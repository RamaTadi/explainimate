'use client';
import { Box, Label, LineChart, Meter, Place, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   model size (parameters) accent · data (tokens) info · the compute budget warning
 *   the best split success · wasted / poor choices danger
 * All three splits cost 6 × N × D = 1.2e20 operations (computed below). The U-curve is illustrative.
 */

const OPTIONS = [
  { id: 'big', n: '10B', d: '2B', ratio: '0.2', lg: 10, note: 'undertrained' },
  { id: 'mid', n: '1B', d: '20B', ratio: '20', lg: 9, note: 'balanced' },
  { id: 'small', n: '100M', d: '200B', ratio: '2,000', lg: 8, note: 'too small' },
] as const;
const COST = [6 * 10e9 * 2e9, 6 * 1e9 * 20e9, 6 * 1e8 * 200e9]; // all 1.2e20

const lossAt = (lg: number) => 2.58 + 0.3 * (lg - 9) ** 2;
const U = Array.from({ length: 21 }, (_, i) => 8 + i * 0.1).map((lg) => [lg, lossAt(lg)] as const);

const PX = 140;
const PY = 210;
const PW = 520;
const PH = 340;
const px = (lg: number) => PX + ((lg - 8) / 2) * PW;
const py = (l: number) => PY + PH - ((l - 2.5) / 0.45) * PH;
const cardX = (i: number) => 180 + i * 320;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const chart = s === 2 || s === 3;
  const toneFor = (id: string) => (s >= 2 ? (id === 'mid' ? 'success' : 'danger') : 'ink');

  return (
    <>
      <SceneTitle sub="for a fixed budget, grow model size and data together">Compute-optimal scaling</SceneTitle>

      {/* step 0: the budget */}
      <Place show={s <= 1}>
        <Meter x={200} y={220} w={600} value={1} tone="warning" label="fixed training budget" valueLabel="C = 1.2 × 10²⁰ ops" duration={1.2} delay={0.2} />
        <Label x={500} y={300} size="lg" mono weight={650}>C ≈ 6 × N × D</Label>
        <Label x={500} y={350} size="sm" tone="muted" show={s === 0}>N = parameters · D = training tokens</Label>
      </Place>

      {/* step 1: three ways to spend it */}
      {OPTIONS.map((o, i) => (
        <Place key={o.id} show={s === 1} delay={0.3 + i * 0.4}>
          <Box x={cardX(i)} y={500} w={290} h={190} tone="ink" fill="surface" />
          <Label x={cardX(i)} y={440} size="md" mono tone="accent" weight={650}>{`${o.n} params`}</Label>
          <Label x={cardX(i)} y={490} size="md" mono tone="info" weight={650}>{`${o.d} tokens`}</Label>
          <Label x={cardX(i)} y={545} size="xs" tone="muted">{`${o.ratio} tokens per parameter`}</Label>
          <Label x={cardX(i)} y={575} size="xs" mono tone="warning">{`cost ${(COST[i]! / 1e20).toFixed(1)} × 10²⁰`}</Label>
        </Place>
      ))}

      {/* step 2–3: the U-curve */}
      <Place show={chart}>
        <LineChart x={PX} y={PY} w={PW} h={PH} xDomain={[8, 10]} yDomain={[2.5, 2.95]} yLabel="loss at this fixed budget (illustrative)" series={[{ id: 'u', points: U, tone: 'accent' }]} />
        {OPTIONS.map((o) => (
          <Box key={`pt-${o.id}`} x={px(o.lg)} y={py(lossAt(o.lg))} w={22} h={22} radius={11} tone={toneFor(o.id)} fill="solid" glow={o.id === 'mid'} delay={0.8} />
        ))}
        {OPTIONS.map((o) => (
          <Label key={`tk-${o.id}`} x={px(o.lg)} y={PY + PH + 32} size="xs" mono tone="muted">{`${o.n} / ${o.d}`}</Label>
        ))}
        <Label x={PX + PW / 2} y={PY + PH + 68} size="xs" tone="faint" show={s === 2}>parameters / tokens (same cost)</Label>
      </Place>
      <Place show={s === 3}>
        <Label x={px(8)} y={PY + PH + 68} size="xs" tone="danger" weight={650}>too small</Label>
        <Label x={px(10)} y={PY + PH + 68} size="xs" tone="danger" weight={650}>undertrained</Label>
        <Label x={px(9)} y={PY + PH + 68} size="xs" tone="success" weight={650}>best: ~20 tokens/param</Label>
        <Box x={860} y={380} w={230} h={190} tone="danger" fill="soft" delay={0.8} />
        <Label x={860} y={380} size="sm" wrap={200} delay={0.8}>a 4× smaller model on 4× more tokens beat an oversized one</Label>
      </Place>

      {/* step 4: grow both together */}
      <Place show={s === 4}>
        <Table
          columns={['budget', 'parameters', 'tokens']}
          rows={[
            ['1×', '1B', '20B'],
            ['10×', '3.2B', '63B'],
            ['100×', '10B', '200B'],
          ]}
          x={190}
          y={230}
          colW={[180, 220, 220]}
          rowH={70}
          highlightCols={{ 1: 'accent', 2: 'info' }}
          stagger={0.3}
        />
        <Label x={500} y={580} size="sm" tone="success" wrap={700} delay={1.2}>10× budget → ~3.2× size and ~3.2× data</Label>
      </Place>

      {/* step 5: serving cost */}
      <Place show={s === 5}>
        <Label x={120} y={220} anchor="start" size="sm" weight={650}>same quality, two choices</Label>
        <Label x={120} y={280} anchor="start" size="sm" tone="accent">compute-optimal model</Label>
        <Meter x={120} y={340} w={360} value={0.5} tone="warning" label="training cost" duration={1} delay={0.3} />
        <Meter x={560} y={340} w={360} value={0.9} tone="danger" label="cost per answer, forever" duration={1} delay={0.5} />
        <Label x={120} y={440} anchor="start" size="sm" tone="success">smaller model, far more tokens</Label>
        <Meter x={120} y={500} w={360} value={0.75} tone="warning" label="training cost" duration={1} delay={0.9} />
        <Meter x={560} y={500} w={360} value={0.4} tone="success" label="cost per answer, forever" duration={1} delay={1.1} />
        <Label x={500} y={600} size="sm" tone="muted" wrap={760} delay={1.6}>heavily used models are often trained well past 20 tokens per parameter (bars illustrative)</Label>
      </Place>

      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>Compute-optimal scaling</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="warning">compute ≈ 6 × parameters × tokens: size trades against data</Label>
        <Label x={100} y={430} anchor="start" size="sm" tone="danger">too big for the budget = undertrained</Label>
        <Label x={100} y={480} anchor="start" size="sm" tone="success">grow both together: ~20 tokens per parameter</Label>
        <Label x={100} y={530} anchor="start" size="sm" tone="accent">for heavy serving: smaller model, more tokens</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Splitting a fixed compute budget',
  steps: [
    { caption: 'You have a fixed training **budget** of compute. Training costs roughly **6 × N × D** operations, where N is the number of parameters and D the number of training tokens: about 6 operations per parameter for every token. Fix C, and a bigger model means fewer tokens.', duration: 14000 },
    { caption: 'Three ways to spend the same budget: a 10B model on 2B tokens, a 1B model on 20B tokens, or a 100M model on 200B tokens. Each costs exactly 1.2 × 10²⁰ operations. (Sizes are illustrative.)', duration: 12000 },
    {
      caption: 'Train all three and compare. The loss traces a **U-shaped curve**, and the **middle** option wins: 1B parameters on 20B tokens. (Curve illustrative.)',
      checkpoint: {
        prompt: 'Same budget, three models: 10B params on 2B tokens, 1B on 20B, or 100M on 200B. Which reaches the lowest loss?',
        options: ['10B on 2B tokens: the biggest model', '1B on 20B tokens: the balance', '100M on 200B tokens: the most data'],
        answer: 1,
        explanation: 'The biggest model is starved of data and the smallest cannot use its data. The balanced split wins.',
      },
      duration: 11000,
    },
    { caption: 'Each end loses for a different reason. The 10B model is **undertrained**: it could learn much more, but saw too little text. The 100M model is too small to absorb its data. Many earlier large models were oversized: a 4× smaller model on 4× more tokens beat one with the same budget.', duration: 15000 },
    { caption: 'The rule of thumb: keep about **20 training tokens per parameter**, and grow both together. Ten times the budget buys about 3.2× more parameters and 3.2× more tokens, since 3.2 × 3.2 ≈ 10.', duration: 12000 },
    { caption: 'But compute-optimal only minimises **training** cost. A deployed model runs on every request, and each answer costs compute in proportion to its size. So heavily used models are often **smaller, trained on far more tokens**: more training once, cheaper answers forever.', duration: 14000 },
    { caption: 'Interview answer: training compute is about 6 × parameters × tokens, so a fixed budget trades size against data. Compute-optimal training grows both together, around 20 tokens per parameter; oversized models are undertrained. For heavy serving, smaller models trained longer often win overall.', duration: 13000 },
  ],
  Scene,
});
