'use client';
import { Box, Label, Meter, Place, SceneTitle, Sweep, Swimlane, Tree, defineChapter, useLessonClock, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   level-wise growth (XGBoost) info · leaf-wise growth (LightGBM) warning · symmetric trees (CatBoost) success
 *   the leaf being split next accent · overfitting danger
 * Numbers in leaves = error still left in that leaf (illustrative).
 */

const leaf = (id: string, err: number): TreeNode => ({ id, label: String(err) });
const split = (id: string, children: TreeNode[]): TreeNode => ({ id, label: '?', children });

// level-wise: every node at a depth splits before going deeper (3 splits, 4 leaves, total error 13)
const LEVEL: TreeNode[] = [
  leaf('r', 20),
  split('r', [leaf('a', 6), leaf('b', 9)]),
  split('r', [split('a', [leaf('a1', 4), leaf('a2', 1)]), split('b', [leaf('b1', 1), leaf('b2', 7)])]),
];
// leaf-wise: always split the leaf with the most error left (3 splits, 4 leaves, total error 10)
const LEAF: TreeNode[] = [
  leaf('r', 20),
  split('r', [leaf('a', 6), leaf('b', 9)]),
  split('r', [leaf('a', 6), split('b', [leaf('b1', 1), leaf('b2', 7)])]),
  split('r', [leaf('a', 6), split('b', [leaf('b1', 1), split('b2', [leaf('c1', 1), leaf('c2', 2)])])]),
];
const NEXT_LEVEL = [['r'], ['a', 'b'], []];
const NEXT_LEAF = [['r'], ['b'], ['b2'], []];
const SYM: TreeNode = { id: 's', label: 'Q1', children: [{ id: 's1', label: 'Q2', children: [{ id: 's11', label: '' }, { id: 's12', label: '' }] }, { id: 's2', label: 'Q2', children: [{ id: 's21', label: '' }, { id: 's22', label: '' }] }] };

const DIALS = [
  { name: 'n_estimators', what: 'number of trees', v: 0.6, fix: 0.85, effect: 'more fits more; stop early' },
  { name: 'learning_rate', what: 'share of each tree added', v: 0.5, fix: 0.2, effect: 'lower: more trees, generalises better' },
  { name: 'max_depth / num_leaves', what: 'size of each tree', v: 0.8, fix: 0.4, effect: 'higher: more complex, overfits' },
  { name: 'subsample / colsample', what: 'random rows / columns per tree', v: 1, fix: 0.7, effect: 'lower: less overfitting' },
  { name: 'min leaf size, reg_lambda', what: 'regularization', v: 0.15, fix: 0.6, effect: 'higher: simpler trees' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s >= 2 && s <= 3;
  const dials = s >= 5 && s <= 7;
  const fixed = s >= 7;
  return (
    <>
      <SceneTitle sub="fast gradient-boosted trees for tabular data">XGBoost, LightGBM, CatBoost</SceneTitle>

      {/* step 0-1: what they are, why they win */}
      <Place show={s <= 1}>
        <Box x={500} y={230} w={760} h={70} label="gradient-boosted trees" sub="small trees added one by one, each fixing the remaining error" labelSize="md" tone="ink" fill="surface" />
        <Box x={250} y={350} w={220} h={60} label="XGBoost" labelSize="sm" tone="info" fill="soft" delay={0.3} />
        <Box x={500} y={350} w={220} h={60} label="LightGBM" labelSize="sm" tone="warning" fill="soft" delay={0.45} />
        <Box x={750} y={350} w={220} h={60} label="CatBoost" labelSize="sm" tone="success" fill="soft" delay={0.6} />
      </Place>
      <Place show={s === 1} delay={0.3}>
        <Label x={130} y={460} anchor="start" size="sm">✓ no feature scaling: a split just compares with a threshold</Label>
        <Label x={130} y={510} anchor="start" size="sm">✓ numbers and categories mix freely</Label>
        <Label x={130} y={560} anchor="start" size="sm">✓ missing values follow a learned branch</Label>
        <Label x={130} y={610} anchor="start" size="sm">✓ paths of splits capture interactions</Label>
        <Label x={130} y={660} anchor="start" size="sm">✓ regularization and sampling built in</Label>
      </Place>

      {/* step 2-3: level-wise vs leaf-wise */}
      <Swimlane x={40} y={140} w={450} h={560} title="level-wise" sub="XGBoost default" tone="info" show={lanes} active={s === 2} dim={s === 3} />
      <Swimlane x={510} y={140} w={450} h={560} title="leaf-wise" sub="LightGBM" tone="warning" show={lanes} active={s === 3} />
      <Sweep values={s === 2 ? [0, 1, 2] : [2]} duration={3} delay={0.4} show={lanes}>
        {(v) => {
          const k = Math.round(v);
          return <Tree root={LEVEL[k]!} x={265} y={290} levelGap={110} nodeGap={22} nodeR={30} highlight={s === 2 ? NEXT_LEVEL[k] : []} tone="info" />;
        }}
      </Sweep>
      <Sweep values={s === 3 ? [0, 1, 2, 3] : [0]} duration={4} delay={0.4} show={s === 3}>
        {(v) => {
          const k = Math.round(v);
          return <Tree root={LEAF[k]!} x={735} y={290} levelGap={100} nodeGap={22} nodeR={30} highlight={NEXT_LEAF[k]} tone="warning" />;
        }}
      </Sweep>
      <Label x={265} y={650} size="sm" mono tone="info" show={lanes} delay={s === 2 ? 3.4 : 0}>4 leaves · error left 13</Label>
      <Label x={735} y={650} size="sm" mono tone="warning" show={s === 3} delay={4.4}>4 leaves · error left 10</Label>

      {/* step 4: CatBoost symmetric trees */}
      <Place show={s === 4}>
        <Tree root={SYM} x={300} y={260} levelGap={120} nodeGap={30} nodeR={32} tone="success" />
        <Label x={600} y={215} anchor="start" size="md" tone="success" weight={650}>CatBoost</Label>
        <Label x={600} y={310} anchor="start" size="sm" wrap={360}>Symmetric trees: the same question at every node of a level.</Label>
        <Label x={600} y={410} anchor="start" size="sm" wrap={360}>Categorical columns are encoded for you.</Label>
        <Label x={500} y={600} size="sm" tone="muted" wrap={800}>Same core algorithm in all three; the defaults and engineering differ.</Label>
      </Place>

      {/* step 5-7: the dial panel */}
      {DIALS.map((d, i) => (
        <Place key={d.name} show={dials} delay={0.1 * i}>
          <Label x={60} y={215 + i * 95} anchor="start" size="sm" mono weight={650}>{d.name}</Label>
          <Label x={60} y={250 + i * 95} anchor="start" size="xs" tone="muted">{d.what}</Label>
          <Meter x={480} y={232 + i * 95} w={200} value={fixed ? d.fix : d.v} tone={fixed && i >= 1 ? 'accent' : 'success'} delay={fixed ? 0.3 + 0.15 * i : 0} />
          <Label x={710} y={240 + i * 95} anchor="start" size="xs" tone="muted" wrap={260}>{d.effect}</Label>
        </Place>
      ))}
      <Box x={500} y={700} w={600} h={56} label="train 0.99 · validation 0.81: overfitting" labelSize="sm" mono tone="danger" fill="soft" show={s === 6} />
      <Box x={500} y={700} w={760} h={56} label="small learning rate + early stopping, then smaller trees" labelSize="sm" tone="accent" fill="soft" show={s === 7} delay={1} />
      <Label x={500} y={400} size="sm" wrap={760} show={s === 8}>
        Splits need no scaling, handle missing values and capture interactions. Tune with early stopping.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'How the trees grow, which dials to turn',
  steps: [
    { caption: '**XGBoost**, **LightGBM** and **CatBoost** are three fast libraries for the same algorithm: gradient-boosted decision trees, small trees added one at a time, each fixing what is still wrong.', duration: 9500 },
    { caption: 'On **tabular data**, rows and columns like a spreadsheet, they are usually the strongest models. Splits need no scaling, mix numbers and categories, route missing values and capture interactions.', duration: 10500 },
    { caption: '**Level-wise** growth, XGBoost\'s default: split every node at one depth before going deeper. After three splits the tree is balanced, with 13 units of error left.', duration: 9500 },
    { caption: '**Leaf-wise** growth, LightGBM: always split the single leaf with the most error left. Same three splits, lower error, 10; but the tree gets deep and lopsided, which can overfit small datasets.', duration: 11000 },
    { caption: 'CatBoost grows **symmetric** trees, asking the same question at every node of a level, and encodes categorical columns itself. The core idea is the same in all three.', duration: 9000 },
    { caption: 'The dials have similar names everywhere: the number of trees, the learning rate, the size of each tree, random sampling of rows and columns, and regularization such as a minimum leaf size.', duration: 10000 },
    {
      caption: 'Your model scores 0.99 on training data and 0.81 on validation data.',
      duration: 5500,
    },
    { caption: 'The usual recipe: a **small learning rate** with many trees and **early stopping** on validation data, then smaller trees, more sampling and more regularization until the gap closes.', checkpoint: { prompt: 'Which change fights this overfitting?', options: ['Raise the learning rate', 'Make each tree smaller (lower max_depth or num_leaves)', 'Turn off row sampling'], answer: 1, explanation: 'Smaller trees are simpler, so each one fits less noise. A higher learning rate or no sampling would overfit even faster.', }, duration: 9500 },
    { caption: 'Interview answer: boosted trees win on tables because splits need no scaling, handle missing values and capture interactions. XGBoost grows level-wise, LightGBM leaf-wise, CatBoost symmetric trees. Tune learning rate with early stopping, then tree size.', duration: 10500 },
  ],
  Scene,
});
