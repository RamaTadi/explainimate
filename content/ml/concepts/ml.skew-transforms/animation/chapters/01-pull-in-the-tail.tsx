'use client';
import { Arrow, Box, Label, Place, SceneTitle, Sweep, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   raw income bars warning · log-transformed bars success · the long tail danger
 *   mean marker danger · median marker info · the ×10 = +1 rule accent
 */

// 1,000 illustrative incomes drawn from a log-normal distribution (computed in Python).
// Raw: 12 bins of 25k from 0 (last bin = 275k and above). Log10: 12 equal bins from 3.4 to 5.7.
const RAW = [267, 362, 186, 86, 39, 18, 19, 8, 4, 3, 3, 5];
const LOG = [1, 3, 28, 58, 145, 210, 245, 175, 85, 36, 11, 3];
const MEAN = 51500;
const MEDIAN = 39000;

const BX = 130;
const BW = 760;
const BASE = 580;
const HMAX = 330;
const GAP = BW / 12;
const barX = (i: number) => BX + i * GAP + GAP / 2;
const rawX = (income: number) => BX + (income / 300000) * BW;
const logX = (lg: number) => BX + ((lg - 3.4) / 2.3) * BW;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const morph = c.pick<number[]>({ 0: [0], 3: [0, 1] });
  const hist = s <= 1 || s >= 3;
  const logged = s >= 3;

  return (
    <>
      <SceneTitle sub="1,000 incomes, illustrative">Skewed data and the log</SceneTitle>

      <Place show={hist}>
        <Arrow from={[BX - 10, BASE]} to={[BX + BW + 30, BASE]} tone="faint" head="none" />
        <Sweep values={morph} duration={2.6} delay={0.4}>
          {(v) => (
            <>
              {RAW.map((r, i) => {
                const n = r + (LOG[i]! - r) * v;
                const h = Math.max(2, (n / 362) * HMAX);
                const tail = i >= 4 && v < 0.5;
                return <Box key={i} x={barX(i)} y={BASE - h / 2} w={GAP * 0.78} h={h} radius={4} tone={v > 0.5 ? 'success' : tail && s >= 1 ? 'danger' : 'warning'} fill="soft" />;
              })}
            </>
          )}
        </Sweep>
        {/* axis ticks */}
        {!logged && [0, 100000, 200000, 300000].map((t) => (
          <Label key={t} x={rawX(t)} y={BASE + 30} size="xs" mono tone="faint">{t === 0 ? '0' : `${t / 1000}k`}</Label>
        ))}
        {logged && [[4, '10k → 4'], [5, '100k → 5']].map(([lg, t]) => (
          <Label key={String(lg)} x={logX(lg as number)} y={BASE + 30} size="xs" mono tone="faint" delay={2.8}>{t as string}</Label>
        ))}
        <Label x={BX + BW} y={BASE + 62} anchor="end" size="xs" tone="faint">{logged ? 'log10(income)' : 'income'}</Label>
      </Place>

      {/* mean vs median */}
      <Place show={s === 1}>
        <Arrow from={[rawX(MEDIAN), BASE]} to={[rawX(MEDIAN), 200]} tone="info" head="none" dashed />
        <Label x={rawX(MEDIAN) - 10} y={190} anchor="end" size="sm" tone="info">median 39k</Label>
        <Arrow from={[rawX(MEAN), BASE]} to={[rawX(MEAN), 240]} tone="danger" head="none" dashed delay={0.5} />
        <Label x={rawX(MEAN) + 10} y={230} anchor="start" size="sm" tone="danger" delay={0.5}>mean 51.5k</Label>
        <Label x={680} y={360} size="sm" tone="danger" wrap={360} delay={1}>
          the long tail stretches to 426k and drags the mean right
        </Label>
      </Place>

      {/* ×10 = +1 */}
      <Place show={s === 2}>
        {[['10,000', 4], ['100,000', 5], ['1,000,000', 6]].map(([raw, lg], i) => (
          <g key={String(lg)}>
            <Box x={260} y={260 + i * 110} w={260} h={70} label={raw as string} labelSize="md" mono tone="warning" fill="soft" delay={i * 0.4} />
            <Arrow from={[400, 260 + i * 110]} to={[600, 260 + i * 110]} tone="accent" label="log10" delay={0.2 + i * 0.4} />
            <Box x={700} y={260 + i * 110} w={140} h={70} label={String(lg)} labelSize="md" mono tone="success" fill="soft" delay={0.4 + i * 0.4} />
          </g>
        ))}
        <Label x={500} y={620} size="md" weight={650} tone="accent" delay={1.6}>every ×10 becomes the same +1 step</Label>
      </Place>

      {/* after the log */}
      <Label x={790} y={250} size="sm" tone="success" wrap={300} show={s === 3} delay={3}>
        tail pulled in, small values spread out: close to a bell
      </Label>
      <Place show={s === 4}>
        <Box x={780} y={260} w={360} h={100} label="log(0) is undefined" sub="counts with zeros: use log(1 + x)" labelSize="sm" tone="danger" fill="surface" />
      </Place>
      <Place show={s === 5}>
        <Box x={780} y={260} w={360} h={100} label="trees: no change" sub="the log keeps the order of values" labelSize="sm" tone="muted" fill="surface" />
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Pull in the tail',
  steps: [
    { caption: 'A histogram of 1,000 incomes. Most sit between 10,000 and 60,000, then a **long tail** of rare, huge incomes stretches far to the right. This shape is called **right-skewed**.', duration: 9500 },
    { caption: 'The tail drags the **mean** up to 51,500, well above the **median** of 39,000. Those few giants also dominate a straight-line fit, swamp distances, and after scaling squash everyone else into a thin band.', duration: 11500 },
    { caption: 'The fix is the **logarithm**. It turns multiplying into adding: with base 10, 10,000 becomes 4, 100,000 becomes 5, a million becomes 6. Every ×10 becomes the same +1 step.', duration: 10500 },
    {
      caption: 'Apply log10 to every income. The giants move much closer to the rest and the crowded small values spread out. The histogram is now roughly **symmetric, close to a bell curve**.',
      checkpoint: {
        prompt: 'We replace every income by its log. What happens to the long right tail?',
        options: ['It gets even longer', 'It is pulled in, and the shape becomes roughly bell-shaped', 'The values are sorted differently'],
        answer: 1,
        explanation: 'The log shrinks big numbers far more than small ones (×10 becomes +1), so the tail comes in and the shape evens out.',
      },
      duration: 10500,
    },
    { caption: 'One catch: the log of 0 is undefined, and of a negative number too. For counts that can be zero, use **log(1 + x)**, and only log features that cannot go negative.', duration: 9000 },
    { caption: 'Tree models do not care. A tree asks "income above some threshold?", and the log keeps the order of values, so the same splits exist. It is linear and distance-based models that benefit.', duration: 10000 },
    { caption: 'Interview answer: a right-skewed feature has a long tail of huge values that dominate linear and distance-based models. A log turns each ×10 into the same step, pulling the tail in toward a bell shape. Use log(1 + x) with zeros; trees don\'t need it.', duration: 11500 },
  ],
  Scene,
});
