'use client';
import { Arrow, Box, Label, LineChart, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Illustrative: 10 houses, size (m²) and price (thousands). House 5's price was typed
// with an extra zero: 1,800 instead of 180. Values checked in Python (numpy).
const SIZE = [50, 60, 70, 80, 90, 100, 110, 120, 130, 140];
const PRICE = [112, 138, 180, 188, 1800, 220, 233, 262, 261, 303];
const Z = [-0.54, -0.48, -0.4, -0.38, 2.98, -0.31, -0.28, -0.22, -0.23, -0.14];
const Q1 = 182;
const Q3 = 261.75;
const UPPER = 381.4; // Q3 + 1.5 × IQR
// least-squares lines, evaluated at size 50 and 140
const FIT = {
  all: [[50, 327.6], [140, 411.8]],
  dropped: [[50, 124.0], [140, 295.5]],
  capped: [[50, 147.0], [140, 308.7]],
} as const;

const PX = 80;
const PY = 200;
const PW = 500;
const PH = 360;
const sx = (v: number) => PX + ((v - 40) / 110) * PW;
const sy = (v: number) => PY + PH - (Math.min(v, 500) / 500) * PH;

// right panel scales
const RX = 660;
const RW = 290;
const zx = (z: number) => RX + ((z + 1) / 5) * RW; // z from -1 to 4
const px = (p: number) => RX + ((Math.min(p, 420) - 100) / 300) * RW; // price 100..400, larger values pinned at the right

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const fit = c.pick<keyof typeof FIT | null>({ 0: null, 1: 'all', 4: 'dropped', 5: 'capped', 6: 'dropped' });
  const fitTone: Tone = fit === 'all' ? 'danger' : fit === 'capped' ? 'warning' : 'success';
  const outlierY = s === 4 || s === 6 ? 'gone' : s === 5 ? 'capped' : 'top';
  const zStep = c.during(2, 2);
  const boxStep = c.during(3, 3);

  return (
    <>
      <SceneTitle sub="detect it, ask why it is there, then decide">Handling outliers</SceneTitle>

      {!final && (
        <>
          <LineChart
            x={PX}
            y={PY}
            w={PW}
            h={PH}
            xDomain={[40, 150]}
            yDomain={[0, 500]}
            xLabel="size (m²)"
            yLabel="price (thousands)"
            series={fit ? [{ id: 'fit', points: FIT[fit], tone: fitTone }] : []}
            draw={false}
          />
          {SIZE.map((x, i) =>
            i === 4 ? null : <Box key={`h-${i}`} x={sx(x)} y={sy(PRICE[i]!)} w={18} h={18} radius={9} fill="solid" tone="ink" />,
          )}
          <Box
            x={sx(90)}
            y={outlierY === 'capped' ? sy(UPPER) : sy(500) + 10}
            w={22}
            h={22}
            radius={11}
            fill="solid"
            tone={outlierY === 'capped' ? 'warning' : 'danger'}
            glow={s === 3}
            show={outlierY !== 'gone'}
          />
          <Label x={sx(90) + 22} y={sy(500) + 10} anchor="start" size="sm" mono tone="danger" show={outlierY === 'top'}>
            1,800 ↑ off the chart
          </Label>
          <Label x={sx(90) + 22} y={sy(UPPER)} anchor="start" size="sm" mono tone="warning" show={outlierY === 'capped'}>
            capped at 381
          </Label>
          <Label x={PX + PW / 2} y={PY + PH + 80} size="sm" weight={650} tone={fitTone} show={!!fit}>
            {fit === 'all' ? 'one bad row flattens the whole line' : fit === 'capped' ? 'capped: pull limited' : 'outlier removed: line fits the houses'}
          </Label>
        </>
      )}

      {/* z-score ruler */}
      <Label x={RX + RW / 2} y={250} size="sm" weight={650} wrap={300} show={zStep}>
        z-score: distance from the mean in standard deviations
      </Label>
      <Box x={RX + RW / 2} y={360} w={RW} h={4} radius={2} fill="solid" tone="faint" show={zStep} />
      {[-1, 0, 1, 2, 3, 4].map((z) => (
        <Label key={z} x={zx(z)} y={395} size="xs" mono tone={z === 3 ? 'danger' : 'faint'} show={zStep}>
          {String(z)}
        </Label>
      ))}
      <Box x={zx(3)} y={340} w={4} h={70} radius={2} fill="solid" tone="danger" show={zStep} />
      {Z.map((z, i) => (
        <Box key={`z-${i}`} x={zx(z)} y={i === 4 ? 330 : 360} w={16} h={16} radius={8} fill="solid" tone={i === 4 ? 'danger' : 'ink'} show={zStep} delay={0.2} />
      ))}
      <Label x={RX + RW / 2} y={470} size="sm" tone="warning" wrap={290} show={zStep}>
        1,800 scores z = 2.98: under the usual cut-off of 3, so it is missed
      </Label>

      {/* box plot */}
      <Label x={RX + RW / 2} y={225} size="sm" weight={650} show={boxStep}>
        box plot of price
      </Label>
      <Box x={(px(Q1) + px(Q3)) / 2} y={350} w={px(Q3) - px(Q1)} h={60} radius={4} fill="soft" tone="info" show={boxStep} />
      <Arrow from={[px(UPPER), 300]} to={[px(UPPER), 400]} head="none" tone="danger" dashed show={boxStep} />
      <Label x={(px(Q1) + px(Q3)) / 2} y={295} size="xs" tone="info" show={boxStep}>
        middle half
      </Label>
      <Label x={px(UPPER)} y={425} size="xs" tone="danger" show={boxStep}>
        fence
      </Label>
      {PRICE.map((p, i) => (
        <Box key={`b-${i}`} x={px(p)} y={350} w={12} h={12} radius={6} fill="solid" tone={p > UPPER ? 'danger' : 'ink'} show={boxStep} delay={0.2} />
      ))}
      <Label x={RX + RW + 20} y={270} anchor="end" size="xs" mono tone="danger" show={boxStep}>
        1,800 →
      </Label>
      <Label x={RX + RW / 2} y={500} size="sm" tone="success" wrap={290} show={boxStep}>
        Beyond the fence (1.5 box-widths past the box): flagged
      </Label>

      <Label x={RX + RW / 2} y={330} size="sm" wrap={290} tone="success" show={c.during(4, 4)}>
        Ask why. A typo (an extra zero): fix it to 180, or drop the row.
      </Label>
      <Label x={RX + RW / 2} y={330} size="sm" wrap={290} tone="warning" show={c.during(5, 5)}>
        A real but extreme value: keep the row, and cap it or use a log scale so it cannot dominate.
      </Label>
      <Label x={RX + RW / 2} y={330} size="sm" wrap={290} show={c.during(6, 6)}>
        Never drop rare cases you must predict, like fraud. Compare results with and without, and write down what you did.
      </Label>

      <Box x={500} y={330} w={820} h={150} fill="soft" tone="accent" show={final} />
      <Label x={500} y={330} size="md" wrap={760} show={final}>
        Detect, ask why, then fix, drop, cap or keep
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Errors get fixed or removed. Real extremes are kept but limited.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Detect, then decide',
  steps: [
    { caption: 'Ten houses: size and price in thousands. One row says **1,800**, so far above the rest that it sits off the chart.', duration: 7000 },
    { caption: 'Fit a straight line to all ten. The single extreme row drags the line up and flattens it: it now overprices small houses and underprices big ones.', duration: 8500 },
    {
      caption: 'Detector one: the **z-score**, how many standard deviations a value is from the mean. A common rule flags z above 3. But the outlier inflated the mean and the spread, so it scores only **2.98**. Missed.',
      checkpoint: {
        prompt: 'The usual rule flags values with a z-score above 3. Will it flag the 1,800 price among these 10 rows?',
        options: ['Yes, it is obviously extreme', 'No, it scores just under 3'],
        answer: 1,
        explanation: 'The outlier pulls the mean and standard deviation toward itself, which shrinks its own z-score. With only 10 rows, a z-score can never go above 3.',
      },
      duration: 11000,
    },
    { caption: 'Detector two: a **box plot**. The box spans the middle half of the prices. A fence sits 1.5 box-widths past its edge. These only use the middle values, so the outlier cannot hide. 1,800 is far past the fence: flagged.', duration: 11000 },
    { caption: 'Detecting is not deciding. First ask **why** it is there. Here the price was typed with an extra zero, a data error. Fix it to 180 or drop the row, and the line fits the houses again.', duration: 9500 },
    { caption: 'If the value were real, say a genuine mansion, keep the row but limit its pull: **cap** it at the fence, put prices on a log scale, or use a loss that punishes big errors less.', duration: 9500 },
    { caption: 'Never delete rare cases the model must predict, such as fraud: they are the signal. Compare validation error with and without the change, and record what you did.', duration: 9000 },
    { caption: 'Interview answer: I detect outliers with a box-plot rule or z-scores, then ask whether each is an error or a real extreme. Errors get fixed or dropped; real ones are kept, capped or transformed, and I check the effect on validation.', duration: 10500 },
  ],
  Scene,
});
