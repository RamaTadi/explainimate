'use client';
import { Box, Label, LineChart, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

// Same 10 transactions as the threshold lesson: 4 fraud, 6 honest.
const TX = [
  { s: '0.95', fraud: true },
  { s: '0.85', fraud: true },
  { s: '0.70', fraud: false },
  { s: '0.62', fraud: true },
  { s: '0.55', fraud: false },
  { s: '0.40', fraud: false },
  { s: '0.35', fraud: true },
  { s: '0.20', fraud: false },
  { s: '0.10', fraud: false },
  { s: '0.05', fraud: false },
];
// ROC points after passing 0..10 scores (FPR, TPR)
const ROC: [number, number][] = [
  [0, 0],
  [0, 0.25],
  [0, 0.5],
  [1 / 6, 0.5],
  [1 / 6, 0.75],
  [2 / 6, 0.75],
  [3 / 6, 0.75],
  [3 / 6, 1],
  [4 / 6, 1],
  [5 / 6, 1],
  [1, 1],
];
// how many scores the threshold has passed at each step
const PASSED: Record<number, number> = { 0: 0, 1: 2, 2: 4, 3: 10 };

const PX = 480;
const PY = 190;
const PW = 420;
const PH = 420;
const sx = (v: number) => PX + PW * v;
const sy = (v: number) => PY + PH * (1 - v);
const LX = 150;
const rowY = (i: number) => 215 + i * 44;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const n = c.pick<number>(PASSED);
  const pts = ROC.map((p, i) => ROC[Math.min(i, n)] ?? p);
  const cur = ROC[n] ?? [0, 0];
  const shade = c.during(5, 7);

  return (
    <>
      <SceneTitle sub="recall against false alarms, at every threshold">ROC curve and AUC</SceneTitle>

      {/* scores, sorted */}
      <Label x={LX} y={150} size="xs" tone="faint" show={!final}>
        scores, high to low
      </Label>
      {TX.map((t, i) => (
        <Box
          key={t.s}
          x={LX}
          y={rowY(i)}
          w={130}
          h={36}
          radius={8}
          label={t.s}
          labelSize="sm"
          mono
          fill={i < n ? 'solid' : 'soft'}
          tone={t.fraud ? 'danger' : 'muted'}
          show={!final}
          delay={i * 0.03}
        />
      ))}
      <Box x={LX} y={rowY(n) - 22} w={190} h={5} radius={2} fill="solid" tone="accent" glow show={c.during(0, 3)} />
      <Label x={LX + 105} y={rowY(n) - 22} anchor="start" size="xs" tone="accent" weight={650} show={c.during(0, 3)}>
        threshold
      </Label>
      <Label x={40} y={rowY(10) + 8} anchor="start" size="xs" tone="muted" wrap={300} show={c.during(1, 3)}>
        solid = flagged
      </Label>

      {/* ROC plot */}
      {[
        [0, 1 / 6, 0.5],
        [1 / 6, 3 / 6, 0.75],
        [3 / 6, 1, 1],
      ].map(([a = 0, b = 0, h = 0], i) => (
        <Box key={i} x={(sx(a) + sx(b)) / 2} y={(sy(0) + sy(h)) / 2} w={sx(b) - sx(a)} h={sy(0) - sy(h)} radius={0} fill="soft" tone="accent" strokeWidth="hair" show={shade} delay={i * 0.15} />
      ))}
      <LineChart
        x={PX}
        y={PY}
        w={PW}
        h={PH}
        xDomain={[0, 1]}
        yDomain={[0, 1]}
        xLabel="false positive rate"
        yLabel="true positive rate (recall)"
        draw={false}
        series={[
          { id: 'chance', points: [[0, 0], [1, 1]], tone: 'faint', dashed: true },
          { id: 'roc', points: pts, tone: 'accent' },
        ]}
        show={!final}
      />
      <Box x={sx(cur[0])} y={sy(cur[1])} w={20} h={20} radius={10} fill="solid" tone="accent" show={c.during(0, 3)} />
      <Label x={PX - 12} y={sy(1)} anchor="end" size="xs" tone="faint" show={!final}>
        1
      </Label>
      <Label x={PX - 12} y={sy(0)} anchor="end" size="xs" tone="faint" show={!final}>
        0
      </Label>
      <Label x={sx(1)} y={sy(0) + 56} anchor="end" size="xs" tone="faint" show={!final}>
        (share of honest flagged)
      </Label>

      <Label x={sx(0.65)} y={sy(0.2)} size="xs" tone="muted" weight={650} wrap={260} show={s === 0}>
        each fraud passed: up ¼ · each honest: right ⅙
      </Label>
      <Label x={sx(0.79)} y={sy(0.7)} anchor="start" size="xs" tone="muted" wrap={160} show={c.during(4, 7)}>
        random guessing
      </Label>
      <Label x={sx(0.72)} y={sy(0.35)} size="lg" weight={700} tone="accent" mono show={c.during(5, 7)}>
        AUC 0.83
      </Label>
      <Label x={sx(0.64)} y={sy(0.13)} size="xs" weight={600} tone="ink" wrap={300} show={c.during(6, 7)}>
        20 of 24 fraud-honest pairs ranked right
      </Label>
      <Label x={sx(0.04)} y={sy(0.9)} anchor="start" size="xs" weight={600} tone="success" wrap={170} show={s === 4}>
        ↖ better models hug this corner
      </Label>

      {/* summary */}
      <Box x={500} y={400} w={860} h={320} tone="accent" fill="soft" show={final}>
        <Label y={-100} size="md" weight={650}>
          ROC: recall vs false positive rate, every threshold
        </Label>
        <Label y={-20} size="sm" wrap={760}>
          AUC = chance a random positive scores above a random negative.
        </Label>
        <Label y={60} size="sm" wrap={760} tone="muted">
          1.0 perfect ranking · 0.5 coin flip · no threshold chosen
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Sweep every threshold, measure the area',
  steps: [
    { caption: 'Each threshold gives a different precision and recall. The **ROC curve** shows all thresholds at once. Up: the **true positive rate**, which is recall. Right: the **false positive rate**, the share of honest transactions flagged.', duration: 10000 },
    { caption: 'Start with the threshold above every score: nothing flagged, point (0, 0). Lower it past 0.95 and 0.85, both fraud: recall climbs to 0.5 while no honest case is flagged. The curve goes **straight up**.', duration: 9500 },
    { caption: 'Next is 0.70, an honest transaction: the curve steps **right** by one sixth. Then 0.62, a fraud: **up** by a quarter.', duration: 7500 },
    { caption: 'Keep lowering to the bottom. Each fraud moves the curve up, each honest case moves it right, ending at (1, 1) where everything is flagged.', duration: 8000 },
    { caption: 'The dashed **diagonal** is a model that guesses at random: it flags fraud and honest cases at the same rate. A useful model climbs early and **hugs the top-left corner**.', duration: 8500 },
    { caption: '**AUC** is the area under the ROC curve: here **0.83**. One number for the model across every threshold.', duration: 6500 },
    {
      caption: 'Its plain meaning: pick one fraud and one honest transaction at random. AUC is the **chance the fraud scores higher**. Of the 24 possible pairs, 20 are ordered correctly: 20 ÷ 24 = 0.83.',
      checkpoint: {
        prompt: 'A model has ROC AUC = 0.5. What does that mean?',
        options: ['It ranks positives above negatives no better than chance', 'It is right half the time at threshold 0.5', 'It flags half of all cases'],
        answer: 0,
        explanation: 'AUC is the probability that a random positive outscores a random negative. 0.5 means a coin flip: its scores carry no ranking information.',
      },
      duration: 9500,
    },
    { caption: 'AUC depends only on the **order** of the scores: 1.0 is a perfect ranking, 0.5 a coin flip. It does not pick a threshold, and with a very rare class it can look too good. The precision-recall curve is next.', duration: 9500 },
    { caption: 'The interview line: the ROC curve plots recall against the false positive rate at every threshold. AUC is the area under it, the chance a random positive outscores a random negative: 1.0 perfect, 0.5 chance.', duration: 9500 },
  ],
  Scene,
});
