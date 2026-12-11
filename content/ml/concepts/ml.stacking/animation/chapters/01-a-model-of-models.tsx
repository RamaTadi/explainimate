'use client';
import { Fragment } from 'react';
import { Arrow, Box, Label, SceneTitle, Table, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   base models info · meta-model accent · leaked / overconfident predictions danger
 *   honest out-of-fold predictions success · held-out slice (blending) warning
 * All predictions and weights are illustrative. One table row stands for one fold of rows.
 */

const BASES = ['logistic regression', 'random forest', 'gradient boosting'];
const BY = [260, 400, 540];
const BX = 220;
const META: [number, number] = [620, 400];
const LABELS = [1, 0, 1, 0, 0];
// predictions made on rows the base models were TRAINED on (in-sample): the forest memorised them
const IN_SAMPLE = [
  [0.71, 0.99, 0.83],
  [0.32, 0.01, 0.18],
  [0.64, 0.98, 0.77],
  [0.28, 0.02, 0.22],
  [0.35, 0.03, 0.15],
];
// out-of-fold: each fold predicted by models trained on the other four folds
const OOF = [
  [0.68, 0.74, 0.79],
  [0.35, 0.3, 0.24],
  [0.6, 0.55, 0.69],
  [0.3, 0.38, 0.33],
  [0.41, 0.47, 0.4],
];
const rows = (m: number[][]) => m.map((r, i) => [`fold ${i + 1}`, ...r.map((v) => v.toFixed(2)), String(LABELS[i])]);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const diagram = s <= 1 || s === 5;
  const table = s >= 2 && s <= 4;
  const oof = s >= 3;

  return (
    <>
      <SceneTitle sub="a meta-model learns how to combine base models">Stacking</SceneTitle>

      {/* diagram: base models feed the meta-model */}
      {BASES.map((name, i) => (
        <Fragment key={name}>
          <Box x={BX} y={BY[i]!} w={260} h={84} fill="soft" tone="info" label={name} labelSize="sm" sub={s === 5 ? 'retrained on all data' : undefined} show={diagram} delay={i * 0.12} />
          <Arrow from={[BX + 130, BY[i]!]} to={[META[0] - 110, META[1]]} tone="muted" show={diagram && s >= 1} />
          <Travel key={`p${s}-${i}`} path={[[BX + 130, BY[i]!], [META[0] - 110, META[1]]]} label={['0.62', '0.71', '0.77'][i]} tone="info" duration={1} delay={s === 5 ? 1 + i * 0.2 : 0.4 + i * 0.2} absorb show={s === 1 || s === 5} />
        </Fragment>
      ))}
      <Box x={META[0]} y={META[1]} w={220} h={110} fill="soft" tone="accent" label="meta-model" labelSize="sm" sub={s >= 5 ? 'learned weights' : 'learns whom to trust'} show={diagram && s >= 1} glow={s === 1} />
      <Travel key={`out${s}`} path={[[META[0] + 110, META[1]], [900, META[1]]]} label="0.74" tone="accent" duration={0.8} delay={s === 5 ? 2.2 : 1.6} show={s === 1 || s === 5} />
      <Label x={900} y={META[1] + 50} size="xs" tone="accent" show={s === 1 || s === 5} delay={s === 5 ? 2.6 : 2}>
        final prediction
      </Label>
      <Travel key="newrow" path={[[40, 150], [BX - 130, 150], [BX - 130, BY[1]!]]} label="new row" tone="warning" duration={0.9} delay={0.1} absorb show={s === 5} />
      <Label x={BX} y={660} size="sm" tone="muted" wrap={420} show={s === 0} delay={0.5}>
        three different models, wrong in different places
      </Label>

      {/* the prediction table */}
      <Table
        x={50}
        y={190}
        columns={['', 'logistic', 'forest', 'boosting', 'label']}
        colW={[120, 140, 140, 150, 100]}
        rowH={58}
        rows={oof ? rows(OOF) : rows(IN_SAMPLE)}
        rowKeys={LABELS.map((_, i) => `${oof ? 'oof' : 'in'}-${i}`)}
        highlightCols={s === 2 ? { 2: 'danger' } : s >= 3 ? { 1: 'success', 2: 'success', 3: 'success' } : {}}
        highlightRows={s === 3 ? { 0: 'accent' } : {}}
        stagger={oof ? 0.35 : 0.05}
        show={table}
      />
      <Label x={375} y={590} size="sm" tone="danger" wrap={640} show={s === 2} delay={0.4}>
        predicted on rows they trained on: the forest looks perfect
      </Label>
      <Label x={375} y={590} size="sm" tone="success" wrap={640} show={s === 3} delay={0.4}>
        each fold predicted by models trained on the other 4 folds
      </Label>
      <Box x={870} y={400} w={220} h={110} fill="soft" tone={s === 2 ? 'danger' : 'accent'} label="meta-model" labelSize="sm" show={table} />
      <Label x={870} y={500} size="xs" tone={s === 2 ? 'danger' : 'accent'} wrap={230} show={s === 2 || s === 4} delay={s === 4 ? 1.6 : 0.6}>
        {s === 2 ? 'learns: trust the forest 100%' : 'learns: boosting .5 · forest .3 · logistic .2'}
      </Label>
      {[0, 1, 2].map((k) => (
        <Travel key={`col${s}-${k}`} path={[[260 + k * 145, 470], [260 + k * 145, 520], [740, 520], [740, 420], [760, 420]]} tone="success" w={18} h={18} duration={1.2} delay={0.3 + k * 0.3} absorb show={s === 4} />
      ))}

      {/* blending */}
      <Box x={380} y={330} w={560} h={80} fill="soft" tone="info" label="80%: train the base models" labelSize="sm" show={s === 6} />
      <Box x={810} y={330} w={260} h={80} fill="soft" tone="warning" label="20% held out" labelSize="sm" show={s === 6} delay={0.3} />
      <Arrow from={[810, 375]} to={[810, 470]} tone="warning" show={s === 6} delay={0.6} />
      <Box x={810} y={520} w={300} h={90} fill="soft" tone="accent" label="meta-model trains on" sub="base predictions for the 20%" labelSize="sm" show={s === 6} delay={0.8} />
      <Label x={380} y={520} size="sm" tone="muted" wrap={480} show={s === 6} delay={1}>
        simpler than folds, but the meta-model learns from less data
      </Label>

      <Box x={500} y={380} w={820} h={200} fill="soft" tone="accent" show={final} />
      <Label x={500} y={335} size="md" wrap={760} show={final}>
        A meta-model learns to combine base models
      </Label>
      <Label x={500} y={420} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Train it only on out-of-fold predictions, or it trusts whoever memorised the data.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'A model that combines models',
  steps: [
    { caption: 'Three different **base models**: logistic regression, a random forest and gradient boosting. Each is wrong in different places, so combining them should help. But how much should each one count?', duration: 9500 },
    { caption: '**Stacking** lets a model decide. Each base model’s prediction becomes an input column for a second model, the **meta-model**, which learns how much to trust each one and outputs the final prediction.', duration: 10500 },
    { caption: 'The trap: build those columns by predicting the **same rows** the base models trained on. The forest nearly memorised them, so it scores 0.99 on every fraud row. The meta-model learns to trust the forest completely, and on new data it falls apart.', duration: 13000 },
    {
      caption: 'The fix is **out-of-fold** predictions. For each fold, train the base models on the other four folds and predict this one. Every row’s prediction now comes from models that **never saw it**: less confident, but honest.',
      checkpoint: {
        prompt: 'Which predictions should the meta-model be trained on?',
        options: ['Base predictions on the rows the base models trained on', 'Base predictions on rows the base models never saw', 'The labels themselves'],
        answer: 1,
        explanation: 'Only predictions on unseen rows look like the predictions the base models will make in production; in-sample predictions are overconfident and leak the labels.',
      },
      duration: 13000,
    },
    { caption: 'The meta-model trains on these honest columns and learns sensible weights, for example boosting counts most, the forest less, logistic regression least (illustrative).', duration: 9500 },
    { caption: 'To predict a new row, retrain each base model on **all** the training data. Each predicts the row, and the meta-model combines their three predictions into one.', duration: 10000 },
    { caption: '**Blending** is the shortcut: hold out one slice, say 20%. Base models train on the rest; the meta-model trains on their predictions for the held-out slice. Simpler, but the meta-model sees less data.', duration: 10500 },
    { caption: 'Interview answer: stacking trains a meta-model on base models’ predictions to learn how to combine them. Use out-of-fold predictions so it never learns from models that saw the row; blending uses one held-out set instead. Gains are usually small, the cost is many models to serve.', duration: 12500 },
  ],
  Scene,
});
