'use client';
import { Arrow, BarChart, Box, Counter, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   human rater warning · reward model info · policy (the LLM being trained) accent
 *   preferred answer success · rejected answer danger
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * Answers, scores and the answer-style shares are illustrative.
 */

const PHASES: { id: string; label: string; sub: string; tone: Tone; steps: number[] }[] = [
  { id: 'p1', label: '1 compare', sub: 'humans pick A or B', tone: 'warning', steps: [1] },
  { id: 'p2', label: '2 reward model', sub: 'learns to score', tone: 'info', steps: [2, 3] },
  { id: 'p3', label: '3 update policy', sub: 'chase high scores', tone: 'accent', steps: [4, 5] },
];
const PX = [180, 500, 820];
const PY = 195;

const A = 'A: A function that calls itself, like nested dolls: each opens a smaller one until the smallest.';
const B = 'B: Recursion: see recursion.';

const STYLES = ['clear, helpful', 'terse', 'rambling', 'rude'];
const BEFORE = [0.35, 0.25, 0.25, 0.15];
const AFTER = [0.7, 0.1, 0.15, 0.05];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const pair = s <= 2;
  const card = s === 7;
  const why = s === 6;

  return (
    <>
      <SceneTitle sub="reinforcement learning from human feedback">RLHF</SceneTitle>

      {/* the three phases */}
      <Place show={s >= 1} opacity={card || why ? 0.2 : 1}>
        {PHASES.map((p, i) => {
          const on = p.steps.includes(s);
          return (
            <g key={p.id}>
              <Box x={PX[i]!} y={PY} w={270} h={76} label={p.label} sub={p.sub} labelSize="sm" tone={p.tone} fill={on ? 'soft' : 'surface'} glow={on} glowTone={p.tone} opacity={on ? 1 : 0.45} />
              {i < 2 && <Arrow from={[PX[i]! + 140, PY]} to={[PX[i + 1]! - 140, PY]} tone="faint" draw={false} />}
            </g>
          );
        })}
      </Place>

      {/* one prompt, two answers, one human choice */}
      <Place show={pair}>
        <Label x={500} y={s === 0 ? 220 : 290} size="sm" tone="ink" weight={650}>
          Prompt: Explain recursion to a beginner
        </Label>
        <Box x={510} y={390} w={760} h={90} tone={s >= 1 ? 'success' : 'ink'} fill={s >= 1 ? 'soft' : 'surface'} glow={s === 1} glowTone="success" delay={s === 1 ? 1 : 0} />
        <Label x={510} y={390} size="sm" tone="ink" wrap={720}>
          {A}
        </Label>
        <Box x={510} y={510} w={760} h={70} tone={s >= 1 ? 'danger' : 'ink'} fill={s >= 1 ? 'soft' : 'surface'} delay={s === 1 ? 1 : 0} />
        <Label x={510} y={510} size="sm" tone="ink">
          {B}
        </Label>
      </Place>
      {s === 0 && (
        <Label x={500} y={640} size="sm" tone="muted" wrap={800} delay={0.6}>
          writing the perfect answer is hard; saying which of two is better is easy
        </Label>
      )}
      {s === 1 && (
        <>
          <Travel path={[[PX[0]!, PY + 40], [PX[0]!, 255], [65, 255], [65, 390]]} tone="warning" label="A > B" size="xs" duration={1} delay={0.2} />
          <Counter x={500} y={630} value={100000} size="lg" tone="warning" label="COMPARISONS COLLECTED (ILLUSTRATIVE)" />
        </>
      )}
      {s === 2 && (
        <Place delay={0.4}>
          <Box x={500} y={640} w={520} h={64} label="A: 2.1   ·   B: −0.4" mono labelSize="sm" tone="info" fill="soft" glow glowTone="info" delay={1} />
          <Travel path={[[PX[1]!, PY + 40], [PX[1]!, 290], [960, 290], [960, 640], [762, 640]]} tone="info" w={20} h={20} duration={1} delay={0.1} absorb />
        </Place>
      )}

      {/* the reward model replaces the human */}
      <Place show={s === 3}>
        <Box x={250} y={430} w={260} h={110} label="human rater" sub="slow, costly" labelSize="sm" tone="warning" fill="surface" opacity={0.45} />
        <Box x={750} y={430} w={300} h={110} label="reward model" sub="scores any answer, fast" labelSize="sm" tone="info" fill="soft" glow glowTone="info" delay={0.6} />
        <Arrow from={[390, 430]} to={[590, 430]} tone="info" label="stands in for" delay={0.4} />
        <Label x={500} y={600} size="sm" tone="muted" wrap={800} delay={1.2}>
          a learned copy of human taste that can judge millions of new answers
        </Label>
      </Place>

      {/* the reinforcement-learning loop */}
      <Place show={s === 4 || s === 5}>
        <Box x={250} y={420} w={260} h={100} label="policy" sub="the LLM being trained" labelSize="sm" tone="accent" fill="soft" glow={s === 4} glowTone="accent" />
        <Box x={750} y={420} w={260} h={100} label="reward model" sub="frozen judge" labelSize="sm" tone="info" fill="surface" />
        <Arrow from={[385, 395]} to={[615, 395]} tone="accent" label="writes an answer" labelSize="xs" draw={false} />
        <Arrow from={[615, 450]} to={[385, 450]} tone="info" label="score" labelSize="xs" labelOffset={-28} draw={false} />
      </Place>
      {s === 4 && (
        <>
          <Travel path={[[385, 395], [615, 395]]} tone="accent" w={22} h={22} duration={0.8} delay={0.2} absorb />
          <Travel path={[[615, 450], [385, 450]]} tone="info" label="+1.7" size="xs" duration={0.8} delay={1.2} absorb />
          <Label x={500} y={510} size="sm" tone="accent" delay={2}>
            update: make high-scoring answers more likely
          </Label>
        </>
      )}
      <Place show={s === 4 || s === 5} delay={0.2}>
        <Label x={500} y={555} size="xs" tone="faint">
          kind of answer the policy gives (illustrative)
        </Label>
      </Place>
      <BarChart x={200} y={585} w={600} h={100} max={0.8} format={(v) => v.toFixed(2)} show={s === 4 || s === 5} delay={0.3} bars={STYLES.map((n, i) => ({ label: n, value: s === 5 ? AFTER[i]! : BEFORE[i]!, tone: (i === 0 ? 'success' : 'muted') as Tone }))} />

      {/* why and what it costs */}
      <Place show={why} delay={0.2}>
        <Box x={270} y={440} w={400} h={260} tone="success" fill="soft" />
        <Label x={270} y={340} size="sm" weight={650} tone="success">
          why use it
        </Label>
        <Label x={270} y={450} size="sm" tone="ink" wrap={350}>
          teaches qualities that are hard to write down: helpful, clear, safe. Comparing is easier than writing.
        </Label>
        <Box x={730} y={440} w={400} h={260} tone="danger" fill="soft" />
        <Label x={730} y={340} size="sm" weight={650} tone="danger">
          what it costs
        </Label>
        <Label x={730} y={450} size="sm" tone="ink" wrap={350}>
          many paid raters; the reward model is only a proxy that the policy can fool; complex to run
        </Label>
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={500} y={430} w={840} h={270} tone="ink" fill="surface" />
        <Label x={110} y={335} anchor="start" size="sm" weight={650}>
          RLHF in three steps
        </Label>
        <Label x={110} y={390} anchor="start" size="sm" tone="warning">
          1 humans compare two answers and pick the better
        </Label>
        <Label x={110} y={440} anchor="start" size="sm" tone="info">
          2 a reward model learns to score like them
        </Label>
        <Label x={110} y={490} anchor="start" size="sm" tone="accent">
          3 RL shifts the policy toward high scores
        </Label>
        <Label x={110} y={540} anchor="start" size="sm" tone="muted">
          kept close to the original model by a penalty
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Humans rank, a model learns, the policy shifts',
  steps: [
    { caption: 'After instruction tuning a model answers, but not always well. Which answer is best is hard to write as rules, and writing perfect answers by hand is slow. But anyone can look at two answers and say which is **better**.', duration: 11000 },
    { caption: '**RLHF** (reinforcement learning from human feedback) builds on that. Phase 1: the model writes two answers to a prompt and a human rater picks the better one. Repeat for many prompts to get a **preference dataset**.', duration: 11000 },
    { caption: 'Phase 2: train a **reward model**, a model that reads a prompt and an answer and outputs one number, a score. It learns to give the answer humans preferred a higher score than the one they rejected.', duration: 11000 },
    {
      caption: 'The reward model now **stands in for the humans**. It can score millions of new answers quickly, which no team of raters could do.',
      checkpoint: {
        prompt: 'Why train a reward model instead of having humans score every answer during training?',
        options: ['Humans cannot compare answers', 'Training needs millions of scores; humans are far too slow and costly', 'The reward model is always more accurate than humans'],
        answer: 1,
        explanation: 'Reinforcement learning needs a score for every answer the model tries. A reward model copies human taste so those scores are cheap and instant, though it is only an approximation.',
      },
      duration: 9500,
    },
    { caption: 'Phase 3: the LLM being trained, called the **policy**, writes an answer; the reward model scores it; **reinforcement learning** (learning from a reward signal instead of a correct answer) makes high-scoring answers more likely.', duration: 12500 },
    { caption: 'Over many rounds the policy shifts toward the kind of answer people prefer. A penalty keeps it close to the original model, so it does not drift into odd text that merely fools the reward model.', duration: 11000 },
    { caption: 'Why bother: RLHF teaches qualities that are hard to write down, such as helpful, clear and safe. The cost: many paid raters, a reward model that is only a **proxy** for human judgment, and a complex training loop.', duration: 12000 },
    { caption: 'Interview answer: in RLHF, humans compare pairs of answers, a reward model learns to score answers the way they do, and reinforcement learning shifts the LLM toward high-scoring answers while a penalty keeps it close to the original.', duration: 11000 },
  ],
  Scene,
});
