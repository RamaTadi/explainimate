'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock, type StageStatus } from '@/lesson';

const IDS = ['frame', 'data', 'baseline', 'train', 'evaluate', 'deploy', 'monitor'] as const;
// Which stage is "running" on each step.
const RUNNING: Record<number, number> = { 1: 0, 2: 1, 3: 2, 4: 3, 5: 4, 6: 6 };
// Snake layout: top row left → right, bottom row right → left, loop back up.
const POS: Record<(typeof IDS)[number], [number, number]> = {
  frame: [140, 200],
  data: [380, 200],
  baseline: [620, 200],
  train: [860, 200],
  evaluate: [860, 330],
  deploy: [620, 330],
  monitor: [380, 330],
};
const BW = 190;
const BH = 64;

// Score bars: 100% = 560 units, starting at x = 230.
const BX = 230;
const bar = (pct: number) => (pct / 100) * 560;

const NOTES: Record<number, string> = {
  1: 'What decision? What is the label? How is success measured?',
  2: 'Collect, clean, check labels, lock away a test set',
  3: 'The simplest thing that could work: its score is the bar',
  4: 'Start simple; add complexity only if it beats the bar',
  5: 'Score on unseen data; read the mistakes',
  6: 'Deploy, then watch: the world drifts, so retrain',
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const run = RUNNING[s];
  const status = (i: number): StageStatus => {
    if (s === 0) return i === 3 ? 'running' : 'idle';
    if (s >= 7) return 'done';
    if (run === undefined) return 'idle';
    if (s === 6 && i === 5) return 'done';
    return i < run ? 'done' : i === run ? 'running' : 'idle';
  };
  const model = s === 4 ? 68 : 84;
  return (
    <>
      <SceneTitle sub="training is one box of seven">The ML project workflow</SceneTitle>
      {IDS.map((id, i) => {
        const st = status(i);
        const tone = st === 'done' ? 'success' : st === 'running' ? 'accent' : 'muted';
        const [x, y] = POS[id];
        return <Box key={id} x={x} y={y} w={BW} h={BH} label={id} labelSize="sm" tone={tone} fill={st === 'idle' ? 'surface' : 'soft'} glow={st === 'running'} />;
      })}
      {IDS.slice(1).map((id, i) => {
        const [x0, y0] = POS[IDS[i]!];
        const [x1, y1] = POS[id];
        const from: [number, number] = y0 === y1 ? [x0 + Math.sign(x1 - x0) * (BW / 2 + 4), y0] : [x0, y0 + BH / 2 + 4];
        const to: [number, number] = y0 === y1 ? [x1 - Math.sign(x1 - x0) * (BW / 2 + 6), y1] : [x1, y1 - BH / 2 - 6];
        return <Arrow key={id} from={from} to={to} tone={status(i) === 'done' ? 'success' : 'faint'} draw={false} />;
      })}
      <Arrow from={[POS.monitor[0], POS.monitor[1] - BH / 2 - 4]} to={[POS.data[0], POS.data[1] + BH / 2 + 6]} tone="accent" width="bold" label="retrain" labelSize="xs" labelOffset={-50} show={s >= 6} />

      <Label x={500} y={425} size="sm" tone="faint" wrap={900} show={s === 0}>
        most people picture only the highlighted box
      </Label>
      <Label x={500} y={425} size="sm" tone="accent" weight={600} wrap={900} show={run !== undefined}>
        {NOTES[s] ?? ''}
      </Label>

      {/* score bars */}
      <Label x={BX - 16} y={520} anchor="end" size="sm" tone="muted" show={s >= 3 && s <= 7}>
        baseline
      </Label>
      <Box x={BX + bar(70) / 2} y={520} w={bar(70)} h={40} radius={6} fill="soft" tone="muted" show={s >= 3 && s <= 7} />
      <Label x={BX + bar(70) + 14} y={520} anchor="start" size="sm" mono weight={650} show={s >= 3 && s <= 7}>
        70%
      </Label>
      <Arrow from={[BX + bar(70), 485]} to={[BX + bar(70), 640]} head="none" dashed tone="muted" show={s >= 3 && s <= 7} />

      <Label x={BX - 16} y={600} anchor="end" size="sm" tone="muted" show={s >= 4 && s <= 7}>
        model
      </Label>
      <Box x={BX + bar(model) / 2} y={600} w={bar(model)} h={40} radius={6} fill="soft" tone={model < 70 ? 'danger' : 'success'} glow={s === 4} show={s >= 4 && s <= 7} />
      <Label x={BX + bar(model) + 14} y={600} anchor="start" size="sm" mono weight={650} tone={model < 70 ? 'danger' : 'success'} show={s >= 4 && s <= 7}>
        {`${model}%`}
      </Label>
      <Label x={500} y={680} size="sm" tone="danger" weight={600} wrap={880} show={s === 4}>
        below the simple rule: suspect a bug before anything else
      </Label>
      <Label x={500} y={680} size="sm" tone="success" weight={600} wrap={880} show={s === 5}>
        after the fix: 84% vs a 70% bar, a real gain
      </Label>
      <Label x={500} y={690} size="sm" tone="accent" weight={650} wrap={880} show={s === 7}>
        a loop, not a line: monitoring feeds new data back in
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Seven steps, one loop',
  steps: [
    { caption: 'Most people picture machine learning as "train a model". In a real project, training is **one step of seven**, and often not the longest.', duration: 8000 },
    { caption: '**Frame** the problem first. Example: predict which customers will cancel next month, so support can call them first. Decide what the label is and how success will be measured.', duration: 10000 },
    { caption: 'Get and check the **data**: collect it, clean it, verify the labels are right, and lock away a **test set** the model never trains on.', duration: 8500 },
    { caption: 'Build a **baseline**: the simplest approach that could work, such as "predict the most common answer". Here it scores 70% (illustrative). That is the bar to beat.', duration: 9500 },
    {
      caption: 'The first trained model scores **68%**: worse than a one-line rule. That almost always means a **bug**, such as labels out of line with their rows, not "ML is hard".',
      checkpoint: {
        prompt: 'The first model scores 68%; the simple baseline scores 70%. What is the best next move?',
        options: ['Try a bigger model', 'Look for a bug in the data or code', 'Deploy it anyway'],
        answer: 1,
        explanation: 'A model that loses to a trivial rule is usually broken: misaligned labels, a bad feature or a wrong split.',
      },
      duration: 10000,
    },
    { caption: 'After the fix, the model scores 84%. **Evaluate** it on unseen data, compare with the 70% bar, and read the examples it gets wrong.', duration: 8500 },
    { caption: '**Deploy** it where the predictions are used, then **monitor** it. Customers and habits change over time, so results slip; new data goes back into the loop and the model is retrained.', duration: 10000 },
    { caption: 'The interview line: frame the problem and metric, get and check the data, build a **baseline**, train, evaluate on held-out data against that baseline, deploy, then monitor and retrain. It is a **loop**, not a line.', duration: 11000 },
  ],
  Scene,
});
