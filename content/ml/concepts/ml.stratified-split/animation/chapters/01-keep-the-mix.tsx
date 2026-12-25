'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const FRAUD = new Set([7, 23, 48, 66, 91]);
// A random 20-row test set that happens to contain no fraud (this happens about 1 time in 3).
const RANDOM_TEST = [1, 9, 17, 20, 26, 31, 32, 35, 50, 53, 63, 70, 73, 74, 78, 79, 81, 84, 85, 96];
// Stratified: 1 of the 5 fraud rows plus 19 of the 95 normal rows.
const STRAT_TEST = [91, 1, 3, 5, 9, 21, 36, 40, 52, 53, 57, 63, 77, 79, 80, 89, 96, 97, 98, 99];
const ROWS = Array.from({ length: 100 }, (_, i) => i);
const C = 36;
const GX = 90;
const GY = 200;
const TX = 650;

function layout(test: readonly number[] | null) {
  const pos = new Map<number, [number, number]>();
  if (!test) {
    ROWS.forEach((id) => pos.set(id, [GX + (id % 10) * C, GY + Math.floor(id / 10) * C]));
    return pos;
  }
  const t = new Set(test);
  let a = 0;
  let b = 0;
  for (const id of ROWS) {
    if (t.has(id)) {
      pos.set(id, [TX + (b % 5) * C, GY + Math.floor(b / 5) * C]);
      b++;
    } else {
      pos.set(id, [GX + (a % 10) * C, GY + Math.floor(a / 10) * C]);
      a++;
    }
  }
  return pos;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const test = s === 1 || s === 2 ? RANDOM_TEST : s >= 3 ? STRAT_TEST : null;
  const pos = layout(test);
  const strat = s >= 3;
  return (
    <>
      <SceneTitle sub="split each class separately">Stratified splitting</SceneTitle>

      {ROWS.map((id) => {
        const [x, y] = pos.get(id)!;
        const fraud = FRAUD.has(id);
        return <Box key={id} x={x + C / 2} y={y + C / 2} w={26} h={26} radius={13} fill={fraud ? 'solid' : 'soft'} tone={fraud ? 'danger' : 'muted'} glow={fraud && s === 3} />;
      })}

      <Label x={GX} y={GY + 10 * C + 40} anchor="start" size="sm" tone="muted" show={s === 0}>
        100 transactions · 5 fraud (5%)
      </Label>

      {/* pile captions */}
      <Label x={GX} y={GY - 28} anchor="start" size="sm" weight={650} tone="info" show={test !== null}>
        {strat ? 'training: 80 rows, 4 fraud (5%)' : 'training: 80 rows, all 5 fraud'}
      </Label>
      <Label x={TX} y={GY - 28} anchor="start" size="sm" weight={650} tone={strat ? 'success' : 'danger'} show={test !== null}>
        {strat ? 'test: 20, 1 fraud (5%)' : 'test: 20, 0 fraud'}
      </Label>
      <Box x={TX + (5 * C) / 2} y={GY + 2 * C} w={5 * C + 20} h={4 * C + 20} dashed fill="none" tone={strat ? 'success' : 'danger'} show={test !== null} />

      <Label x={TX + 90} y={GY + 4 * C + 60} size="sm" tone="danger" wrap={330} show={s === 1}>
        no fraud to test on: catching fraud cannot be measured
      </Label>
      <Label x={TX + 90} y={GY + 4 * C + 60} size="sm" tone="danger" weight={650} wrap={330} show={s === 2}>
        a random split does this about 1 time in 3
      </Label>
      <Label x={TX + 90} y={GY + 4 * C + 60} size="sm" tone="success" wrap={330} show={s === 3}>
        fraud split 4 : 1, normal split 76 : 19
      </Label>
      <Label x={500} y={GY + 10 * C - 30 + 100} size="sm" tone="accent" weight={600} wrap={880} show={s === 4}>
        stratify for rare classes, and in cross-validation folds
      </Label>
      <Label x={500} y={GY + 10 * C - 30 + 100} size="sm" tone="accent" weight={650} wrap={880} show={s === 5}>
        same class mix in every part, like the real data
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Keep the mix in every part',
  steps: [
    { caption: '100 card transactions. Only **5** are fraud: a rare class, 5% of the rows. We want 20 rows (20%) as a test set.', duration: 7500 },
    { caption: 'A plain **random** split ignores the labels. This time the 20 test rows contain **no fraud at all**. A test set with no fraud cannot tell us how much fraud the model catches.', duration: 9500 },
    { caption: 'Bad luck? Not rare: drawing 20 of these 100 rows at random misses all 5 fraud rows about **1 time in 3**. Even when one or two land in the test set, the scores swing from split to split.', duration: 10500 },
    {
      caption: 'A **stratified** split uses the labels: it splits each class on its own. The 5 fraud rows go 4 to training and 1 to test; the 95 normal rows go 76 and 19. Both sets are 5% fraud, like the whole.',
      checkpoint: {
        prompt: 'With a stratified 80/20 split of these 100 rows (5 fraud), how many fraud rows land in the test set?',
        options: ['0', '1', '5'],
        answer: 1,
        explanation: '20% of each class goes to test: 20% of 5 fraud rows is 1, and 20% of 95 normal rows is 19.',
      },
      duration: 11500,
    },
    { caption: 'Stratify for any classification problem with a rare class; it costs nothing when classes are balanced. The same idea keeps the class mix in every **fold** of cross-validation.', duration: 9000 },
    { caption: 'The interview line: a **stratified split** keeps class proportions the same in every part by splitting each class separately. With rare classes, a random split can leave the test set with no positives, and the evaluation means nothing.', duration: 11000 },
  ],
  Scene,
});
