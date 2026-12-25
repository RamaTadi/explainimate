'use client';
import { BarChart, Box, Label, Matrix, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// 100 support tickets. Rows = actual class, columns = predicted class.
const CLASSES = ['billing', 'tech', 'fraud'];
const M = [
  [65, 4, 1],
  [5, 18, 2],
  [3, 1, 1],
];
const MX = 190;
const MY = 250;
const CELL = 84;

type HL = { r: number; c: number; tone?: Tone };
const FRAUD_HL: HL[] = [
  { r: 2, c: 2, tone: 'success' },
  { r: 0, c: 2, tone: 'warning' },
  { r: 1, c: 2, tone: 'warning' },
  { r: 2, c: 0, tone: 'danger' },
  { r: 2, c: 1, tone: 'danger' },
];
const DIAG_HL: HL[] = [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => ({ r, c, tone: (r === c ? 'success' : 'warning') as Tone })));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const highlight = s === 1 ? FRAUD_HL : s === 4 ? DIAG_HL : [];

  const avgBars = [
    ...(s >= 3 ? [{ label: 'macro', value: 0.63, tone: 'accent' as Tone }] : []),
    ...(s >= 5 ? [{ label: 'weighted', value: 0.835, tone: 'muted' as Tone }] : []),
    ...(s >= 4 ? [{ label: 'micro', value: 0.84, tone: 'info' as Tone }] : []),
  ];

  return (
    <>
      <SceneTitle sub="per-class scores, then one of three averages">Macro, micro and weighted</SceneTitle>

      {/* 3-class confusion matrix */}
      <Label x={MX + CELL * 1.5} y={170} size="xs" tone="faint" show={!final}>
        model predicted
      </Label>
      {CLASSES.map((k, i) => (
        <Label key={`c${k}`} x={MX + CELL * i + CELL / 2} y={MY - 26} size="xs" tone={s === 1 && i === 2 ? 'accent' : 'muted'} weight={600} show={!final}>
          {k}
        </Label>
      ))}
      {CLASSES.map((k, i) => (
        <Label key={`r${k}`} x={MX - 14} y={MY + CELL * i + CELL / 2} anchor="end" size="sm" tone={s === 1 && i === 2 ? 'accent' : 'ink'} weight={600} show={!final}>
          {`${k} (${[70, 25, 5][i]})`}
        </Label>
      ))}
      <Matrix x={MX} y={MY} cell={CELL} data={M} highlight={highlight} brackets={false} show={!final} />
      <Label x={60} y={MY + CELL * 3 + 34} anchor="start" size="xs" tone="faint" show={!final}>
        rows: actual class (tickets)
      </Label>

      {/* explanations under the matrix */}
      <Label x={60} y={600} anchor="start" size="sm" wrap={420} show={s === 1}>
        fraud vs rest: TP 1 (green), FP 3 (column), FN 4 (row)
      </Label>
      <Label x={60} y={660} anchor="start" size="sm" mono weight={650} tone="accent" show={s === 1}>
        P = 1/4 · R = 1/5 · F1 = 0.22
      </Label>
      <Label x={60} y={620} anchor="start" size="sm" mono weight={650} tone="accent" show={s === 3}>
        (0.91 + 0.75 + 0.22) ÷ 3 = 0.63
      </Label>
      <Label x={60} y={600} anchor="start" size="sm" wrap={420} show={s === 4}>
        pool every class: TP 84 (diagonal), FP 16, FN 16
      </Label>
      <Label x={60} y={660} anchor="start" size="sm" mono weight={650} tone="info" show={s === 4}>
        84 ÷ 100 = 0.84 = accuracy
      </Label>
      <Label x={60} y={620} anchor="start" size="sm" mono weight={650} show={s === 5}>
        .70×.91 + .25×.75 + .05×.22
      </Label>

      {/* per-class table */}
      <Table
        x={530}
        y={180}
        rowH={44}
        colW={[120, 70, 70, 80]}
        columns={['class', 'P', 'R', 'F1']}
        rows={[
          ['billing', '0.89', '0.93', '0.91'],
          ['tech', '0.78', '0.72', '0.75'],
          ['fraud', '0.25', '0.20', '0.22'],
        ]}
        rowKeys={CLASSES}
        highlightRows={s === 2 || s === 6 ? { 2: 'danger' } : {}}
        highlightCols={s === 3 ? { 3: 'accent' } : {}}
        show={c.at(2) && !final}
      />

      {/* the three averages */}
      <BarChart x={560} y={440} w={330} h={170} max={1} format={(v) => (v === 0.835 ? '0.835' : v.toFixed(2))} bars={avgBars} show={c.at(3) && !final} />
      <Label x={560} y={680} anchor="start" size="xs" tone="danger" weight={650} wrap={400} show={s === 6}>
        only macro shows that fraud is failing
      </Label>
      <Label x={500} y={700} size="sm" weight={600} wrap={900} show={s === 7}>
        Every class matters, rare ones too: macro. Overall per-ticket quality: micro or weighted. Always show the table.
      </Label>

      {/* summary */}
      <Box x={500} y={400} w={860} h={320} tone="accent" fill="soft" show={final}>
        <Label y={-100} size="md" weight={650}>
          macro: mean over classes
        </Label>
        <Label y={-55} size="md" weight={650}>
          weighted: mean weighted by class size
        </Label>
        <Label y={-10} size="md" weight={650}>
          micro: pool counts (= accuracy)
        </Label>
        <Label y={80} size="sm" wrap={760} tone="muted">
          On imbalanced data, macro exposes a failing rare class that micro and weighted hide.
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Three ways to average per-class scores',
  steps: [
    { caption: 'A model routes 100 support tickets into **three classes**: 70 billing, 25 tech, 5 fraud. The confusion matrix now has 3 × 3 cells; the diagonal holds the correct ones.', duration: 8000 },
    { caption: 'Precision and recall are computed **one class at a time**: that class against all the rest ("one-vs-rest"). For fraud: 1 caught, 3 false alarms in its column, 4 missed in its row.', duration: 9000 },
    { caption: 'Doing that for every class gives a **per-class table**. Billing and tech are fine. Fraud, with F1 0.22, is failing.' },
    { caption: '**Macro average**: the plain mean of the three F1 scores, 0.63. Every class counts equally, so the failing fraud class pulls it down.', duration: 7000 },
    {
      caption: '**Micro average**: pool TP, FP and FN over all classes, then compute once. Each wrong ticket is one FP for one class and one FN for another, so micro F1 = 84 ÷ 100 = **accuracy**, 0.84.',
      checkpoint: {
        prompt: 'Micro averaging pools the counts of all classes before computing F1. Which value will it land on?',
        options: ['0.63, the macro value', '0.84, the accuracy', '0.22, the fraud F1'],
        answer: 1,
        explanation: 'With one label per ticket, every error adds one FP and one FN, so pooled precision = pooled recall = correct / total = accuracy, 0.84.',
      },
      duration: 9500,
    },
    { caption: '**Weighted average**: each class\'s F1 weighted by its share of tickets. Billing is 70% of the data, so it dominates: about 0.835.', duration: 7500 },
    { caption: 'Side by side: weighted and micro say about 0.84; macro says 0.63. Only **macro** reveals that the model almost never gets fraud right. Macro counts classes; the others count tickets.', duration: 9000 },
    { caption: 'If every class matters, especially a rare one, report **macro**. If overall per-example quality is the goal, micro or weighted is fine. Either way, show the per-class table.', duration: 8500 },
    { caption: 'The interview line: per-class scores are averaged three ways. Macro is the plain mean over classes, weighted weights by class size, micro pools counts and equals accuracy for single-label problems. On imbalanced data, macro exposes a failing rare class.', duration: 9500 },
  ],
  Scene,
});
