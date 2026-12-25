'use client';
import { Box, Label, Place, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   rows and labels ink · fold A info · fold B warning
 *   naive (all-rows) encoding danger where it copies the label · out-of-fold encoding success
 *   smoothing accent
 */

// Eight illustrative training rows: fold, city, bought (1 = yes).
const ROWS: [string, string, number][] = [
  ['A', 'Paris', 1], ['A', 'Paris', 0], ['A', 'Lima', 1], ['A', 'Rome', 1],
  ['B', 'Paris', 1], ['B', 'Paris', 0], ['B', 'Lima', 1], ['B', 'Oslo', 0],
];
// all-rows city mean; out-of-fold = mean from the OTHER fold (missing city -> other fold's overall rate)
const NAIVE: Record<string, number> = { Paris: 0.5, Lima: 1, Rome: 1, Oslo: 0 };
const OOF = [0.5, 0.5, 1, 0.5, 0.5, 0.5, 1, 0.75];
const RARE = [3, 7];

type Col = { name: string; w: number };
const COLS: Record<number, Col[]> = {
  0: [{ name: 'city', w: 140 }, { name: 'bought', w: 120 }],
  1: [{ name: 'city', w: 140 }, { name: 'bought', w: 120 }, { name: 'enc_all_rows', w: 210 }],
  3: [{ name: 'fold', w: 90 }, { name: 'city', w: 140 }, { name: 'bought', w: 120 }, { name: 'enc_all_rows', w: 210 }],
  4: [{ name: 'fold', w: 90 }, { name: 'city', w: 140 }, { name: 'bought', w: 120 }, { name: 'enc_all_rows', w: 210 }, { name: 'out_of_fold', w: 190 }],
};
const cell = (name: string, i: number): string | number => {
  const [fold, city, y] = ROWS[i]!;
  if (name === 'fold') return fold;
  if (name === 'city') return city;
  if (name === 'bought') return y;
  if (name === 'enc_all_rows') return NAIVE[city]!.toFixed(2);
  return OOF[i]!.toFixed(2);
};

const TY = 150;
const RH = 44;
const rowY = (i: number) => TY + RH * (i + 1.5);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const key = s >= 4 ? 4 : s === 2 ? 1 : s;
  const cols = COLS[key]!;
  const W = cols.reduce((a, b) => a + b.w, 0);
  const TX = 500 - W / 2;
  const colX = (name: string) => {
    const i = cols.findIndex((x) => x.name === name);
    if (i < 0) return 500;
    return TX + cols.slice(0, i).reduce((a, b) => a + b.w, 0) + cols[i]!.w / 2;
  };
  const table = s <= 4 || s === 6;
  const encIdx = cols.findIndex((x) => x.name === 'enc_all_rows');
  const oofIdx = cols.findIndex((x) => x.name === 'out_of_fold');
  const foldTone = (i: number) => (ROWS[i]![0] === 'A' ? 'info' : 'warning') as 'info' | 'warning';

  const highlightRows: Record<number, 'danger' | 'info' | 'warning'> = {};
  if (s === 2) RARE.forEach((i) => (highlightRows[i] = 'danger'));
  if (s === 3) ROWS.forEach((_, i) => (highlightRows[i] = foldTone(i)));
  const highlightCols: Record<number, 'danger' | 'success'> = {};
  if (encIdx >= 0 && s === 2) highlightCols[encIdx] = 'danger';
  if (s === 1) [0, 1, 4, 5].forEach((i) => (highlightRows[i] = 'info'));
  if (oofIdx >= 0) highlightCols[oofIdx] = 'success';

  return (
    <>
      <SceneTitle sub="replace a category by its average label">Target encoding</SceneTitle>

      <Place show={table}>
        <Table
          key={key}
          columns={cols.map((x) => x.name)}
          rows={ROWS.map((_, i) => cols.map((x) => cell(x.name, i)))}
          x={TX}
          y={TY}
          colW={cols.map((x) => x.w)}
          rowH={RH}
          highlightRows={highlightRows}
          highlightCols={highlightCols}
        />
      </Place>

      {/* step 0: the problem */}
      <Box x={500} y={620} w={820} h={84} label="city has 5,000 values: one-hot = 5,000 columns" sub="target encoding: one column, the average label per city" labelSize="sm" tone="ink" fill="surface" show={s === 0} delay={0.4} />

      {/* step 1: Paris labels flow into one average */}
      {s === 1 && [0, 1, 4, 5].map((i, k) => (
        <Travel key={`p${i}`} path={[[colX('bought'), rowY(i)], [colX('bought'), 610]]} label={String(ROWS[i]![2])} tone="muted" w={44} delay={0.4 + k * 0.25} duration={1.2} absorb />
      ))}
      <Label x={500} y={660} size="sm" mono tone="info" show={s === 1} delay={1.9}>
        Paris: (1 + 0 + 1 + 0) / 4 = 0.50
      </Label>

      {/* step 2: the leak */}
      <Label x={500} y={595} size="sm" tone="danger" weight={650} show={s === 2} delay={0.4}>
        Rome and Oslo: one row each, so the encoding IS their own label.
      </Label>
      <Label x={500} y={650} size="sm" tone="muted" show={s === 2} delay={1}>
        The model learns &quot;1.00 = bought&quot;: great scores, then worse on new data.
      </Label>

      {/* step 3: folds */}
      <Label x={500} y={600} size="sm" tone="ink" wrap={860} show={s === 3} delay={0.3}>
        Split the training rows into folds: A and B.
      </Label>

      {/* step 4: out-of-fold */}
      {s === 4 && (
        <Travel key="rome" path={[[colX('fold'), rowY(6)], [colX('fold') - 70, rowY(6)], [colX('fold') - 70, rowY(3)], [colX('out_of_fold'), rowY(3)]]} label="B's rate" tone="warning" w={110} delay={0.6} duration={2} absorb />
      )}
      <Label x={500} y={600} size="sm" tone="success" weight={650} wrap={860} show={s === 4} delay={2.4}>
        Rome (fold A) gets 0.50, the buying rate in fold B. No row sees its own label.
      </Label>

      {/* step 5: smoothing */}
      <Place show={s === 5}>
        <Box x={500} y={260} w={820} h={100} label="encoding = (n × city mean + m × overall mean) / (n + m)" sub="n = rows for this city, m = how strongly to pull toward the overall mean" labelSize="sm" tone="accent" fill="soft" />
        <Label x={500} y={390} size="sm" mono delay={0.5}>Rome: n = 1, m = 2, overall 0.625</Label>
        <Label x={500} y={440} size="md" mono weight={650} tone="accent" delay={1}>(1 × 1.00 + 2 × 0.625) / 3 = 0.75</Label>
        <Label x={500} y={520} size="sm" tone="muted" wrap={820} delay={1.6}>
          big cities keep their own average; rare ones are pulled toward the overall rate
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Average without peeking',
  steps: [
    { caption: 'A `city` column can have thousands of values; one-hot would make thousands of columns. **Target encoding** uses one: replace each city with the **average label** (the target) for that city.', duration: 10000 },
    { caption: 'Paris customers bought in 2 of 4 rows, so every Paris row gets 0.50. Lima gets 1.00, Rome 1.00, Oslo 0.00. One compact, meaningful number per row.', duration: 9000 },
    { caption: 'Look at Rome and Oslo: one row each. Their encoding **is** their own label. The feature contains the answer, so the model learns to copy it and scores look excellent. On new customers it does worse. This is **leakage**.', duration: 12000 },
    { caption: 'The fix: **out-of-fold** encoding. Split the training rows into folds, here A and B. Each row will be encoded using only the **other** fold.', duration: 8500 },
    {
      caption: 'Fold A rows use averages from fold B, and the other way round. Rome is not in fold B, so it gets B\'s overall buying rate, **0.50**, not its own label. No row ever sees its own answer.',
      checkpoint: {
        prompt: 'Rome (fold A) is encoded using fold B only, and fold B has no Rome rows. What does it get?',
        options: ['1.00, its own label', 'Fold B\'s overall buying rate, 0.50', '0.00'],
        answer: 1,
        explanation: 'Out-of-fold means the row\'s own label is never used. A city missing from the other fold falls back to that fold\'s overall average.',
      },
      duration: 11500,
    },
    { caption: 'Second fix: **smoothing**. Blend each city\'s average with the overall average, weighted by row count. Rome\'s single row gives 0.75 instead of 1.00. Big cities barely move; rare ones are pulled toward the overall rate.', duration: 12000 },
    { caption: 'Interview answer: target encoding replaces a category with its average label. Naively, each row\'s label leaks into its own feature, worst for rare categories. Compute it out-of-fold, smooth rare categories, and fit it on training data only.', duration: 11500 },
  ],
  Scene,
});
