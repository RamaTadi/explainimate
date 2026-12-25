'use client';
import { Arrow, Box, Counter, Label, Meter, SceneTitle, Travel, defineChapter, useLessonClock, type Point } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input text ink · the LLM and its parameters accent · predicted output success
 *   training text info · limits / wrong ideas danger
 * Candidate probabilities are illustrative.
 */

const IN: Point = [175, 300];
const LLM: Point = [500, 400];
const OUT: Point = [840, 300];

const CANDIDATES = [
  { w: 'mat', p: 0.41 },
  { w: 'floor', p: 0.22 },
  { w: 'sofa', p: 0.12 },
];
const DATA = ['books', 'websites', 'code'];
const LIMITS = ['knows nothing after its training text', 'chatting does not teach it', 'plausible is not always true'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = c.during(0, 5);
  const looped = s >= 5;

  return (
    <>
      <SceneTitle sub="text goes in, the most likely next word comes out">What is a large language model</SceneTitle>

      {/* input → model → output */}
      <Box x={IN[0]} y={IN[1]} w={300} h={70} label={looped ? 'The cat sat on the mat' : 'The cat sat on the'} labelSize="sm" show={main} />
      <Label x={IN[0]} y={IN[1] - 56} size="xs" tone="faint" show={main}>text so far</Label>
      <Box x={LLM[0]} y={LLM[1]} w={300} h={340} radius={18} tone="accent" fill="soft" glow={s === 2 || s === 4} show={main} />
      <Label x={LLM[0]} y={265} size="sm" weight={650} tone="accent" show={main}>large language model</Label>
      <Arrow from={[IN[0] + 150, IN[1]]} to={[LLM[0] - 150, IN[1]]} tone="faint" show={main} />
      <Arrow from={[LLM[0] + 150, OUT[1]]} to={[OUT[0] - 100, OUT[1]]} tone="faint" show={main} />
      <Travel key={`in-${s}`} path={[[IN[0] + 150, IN[1]], [LLM[0] - 150, IN[1]]]} label="text" tone="ink" show={s === 0 || s === 5} duration={0.8} absorb />
      <Travel key={`out-${s}`} path={[[LLM[0] + 150, OUT[1]], [OUT[0] - 100, OUT[1]]]} label="next" tone="success" show={s === 1 || s === 5} delay={1} duration={0.7} absorb />
      <Box
        x={OUT[0]}
        y={OUT[1]}
        w={200}
        h={70}
        label={s === 0 ? '?' : looped ? '.' : 'mat'}
        labelSize="md"
        mono
        tone="success"
        fill={s === 0 ? 'surface' : 'soft'}
        glow={s === 1 || s === 5}
        glowTone="success"
        show={main}
        delay={s === 1 || s === 5 ? 1.7 : 0}
      />
      <Label x={OUT[0]} y={OUT[1] - 56} size="xs" tone="faint" show={main}>next word</Label>

      {/* step 1: a score for every possible next word */}
      {CANDIDATES.map((k, i) => (
        <Meter key={k.w} x={750} y={420 + i * 70} w={190} value={k.p} tone={i === 0 ? 'success' : 'muted'} label={k.w} valueLabel={k.p.toFixed(2)} show={s === 1} delay={0.2 + i * 0.15} />
      ))}
      <Label x={845} y={630} size="xs" tone="faint" show={s === 1}>illustrative scores</Label>

      {/* step 2: large = parameters */}
      <Counter x={LLM[0]} y={400} value={s >= 2 ? 7_000_000_000 : 0} size="md" tone="accent" label="PARAMETERS (7B MODEL)" show={c.during(2, 5)} />
      <Label x={LLM[0]} y={510} size="xs" tone="muted" wrap={280} show={c.during(2, 5)}>learned numbers (weights)</Label>

      {/* step 3: large = training text */}
      {DATA.map((d, i) => (
        <Box key={d} x={170} y={450 + i * 62} w={200} h={50} label={d} labelSize="sm" tone="info" fill="soft" show={s === 3} delay={i * 0.15} />
      ))}
      {DATA.map((d, i) => (
        <Travel key={`d-${d}-${s}`} path={[[270, 450 + i * 62], [LLM[0] - 150, 450 + i * 62]]} label="text" tone="info" show={s === 3} delay={0.6 + i * 0.3} duration={0.7} absorb />
      ))}
      <Label x={500} y={640} size="sm" tone="info" wrap={800} show={s === 3} delay={1.6}>far more text than a person could read in many lifetimes</Label>

      {/* step 4: knowledge lives in the parameters */}
      <Box x={170} y={510} w={240} h={96} dashed tone="danger" label="document library" sub="not inside the model" labelSize="sm" show={s === 4} />
      <Label x={500} y={640} size="sm" weight={650} tone="accent" wrap={820} show={s === 4} delay={0.4}>what it learned is stored in the parameters themselves</Label>

      {/* step 5: generation repeats */}
      <Travel key={`loop-${s}`} path={[[OUT[0], OUT[1] - 36], [OUT[0], 205], [IN[0], 205], [IN[0], IN[1] - 36]]} label="mat" tone="success" show={s === 5} duration={1.4} absorb />
      <Label x={500} y={640} size="sm" tone="muted" wrap={820} show={s === 5} delay={1.6}>add the word, predict again: that is how whole answers are written</Label>

      {/* step 6: fixed after training */}
      <Box x={500} y={300} w={640} h={80} tone="accent" fill="soft" label="parameters fixed after training" labelSize="sm" show={s === 6} />
      {LIMITS.map((l, i) => (
        <Box key={l} x={500} y={420 + i * 80} w={640} h={60} label={l} labelSize="sm" tone="danger" fill="soft" show={s === 6} delay={0.4 + i * 0.3} />
      ))}

      {/* summary */}
      <Box x={500} y={410} w={860} h={260} tone="accent" fill="soft" show={c.at(7)} />
      <Label x={500} y={330} size="md" weight={650} show={c.at(7)}>A huge next-word predictor</Label>
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={c.at(7)} delay={0.2}>
        An LLM is a neural network with billions of parameters, trained on huge amounts of text to predict what comes next. Repeating that prediction writes whole answers.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Text in, next word out',
  steps: [
    { caption: 'Some text goes into a model: "The cat sat on the". The model is a **large language model**, or **LLM**. What comes out?', duration: 8500 },
    { caption: 'Out comes one word: `mat`. The model scored every possible next word and the most likely one won. A **language model** is a model of how text goes on.', duration: 11000 },
    { caption: 'Why "large"? Inside is a neural network whose learned numbers, called **parameters**, number in the billions. A "7B" model has about 7 billion.', duration: 10500 },
    { caption: 'It is also large in data. It learned from books, websites and code by guessing each next word and nudging its parameters whenever it guessed wrong.', duration: 11000 },
    {
      caption: 'Everything it learned lives in the parameters. There is no library of saved documents inside that it searches when it answers.',
      checkpoint: {
        prompt: 'When an LLM answers a question, where does its knowledge come from?',
        options: ['It searches a stored library of documents', 'The numbers in its parameters', 'It reads the live internet each time'],
        answer: 1,
        explanation: 'Training compressed patterns from the text into the parameters. A plain LLM has no document store and no live internet unless an app adds them.',
      },
      duration: 10000,
    },
    { caption: 'To write more, the new word is added to the text and the model predicts again: "The cat sat on the mat" gives `.`. One word at a time, it writes whole answers.', duration: 11500 },
    { caption: 'After training the parameters are fixed. So it knows nothing after its training text was collected, chatting does not teach it, and a fluent answer can still be wrong.', duration: 12000 },
    { caption: 'Interview answer: an LLM is a neural network with billions of parameters, trained on huge amounts of text to predict the next word. It writes by repeating that prediction.', duration: 11000 },
  ],
  Scene,
});
