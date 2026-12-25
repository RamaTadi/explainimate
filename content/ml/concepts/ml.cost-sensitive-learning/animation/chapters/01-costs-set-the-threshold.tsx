'use client';
import { Box, Label, LineChart, Meter, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   cost of a miss danger · cost of a review info · the chosen threshold / rule accent
 *   default 0.5 threshold muted · focal loss accent vs plain log loss muted
 * Illustrative costs. The cost curve is the expected cost on 10,000 illustrative validation
 * transactions with calibrated fraud probabilities (computed offline in Python), in $ thousands.
 */

const MISS = 500;
const REVIEW = 10;
const T = REVIEW / MISS; // 0.02
const P = 0.05;
// [log10(threshold), expected cost in $k]
const COST: (readonly [number, number])[] = [[-3.0, 34.0], [-2.9, 33.0], [-2.8, 31.8], [-2.7, 30.5], [-2.6, 29.5], [-2.5, 28.5], [-2.4, 27.4], [-2.3, 26.2], [-2.2, 25.2], [-2.1, 24.3], [-2.0, 23.6], [-1.9, 23.0], [-1.8, 22.5], [-1.7, 22.4], [-1.6, 22.5], [-1.5, 23.2], [-1.4, 24.3], [-1.3, 26.0], [-1.2, 28.6], [-1.1, 32.5], [-1.0, 37.0], [-0.9, 42.4], [-0.8, 50.0], [-0.7, 58.1], [-0.6, 68.0], [-0.5, 78.5], [-0.4, 87.3], [-0.3, 93.5], [-0.2, 98.0], [-0.1, 101.1], [0.0, 101.1]];
const ce = (p: number) => -Math.log(p);
const focal = (p: number) => (1 - p) ** 2 * ce(p);
const PS = Array.from({ length: 99 }, (_, i) => 0.01 + i * 0.01);

// cost chart geometry
const CX = 130;
const CY = 200;
const CW = 560;
const CH = 380;
const cx = (lt: number) => CX + ((lt + 3) / 3) * CW;
const cy = (k: number) => CY + CH - (k / 110) * CH;
const costAt = (lt: number) => COST.reduce((b, p) => (Math.abs(p[0] - lt) < Math.abs(b[0] - lt) ? p : b))[1];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(6);
  const decide = s >= 1 && s <= 2;

  return (
    <>
      <SceneTitle sub="price each mistake, then decide">Cost-sensitive learning</SceneTitle>

      {/* the cost matrix */}
      <Table x={190} y={190} columns={['', 'is fraud', 'is normal']} colW={[200, 200, 200]} rowH={64} rows={[['flag', `$${REVIEW}`, `$${REVIEW}`], ['let pass', `$${MISS}`, '$0']]} highlightRows={s === 0 ? { 1: 'danger' } : {}} show={s <= 2} />
      <Label x={490} y={420} size="sm" tone="muted" wrap={700} show={s === 0} delay={0.4}>
        a review costs $10 · a missed fraud costs $500 (illustrative)
      </Label>

      {/* one transaction */}
      <Box x={250} y={470} w={240} h={90} fill="soft" tone="warning" label="transaction" sub={`fraud probability ${P}`} labelSize="sm" show={decide} />
      <Label x={420} y={470} anchor="start" size="sm" tone="muted" wrap={500} show={s === 1} delay={0.4}>
        {`default rule: ${P} < 0.5 → let it pass`}
      </Label>
      <Meter x={420} y={480} w={MISS * P * 14} tone="danger" value={1} label="let pass" valueLabel={`${P} × $${MISS} = $${P * MISS}`} show={s === 2} />
      <Meter x={420} y={550} w={REVIEW * 14} tone="info" value={1} label="flag" valueLabel={`$${REVIEW}`} show={s === 2} delay={0.4} />
      <Box x={500} y={655} w={760} h={64} fill="soft" tone="accent" label={`flag when p × ${MISS} > ${REVIEW}  →  p > ${T}`} labelSize="sm" mono show={s === 2} delay={1} glow />

      {/* the cost curve */}
      <LineChart x={CX} y={CY} w={CW} h={CH} xDomain={[-3, 0]} yDomain={[0, 110]} yLabel="expected cost on validation, $ thousands" series={[{ id: 'cost', points: COST, tone: 'accent' }]} show={s === 3} />
      {[
        [-3, '0.001'],
        [-2, '0.01'],
        [-1, '0.1'],
        [0, '1'],
      ].map(([lt, txt]) => (
        <Label key={txt} x={cx(lt as number)} y={CY + CH + 28} size="xs" mono tone="faint" show={s === 3}>
          {txt as string}
        </Label>
      ))}
      <Label x={CX + CW} y={CY + CH + 64} anchor="end" size="xs" tone="faint" show={s === 3}>
        threshold (log scale) →
      </Label>
      <Box x={cx(Math.log10(0.5))} y={cy(costAt(Math.log10(0.5)))} w={20} h={20} radius={10} fill="solid" tone="muted" show={s === 3} delay={0.6} />
      <Label x={cx(Math.log10(0.5)) - 20} y={cy(costAt(Math.log10(0.5))) - 30} anchor="end" size="xs" tone="muted" show={s === 3} delay={0.6}>
        {`0.5 → $${costAt(Math.log10(0.5)).toFixed(1)}k`}
      </Label>
      <Box x={cx(Math.log10(T))} y={cy(costAt(Math.log10(T)))} w={22} h={22} radius={11} fill="solid" tone="accent" glow show={s === 3} delay={1} />
      <Label x={cx(Math.log10(T))} y={cy(costAt(Math.log10(T))) + 40} size="xs" tone="accent" show={s === 3} delay={1}>
        {`${T} → $${costAt(Math.log10(T)).toFixed(1)}k`}
      </Label>

      {/* costs in training */}
      <Box x={290} y={340} w={400} h={220} fill="soft" tone="accent" show={s === 4} />
      <Label x={290} y={270} size="sm" weight={650} tone="accent" show={s === 4}>
        move the threshold
      </Label>
      <Label x={290} y={360} size="sm" wrap={360} show={s === 4}>
        threshold = review ÷ miss cost; needs calibrated probabilities
      </Label>
      <Box x={710} y={340} w={400} h={220} fill="soft" tone="danger" show={s === 4} delay={0.3} />
      <Label x={710} y={270} size="sm" weight={650} tone="danger" show={s === 4} delay={0.3}>
        weight the training loss
      </Label>
      <Label x={710} y={360} size="sm" wrap={360} show={s === 4} delay={0.3}>
        {`each fraud row counts ${MISS / REVIEW}× (${MISS} ÷ ${REVIEW})`}
      </Label>

      {/* focal loss */}
      <LineChart
        x={CX}
        y={CY}
        w={CW}
        h={CH}
        xDomain={[0, 1]}
        yDomain={[0, 3]}
        xLabel="probability given to the correct class →"
        yLabel="loss for one example"
        series={[
          { id: 'ce', points: PS.map((p) => [p, Math.min(3, ce(p))] as const), tone: 'muted' },
          { id: 'focal', points: PS.map((p) => [p, Math.min(3, focal(p))] as const), tone: 'accent' },
        ]}
        show={s === 5}
      />
      <Label x={CX + 0.14 * CW + 14} y={CY + CH - (ce(0.14) / 3) * CH} anchor="start" size="xs" tone="muted" show={s === 5} delay={0.6}>
        log loss
      </Label>
      <Label x={CX + 0.4 * CW + 10} y={CY + CH - (focal(0.4) / 3) * CH - 24} anchor="start" size="xs" tone="accent" show={s === 5} delay={0.6}>
        focal loss
      </Label>
      <Label x={740} y={300} anchor="start" size="sm" tone="muted" wrap={240} show={s === 5} delay={0.6}>
        {`easy, p = 0.9: ${ce(0.9).toFixed(3)} → ${focal(0.9).toFixed(3)}`}
      </Label>
      <Label x={740} y={400} anchor="start" size="sm" tone="accent" wrap={240} show={s === 5} delay={0.9}>
        {`hard, p = 0.1: ${ce(0.1).toFixed(2)} → ${focal(0.1).toFixed(2)}`}
      </Label>
      <Label x={740} y={500} anchor="start" size="xs" tone="muted" show={s === 5} delay={1.2}>
        {'focal = (1 − p)²\n× log loss (γ = 2)'}
      </Label>

      <Box x={500} y={380} w={820} h={200} fill="soft" tone="accent" show={final} />
      <Label x={500} y={335} size="md" wrap={760} show={final}>
        {`Flag when p × miss cost > review cost: here p > ${T}`}
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Or weight classes by cost in training; focal loss mutes the easy examples.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Costs set the threshold',
  steps: [
    { caption: 'Start with a **cost matrix**: what each outcome costs. Reviewing an alert costs $10, fraud or not. A missed fraud costs **$500**. Letting a normal transaction pass costs nothing.', duration: 9500 },
    { caption: 'A transaction gets fraud probability 0.05. Assume the probabilities are **calibrated**: of all cases scored 0.05, about 5% really are fraud. The default 0.5 threshold lets it pass.', duration: 9500 },
    {
      caption: 'Compare expected costs. Let it pass: 0.05 × $500 = **$25**. Flag it: **$10**. Flagging wins. In general, flag when p × 500 > 10, so the threshold is 10 ÷ 500 = **0.02**.',
      checkpoint: {
        prompt: 'Fraud probability 0.05, a miss costs $500, a review costs $10. Flag it or let it pass?',
        options: ['Let it pass: 0.05 is far below 0.5', 'Flag it: the expected loss of passing is $25, more than $10', 'It makes no difference'],
        answer: 1,
        explanation: 'Passing costs 0.05 × $500 = $25 on average; flagging costs $10. The threshold comes from the costs, not from 0.5.',
      },
      duration: 12000,
    },
    { caption: 'Check it on validation data: total expected cost for every threshold. The minimum sits at 0.02, about **$22k**, while the default 0.5 costs about $94k. Picking the cheapest point on this curve works even when you cannot trust the probabilities.', duration: 12500 },
    { caption: 'Costs can also go into **training**: weight the loss so each fraud row counts 50 times a normal row (500 ÷ 10). That pushes the model itself to learn the rare pattern; then tune the threshold on validation data.', duration: 11000 },
    { caption: '**Focal loss** goes one step further. It multiplies each example’s log loss by (1 − p)², where p is the probability given to the correct answer. Easy examples (p = 0.9) keep 1% of their loss; hard ones keep most of it, so millions of easy rows stop drowning out the rare hard ones.', duration: 13500 },
    { caption: 'Interview answer: write down the cost of each mistake. With calibrated probabilities, flag when p times the miss cost beats the review cost, here a 0.02 threshold. Or weight classes by cost in training; focal loss down-weights easy examples.', duration: 11000 },
  ],
  Scene,
});
