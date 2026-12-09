'use client';
import { BarChart, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

// Illustrative population of 40 people; 12 go to the gym (30%).
const GYM = new Set([1, 4, 6, 9, 13, 18, 20, 23, 27, 30, 34, 38]);
// A survey taken at the gym picks 9 gym-goers and 1 other person.
const SAMPLE = [1, 4, 6, 9, 13, 18, 20, 23, 27, 31];
const COLS = 8;
const px = (i: number) => 110 + (i % COLS) * 50;
const py = (i: number) => 260 + Math.floor(i / COLS) * 50;
const sx = (k: number) => 690 + (k % 5) * 50;
const sy = (k: number) => 300 + Math.floor(k / 5) * 50;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = c.at(7);
  const sampled = s >= 1;
  const main = s <= 4;

  return (
    <>
      <SceneTitle sub="who is in your data decides who the model works for">Sampling bias</SceneTitle>

      {main && (
        <>
          <Label x={290} y={200} size="sm" weight={650} tone="muted">
            population: everyone the model will serve
          </Label>
          {Array.from({ length: 40 }, (_, i) => {
            const k = SAMPLE.indexOf(i);
            const moved = sampled && k >= 0;
            return (
              <Box
                key={`p-${i}`}
                x={moved ? sx(k) : px(i)}
                y={moved ? sy(k) : py(i)}
                w={30}
                h={30}
                radius={15}
                fill="solid"
                tone={GYM.has(i) ? 'info' : 'warning'}
                delay={moved ? k * 0.05 : 0}
              />
            );
          })}
          <Label x={790} y={230} size="sm" weight={650} tone="accent" show={sampled}>
            sample: surveyed at a gym
          </Label>
          <Box x={790} y={325} w={290} h={150} radius={16} fill="none" tone="accent" dashed show={sampled} />

          <Box x={130} y={560} w={24} h={24} radius={12} fill="solid" tone="info" />
          <Label x={150} y={560} anchor="start" size="sm" tone="info">
            goes to a gym
          </Label>
          <Box x={380} y={560} w={24} h={24} radius={12} fill="solid" tone="warning" />
          <Label x={400} y={560} anchor="start" size="sm" tone="warning">
            does not
          </Label>
          <Label x={500} y={640} size="sm" mono wrap={900} show={c.during(1, 2)}>
            gym-goers: 30% of the population, 90% of the sample
          </Label>
        </>
      )}

      <Label x={500} y={690} size="sm" tone="accent" wrap={900} show={c.during(2, 2)}>
        Selection bias: the way rows were collected made some people far more likely to be included.
      </Label>

      <BarChart
        x={640}
        y={470}
        w={300}
        h={150}
        max={6}
        format={(v) => `${v.toFixed(1)} h`}
        yLabel="average error (hours/week)"
        bars={[
          { label: 'gym-goers', value: 1.0, tone: 'info' },
          { label: 'others', value: 4.5, tone: 'danger' },
        ]}
        show={c.during(3, 4)}
      />
      <Label x={500} y={690} size="sm" tone="danger" wrap={900} show={c.during(3, 3)}>
        The model barely saw people who skip the gym, so it guesses badly for them.
      </Label>
      <Label x={500} y={690} size="sm" tone="warning" wrap={900} show={c.during(4, 4)}>
        A random test split of this sample is also 90% gym-goers, so the overall score hides the problem.
      </Label>

      <Box x={500} y={420} w={840} h={360} fill="soft" tone="success" show={c.during(5, 6)} />
      <Label x={500} y={280} size="sm" weight={650} tone="success" show={c.during(5, 6)}>
        {s === 5 ? 'check it' : 'fix it'}
      </Label>
      <Label x={500} y={430} size="sm" wrap={780} lineHeight={1.5} show={c.during(5, 5)}>
        {'Compare group shares in your data with the people the model will serve.\nReport error separately for each group, not only one overall number.\nAsk how the rows were collected and who could not appear.'}
      </Label>
      <Label x={500} y={430} size="sm" wrap={780} lineHeight={1.5} show={c.during(6, 6)}>
        {'Collect data from the missing group.\nSample on purpose so each group appears in its true share.\nGive under-represented rows more weight during training.'}
      </Label>

      <Box x={500} y={330} w={820} h={150} fill="soft" tone="accent" show={final} />
      <Label x={500} y={330} size="md" wrap={760} show={final}>
        A model learns the people in its sample, not the people it serves
      </Label>
      <Label x={500} y={500} size="sm" tone="muted" wrap={760} show={final} delay={0.2}>
        Check the sample against production and measure error per group.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Surveying the gym',
  steps: [
    { caption: 'You want to predict how many hours a week people exercise, for everyone in a city. That city is the **population**: all the people the model will be used on. Here 30% go to a gym.', duration: 9500 },
    { caption: 'To collect data quickly, you survey people at a gym. Your **sample**, the rows you actually have, is 90% gym-goers.', duration: 7500 },
    { caption: 'This is **selection bias**, also called **sampling bias**: the way rows were collected made some people far more likely to be included. The sample no longer looks like the population.', duration: 9500 },
    {
      caption: 'Train on the sample and use the model on the whole city. Errors are small for gym-goers but large for everyone else: the model hardly saw them. (Illustrative numbers.)',
      checkpoint: {
        prompt: 'The model is trained on the gym survey and then used for the whole city. Who gets the bigger errors?',
        options: ['Gym-goers', 'People who do not go to a gym', 'Both the same'],
        answer: 1,
        explanation: 'The model learned mostly from gym-goers. People it rarely saw in training are the ones it predicts badly.',
      },
      duration: 10000,
    },
    { caption: 'Worse, a random train/test split of this sample cannot catch it: the test rows are 90% gym-goers too, so the overall score looks fine.', duration: 8500 },
    { caption: 'How to check: compare group shares in your data with the people the model will serve, report error per group, and ask who could not have appeared in the data.', duration: 9000 },
    { caption: 'How to fix: collect data from the missing group, sample on purpose so each group appears in its true share, or give under-represented rows more weight.', duration: 8500 },
    { caption: 'Interview answer: sampling bias means the training data does not represent the population the model serves, so it does well on the over-sampled group and badly on the rest. Compare data to production and measure error per group.', duration: 10000 },
  ],
  Scene,
});
