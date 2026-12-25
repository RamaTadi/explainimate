'use client';
import { Box, Dim, Label, LineChart, SceneTitle, defineChapter, useLessonClock, type Series } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   training data info · live data warning · accuracy success, turning danger as it falls
 *   the learned rule accent
 * Illustrative numbers: customer ages are normal curves (spread 9 years); the accuracy path is made up.
 */

const SPREAD = 9;
const pdf = (x: number, mu: number) => Math.exp(-((x - mu) ** 2) / (2 * SPREAD * SPREAD)) / (SPREAD * Math.sqrt(2 * Math.PI));
const curve = (mu: number): [number, number][] => Array.from({ length: 61 }, (_, i) => 10 + i).map((x) => [x, pdf(x, mu)]);
const TRAIN_MU = 45;
const ACC: [number, number][] = [[0, 90], [1, 90], [2, 89], [3, 88], [4, 86], [5, 84], [6, 82], [7, 80], [8, 78]];
const CONCEPT_ACC: [number, number][] = [[0, 90], [1, 90], [2, 87], [3, 83], [4, 79]];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const monitor = c.during(6, 6);
  const concept = c.during(5, 5);
  // month shown and where the live curve sits
  const month = c.pick<number>({ 0: 0, 1: 1, 2: 4, 3: 8, 5: 4 });
  const liveMu = c.pick<number>({ 0: 45, 1: 44, 2: 36, 3: 28, 5: 45 });
  const accPts = concept ? CONCEPT_ACC : ACC.slice(0, month + 1);
  const acc = accPts[accPts.length - 1]![1];

  const dist: Series[] = [
    { id: 'train', points: curve(TRAIN_MU), tone: 'info' },
    ...(s >= 1 ? [{ id: 'live', points: curve(liveMu), tone: 'warning' as const, dashed: true }] : []),
  ];

  return (
    <>
      <SceneTitle sub="the world changes, the trained model does not">Data drift and concept drift</SceneTitle>

      <Dim when={monitor || final} to={final ? 0.08 : 0.15}>
        <Label x={80} y={180} anchor="start" size="sm" weight={650} show>
          customer ages (how often each appears)
        </Label>
        <LineChart series={dist} x={80} y={230} w={440} h={270} xDomain={[10, 70]} yDomain={[0, 0.05]} xLabel="age" draw={false} />
        <Label x={300} y={555} size="sm" tone="muted" mono show>
          {concept ? 'same inputs as training' : `month ${month}`}
        </Label>
        <Label x={120} y={598} anchor="start" size="xs" tone="info" show>
          ── training
        </Label>
        <Label x={300} y={598} anchor="start" size="xs" tone="warning" show={s >= 1}>
          - - live
        </Label>

        <Label x={630} y={180} anchor="start" size="sm" weight={650} show={s >= 1}>
          model accuracy, %
        </Label>
        <LineChart
          key={concept ? 'concept' : 'data'}
          series={[{ id: 'acc', points: accPts, tone: acc < 85 ? 'danger' : 'success' }]}
          x={630}
          y={230}
          w={300}
          h={270}
          xDomain={[0, 8]}
          yDomain={[70, 95]}
          xLabel="months"
          show={s >= 1}
          draw={false}
        />
        <Label x={780} y={555} size="md" mono weight={650} tone={acc < 85 ? 'danger' : 'success'} show={s >= 1}>
          {`${acc}%`}
        </Label>

        <Box x={300} y={680} w={500} h={80} fill="soft" tone="warning" show={c.during(3, 4)} glow={s === 3} glowTone="warning" />
        <Label x={300} y={680} size="sm" wrap={460} show={c.during(3, 4)}>
          {s === 4 ? 'data drift: the input distribution moved' : 'most live customers: ages the model rarely saw'}
        </Label>

        <Box x={300} y={680} w={500} h={80} fill="soft" tone="accent" show={concept} />
        <Label x={300} y={680} size="sm" wrap={460} show={concept}>
          concept drift: same inputs, the right answer changed
        </Label>
        <Box x={780} y={680} w={320} h={80} fill="soft" tone="accent" show={concept} delay={0.3} />
        <Label x={780} y={680} size="sm" wrap={290} show={concept} delay={0.3}>
          {'learned rule is now out of date'}
        </Label>
      </Dim>

      {/* what to monitor */}
      {(['warning', 'accent', 'success'] as const).map((tone, i) => (
        <Box key={tone} x={500} y={270 + i * 150} w={820} h={120} fill="soft" tone={tone} show={monitor} delay={i * 0.4} />
      ))}
      {['1  inputs', '2  predictions', '3  performance'].map((t, i) => (
        <Label key={t} x={120} y={270 + i * 150} anchor="start" size="md" weight={650} show={monitor} delay={i * 0.4}>
          {t}
        </Label>
      ))}
      {['live vs training distributions: no labels needed, warns early', 'share of each predicted class: watch for sudden jumps', 'accuracy once true labels arrive: catches both kinds, but slow'].map((t, i) => (
        <Label key={t} x={420} y={270 + i * 150} anchor="start" size="sm" tone="muted" wrap={480} show={monitor} delay={i * 0.4 + 0.2}>
          {t}
        </Label>
      ))}

      <Box x={500} y={420} w={840} h={200} fill="soft" tone="accent" show={final} />
      <Label x={500} y={380} size="md" wrap={780} show={final}>
        Inputs move, or the right answers change
      </Label>
      <Label x={500} y={460} size="sm" tone="muted" wrap={780} show={final} delay={0.2}>
        Monitor inputs, predictions and labelled performance; retrain on recent data.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The world moves, the model does not',
  steps: [
    { caption: 'A shop trains a "will this customer buy?" model. The blue curve is its training data: how often each customer age appeared. Most customers were 35 to 55.', duration: 9000 },
    { caption: 'Month 1 after launch: live customers, the dashed curve, look just like the training ones. Accuracy is 90% (illustrative numbers throughout).', duration: 8500 },
    { caption: 'Month 4: a campaign brings in younger customers. The live curve slides left and accuracy slips. Nobody touched the model.', duration: 8500 },
    {
      caption: 'Month 8: most live customers are ages the model rarely saw in training. Its guesses there are weak, and accuracy is down to 78%.',
      checkpoint: {
        prompt: 'The model and its code never changed. Why does its accuracy keep falling?',
        options: ['The model forgets what it learned over time', 'The live inputs moved away from what it was trained on', 'Accuracy always falls after launch'],
        answer: 1,
        explanation: 'A trained model is fixed. What changed is the data it is asked about: mostly ages it saw few examples of in training.',
      },
      duration: 10500,
    },
    { caption: 'This is **data drift**: the **distribution** of the inputs, how often each value appears, moves away from the training distribution.', duration: 8500 },
    { caption: '**Concept drift** is different: the inputs look exactly like training, but the right answer changes. A competitor’s discount means customers who used to buy now don’t, so the learned rule is out of date and accuracy falls anyway.', duration: 12000 },
    { caption: 'Monitor three things. **Inputs**: compare live and training distributions, early and label-free. **Predictions**: watch for jumps. **Performance**: real accuracy once the true answers arrive, which catches both kinds but lags.', duration: 12000 },
    { caption: 'Interview answer: data drift is the input distribution moving; concept drift is the input-to-answer relationship changing. Both quietly cut accuracy, so monitor inputs, predictions and labelled performance, and retrain on recent data.', duration: 10500 },
  ],
  Scene,
});
