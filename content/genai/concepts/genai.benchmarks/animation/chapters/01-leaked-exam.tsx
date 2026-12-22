'use client';
import { Arrow, BarChart, Box, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   models on the leaderboard info · the suspicious model C danger
 *   benchmark questions in flight warning · the web and training data muted/ink
 *   fresh questions success · the takeaway accent
 * All scores are illustrative.
 */

const PUBLIC = { A: 72, B: 75, C: 91 };
const FRESH = { A: 71, B: 74, C: 74 };

const BENCH: [number, number] = [820, 210];
const WEB: [number, number] = [820, 380];
const TRAIN: [number, number] = [820, 560];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const fresh = s >= 4 && s <= 6;
  const scores = fresh ? FRESH : PUBLIC;
  const cTone: Tone = s >= 1 && !fresh ? 'danger' : 'info';
  const leak = s >= 2 && s <= 4;

  return (
    <>
      <SceneTitle sub="when the test questions leak into training data">Benchmarks and contamination</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* leaderboard */}
        <Label x={70} y={175} anchor="start" size="sm" tone="muted">
          {fresh ? 'fresh questions, same difficulty' : 'public benchmark: % correct'}
        </Label>
        <BarChart x={90} y={250} w={460} h={300} max={100} format={(v) => `${v}%`} bars={(['A', 'B', 'C'] as const).map((m) => ({ label: `model ${m}`, value: scores[m], tone: m === 'C' ? cTone : 'info' }))} />
        <Label x={320} y={640} size="sm" tone="danger" weight={650} show={s === 1} delay={0.3}>
          C is far ahead. Smarter?
        </Label>
        <Label x={320} y={640} size="sm" tone="success" weight={650} wrap={480} show={s === 4} delay={1}>
          C falls back to the pack: the lead was memory
        </Label>

        {/* where the benchmark lives */}
        <Place show={s >= 2 && s <= 4}>
          <Box x={BENCH[0]} y={BENCH[1]} w={280} h={70} tone="warning" fill="soft" label="benchmark (public)" sub="questions + answers" labelSize="sm" />
          <Box x={WEB[0]} y={WEB[1]} w={280} h={70} tone="muted" fill="surface" label="web pages, forums" labelSize="sm" delay={0.2} />
          <Box x={TRAIN[0]} y={TRAIN[1]} w={280} h={110} tone={s === 3 ? 'danger' : 'ink'} fill="surface" glow={s === 3} glowTone="danger" delay={0.4} />
          <Label x={TRAIN[0]} y={TRAIN[1] - 28} size="sm" weight={600} delay={0.4}>
            model C training data
          </Label>
          <Arrow from={BENCH} to={WEB} trim={[38, 38]} tone="faint" label="posted" labelOffset={56} />
          <Arrow from={WEB} to={TRAIN} trim={[38, 58]} tone="faint" label="crawled" labelOffset={56} />
        </Place>
        {leak &&
          [0, 1, 2].map((i) => (
            <Travel key={`q${i}-${s === 2 ? 'go' : 'in'}`} path={[BENCH, WEB, [TRAIN[0] - 80 + i * 80, TRAIN[1] + 24]]} label={`Q${i + 1}`} tone="warning" w={60} h={36} size="xs" delay={s === 2 ? 0.6 + i * 0.5 : 0} duration={s === 2 ? 2 : 0.01} />
          ))}
        <Label x={820} y={672} size="sm" tone="danger" weight={650} wrap={320} show={s === 3} delay={0.4}>
          it saw the exam: contamination
        </Label>

        {/* other reasons and defences */}
        <Place show={s === 5}>
          {['teaching to the test: builders tune toward it', 'general skills ≠ your task, docs, users', 'small gaps can be noise or prompt wording'].map((t, i) => (
            <Box key={t} x={800} y={240 + i * 120} w={360} h={92} tone="ink" fill="surface" delay={0.2 + i * 0.3} />
          ))}
          {['teaching to the test: builders tune toward it', 'general skills ≠ your task, docs, users', 'small gaps can be noise or prompt wording'].map((t, i) => (
            <Label key={`l${t}`} x={800} y={240 + i * 120} size="sm" wrap={320} delay={0.2 + i * 0.3}>
              {t}
            </Label>
          ))}
        </Place>
        <Place show={s === 6}>
          {['fresh or private questions', 'rephrased variants: score should hold', 'check training data for overlap', 'decide on your own test set'].map((t, i) => (
            <Box key={t} x={800} y={230 + i * 105} w={360} h={78} tone={i === 3 ? 'accent' : 'success'} fill="soft" glow={i === 3} delay={0.2 + i * 0.3} />
          ))}
          {['fresh or private questions', 'rephrased variants: score should hold', 'check training data for overlap', 'decide on your own test set'].map((t, i) => (
            <Label key={`l${t}`} x={800} y={230 + i * 105} size="sm" wrap={330} delay={0.2 + i * 0.3}>
              {t}
            </Label>
          ))}
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={290} tone="ink" fill="surface" />
        <Label x={90} y={330} anchor="start" size="sm" weight={650}>
          Public benchmarks: useful, but don’t trust them alone
        </Label>
        <Label x={90} y={385} anchor="start" size="sm" tone="info">
          fixed public questions, scored as % correct
        </Label>
        <Label x={90} y={435} anchor="start" size="sm" tone="danger">
          contamination: test leaked into training data
        </Label>
        <Label x={90} y={485} anchor="start" size="sm" tone="ink">
          tuned to the test; not your task; small gaps = noise
        </Label>
        <Label x={90} y={535} anchor="start" size="sm" tone="accent">
          check fresh/private questions + your own test set
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'The model that saw the exam',
  steps: [
    { caption: 'A **public benchmark** is a fixed, published set of questions with known answers: exam-style multiple choice, maths problems, coding tasks. Each model’s score is the share it gets right, ranked on a **leaderboard** (illustrative scores).', duration: 11000 },
    { caption: 'Model C leads by a wide margin, 91% against 75%. Is it really that much smarter?', duration: 7000 },
    { caption: 'Follow the questions. The benchmark is public, so its questions and answers get posted on web pages and forums. Web text is crawled into the **training data** of new models.', duration: 10500 },
    { caption: 'So model C may have **seen the test during training**. That is **data contamination**: it can recall answers instead of solving the problems, like a student who saw the exam paper.', duration: 10500 },
    {
      caption: 'Test all three on **freshly written** questions of the same difficulty. A and B barely move. C drops from 91% to 74%, level with the others: the lead was memory, not skill.',
      checkpoint: {
        prompt: 'Model C saw the benchmark questions during training. On freshly written questions of the same difficulty, what happens to its 91%?',
        options: ['It stays near 91%', 'It drops toward the other models', 'It rises'],
        answer: 1,
        explanation: 'Memorised answers do not help with new questions, so the score falls to what the model can actually solve.',
      },
      duration: 11000,
    },
    { caption: 'Other reasons for care: builders **tune toward** popular benchmarks; a benchmark measures general skills, not your task; and a one-point gap can vanish if the prompt wording changes.', duration: 11000 },
    { caption: 'Guards: prefer **fresh or private** questions, test rephrased variants, check training data for overlap when you can, and decide with **your own test set**. Use benchmarks to shortlist.', duration: 10500 },
    { caption: 'Interview answer: a benchmark is a fixed public question set scored as accuracy. Scores can be inflated by contamination, when test questions leak into training data, and by tuning to the test, and they don’t measure my task. I check fresh questions and my own test set.', duration: 12500 },
  ],
  Scene,
});
