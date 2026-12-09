'use client';
import { BarChart, Box, Label, SceneTitle, defineChapter, useLessonClock, type Bar } from '@/lesson';

// Same 1,000 transactions, 10 frauds. A: 32 alerts, 8 caught. B: 1 alert, 1 caught.
const pct = (v: number) => `${Number.isInteger(v) ? v : v.toFixed(1)}%`;
const f1 = (p: number, r: number) => Math.round(((2 * p * r) / (p + r)) * 10) / 10;

function barsFor(p: number, r: number, avg: boolean, withF1: boolean): Bar[] {
  const out: Bar[] = [
    { label: 'precision', value: p, tone: 'accent' },
    { label: 'recall', value: r, tone: 'danger' },
  ];
  if (avg) out.push({ label: 'average', value: (p + r) / 2, tone: 'muted' });
  if (withF1) out.push({ label: 'F1', value: f1(p, r), tone: 'success' });
  return out;
}

const AX = 70;
const BX = 540;
const CY = 250;
const CW = 390;
const CH = 260;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const charts = !final;

  return (
    <>
      <SceneTitle sub="the harmonic mean of precision and recall">F1 score</SceneTitle>

      {/* model A */}
      <Label x={AX} y={170} anchor="start" size="sm" weight={650} show={charts}>
        A: 32 alerts, 8 of 10 frauds
      </Label>
      <BarChart x={AX} y={CY} w={CW} h={CH} max={100} format={pct} bars={barsFor(25, 80, c.at(1), c.at(5))} show={charts} />

      {/* model B */}
      <Label x={BX} y={170} anchor="start" size="sm" weight={650} show={c.at(2) && charts}>
        B: 1 alert, 1 of 10 frauds
      </Label>
      <BarChart x={BX} y={CY} w={CW} h={CH} max={100} format={pct} bars={barsFor(100, 10, true, c.at(4))} show={c.at(2) && charts} />

      <Label x={500} y={660} size="sm" weight={650} tone="danger" wrap={880} show={s === 2}>
        By plain average B wins (55% vs 52.5%), yet it misses 9 of 10 frauds.
      </Label>
      <Box x={500} y={660} w={560} h={64} tone="success" fill="soft" show={c.during(3, 4)}>
        <Label size="sm" weight={650} mono>
          F1 = 2 × P × R ÷ (P + R)
        </Label>
      </Box>
      <Label x={500} y={660} size="sm" weight={650} tone="success" wrap={880} show={s === 5}>
        F1 ranks A first: 38% against 18%.
      </Label>
      <Box x={500} y={655} w={760} h={80} tone="accent" fill="soft" show={s === 6}>
        <Label y={-14} size="sm" weight={650} mono>
          F1 = TP ÷ (TP + ½ × (FP + FN))
        </Label>
        <Label y={20} size="xs" tone="muted" mono>
          A: 8 ÷ (8 + ½ × (24 + 2)) = 8 ÷ 21 = 38%
        </Label>
      </Box>
      <Label x={500} y={660} size="sm" weight={600} wrap={880} show={s === 7}>
        F1 weighs precision and recall equally and ignores true negatives. If misses cost more, look at recall itself.
      </Label>

      {/* summary */}
      <Box x={500} y={400} w={860} h={300} tone="accent" fill="soft" show={final}>
        <Label y={-90} size="md" weight={650}>
          F1 = 2PR ÷ (P + R)
        </Label>
        <Label y={-10} size="sm" wrap={760}>
          The harmonic mean is pulled toward the lower value: F1 is high only when precision and recall are both high.
        </Label>
        <Label y={80} size="sm" wrap={760} tone="muted">
          100% precision with 10% recall: plain average 55%, F1 18%.
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'An average that sags toward the weaker score',
  steps: [
    { caption: 'Model A raises 32 alerts and catches 8 of the 10 frauds: **precision 25%, recall 80%**. To compare models we want one number.' },
    { caption: 'The obvious move is a **plain average**: (25 + 80) ÷ 2 = 52.5%.' },
    { caption: 'Model B raises just one alert, on its surest case, and it is fraud. Precision 100%, recall 10%. Its plain average is **55%**, so it "beats" A while missing 9 of 10 frauds.', duration: 9000 },
    { caption: 'The **F1 score** uses a different average, the **harmonic mean**: 2 × P × R ÷ (P + R). It is pulled toward the smaller of the two numbers.', duration: 7500 },
    {
      caption: 'For B: 2 × 1 × 0.1 ÷ 1.1 ≈ **18%**. Its weak recall drags the whole score down; a perfect precision cannot hide it.',
      checkpoint: {
        prompt: 'Model B has precision 100% and recall 10%. Roughly what is its F1?',
        options: ['55%', '50%', '18%', '10%'],
        answer: 2,
        explanation: '2 × 1.0 × 0.1 / (1.0 + 0.1) = 0.2 / 1.1 ≈ 0.18. The harmonic mean stays close to the lower value.',
      },
      duration: 7500,
    },
    { caption: 'For A: 2 × 0.25 × 0.8 ÷ 1.05 ≈ **38%**. F1 ranks A first, which is what we actually want: it finds most of the fraud.', duration: 7500 },
    { caption: 'Another view of the same number: F1 = TP ÷ (TP + ½(FP + FN)). It compares what was caught with the **average of the two kinds of mistake**. A: 8 ÷ 21 = 38%.', duration: 9000 },
    { caption: 'Limits: F1 treats precision and recall as **equally important** and ignores true negatives. If a miss costs far more than a false alarm, look at recall directly or use a weighted version.', duration: 8500 },
    { caption: 'The interview line: F1 is the harmonic mean of precision and recall. It is pulled toward the lower value, so it is high only when both are high; 100% precision with 10% recall gives 18%, not 55%.', duration: 9000 },
  ],
  Scene,
});
