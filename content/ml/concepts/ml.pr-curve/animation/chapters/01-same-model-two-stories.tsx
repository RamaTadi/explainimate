'use client';
import { Box, Label, LineChart, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const ROC: [number, number][] = [[0.0, 0.0], [0.0, 0.0], [0.0, 0.0], [0.0, 0.001], [0.0, 0.001], [0.0, 0.003], [0.0, 0.006], [0.0, 0.012], [0.0, 0.023], [0.0, 0.04], [0.0, 0.067], [0.001, 0.106], [0.001, 0.159], [0.003, 0.227], [0.006, 0.309], [0.012, 0.401], [0.023, 0.5], [0.04, 0.599], [0.067, 0.691], [0.106, 0.773], [0.159, 0.841], [0.227, 0.894], [0.309, 0.933], [0.401, 0.96], [0.5, 0.977], [0.599, 0.988], [0.691, 0.994], [0.773, 0.997], [0.841, 0.999], [0.894, 0.999], [0.933, 1.0], [0.96, 1.0], [0.977, 1.0], [0.988, 1.0], [0.994, 1.0], [0.997, 1.0], [0.999, 1.0], [0.999, 1.0], [1.0, 1.0], [1.0, 1.0], [1.0, 1.0]];
const PR: [number, number][] = [[0.0, 0.997], [0.0, 0.995], [0.0, 0.992], [0.001, 0.987], [0.001, 0.979], [0.003, 0.967], [0.006, 0.949], [0.012, 0.92], [0.023, 0.879], [0.04, 0.821], [0.067, 0.744], [0.106, 0.649], [0.159, 0.543], [0.227, 0.434], [0.309, 0.334], [0.401, 0.249], [0.5, 0.182], [0.599, 0.131], [0.691, 0.095], [0.773, 0.069], [0.841, 0.051], [0.894, 0.038], [0.933, 0.03], [0.96, 0.024], [0.977, 0.019], [0.988, 0.016], [0.994, 0.014], [0.997, 0.013], [0.999, 0.012], [0.999, 0.011], [1.0, 0.011], [1.0, 0.01], [1.0, 0.01], [1.0, 0.01], [1.0, 0.01], [1.0, 0.01], [1.0, 0.01], [1.0, 0.01], [1.0, 0.01], [1.0, 0.01], [1.0, 0.01]];
const PRB: [number, number][] = [[0.0, 1.0], [0.0, 1.0], [0.0, 1.0], [0.001, 1.0], [0.001, 1.0], [0.003, 1.0], [0.006, 0.999], [0.012, 0.999], [0.023, 0.999], [0.04, 0.998], [0.067, 0.997], [0.106, 0.995], [0.159, 0.992], [0.227, 0.987], [0.309, 0.98], [0.401, 0.97], [0.5, 0.956], [0.599, 0.937], [0.691, 0.912], [0.773, 0.88], [0.841, 0.841], [0.894, 0.798], [0.933, 0.752], [0.96, 0.705], [0.977, 0.662], [0.988, 0.623], [0.994, 0.59], [0.997, 0.563], [0.999, 0.543], [0.999, 0.528], [1.0, 0.517], [1.0, 0.51], [1.0, 0.506], [1.0, 0.503], [1.0, 0.502], [1.0, 0.501], [1.0, 0.5], [1.0, 0.5], [1.0, 0.5], [1.0, 0.5], [1.0, 0.5]];

// 10,000 transactions, 100 fraud (1%). Illustrative model: fraud scores ~ N(2, 1), honest ~ N(0, 1).
// ROC AUC ≈ 0.92; average precision ≈ 0.27 (≈ 0.92 on a 50/50 dataset).
const RX = 90;
const QX = 560;
const PY = 210;
const S = 350;
const px = (x0: number, v: number) => x0 + S * v;
const py = (v: number) => PY + S * (1 - v);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const plots = !final;
  const pr = c.at(4);
  const mark = c.during(1, 3);

  return (
    <>
      <SceneTitle sub="1% fraud: the same model seen two ways">PR curve vs ROC</SceneTitle>

      {/* ROC */}
      <Label x={RX} y={145} anchor="start" size="sm" weight={650} show={plots}>
        ROC · AUC 0.92
      </Label>
      <LineChart
        x={RX}
        y={PY}
        w={S}
        h={S}
        xDomain={[0, 1]}
        yDomain={[0, 1]}
        xLabel="false positive rate"
        yLabel="recall"
        series={[
          { id: 'chance', points: [[0, 0], [1, 1]], tone: 'faint', dashed: true },
          { id: 'roc', points: ROC, tone: 'accent' },
        ]}
        show={plots}
      />
      <Box x={px(RX, 0.023)} y={py(0.5)} w={22} h={22} radius={11} fill="solid" tone="danger" glow show={mark} />
      <Label x={px(RX, 0.4)} y={py(0.18)} anchor="start" size="xs" weight={650} tone="danger" wrap={230} show={mark}>
        red dot: recall 50%, only 2.3% of honest flagged
      </Label>

      {/* PR */}
      <Label x={QX} y={145} anchor="start" size="sm" weight={650} show={plots && pr}>
        PR · average precision 0.27
      </Label>
      <LineChart
        x={QX}
        y={PY}
        w={S}
        h={S}
        xDomain={[0, 1]}
        yDomain={[0, 1]}
        xLabel="recall"
        yLabel="precision"
        series={[
          { id: 'base', points: [[0, 0.01], [1, 0.01]], tone: 'faint', dashed: true },
          { id: 'pr', points: PR, tone: 'danger' },
          ...(c.during(6, 7) ? [{ id: 'prb', points: PRB, tone: 'success' as const, dashed: true }] : []),
        ]}
        show={plots && pr}
      />
      <Box x={px(QX, 0.5)} y={py(0.182)} w={22} h={22} radius={11} fill="solid" tone="danger" glow show={c.during(4, 5)} />
      <Label x={px(QX, 0.5) + 10} y={py(0.182) - 60} anchor="start" wrap={190} size="xs" weight={650} tone="danger" show={c.during(4, 5)}>
        same point: precision 18%
      </Label>
      <Label x={px(QX, 0.04)} y={py(0.01) - 18} anchor="start" size="xs" tone="faint" show={c.during(4, 5)}>
        random model: 1%
      </Label>
      <Label x={px(QX, 0.25)} y={py(0.55)} anchor="start" size="xs" weight={650} tone="success" wrap={260} show={c.during(6, 7)}>
        same model, 50/50 data: average precision 0.92
      </Label>

      {/* the tally at recall 50% */}
      <Box x={680} y={330} w={300} h={90} tone="success" fill="soft" show={c.during(2, 3)}>
        <Label y={-16} size="sm" weight={650}>
          50 frauds caught
        </Label>
        <Label y={20} size="xs" tone="muted">
          50% of 100
        </Label>
      </Box>
      <Box x={680} y={450} w={300} h={90} tone="warning" fill="soft" show={c.during(2, 3)}>
        <Label y={-16} size="sm" weight={650}>
          225 honest flagged
        </Label>
        <Label y={20} size="xs" tone="muted">
          2.3% of 9,900
        </Label>
      </Box>
      <Label x={680} y={545} size="md" weight={700} mono tone="danger" show={s === 3}>
        50 ÷ 275 ≈ 18%
      </Label>

      <Label x={500} y={665} size="sm" weight={600} wrap={900} show={s === 5}>
        False positive rate = FP ÷ all 9,900 honest. Precision = TP ÷ the 275 flagged. Same 225 false alarms.
      </Label>
      <Label x={500} y={665} size="sm" weight={600} wrap={900} show={s === 6}>
        ROC is unchanged by class balance; the PR curve shows what the alerts look like.
      </Label>
      <Label x={500} y={665} size="sm" weight={600} wrap={900} show={s === 7}>
        Rare positives and you act on alerts: PR curve. Balanced classes, ranking both: ROC is fine.
      </Label>

      {/* summary */}
      <Box x={500} y={400} w={860} h={320} tone="accent" fill="soft" show={final}>
        <Label y={-100} size="md" weight={650}>
          ROC divides false alarms by all negatives
        </Label>
        <Label y={-55} size="md" weight={650}>
          precision divides them by all alerts
        </Label>
        <Label y={40} size="sm" wrap={760} tone="muted">
          With rare positives ROC AUC can look great while most alerts are false. Report the PR curve or average precision.
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'Same model, two stories',
  steps: [
    { caption: '10,000 transactions, only **100 fraud** (1%). A model\'s ROC curve hugs the corner: **AUC 0.92**. By the last lesson, that sounds excellent. (Illustrative numbers.)', duration: 8000 },
    { caption: 'Pick a threshold that catches **half the fraud**. On the ROC curve it flags just **2.3%** of honest transactions. That looks tiny.', duration: 7000 },
    {
      caption: 'Now count. 2.3% of 9,900 honest transactions is about **225 false alarms**, next to 50 real frauds.',
      checkpoint: {
        prompt: '50 frauds caught and about 225 honest transactions flagged. Roughly what is the precision?',
        options: ['98%', '50%', '18%', '2%'],
        answer: 2,
        explanation: 'Precision = 50 / (50 + 225) ≈ 18%. More than four in five alerts are false.',
      },
      duration: 7000,
    },
    { caption: 'Precision = 50 ÷ 275 ≈ **18%**. More than four in five alerts are false. The ROC point hid that completely.', duration: 6500 },
    { caption: 'The **precision-recall curve** plots precision against recall at every threshold. It falls fast: average precision (the area under it) is only **0.27**. A random model would sit at the 1% line.', duration: 9000 },
    { caption: 'Why they disagree: ROC\'s false positive rate divides false alarms by **all 9,900 honest** transactions, so 225 barely registers. Precision divides by **what was flagged**, so the same 225 dominate.', duration: 9500 },
    { caption: 'Run the same model on 50/50 data: the ROC curve does not change at all, but the PR curve jumps to **0.92**. ROC ignores class balance; precision feels it.', duration: 8500 },
    { caption: 'Rule of thumb: rare positives and you act on the alerts (fraud, disease, defects): use the **PR curve** and average precision. Balanced classes: ROC AUC is fine. Always check the threshold you will actually use.', duration: 9500 },
    { caption: 'The interview line: on imbalanced data ROC AUC can look great because its false positive rate divides by the huge number of negatives. Precision divides by what was flagged, so the PR curve exposes the false alarms. For rare positives, report PR.', duration: 9500 },
  ],
  Scene,
});
