'use client';
import { Arrow, BarChart, Box, Label, Place, SceneTitle, Swimlane, Table, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   raw scores (logits) info · exponentiated scores warning · probabilities accent
 *   the true class and the loss danger · the binary sigmoid success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 */

const CLASSES = ['cat', 'dog', 'bird'] as const;
const BASE = [2.0, 1.0, 0.1];
const RAISED = [3.0, 1.0, 0.1];
const softmax = (z: readonly number[]) => {
  const e = z.map(Math.exp);
  const t = e.reduce((a, b) => a + b, 0);
  return { e, t, p: e.map((x) => x / t) };
};

const COL_W = 230;
const COLS = [60, 380, 700];
const CY = 200;
const CH = 210;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const z = s === 4 ? RAISED : BASE;
  const { e, t, p } = softmax(z);
  const top = s <= 4;
  const card = s === 7;
  return (
    <>
      <SceneTitle sub="exponentiate, then divide by the total">Softmax</SceneTitle>

      {/* three columns: scores → e^score → shares */}
      <Place show={top}>
        <Label x={COLS[0]! + COL_W / 2} y={CY - 30} size="sm" tone="info" weight={650}>
          raw scores
        </Label>
        <BarChart x={COLS[0]!} y={CY} w={COL_W} h={CH} max={3.2} format={(v) => v.toFixed(1)} bars={CLASSES.map((k, i) => ({ label: k, value: z[i]!, tone: 'info' as const }))} />
      </Place>
      <Arrow from={[COLS[0]! + COL_W + 10, CY + CH / 2]} to={[COLS[1]! - 10, CY + CH / 2]} tone="warning" label="e^score" show={top && s >= 1} delay={0.2} />
      <Place show={top && s >= 1} delay={0.8}>
        <Label x={COLS[1]! + COL_W / 2} y={CY - 30} size="sm" tone="warning" weight={650}>
          {`e^score (total ${t.toFixed(2)})`}
        </Label>
        <BarChart x={COLS[1]!} y={CY} w={COL_W} h={CH} max={s === 4 ? 21 : 8} format={(v) => v.toFixed(2)} bars={CLASSES.map((k, i) => ({ label: k, value: e[i]!, tone: 'warning' as const }))} />
      </Place>
      <Arrow from={[COLS[1]! + COL_W + 10, CY + CH / 2]} to={[COLS[2]! - 10, CY + CH / 2]} tone="accent" label="÷ total" show={top && s >= 2} delay={0.2} />
      <Place show={top && s >= 2} delay={0.8}>
        <Label x={COLS[2]! + COL_W / 2} y={CY - 30} size="sm" tone="accent" weight={650}>
          probabilities
        </Label>
        <BarChart x={COLS[2]!} y={CY} w={COL_W} h={CH} max={1} format={(v) => v.toFixed(2)} bars={CLASSES.map((k, i) => ({ label: k, value: p[i]!, tone: 'accent' as const }))} />
      </Place>
      <Box x={COLS[2]! + COL_W / 2} y={505} w={COL_W} h={50} label={`sum = ${p.reduce((a, b) => a + b, 0).toFixed(2)}`} labelSize="sm" mono tone="accent" fill="soft" glow={s === 2} show={top && s >= 2} delay={1.4} />

      {/* bottom: what changes per step */}
      <Label x={60} y={505} anchor="start" size="sm" tone="info" wrap={560} show={s === 0}>
        one linear score per class: w_class · x + b_class
      </Label>
      <Label x={60} y={505} anchor="start" size="sm" tone="warning" wrap={560} show={s === 1}>
        e^score is always positive and widens the gaps
      </Label>
      <Label x={60} y={505} anchor="start" size="sm" tone="accent" wrap={560} show={s === 2} delay={1.4}>
        each class gets its share of the total
      </Label>
      <Place show={s === 3} delay={0.3}>
        <Box x={330} y={600} w={540} h={130} tone="danger" fill="soft" />
        <Label x={330} y={570} size="sm" weight={650}>
          true class: cat
        </Label>
        <Label x={330} y={620} size="sm" mono tone="danger">
          loss = −log(0.66) = 0.42
        </Label>
      </Place>
      <Label x={330} y={600} size="sm" tone="ink" wrap={540} show={s === 4} delay={0.8}>
        cat rises to 3.0: dog and bird fall, though their scores did not change
      </Label>

      {/* binary: the sigmoid is softmax with two classes */}
      <Place show={s === 5}>
        <Swimlane x={60} y={150} w={420} h={520} title="softmax on [1.5, 0]" sub="two classes" tone="accent" />
        <BarChart x={130} y={300} w={280} h={240} max={1} format={(v) => v.toFixed(2)} bars={[{ label: 'spam', value: 0.82, tone: 'accent' }, { label: 'not spam', value: 0.18, tone: 'accent' }]} />
        <Swimlane x={520} y={150} w={420} h={520} title="sigmoid of 1.5" sub="one score" tone="success" active />
        <BarChart x={590} y={300} w={280} h={240} max={1} format={(v) => v.toFixed(2)} bars={[{ label: 'p(spam)', value: 0.82, tone: 'success' }, { label: '1 − p', value: 0.18, tone: 'success' }]} delay={0.6} />
      </Place>
      <Label x={500} y={712} size="sm" tone="success" wrap={940} show={s === 5} delay={1.2}>
        same numbers: the sigmoid is softmax with two classes
      </Label>

      {/* which output and loss */}
      <Table
        columns={['problem', 'output', 'loss']}
        rows={[
          ['regression', 'one number', 'mean squared error'],
          ['binary', 'one sigmoid', 'log loss'],
          ['multi-class', 'softmax', 'cross-entropy'],
        ]}
        x={80}
        y={230}
        colW={[230, 250, 360]}
        rowH={70}
        highlightRows={{ 2: 'accent' }}
        show={s === 6}
        stagger={0.25}
      />
      <Label x={500} y={600} size="sm" tone="muted" wrap={860} show={s === 6} delay={1}>
        binary log loss and multi-class cross-entropy are the same idea: −log of the probability of the true class
      </Label>

      <Place show={card} delay={0.3}>
        <Box x={500} y={420} w={800} h={250} tone="ink" fill="surface" />
        <Label x={130} y={340} anchor="start" size="sm" weight={650}>
          Softmax: scores → probabilities that sum to 1
        </Label>
        <Label x={130} y={395} anchor="start" size="sm" mono tone="accent">
          p_k = e^score_k / Σ e^score_j
        </Label>
        <Label x={130} y={445} anchor="start" size="sm" tone="danger">
          train with cross-entropy: −log p(true class)
        </Label>
        <Label x={130} y={490} anchor="start" size="sm" tone="success">
          two classes: it reduces to the sigmoid
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'From scores to shares',
  steps: [
    { caption: 'A photo could be a cat, a dog or a bird. **Softmax regression** gives each class its own linear score, like a logistic regression per class. The raw scores, called **logits**, are 2.0, 1.0 and 0.1. They are not probabilities yet.', duration: 11000 },
    { caption: 'Step one: raise e to each score. Every result is **positive**, and the gaps grow: 7.39, 2.72 and 1.11. The total is 11.21.', duration: 9000 },
    { caption: 'Step two: **divide each by the total**. Cat gets 0.66, dog 0.24, bird 0.10. They are all between 0 and 1 and **sum to exactly 1**: a probability for each class. The model predicts the largest, cat.', duration: 11000 },
    { caption: 'Training uses **cross-entropy**, the multi-class form of log loss: −log of the probability given to the true class. If the photo is a cat, the loss is −log(0.66) = **0.42**.', duration: 10000 },
    {
      caption: 'The classes **compete** for one total. Raise only the cat score to 3.0: cat climbs to 0.84 while dog falls to 0.11 and bird to 0.05, though their scores never changed.',
      checkpoint: {
        prompt: 'Only the cat score goes up, from 2.0 to 3.0. What happens to the dog probability?',
        options: ['It falls', 'It stays at 0.24', 'It rises too'],
        answer: 0,
        explanation: 'Every probability is divided by the same total. A bigger cat term makes the total bigger, so every other share shrinks: dog drops from 0.24 to 0.11.',
      },
      duration: 11000,
    },
    { caption: 'With only two classes, softmax on the scores [1.5, 0] gives 0.82 and 0.18: exactly what the **sigmoid** gives for a single score of 1.5. The sigmoid is softmax with two classes.', duration: 10000 },
    { caption: 'So match the output to the problem. Predicting a number: one plain output, **mean squared error**. Yes or no: one **sigmoid**, log loss. One of several classes: **softmax**, cross-entropy.', duration: 10500 },
    { caption: 'Interview answer: softmax turns one score per class into probabilities that sum to 1, by exponentiating and dividing by the total. It is trained with cross-entropy. The sigmoid is its two-class special case.', duration: 9500 },
  ],
  Scene,
});
