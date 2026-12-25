'use client';
import { Box, Counter, Dim, Label, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

// 1,000 patients, 10 sick (1%). Model A: always "healthy". Model B: finds 8 of 10, 24 false alarms.
const BAR_X = 60;
const BAR_W = 880;
const SICK_W = 14;
const HEALTHY_W = BAR_W - SICK_W;
const DOT_X = 360;
const DOT_GAP = 46;
const DOT_Y = 640;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 9;
  const showB = c.at(5) && !final;
  const dots = c.during(4, 5);
  const dotTone = (i: number): Tone => (s === 5 && i < 8 ? 'success' : 'danger');

  return (
    <>
      <SceneTitle sub="correct predictions divided by all predictions">Accuracy and when it misleads</SceneTitle>

      {/* the population */}
      <Label x={BAR_X} y={160} anchor="start" size="sm" tone="muted" show={!final}>
        1,000 patients (illustrative)
      </Label>
      <Box x={BAR_X + HEALTHY_W / 2} y={210} w={HEALTHY_W} h={48} radius={6} fill="soft" tone={s === 7 ? 'accent' : 'muted'} glow={s === 7} show={!final} />
      <Label x={BAR_X + HEALTHY_W / 2} y={210} size="sm" weight={600} tone={s === 7 ? 'accent' : 'ink'} show={!final}>
        990 healthy
      </Label>
      <Box x={BAR_X + HEALTHY_W + SICK_W / 2} y={210} w={SICK_W} h={48} radius={4} fill="solid" tone="danger" show={!final} />
      <Label x={BAR_X + BAR_W} y={262} anchor="end" size="sm" weight={600} tone="danger" show={!final}>
        10 sick (1%)
      </Label>

      {/* the formula */}
      <Box x={500} y={330} w={760} h={64} fill="surface" tone="accent" show={c.at(1) && !final}>
        <Label size="sm" weight={600}>
          accuracy = correct predictions ÷ all predictions
        </Label>
      </Box>

      {/* model A */}
      <Dim when={s === 6}>
        <Box x={270} y={485} w={400} h={170} tone="muted" show={c.at(2) && !final}>
          <Label y={-56} size="sm" weight={650}>
            Model A: always says "healthy"
          </Label>
          <Label y={6} size="xl" weight={650} tone="faint" mono show={s === 2}>
            ?
          </Label>
          <Counter x={0} y={20} value={99} format={(v) => `${v.toFixed(0)}%`} size="xl" tone="ink" show={c.at(3)} />
          <Label y={58} size="sm" tone="danger" weight={600} show={c.at(4)}>
            sick found: 0 of 10
          </Label>
        </Box>
      </Dim>

      {/* model B */}
      <Box x={730} y={485} w={400} h={170} tone="accent" glow={s === 6} show={showB}>
        <Label y={-56} size="sm" weight={650}>
          Model B: a real model
        </Label>
        <Counter x={0} y={20} value={97.4} format={(v) => `${v.toFixed(1)}%`} size="xl" tone="ink" />
        <Label y={58} size="sm" tone="success" weight={600}>
          sick found: 8 of 10
        </Label>
      </Box>

      {/* the 10 sick patients, up close */}
      <Label x={60} y={DOT_Y} anchor="start" size="sm" tone="muted" show={dots}>
        the 10 sick:
      </Label>
      {Array.from({ length: 10 }, (_, i) => (
        <Box key={i} x={DOT_X + i * DOT_GAP} y={DOT_Y} w={30} h={30} radius={15} fill="solid" tone={dotTone(i)} show={dots} delay={i * 0.04} />
      ))}
      <Label x={DOT_X + 10 * DOT_GAP} y={DOT_Y} anchor="start" size="sm" weight={650} tone={s === 5 ? 'success' : 'danger'} show={dots}>
        {s === 5 ? '8 found' : '0 found'}
      </Label>
      <Label x={60} y={DOT_Y + 52} anchor="start" size="xs" tone="muted" show={s === 5}>
        Model B also flags 24 healthy people by mistake: 8 + 966 = 974 right of 1,000
      </Label>

      <Label x={500} y={650} size="sm" weight={650} tone="accent" wrap={880} show={s === 6}>
        Accuracy ranks them backwards: the useless model wins.
      </Label>
      <Label x={500} y={650} size="sm" weight={600} tone="ink" wrap={880} show={s === 7}>
        Always guessing the common class already scores 99%: that is the baseline to beat.
      </Label>
      <Label x={500} y={650} size="sm" weight={600} tone="ink" wrap={880} show={s === 8}>
        Fine when classes are balanced and mistakes cost the same. Otherwise, count errors per class.
      </Label>

      {/* summary */}
      <Box x={500} y={400} w={860} h={300} tone="accent" fill="soft" show={final}>
        <Label y={-90} size="md" weight={650}>
          accuracy = correct ÷ all
        </Label>
        <Label y={-10} size="sm" wrap={760}>
          With 1% positives, always predicting the majority class scores 99% and catches nothing.
        </Label>
        <Label y={70} size="sm" wrap={760} tone="muted">
          Compare against that majority baseline and look at errors per class: precision and recall.
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: '99% accurate, 0 sick patients found',
  steps: [
    { caption: 'A disease screen sees **1,000 patients**. Only **10 are sick**: 1%. The other 990 are healthy. The red sliver on the right is the class we actually care about.' },
    { caption: '**Accuracy** is the simplest score for a classifier: the number of correct predictions divided by the number of predictions.' },
    { caption: 'Model A has no logic at all. It says **"healthy"** for every single patient. What accuracy does it get?' },
    {
      caption: 'It is right about all 990 healthy patients and wrong about the 10 sick ones: 990 ÷ 1,000 = **99%**.',
      checkpoint: {
        prompt: 'Model A predicts "healthy" for all 1,000 patients. What is its accuracy?',
        options: ['1%', '50%', '90%', '99%'],
        answer: 3,
        explanation: 'It is correct on all 990 healthy patients and wrong only on the 10 sick ones: 990 / 1,000 = 99%.',
      },
      duration: 6500,
    },
    { caption: 'Now look at the 10 sick patients. Model A finds **none** of them. A 99% score, and it fails the only job the screen exists for.', duration: 6500 },
    { caption: 'Model B is a real model. It finds **8 of the 10** sick patients, but also flags 24 healthy people by mistake. That is 8 + 966 = 974 correct: **97.4%**.', duration: 8000 },
    { caption: 'Accuracy ranks the two models **backwards**. The useful model scores lower than the one that does nothing.', duration: 6500 },
    { caption: 'Why: every correct answer counts the same, and the common class supplies 990 of them for free. Always predicting the most common class is the **majority-class baseline**; here it already scores 99%.', duration: 9000 },
    { caption: 'Accuracy is fine when the classes are roughly balanced and both kinds of mistake cost about the same. Otherwise, count the errors **class by class**: how many sick were found, how many alarms were false.', duration: 8500 },
    { caption: 'The interview line: on imbalanced data, accuracy is dominated by the majority class. With 1% positives, always saying "negative" is 99% accurate and catches nothing, so compare to that baseline and use per-class metrics.', duration: 9000 },
  ],
  Scene,
});
