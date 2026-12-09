'use client';
import { Arrow, Box, Label, SceneTitle, Table, defineChapter, useLessonClock, type Tone } from '@/lesson';

// Inside dials (parameters) at successive training steps: illustrative values.
const DIALS: Record<number, readonly [string, string, string]> = {
  0: ['0.00', '0.00', '0.00'],
  1: ['0.41', '-1.20', '0.07'],
  2: ['0.87', '-2.05', '0.13'],
};
const KNOBS = ['learning rate = 0.1', 'max depth = 3', 'training rounds = 100'];

// Real run: decision trees on scikit-learn's breast-cancer dataset, 70/30 split, random_state=0.
const ROWS = [
  ['1', '93.0%', '89.5%'],
  ['2', '96.0%', '94.7%'],
  ['4', '97.7%', '94.7%'],
  ['no limit', '100%', '91.2%'],
];

function Scene() {
  const c = useLessonClock();
  const machine = c.during(0, 2);
  const dials = c.pick(DIALS);
  const rowsShown = c.pick<number>({ 0: 0, 4: 4 });
  const hl: Record<number, Tone> = c.at(6) ? { 1: 'success', 3: 'danger' } : {};
  return (
    <>
      <SceneTitle sub="learned by training vs chosen by you">Parameters vs hyperparameters</SceneTitle>

      {/* the training machine */}
      <Box x={640} y={420} w={520} h={340} tone="muted" fill="none" dashed show={machine} />
      <Label x={640} y={280} size="sm" weight={650} tone="muted" show={machine}>
        training run
      </Label>
      {dials.map((v, i) => (
        <Box key={`p${i}`} x={500 + i * 140} y={420} w={120} h={90} label={v} mono labelSize="sm" tone="accent" fill="soft" glow={c.during(1, 1)} show={machine} />
      ))}
      <Label x={640} y={530} size="sm" tone="accent" wrap={460} show={machine}>
        parameters: turned automatically by training
      </Label>

      {/* knobs outside, set by you */}
      {KNOBS.map((k, i) => (
        <Box key={k} x={195} y={300 + i * 120} w={290} h={70} label={k} mono labelSize="xs" tone="info" fill="soft" glow={c.during(2, 2)} show={machine} />
      ))}
      {KNOBS.map((k, i) => (
        <Arrow key={`a${k}`} from={[342, 300 + i * 120]} to={[378, 420]} tone="info" width="hair" show={machine} />
      ))}
      <Label x={190} y={660} size="sm" tone="info" wrap={300} show={machine}>
        hyperparameters: set by you before training
      </Label>

      {/* a concrete case: tree depth */}
      <Box x={500} y={200} w={820} h={70} label="decision tree: a flowchart of yes/no questions learned from data" labelSize="sm" show={c.during(3, 6)} />
      <Label x={500} y={270} size="sm" tone="muted" wrap={820} show={c.during(3, 6)}>
        parameter: which questions it asks · hyperparameter: max depth, how many questions in a row
      </Label>
      <Table
        columns={['max depth', 'training accuracy', 'validation accuracy']}
        rows={ROWS.slice(0, rowsShown)}
        rowKeys={ROWS.slice(0, rowsShown).map((r) => r[0] ?? '')}
        x={150}
        y={330}
        colW={[200, 260, 280]}
        highlightRows={hl}
        highlightCols={c.during(5, 6) ? { 2: 'accent' } : {}}
        show={c.during(4, 6)}
      />
      <Label x={500} y={630} size="sm" tone="muted" wrap={760} show={c.during(4, 5)}>
        real run on a public medical dataset · validation = held-out data the model never trained on
      </Label>
      <Label x={500} y={630} size="sm" tone="success" weight={650} wrap={760} show={c.during(6, 6)}>
        pick depth 2: best on validation, and simpler than 4 · "no limit" memorises the training data
      </Label>

      {/* common hyperparameters */}
      <Table
        columns={['hyperparameter', 'what it controls']}
        rows={[
          ['learning rate', 'size of each training step'],
          ['training rounds (epochs)', 'how many passes over the data'],
          ['max depth', 'how complex a tree may grow'],
          ['k (in k-nearest neighbours)', 'how many neighbours vote'],
          ['regularisation strength', 'how hard complexity is punished'],
        ]}
        x={40}
        y={190}
        colW={[440, 480]}
        show={c.during(7, 7)}
      />

      <Box x={290} y={420} w={380} h={120} label="parameters" sub="learned from data, during training" tone="accent" fill="soft" show={c.at(8)} />
      <Box x={710} y={420} w={380} h={120} label="hyperparameters" sub="chosen by you, tuned on validation" tone="info" fill="soft" show={c.at(8)} delay={0.15} />
    </>
  );
}

export default defineChapter({
  title: 'Knobs outside, dials inside',
  steps: [
    { caption: 'Picture training as a machine. Inside are dials, the model\'s **parameters**. Outside are knobs that you set before pressing start.' },
    { caption: 'Press start: training turns the inside dials by itself, step by step, to reduce the model\'s error. Nobody sets these values by hand. They are **learned from data**.' },
    { caption: 'The outside knobs do not move during training. They are **hyperparameters**: settings you choose, such as how big each training step is, how long to train, or how complex the model may get.', duration: 9000 },
    { caption: 'A concrete case: a **decision tree** is a flowchart of yes/no questions. Training picks the questions (parameters). You pick the **max depth**, how many questions in a row it may ask (a hyperparameter).', duration: 9000 },
    { caption: 'Since training cannot choose a hyperparameter, you try several values and score each model on **validation data**: examples held back from training. Here are real results for four depths.', duration: 9000 },
    {
      caption: 'Look at both columns before choosing.',
      checkpoint: {
        prompt: 'Which max depth would you choose?',
        options: ['No limit: it scores 100% on training data', '2: best validation score, and simpler than 4', '1: the simplest tree'],
        answer: 1,
        explanation: 'Hyperparameters are judged on held-out validation data. 100% on training data only shows the tree memorised it.',
      },
    },
    { caption: 'Depth 2 wins on validation (4 ties, but is more complex). The unlimited tree is perfect on training data and worse on new data: it memorised. **Tune hyperparameters on validation data, never on training data.**', duration: 10000 },
    { caption: 'Common hyperparameters: learning rate, number of training rounds, max depth of a tree, k in k-nearest neighbours, and regularisation strength (how hard complexity is punished).', duration: 8000 },
    { caption: 'The interview line: parameters are learned from the data during training, like a line\'s slope or a network\'s weights. Hyperparameters are set before training, like learning rate or tree depth, and are tuned by comparing scores on validation data.' },
  ],
  Scene,
});
