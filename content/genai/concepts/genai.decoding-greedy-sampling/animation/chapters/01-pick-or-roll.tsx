'use client';
import { Arrow, BarChart, Box, Dim, Label, Place, Pointer, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   next-token probabilities info · the chosen token accent
 *   greedy's weakness danger · sampled runs success
 * Probabilities are illustrative. The six sampled tokens are what Python's
 * random.choices gives with random.seed(7) (random numbers 0.32, 0.15, 0.65, 0.07, 0.54, 0.37).
 */

const TOKENS = ['tea', 'coffee', 'juice', 'soup'];
const PROBS = [0.5, 0.3, 0.15, 0.05];
const CUM = PROBS.map((_, i) => PROBS.slice(0, i).reduce((a, b) => a + b, 0)); // segment starts
const SX = 100;
const SW = 800;
const SY = 520;
const sx = (v: number) => SX + v * SW;
const tokenAt = (r: number) => TOKENS[CUM.findLastIndex((c0) => r >= c0)]!;

const ROLLS = [0.32, 0.15, 0.65, 0.07, 0.54, 0.37];
const RUN_Y = 680;
const RX = (i: number) => 140 + i * 145;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 8;
  const greedy = s >= 1 && s <= 3;
  const sampling = s >= 4 && s <= 6;
  const roll = c.pick<number | null>({ 0: null, 4: 0.32, 5: 0.65, 6: null });
  const picked = greedy ? 'tea' : roll !== null ? tokenAt(roll) : null;
  const runs: string[] = s === 2 || s === 3 ? Array(5).fill('tea') : s === 6 ? ROLLS.map(tokenAt) : [];

  return (
    <>
      <SceneTitle sub="two ways to choose the next token">Greedy vs sampling</SceneTitle>

      <Dim when={final || s === 7} to={0.08}>
        <Label x={60} y={170} anchor="start" size="sm" mono>
          {'"I’d like a cup of ___"'}
        </Label>
        <BarChart x={80} y={225} w={440} h={180} max={0.55} format={(v) => v.toFixed(2)} bars={TOKENS.map((t, i) => ({ label: t, value: PROBS[i]!, tone: (t === picked ? 'accent' : 'info') as Tone }))} />

        {/* greedy */}
        <Place show={greedy}>
          <Box x={780} y={260} w={300} h={70} label="greedy: take the tallest" labelSize="sm" tone="accent" fill="soft" />
          <Arrow from={[780, 297]} to={[780, 350]} tone="accent" />
          <Box x={780} y={385} w={130} h={56} label="tea" labelSize="md" mono tone="accent" fill="soft" glow={s === 1} />
        </Place>
        <Label x={780} y={470} size="sm" tone="danger" wrap={330} show={s === 3} delay={0.4}>
          same answer every time, but often bland or repetitive
        </Label>

        {/* sampling: probabilities laid end to end on a 0–1 line */}
        <Place show={sampling}>
          <Label x={780} y={270} size="sm" tone="accent" weight={650} wrap={300}>
            sampling: roll weighted dice
          </Label>
          {TOKENS.map((t, i) => (
            <Box key={t} x={sx(CUM[i]! + PROBS[i]! / 2)} y={SY} w={PROBS[i]! * SW - 4} h={56} tone={t === picked ? 'accent' : 'info'} fill="soft" label={t === 'soup' ? '' : t} labelSize="sm" mono glow={t === picked} />
          ))}
          <Label x={sx(0.975)} y={SY - 46} size="xs" tone="muted">
            soup
          </Label>
          <Label x={SX} y={SY - 46} size="xs" mono tone="muted">
            0
          </Label>
          <Label x={SX + SW} y={SY - 70} size="xs" mono tone="muted">
            1
          </Label>
        </Place>
        {roll !== null && <Pointer key={`r${roll}`} x={sx(roll)} y={SY + 30} dir="up" tone="accent" label={`random ${roll.toFixed(2)}`} delay={0.5} />}

        {/* runs */}
        <Label x={60} y={RUN_Y - 55} anchor="start" size="sm" tone="muted" show={runs.length > 0}>
          {s === 6 ? '6 sampled runs (seed 7):' : '5 greedy runs:'}
        </Label>
        {runs.map((t, i) => (
          <Box key={`${s === 6 ? 's' : 'g'}${i}`} x={RX(i)} y={RUN_Y} w={130} h={50} label={t} labelSize="sm" mono tone={s === 6 ? 'success' : 'accent'} fill="soft" delay={i * 0.25} />
        ))}
      </Dim>

      {/* when to use which */}
      {[
        { t: 'greedy', d: 'one right answer: extract a date, classify', tone: 'accent' as Tone },
        { t: 'sampling', d: 'natural, varied text: chat, writing', tone: 'success' as Tone },
        { t: 'beam search', d: 'keep several best partial sentences: translation', tone: 'info' as Tone },
      ].map((k, i) => (
        <Place key={k.t} show={s === 7} delay={i * 0.3} from="up">
          <Box x={200 + i * 300} y={400} w={270} h={220} tone={k.tone} fill="surface" />
          <Label x={200 + i * 300} y={330} size="md" weight={650} tone={k.tone}>
            {k.t}
          </Label>
          <Label x={200 + i * 300} y={420} size="sm" wrap={240}>
            {k.d}
          </Label>
        </Place>
      ))}

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={340} anchor="start" size="sm" weight={650}>
          Decoding = choosing one token from the probabilities
        </Label>
        <Label x={100} y={395} anchor="start" size="sm" tone="accent">
          greedy: always the most likely → repeatable, bland
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="success">
          sampling: in proportion to probability → varied
        </Label>
        <Label x={100} y={505} anchor="start" size="sm" tone="info">
          beam search: several best partial sentences
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Pick the tallest or roll the dice',
  steps: [
    { caption: 'After “I’d like a cup of”, the model gives every candidate token a probability (illustrative numbers). Now **one** token must be chosen. The rule for choosing is called **decoding**.', duration: 9500 },
    { caption: '**Greedy decoding** always takes the tallest bar: “tea”, with probability 0.5. No randomness at all.', duration: 7500 },
    { caption: 'So greedy is **deterministic**: run it five times, or a thousand, and you get “tea” every time. Good when there is one right answer.', duration: 8000 },
    { caption: 'The downside: the safest word always wins, so long greedy text tends to be **bland** and can get stuck repeating a phrase.', duration: 8000 },
    { caption: '**Sampling** rolls weighted dice. Lay the probabilities end to end on a line from 0 to 1, pick a random point, and take the token it lands on. A random 0.32 lands in “tea”.', duration: 11000 },
    {
      caption: 'A random 0.65 lands in **“coffee”**, which covers 0.5 to 0.8. Bigger probabilities cover more of the line, so they are picked more often, but not always.',
      checkpoint: {
        prompt: '“tea” covers 0 to 0.5, “coffee” 0.5 to 0.8, “juice” 0.8 to 0.95. The next random number is 0.65. Which token is picked?',
        options: ['tea: it is the most likely', 'coffee', 'juice'],
        answer: 1,
        explanation: '0.65 falls between 0.5 and 0.8, the stretch that belongs to “coffee”. Sampling does not always take the most likely token.',
      },
      duration: 10000,
    },
    { caption: 'Six sampled runs give tea, tea, coffee, tea, coffee, tea. Over many runs “tea” wins about half the time and “coffee” about 30%: replies **vary**, and read more naturally.', duration: 10500 },
    { caption: 'When to use which: greedy for one right answer; sampling for chat and writing. **Beam search** keeps several best partial sentences at once; it suits translation and has its own lesson.', duration: 11000 },
    { caption: 'Interview answer: decoding picks the next token from the probabilities. Greedy always takes the most likely one: repeatable but bland. Sampling draws in proportion to probability: varied and natural, occasionally wrong.', duration: 11000 },
  ],
  Scene,
});
