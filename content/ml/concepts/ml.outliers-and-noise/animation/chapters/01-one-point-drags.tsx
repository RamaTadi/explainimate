'use client';
import { Arrow, Box, Label, LineChart, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

// House size (m²) vs price ($ thousands). Illustrative data; fits computed with least squares.
const XS = [60, 70, 80, 90, 100, 110, 120, 130];
const YS = [175, 215, 235, 270, 310, 325, 365, 390];
const OUT_X = 125;
const FIT_CLEAN = { m: 3.054, b: -4.46 };
const FIT_TYPO = { m: 1.362, b: 126.66 };
const FIT_FIXED = { m: 2.962, b: 2.66 };

const CX = 100;
const CY = 180;
const CW = 540;
const CH = 420;
const sx = (v: number) => CX + ((v - 50) / 90) * CW;
const sy = (v: number) => CY + CH - (v / 450) * CH;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const outY = s >= 3 ? 360 : 60;
  const fit = s === 0 ? FIT_CLEAN : s <= 2 ? FIT_TYPO : FIT_FIXED;
  const f = (x: number) => fit.m * x + fit.b;
  const plot = s <= 3 || s === 6;
  return (
    <>
      <SceneTitle sub="investigate before you delete">Noise, outliers, bad labels</SceneTitle>

      <LineChart
        x={CX}
        y={CY}
        w={CW}
        h={CH}
        xDomain={[50, 140]}
        yDomain={[0, 450]}
        xLabel="size (m²)"
        yLabel="price ($k)"
        draw={false}
        series={[
          ...(s >= 1 && s <= 2 ? [{ id: 'ghost', points: [[55, FIT_CLEAN.m * 55 + FIT_CLEAN.b], [135, FIT_CLEAN.m * 135 + FIT_CLEAN.b]] as const, tone: 'faint' as const, dashed: true }] : []),
          { id: 'fit', points: [[55, f(55)], [135, f(135)]] as const, tone: s >= 1 && s <= 2 ? ('danger' as const) : ('accent' as const) },
        ]}
        show={plot}
      />
      {XS.map((x, i) => (
        <Box key={x} x={sx(x)} y={sy(YS[i]!)} w={16} h={16} radius={8} fill="solid" tone="ink" show={plot} />
      ))}
      <Arrow from={[sx(OUT_X), sy(60)]} to={[sx(OUT_X), sy(f(OUT_X))]} head="none" tone="danger" width="bold" draw={false} show={s === 2} />
      <Box x={sx(OUT_X)} y={sy(outY)} w={22} h={22} radius={11} fill="solid" tone={s >= 3 ? 'success' : 'danger'} glow={s === 1 || s === 3} show={s >= 1 && plot} />

      {/* side notes */}
      <Label x={680} y={250} anchor="start" size="sm" tone="muted" wrap={300} show={s === 0}>
        noise: points scatter around the trend. Normal; learn the trend.
      </Label>
      <Label x={680} y={360} anchor="start" size="sm" mono weight={650} tone="accent" show={s === 0}>
        +$3,050 per m²
      </Label>
      <Label x={680} y={250} anchor="start" size="sm" tone="danger" wrap={300} show={s === 1}>
        one new row: 125 m², $60k
      </Label>
      <Label x={680} y={360} anchor="start" size="sm" mono weight={650} tone="danger" show={s >= 1 && s <= 2}>
        +$1,360 per m²
      </Label>
      <Label x={680} y={250} anchor="start" size="sm" tone="danger" wrap={300} show={s === 2}>
        its gap is huge, and squared error squares it
      </Label>
      <Label x={680} y={250} anchor="start" size="sm" tone="success" wrap={300} show={s === 3}>
        the source says $360k: a missing digit. Fixed.
      </Label>
      <Label x={680} y={360} anchor="start" size="sm" mono weight={650} tone="success" show={s === 3}>
        +$2,960 per m²
      </Label>

      {/* real outliers */}
      <Box x={500} y={250} w={820} h={84} label="error? fix it from the source, or remove the row" labelSize="sm" fill="soft" tone="success" show={s === 4} />
      <Box x={500} y={360} w={820} h={84} label="real but rare? keep it: in fraud it is the signal" labelSize="sm" fill="soft" tone="info" show={s === 4} delay={0.15} />
      <Box x={500} y={470} w={820} h={84} label="limit its pull: cap it, or use absolute error" labelSize="sm" fill="soft" tone="warning" show={s === 4} delay={0.3} />

      {/* bad labels */}
      <Box x={500} y={260} w={820} h={100} label="bad label: the answer column is wrong" sub="a normal email marked as spam" labelSize="sm" fill="soft" tone="danger" show={s === 5} />
      <Box x={500} y={400} w={820} h={100} label="spot-check a random sample by hand" sub="and review rows where a confident model disagrees with its label" labelSize="sm" fill="soft" tone="info" show={s === 5} delay={0.15} />

      <Label x={500} y={690} size="sm" tone="accent" weight={650} wrap={900} show={s === 6}>
        noise: learn past it · outliers: investigate · labels: spot-check
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'One point drags the line',
  steps: [
    { caption: 'Eight houses: bigger ones cost more, about **$3,050 per extra m²**. The points scatter a little around the line. That scatter is **noise**: normal, and not something to fit exactly.', duration: 10000 },
    { caption: 'One new row arrives: 125 m² at $60,000, far from every other point. That is an **outlier**. Refit the line, and it flattens to about **$1,360 per m²**.', duration: 9500 },
    { caption: 'Why so much damage from one row? The line is fit by **squared** error. This point\'s gap is huge, and squaring makes its pull bigger still, so the line tilts toward it.', duration: 9500 },
    {
      caption: 'So we check the source record: the price was $360,000, with a digit lost. It was an **error**. Fixed, the point rejoins the trend and the line snaps back.',
      checkpoint: {
        prompt: 'An outlier is dragging your line. What should you do first?',
        options: ['Delete it straight away', 'Look at the row and find out why it is extreme'],
        answer: 1,
        explanation: 'It might be an error to fix, or a real rare case that matters. Investigate before acting.',
      },
      duration: 9500,
    },
    { caption: 'If an outlier is an **error**, fix or remove it. If it is **real**, keep it: in fraud, the outliers are the point. To stop one point dominating, cap extreme values, or use a loss based on the plain size of the error instead of its square.', duration: 12500 },
    { caption: 'The third problem: **bad labels**, where the answer itself is wrong. Spot-check a random sample by hand, and review the rows where a confident model disagrees with the label.', duration: 10000 },
    { caption: 'The interview line: noise is random scatter, outliers are points far from the rest, bad labels are wrong answers. Squared-error fits get dragged by outliers, so **investigate** each one: fix errors, keep real rare cases with capping or a robust loss.', duration: 12500 },
  ],
  Scene,
});
