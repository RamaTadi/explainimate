'use client';
import { Arrow, Box, Label, Place, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   class "not spam" info · class "spam" warning · the discriminative boundary ink
 *   generative class clouds in their class tone (dashed rings) · the new point accent
 *   sampled (generated) points soft, in their class tone
 * Illustrative data. Computed in Python: logistic-regression boundary; per-class means and
 * spreads; for the new point the spam cloud is about 9 times more likely; P(spam) from the line is 0.54.
 */

type P = readonly [number, number];
const A: readonly P[] = [[3.03, 6.89], [4.1, 5.39], [2.73, 5.38], [3.51, 5.76], [3.67, 4.32], [4.41, 5.72], [3.61, 5.69], [2.66, 6.17], [3.74, 5.64], [2.86, 6.35]];
const B: readonly P[] = [[5.93, 1.99], [7.19, 2.66], [4.88, 2.55], [6.33, 2.25], [5.31, 3.23], [7.7, 3.01], [6.06, 3.51], [7.52, 2.96], [7.34, 4.03], [6.59, 2.55]];
const MA: P = [3.43, 5.73], SA: P = [0.56, 0.65];
const MB: P = [6.49, 2.87], SB: P = [0.91, 0.58];
const SAMPLES_A: readonly P[] = [[3.63, 5.89], [4.05, 4.9], [3.06, 5.19], [2.46, 5.81]];
const SAMPLES_B: readonly P[] = [[6.96, 2.45], [7.74, 3.35], [7.06, 3.11], [7.35, 2.11]];
const Q: P = [5.2, 4.4];
const LINE: readonly [P, P] = [[1.3, 1.01], [8.6, 7.52]];

const U = 60;
const sx = (x: number) => 60 + x * U;
const sy = (y: number) => 690 - y * U;
const PX = 680;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const card = s >= 5;
  const disc = s === 1 || s === 3;
  const gen = s >= 2 && s <= 4;

  const rings = (m: P, sd: P, tone: 'info' | 'warning') =>
    [1, 2].map((k) => <Box key={`${tone}${k}`} x={sx(m[0])} y={sy(m[1])} w={2 * k * sd[0] * U} h={2 * k * sd[1] * U} radius={1000} fill={k === 1 ? 'soft' : 'none'} tone={tone} dashed show={gen} delay={0.2 + k * 0.25} from="scale" />);

  return (
    <>
      <SceneTitle sub="learn the boundary, or learn each class">Generative vs discriminative</SceneTitle>

      <Place show={!card}>
        {rings(MA, SA, 'info')}
        {rings(MB, SB, 'warning')}

        <Arrow from={[sx(LINE[0][0]), sy(LINE[0][1])]} to={[sx(LINE[1][0]), sy(LINE[1][1])]} head="none" tone="ink" width="bold" show={s >= 1} draw delay={0.3} />
        <Place opacity={disc ? 1 : 0.25} show={s >= 1}>
          <Label x={sx(LINE[1][0]) - 16} y={sy(LINE[1][1]) - 4} anchor="end" size="sm" tone="ink" weight={650}>boundary</Label>
        </Place>

        {A.map(([x, y], i) => <Box key={`a${i}`} x={sx(x)} y={sy(y)} w={20} h={20} radius={10} fill="solid" tone="info" delay={i * 0.03} />)}
        {B.map(([x, y], i) => <Box key={`b${i}`} x={sx(x)} y={sy(y)} w={20} h={20} radius={10} fill="solid" tone="warning" delay={0.3 + i * 0.03} />)}

        {SAMPLES_A.map(([x, y], i) => <Box key={`sa${i}`} x={sx(x)} y={sy(y)} w={20} h={20} radius={10} fill="soft" tone="info" dashed show={s === 4} delay={0.6 + i * 0.25} from="scale" glow glowTone="info" />)}
        {SAMPLES_B.map(([x, y], i) => <Box key={`sb${i}`} x={sx(x)} y={sy(y)} w={20} h={20} radius={10} fill="soft" tone="warning" dashed show={s === 4} delay={0.7 + i * 0.25} from="scale" glow glowTone="warning" />)}

        <Box x={sx(Q[0])} y={sy(Q[1])} w={30} h={30} radius={15} fill="solid" tone="accent" label="?" labelSize="sm" show={s === 3} from="scale" glow />
        <Arrow from={[sx(Q[0]), sy(Q[1])]} to={[sx(MB[0]), sy(MB[1])]} tone="warning" dashed width="hair" trim={[18, 10]} show={s === 3} delay={1.2} />
        <Arrow from={[sx(Q[0]), sy(Q[1])]} to={[sx(MA[0]), sy(MA[1])]} tone="info" dashed width="hair" trim={[18, 10]} show={s === 3} delay={1.2} />

        <Box x={sx(1.5)} y={200} w={22} h={22} radius={11} fill="solid" tone="info" />
        <Label x={sx(1.5) + 22} y={200} anchor="start" size="sm">not spam</Label>
        <Box x={sx(4.6)} y={200} w={22} h={22} radius={11} fill="solid" tone="warning" />
        <Label x={sx(4.6) + 22} y={200} anchor="start" size="sm">spam</Label>

        {/* right panel */}
        <Label x={PX} y={240} anchor="start" size="sm" wrap={300} show={s === 0}>Two features per email. Two ways to build a classifier.</Label>
        <Place show={s === 1}>
          <Label x={PX} y={240} anchor="start" size="md" weight={650}>discriminative</Label>
          <Label x={PX} y={290} anchor="start" size="sm" mono>P(class | features)</Label>
          <Label x={PX} y={395} anchor="start" size="sm" wrap={300} tone="muted">Learns only where one class ends and the other begins. Example: logistic regression.</Label>
        </Place>
        <Place show={s === 2}>
          <Label x={PX} y={240} anchor="start" size="md" weight={650}>generative</Label>
          <Label x={PX} y={290} anchor="start" size="sm" mono>P(features | class)</Label>
          <Label x={PX} y={330} anchor="start" size="sm" mono>P(class)</Label>
          <Label x={PX} y={445} anchor="start" size="sm" wrap={300} tone="muted">Learns what each class looks like and how common it is. Example: naive Bayes.</Label>
        </Place>
        <Place show={s === 3}>
          <Label x={PX} y={240} anchor="start" size="sm" weight={650}>discriminative:</Label>
          <Label x={PX} y={300} anchor="start" size="sm" wrap={300}>spam side of the line, P(spam) = 0.54</Label>
          <Label x={PX} y={385} anchor="start" size="sm" weight={650} delay={1.2}>generative:</Label>
          <Label x={PX} y={455} anchor="start" size="sm" wrap={300} delay={1.2}>the spam cloud is about 9 times more likely to produce it</Label>
          <Label x={PX} y={545} anchor="start" size="sm" tone="warning" weight={650} delay={1.8}>both predict spam</Label>
        </Place>
        <Label x={PX} y={240} anchor="start" size="sm" wrap={300} tone="success" weight={650} show={s === 4} delay={0.6}>Generated: new points drawn from each class cloud.</Label>
        <Label x={PX} y={360} anchor="start" size="sm" wrap={300} tone="muted" show={s === 4} delay={1.2}>A boundary alone has nothing to draw from.</Label>
      </Place>

      <Place show={card} delay={0.2}>
        <Box x={500} y={440} w={860} h={400} tone="ink" fill="surface" />
        <Label x={300} y={285} size="md" weight={650}>discriminative</Label>
        <Label x={720} y={285} size="md" weight={650}>generative</Label>
        {[
          ['learns the boundary', 'learns each class'],
          ['usually more accurate', 'good with little data'],
          ['with lots of labels', 'can create new samples'],
          ['logistic regression, SVM', 'naive Bayes'],
        ].map(([a, z], i) => (
          <g key={a}>
            <Label x={300} y={355 + i * 65} size="sm">{a}</Label>
            <Label x={720} y={355 + i * 65} size="sm">{z}</Label>
          </g>
        ))}
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'A boundary or two clouds',
  steps: [
    { caption: 'Emails with two features each, labelled spam or not spam. There are two very different ways to learn to tell them apart.', duration: 7000 },
    { caption: 'A **discriminative** model learns the **boundary** directly: P(class | features), read "the probability of the class given the features". Logistic regression draws this line and never describes what a typical email looks like.', duration: 11000 },
    { caption: 'A **generative** model learns **each class**: where its cloud sits and how it spreads, P(features | class), and how common the class is, P(class). Naive Bayes works this way.', duration: 10500 },
    { caption: 'A new email arrives. The discriminative model checks which side of the line it is on. The generative model asks which cloud would more likely produce it, then applies **Bayes\' rule**. Both say spam.', duration: 11000 },
    {
      caption: 'Only the generative model can **create** data: draw new points from each class cloud and they look like real emails. A boundary has nothing to draw from. Generative AI applies this idea at huge scale.',
      checkpoint: {
        prompt: 'Which of the two models can produce new, realistic-looking examples of each class?',
        options: ['The discriminative model', 'The generative model', 'Neither'],
        answer: 1,
        explanation: 'The generative model has a description of each class cloud, so it can sample from it. The discriminative model only knows the boundary.',
      },
      duration: 11000,
    },
    { caption: 'Trade-offs: discriminative models are usually more accurate for classification when labels are plentiful. Generative models often do well with little data and can create samples, but suffer if their picture of each class is wrong.', duration: 11000 },
    { caption: 'Interview answer: a discriminative model like logistic regression learns P(class | features), the boundary. A generative model like naive Bayes learns P(features | class) and P(class), classifies with Bayes\' rule and can sample new data.', duration: 10000 },
  ],
  Scene,
});
