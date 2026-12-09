'use client';
import { Box, Counter, Label, SceneTitle, Table, defineChapter, useLessonClock } from '@/lesson';

// 10 transactions scored by a fraud model; 4 are really fraud.
const TX = [
  { s: 0.95, fraud: true },
  { s: 0.85, fraud: true },
  { s: 0.7, fraud: false },
  { s: 0.62, fraud: true },
  { s: 0.55, fraud: false },
  { s: 0.4, fraud: false },
  { s: 0.35, fraud: true },
  { s: 0.2, fraud: false },
  { s: 0.1, fraud: false },
  { s: 0.05, fraud: false },
];
const L0 = 90;
const L1 = 910;
const LY = 320;
const sx = (v: number) => L0 + (L1 - L0) * v;

function counts(t: number) {
  const tp = TX.filter((x) => x.s >= t && x.fraud).length;
  const fp = TX.filter((x) => x.s >= t && !x.fraud).length;
  const fn = TX.filter((x) => x.s < t && x.fraud).length;
  const tn = TX.length - tp - fp - fn;
  return { tp, fp, fn, tn, p: tp + fp ? (100 * tp) / (tp + fp) : 0, r: (100 * tp) / (tp + fn) };
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const thr = c.pick<number>({ 0: 0.5, 2: 0.3, 3: 0.8, 4: 0.5 });
  const live = c.during(1, 3);
  const line = !final && s !== 4;
  const k = counts(thr);
  const flaggedW = L1 + 30 - sx(thr);

  return (
    <>
      <SceneTitle sub="score at or above the cut-off means flagged">Decision threshold</SceneTitle>

      {/* the score line */}
      <Box x={sx(thr) + flaggedW / 2} y={LY} w={flaggedW} h={110} radius={8} fill="soft" tone="accent" show={line && (live || s >= 5)} />
      <Box x={(L0 + L1) / 2} y={LY + 70} w={L1 - L0} h={3} radius={1} fill="solid" tone="faint" show={line} />
      <Label x={L0} y={LY + 100} size="xs" tone="faint" show={line}>
        0
      </Label>
      <Label x={L1} y={LY + 100} size="xs" tone="faint" show={line}>
        1
      </Label>
      <Label x={(L0 + L1) / 2} y={LY + 100} size="xs" tone="faint" show={line}>
        model score (chance of fraud)
      </Label>
      {TX.map((x, i) => (
        <Box key={i} x={sx(x.s)} y={LY + (i % 2 ? 24 : -16)} w={30} h={30} radius={15} fill={x.fraud ? 'solid' : 'soft'} tone={x.fraud ? 'danger' : 'muted'} show={line} delay={i * 0.04} />
      ))}
      <Box x={sx(thr)} y={LY} w={5} h={150} radius={2} fill="solid" tone="accent" glow={live} show={line && (live || s >= 5)} />
      <Label x={sx(thr)} y={LY - 100} size="sm" weight={650} tone="accent" mono show={line && (live || s >= 5)}>
        {`threshold ${thr.toFixed(1)}`}
      </Label>
      <Label x={L1 + 20} y={LY - 70} anchor="end" size="xs" tone="accent" show={line && (live || s >= 5)}>
        flagged →
      </Label>
      <Label x={60} y={180} anchor="start" size="xs" tone="danger" show={s === 0}>
        red = really fraud (4)
      </Label>
      <Label x={300} y={180} anchor="start" size="xs" tone="muted" show={s === 0}>
        grey = honest (6)
      </Label>

      {/* live counts */}
      {(['tp', 'fp', 'fn', 'tn'] as const).map((key, i) => (
        <Box key={key} x={130 + i * 140} y={540} w={120} h={76} tone={key === 'tp' ? 'success' : key === 'fp' ? 'warning' : key === 'fn' ? 'danger' : 'muted'} fill="soft" show={live}>
          <Label y={-14} size="xs" weight={650} tone="muted">
            {key.toUpperCase()}
          </Label>
          <Label y={18} size="md" weight={700} mono>
            {String(k[key])}
          </Label>
        </Box>
      ))}
      <Counter x={750} y={555} value={k.p} format={(v) => `${Math.round(v)}%`} size="lg" tone="accent" label="PRECISION" show={live} />
      <Counter x={890} y={555} value={k.r} format={(v) => `${Math.round(v)}%`} size="lg" tone="danger" label="RECALL" show={live} />

      {/* the trade-off table */}
      <Table
        x={170}
        y={230}
        rowH={56}
        colW={[170, 130, 170, 170]}
        columns={['threshold', 'flagged', 'precision', 'recall']}
        rows={[
          ['0.8', 2, '100%', '50%'],
          ['0.5', 5, '60%', '75%'],
          ['0.3', 7, '57%', '100%'],
        ]}
        rowKeys={['a', 'b', 'c']}
        show={s === 4}
      />
      <Label x={500} y={540} size="sm" weight={650} tone="accent" wrap={820} show={s === 4}>
        Lower threshold: more flagged, recall up, precision usually down.
      </Label>

      <Label x={500} y={560} size="sm" weight={650} wrap={860} show={s === 5}>
        Same model, same scores, same order. Only the cut-off moved: 0.5 is just a default.
      </Label>
      <Box x={280} y={580} w={420} h={130} tone="danger" fill="soft" show={s === 6}>
        <Label y={-22} size="sm" weight={650}>
          must catch nearly all fraud
        </Label>
        <Label y={22} size="sm" tone="muted">
          lower it until recall is high
        </Label>
      </Box>
      <Box x={720} y={580} w={420} h={130} tone="accent" fill="soft" show={s === 6}>
        <Label y={-22} size="sm" weight={650}>
          few investigators
        </Label>
        <Label y={22} size="sm" tone="muted">
          raise it until alerts fit
        </Label>
      </Box>

      {/* summary */}
      <Box x={500} y={400} w={860} h={300} tone="accent" fill="soft" show={final}>
        <Label y={-90} size="md" weight={650}>
          score ≥ threshold → flagged
        </Label>
        <Label y={-10} size="sm" wrap={760}>
          Lower it: recall up, precision usually down. Raise it: the reverse.
        </Label>
        <Label y={70} size="sm" wrap={760} tone="muted">
          The model is unchanged. Choose the cut-off on validation data from the cost of each mistake.
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Slide the cut-off, trade precision for recall',
  steps: [
    { caption: 'A fraud model gives each of 10 transactions a **score** from 0 to 1: how likely it thinks fraud is. Here they sit on a line by score. Red dots are really fraud.', duration: 8000 },
    { caption: 'The **decision threshold** is the cut-off: score at or above it means "flag". At the usual 0.5, five are flagged: 3 frauds and 2 honest. Precision 60%, recall 75%.', duration: 9000 },
    {
      caption: 'Slide it down to **0.3**. Seven are flagged and the last fraud is caught: **recall 100%**. One more honest customer is flagged too, so precision falls to 57%.',
      checkpoint: {
        prompt: 'The threshold drops from 0.5 to 0.3. What happens to recall?',
        options: ['It goes up or stays the same', 'It goes down', 'It can move either way'],
        answer: 0,
        explanation: 'Every fraud that was flagged stays flagged, and more cases get flagged, so recall can only rise or stay the same.',
      },
      duration: 9000,
    },
    { caption: 'Now raise it to **0.8**. Only the two surest cases are flagged, both fraud: **precision 100%**. But half the fraud now gets through: recall 50%.', duration: 8000 },
    { caption: 'The trade-off in one table. Lowering the threshold flags more: recall rises and precision usually falls. Raising it gives fewer, surer alerts and more misses.', duration: 8000 },
    { caption: 'Notice what did not change: **the model**. Same scores, same order. Only the cut-off moved, and 0.5 has nothing special about it.', duration: 7000 },
    { caption: 'So choose it from costs, on a **validation set** (data held back from training). Must catch nearly all fraud: lower it. Only a few investigators: raise it until the alert count fits their capacity.', duration: 9500 },
    { caption: 'The interview line: the threshold turns a score into a yes/no. Lowering it raises recall and usually lowers precision; raising it does the reverse. The model is unchanged, so pick the threshold from the cost of misses versus false alarms.', duration: 9500 },
  ],
  Scene,
});
