'use client';
import { BarChart, Box, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

// 100 dots, each standing for 10 customers. 10 dots (100 customers) left.
const GX = 90;
const GY = 220;
const CELL = 30;
const LEAVERS = new Set([3, 17, 22, 38, 45, 51, 66, 74, 89, 97]);
const DOTS = Array.from({ length: 100 }, (_, i) => i);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const ruled = s >= 1 && s <= 3;
  const dotTone = (i: number): Tone => {
    const leaves = LEAVERS.has(i);
    if (!ruled) return leaves ? 'accent' : 'muted';
    return leaves ? 'danger' : 'success';
  };
  const bars = [
    { label: 'nobody leaves', value: 90, tone: 'muted' as Tone },
    ...(s >= 2 && s !== 4 && s !== 5 ? [{ label: 'fancy model', value: 92, tone: (s >= 3 ? 'warning' : 'accent') as Tone }] : []),
  ];
  return (
    <>
      <SceneTitle sub="judge a model by its gain over the simplest rule">Baselines</SceneTitle>

      {/* customers grid */}
      {DOTS.map((i) => (
        <Box key={i} x={GX + (i % 10) * CELL} y={GY + Math.floor(i / 10) * CELL} w={20} h={20} radius={10} fill={LEAVERS.has(i) || ruled ? 'solid' : 'soft'} tone={dotTone(i)} show={s <= 3} />
      ))}
      <Label x={GX - 10} y={GY + 10 * CELL + 20} anchor="start" size="xs" tone="faint" show={s <= 3}>
        each dot = 10 customers
      </Label>
      <Label x={GX - 10} y={GY + 10 * CELL + 55} anchor="start" size="sm" tone={ruled ? 'success' : 'muted'} show={s <= 3}>
        {ruled ? '900 stayed: rule is right' : '900 stayed'}
      </Label>
      <Label x={GX - 10} y={GY + 10 * CELL + 90} anchor="start" size="sm" tone={ruled ? 'danger' : 'accent'} show={s <= 3}>
        {ruled ? '100 left: rule is wrong' : '100 left'}
      </Label>

      {/* accuracy bars */}
      <BarChart x={560} y={230} w={360} h={300} max={100} bars={bars} format={(v) => `${v}%`} yLabel="accuracy" show={(s >= 1 && s <= 3) || s === 6} />
      <Label x={740} y={615} size="sm" tone="warning" weight={650} show={s === 3 || s === 6}>
        gain: just 2 points
      </Label>

      {/* standard baselines */}
      <Box x={500} y={260} w={820} h={84} label="classification: always predict the most common class" labelSize="sm" fill="soft" tone="info" show={s === 4} />
      <Box x={500} y={370} w={820} h={84} label="regression: always predict the average" labelSize="sm" fill="soft" tone="info" show={s === 4} delay={0.15} />
      <Box x={500} y={480} w={820} h={84} label="any problem: the simple rule people already use" labelSize="sm" fill="soft" tone="info" show={s === 4} delay={0.3} />

      {/* sanity checks */}
      <Box x={500} y={270} w={820} h={110} label="model below the baseline?" sub="almost always a bug: labels out of line, broken feature, wrong split" labelSize="sm" fill="soft" tone="danger" show={s === 5} />
      <Box x={500} y={420} w={820} h={110} label="shuffle the labels and retrain" sub="the score should fall to about the baseline; if not, the answer is leaking in" labelSize="sm" fill="soft" tone="warning" show={s === 5} delay={0.15} />

      <Label x={330} y={380} size="sm" tone="accent" weight={650} wrap={420} show={s === 6}>
        report every model as a gain over the simplest rule
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The bar to beat',
  steps: [
    { caption: 'A company has 1,000 customers. Last month 100 of them cancelled. We want to predict who will **leave**.', duration: 6500 },
    { caption: 'Before any learning, try the dumbest rule: **"nobody leaves"**. It is right for all 900 who stayed, so its **accuracy**, the fraction of correct predictions, is 90%. It catches zero leavers.', duration: 10000 },
    { caption: 'Now a fancy model scores **92%** on data it has not seen. Is that impressive?', duration: 6000 },
    {
      caption: 'Only a little. The one-line rule already scored 90%, so the model added **2 points**. That rule is the **baseline**: the bar every model must beat.',
      checkpoint: {
        prompt: '"Nobody leaves" scores 90%. The model scores 92%. How much did the model add?',
        options: ['92 points', '2 points', 'Impossible to say'],
        answer: 1,
        explanation: 'The baseline gets 90% for free. The model is judged by its gain over that score.',
      },
      duration: 9000,
    },
    { caption: 'Standard baselines: always predict the **most common class** for classification, always predict the **average** for regression, or use the simple rule people already rely on.', duration: 9500 },
    { caption: 'The baseline is also a **sanity check**. A model that scores below it is almost always broken. And if you shuffle the labels and retrain, the score should fall to about the baseline; if it stays high, the answer is leaking into the inputs.', duration: 12000 },
    { caption: 'The interview line: a baseline is the score of the simplest rule, like predicting the majority class or the mean. Report every model as a **gain over it**: 92% means little if "nobody leaves" scores 90%.', duration: 10000 },
  ],
  Scene,
});
