'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const BIN_Y = 230;
const BINS = [
  { x: 190, label: 'training', sub: '60%: learn', tone: 'info' as const },
  { x: 500, label: 'validation', sub: '20%: choose', tone: 'accent' as const },
  { x: 810, label: 'test', sub: '20%: final check', tone: 'warning' as const },
];
const CANDS = [
  { x: 270, depth: 2, val: 78 },
  { x: 500, depth: 5, val: 85 },
  { x: 730, depth: 10, val: 80 },
];
const CAND_Y = 430;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const opened = s >= 4 && s !== 5;
  return (
    <>
      <SceneTitle sub="learn, choose, then check once">Training, validation and test sets</SceneTitle>

      {BINS.map((b, i) => (
        <Box
          key={b.label}
          x={b.x}
          y={BIN_Y}
          w={260}
          h={96}
          label={b.label}
          sub={i === 2 ? (s === 5 ? 'peeked at every time' : opened ? '20%: opened once' : '20%: locked') : b.sub}
          tone={i === 2 && s === 5 ? 'danger' : b.tone}
          fill="soft"
          dashed={i === 2 && !opened && s !== 5}
          glow={(i === 1 && s === 2) || (i === 2 && s === 4)}
        />
      ))}

      {/* candidates */}
      {CANDS.map((m) => {
        const win = m.depth === 5 && s >= 3;
        return (
          <Box key={m.depth} x={m.x} y={CAND_Y} w={180} h={70} label={`depth ${m.depth}`} labelSize="sm" mono tone={win ? 'success' : 'ink'} glow={win && s === 3} show={s >= 1} delay={m.depth === 5 ? 0.1 : m.depth === 10 ? 0.2 : 0} />
        );
      })}
      <Arrow from={[190, 280]} to={[245, 392]} tone="info" show={s === 1} />
      <Arrow from={[190, 280]} to={[470, 392]} tone="info" show={s === 1} />
      <Arrow from={[190, 280]} to={[700, 392]} tone="info" show={s === 1} />
      <Label x={500} y={540} size="sm" tone="info" show={s === 1} wrap={900}>
        three candidate trees, each learned from the training set
      </Label>

      {CANDS.map((m) => (
        <Label key={m.depth} x={m.x} y={CAND_Y + 70} size="sm" mono weight={650} tone={s >= 3 && m.depth === 5 ? 'success' : 'accent'} show={s >= 2}>
          {`val ${m.val}%`}
        </Label>
      ))}
      <Label x={500} y={580} size="sm" tone="success" weight={600} show={s === 3}>
        pick depth 5: the best validation score
      </Label>

      {/* the single test check */}
      <Arrow from={[540, CAND_Y - 38]} to={[770, BIN_Y + 52]} tone="warning" show={s === 4} label="once" labelSize="xs" />
      <Label x={810} y={BIN_Y - 75} size="md" mono weight={700} tone="warning" show={s >= 4 && s !== 5}>
        test 83%
      </Label>
      <Label x={500} y={600} size="sm" tone="faint" wrap={900} show={s === 4}>
        a touch below 85%: picking the best of three favoured a lucky score
      </Label>

      <Label x={500} y={610} size="sm" tone="danger" weight={600} wrap={820} show={s === 5}>
        choose by test score and it becomes a second validation set: the final number is optimistic
      </Label>

      <Label x={500} y={690} size="sm" tone="accent" weight={650} wrap={900} show={s === 6}>
        training learns · validation chooses · test checks once
      </Label>
      <Label x={500} y={720} size="xs" tone="faint" show={s >= 2 && s <= 4}>
        scores are illustrative
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Three bins, three jobs',
  steps: [
    { caption: 'Split the data into **three** bins. Training (60%) is for learning. **Validation** (20%) is for choosing. **Test** (20%) stays locked until every choice is made.', duration: 9000 },
    { caption: 'We must choose a setting: how many questions deep a decision tree may go. Settings you choose, rather than ones the model learns, are **hyperparameters**. Three candidates train on the training set.', duration: 10000 },
    { caption: 'Each candidate is scored on the **validation** set, data none of them trained on: 78%, 85% and 80%.', duration: 7000 },
    { caption: 'Depth 5 wins on validation, so we pick it. The validation set has done its job: **choosing**.', duration: 6500 },
    {
      caption: 'Only now unlock the test set, **once**: 83%. That is the number to report. It is often a little below the best validation score, because picking the best of several also picks some luck.',
      checkpoint: {
        prompt: 'Depth 5 scored 85% on validation. Why not just report 85%?',
        options: ['85% is fine to report', 'It was used to pick the winner, so it is slightly optimistic'],
        answer: 1,
        explanation: 'The winner of a comparison is partly the luckiest. A set that played no part in choosing gives the fair estimate.',
      },
      duration: 11000,
    },
    { caption: 'The mistake to avoid: checking the test set after every change and keeping what scores best. Then the test set is just a second validation set, and the final number flatters the model.', duration: 10000 },
    { caption: 'The interview line: the **training** set fits the model, the **validation** set compares choices like model type and hyperparameters, and the **test** set is scored once at the end for an honest estimate.', duration: 10000 },
  ],
  Scene,
});
