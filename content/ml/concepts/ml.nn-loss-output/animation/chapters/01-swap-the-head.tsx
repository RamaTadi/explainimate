'use client';
import { Arrow, Box, Label, Place, SceneTitle, Swimlane, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the shared network body and raw scores (logits) ink
 *   regression info · binary accent · multi-class success · multi-label warning
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * Numbers checked in Python: (2 − 3.1)² = 1.21; sigmoid(2) = 0.88, −ln 0.88 = 0.13;
 * softmax[2, 1, 0.1] = [0.66, 0.24, 0.10], −ln 0.66 = 0.42; sigmoid[2, 1, −1] = [0.88, 0.73, 0.27],
 * labels [1, 1, 0] → mean binary loss 0.25.
 */

type Row = { id: string; title: string; tone: Tone; own: number; units: string; scores: string; act: string; actOut: string; loss: string; lossOut: string };
const ROWS: Row[] = [
  { id: 'reg', title: 'regression: a house price', tone: 'info', own: 1, units: '1 unit', scores: '2.0', act: 'none', actOut: '2.0', loss: 'squared error', lossOut: 'vs 3.1 → 1.21' },
  { id: 'bin', title: 'binary: spam or not', tone: 'accent', own: 2, units: '1 unit', scores: '2.0', act: 'sigmoid', actOut: 'P(spam) 0.88', loss: 'log loss', lossOut: 'spam → 0.13' },
  { id: 'mc', title: 'multi-class: exactly one of cat, dog, bird', tone: 'success', own: 3, units: '3 units', scores: '2.0 1.0 0.1', act: 'softmax', actOut: '0.66 0.24 0.10', loss: 'cross-entropy', lossOut: 'cat → 0.42' },
  { id: 'ml', title: 'multi-label: any of outdoor, dog, night', tone: 'warning', own: 4, units: '3 units', scores: '2.0 1.0 −1.0', act: 'sigmoid each', actOut: '0.88 0.73 0.27', loss: 'log loss each', lossOut: 'mean 0.25' },
];
const RY = (i: number) => 135 + i * 140;
const RH = 128;
const CX = [430, 640, 850];
const BODY_X = 140;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s === 5;
  return (
    <>
      <SceneTitle sub="the body stays the same; only the head changes with the task">Output layers and losses</SceneTitle>

      <Place opacity={card ? 0.25 : 1}>
        <Box x={BODY_X} y={415} w={170} h={540} tone="ink" fill="surface" label="network" sub="hidden layers" glow={s === 0} glowTone="ink" />
        <Label x={BODY_X} y={530} size="xs" tone="muted" wrap={150}>
          ends in raw scores (logits)
        </Label>
        {CX.map((x, k) => (
          <Label key={k} x={x} y={122} size="xs" tone="faint" show={s >= 1}>
            {['output units', 'activation', 'loss'][k]}
          </Label>
        ))}
        {ROWS.map((r, i) => {
          const y = RY(i);
          const shown = s >= r.own;
          const mine = s === r.own;
          const cy = y + 86;
          return (
            <g key={r.id}>
              <Swimlane x={250} y={y} w={720} h={RH} title={r.title} tone={r.tone} active={mine || s === 6} dim={!shown || (s >= 1 && s <= 4 && !mine)} />
              <Arrow from={[BODY_X + 85, cy]} to={[CX[0]! - 95, cy]} tone={mine ? 'ink' : 'faint'} dashed={!shown} draw={false} />
              {mine && <Travel path={[[BODY_X + 85, cy], [CX[0]! - 100, cy]]} delay={0.3} duration={0.7} tone="ink" w={22} h={22} absorb />}
              <Place show={shown} delay={mine ? 0.9 : 0}>
                <Box x={CX[0]!} y={cy} w={180} h={60} label={r.units} sub={r.scores} labelSize="sm" mono tone="ink" fill="surface" />
                <Arrow from={[CX[0]! + 92, cy]} to={[CX[1]! - 92, cy]} tone="muted" draw={false} />
              </Place>
              <Place show={shown} delay={mine ? 1.6 : 0}>
                <Box x={CX[1]!} y={cy} w={180} h={60} label={r.act} sub={r.actOut} labelSize="sm" tone={r.tone} fill="soft" />
                <Arrow from={[CX[1]! + 92, cy]} to={[CX[2]! - 92, cy]} tone="muted" draw={false} />
              </Place>
              <Place show={shown} delay={mine ? 2.3 : 0}>
                <Box x={CX[2]!} y={cy} w={180} h={60} label={r.loss} sub={r.lossOut} labelSize="sm" tone={r.tone} fill="surface" />
              </Place>
            </g>
          );
        })}
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={560} y={420} w={760} h={280} tone="ink" fill="surface" />
        <Label x={210} y={315} anchor="start" size="sm" tone="ink" weight={650}>
          Mismatched heads that fail quietly
        </Label>
        <Label x={210} y={370} anchor="start" size="sm" tone="info">
          sigmoid on a price: predictions stuck in 0 to 1
        </Label>
        <Label x={210} y={420} anchor="start" size="sm" tone="warning">
          softmax for multi-label: tags forced to compete
        </Label>
        <Label x={210} y={470} anchor="start" size="sm" tone="success">
          softmax twice: many losses expect raw scores
        </Label>
      </Place>
      <Label x={560} y={722} size="sm" tone="ink" wrap={820} show={s === 6}>
        match units, activation and loss to the question asked
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Swap the head, keep the body',
  steps: [
    { caption: 'The hidden layers of a network end in raw scores, called **logits**: any real numbers. To answer a question, the network needs a **head**: a number of output units, an output activation, and a matching loss. Only the head changes with the task.', duration: 11500 },
    { caption: '**Regression**, predicting a price: one unit and **no activation**, so it can output any number. The loss is **squared error**: predicting 2.0 against a true 3.1 costs (2.0 − 3.1)² = 1.21.', duration: 10500 },
    { caption: '**Binary**, spam or not: one unit and a **sigmoid**, which squashes the score into a probability. sigmoid(2.0) = 0.88. The loss is **log loss**: for a real spam message, −log 0.88 = 0.13.', duration: 10500 },
    {
      caption: '**Multi-class**, exactly one of three: three units and **softmax**, so the probabilities are positive and **sum to 1**: the classes compete. Scores 2.0, 1.0, 0.1 become 0.66, 0.24, 0.10. The loss is **cross-entropy**: −log 0.66 = 0.42 for a cat.',
      checkpoint: {
        prompt: 'An image is exactly one of cat, dog or bird. Which output activation should the three units use?',
        options: ['A sigmoid on each unit', 'Softmax across the three', 'No activation'],
        answer: 1,
        explanation: 'Exactly one class is true, so the probabilities should compete and sum to 1: softmax, trained with cross-entropy.',
      },
      duration: 12500,
    },
    { caption: '**Multi-label**, any number of tags can be true: three units with a **sigmoid each**, independent yes/no probabilities that need not sum to 1: 0.88, 0.73, 0.27. The loss is binary log loss per tag, averaged: 0.25 for labels yes, yes, no.', duration: 12500 },
    { caption: 'Mismatches train without errors but give wrong answers. A sigmoid on a price caps it between 0 and 1. Softmax for tags makes them compete. And many libraries’ cross-entropy expects raw scores, so applying softmax yourself first applies it twice.', duration: 12000 },
    { caption: 'Interview answer: regression, one linear output with MSE; binary, one sigmoid output with binary cross-entropy; multi-class, K outputs with softmax and cross-entropy; multi-label, K sigmoid outputs with binary cross-entropy each.', duration: 10500 },
  ],
  Scene,
});
