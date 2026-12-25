'use client';
import { BarChart, Box, Dim, Label, Meter, Place, SceneTitle, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   probabilities info · the temperature dial accent · the top token success
 *   high-temperature risk danger · two diverging runs warning
 * Logits are illustrative; probabilities are softmax(logits / T), computed below.
 */

const TOKENS = ['blue', 'clear', 'grey', 'falling'];
const LOGITS = [3.0, 2.0, 1.0, 0.5];
const probs = (T: number) => {
  const e = LOGITS.map((z) => Math.exp(z / T));
  const sum = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / sum);
};
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : String(Number(v.toFixed(2))));

const RUN_A = ['The', 'sky', 'is', 'blue', 'today'];
const RUN_B = ['The', 'sky', 'is', 'clear', 'tonight'];
const TX = (i: number) => 230 + i * 150;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const barsPart = s <= 4;
  const T = c.pick<number>({ 0: 1, 2: 0.5, 3: 0.1, 4: 2 });
  const p = probs(T);
  const top: Tone = 'success';

  return (
    <>
      <SceneTitle sub="one dial: how peaked or flat the probabilities are">Temperature</SceneTitle>

      <Dim when={final} to={0.08}>
        <Place show={barsPart}>
          <Label x={60} y={170} anchor="start" size="sm" mono>
            {'"The sky is ___"'}
          </Label>
          <BarChart x={70} y={250} w={520} h={250} max={1} format={(v) => v.toFixed(2)} bars={TOKENS.map((t, i) => ({ label: t, value: p[i]!, tone: (i === 0 ? top : 'info') as Tone }))} />

          {/* the dial */}
          <Meter x={660} y={250} w={280} h={18} value={T / 2} tone="accent" label="temperature" valueLabel={`T = ${T}`} />
          {[0, 1, 2].map((v) => (
            <Label key={v} x={660 + (v / 2) * 280} y={295} size="xs" mono tone="muted">
              {String(v)}
            </Label>
          ))}

          {/* the mechanism */}
          <Place show={s >= 1}>
            <Box x={800} y={385} w={300} h={64} tone="accent" fill="soft" label="softmax(logits ÷ T)" labelSize="sm" mono />
            <Label x={660} y={460} anchor="start" size="xs" tone="muted">
              logits ÷ T:
            </Label>
            <Label x={660} y={495} anchor="start" size="sm" mono tone="accent">
              {LOGITS.map((z) => fmt(z / T)).join(' · ')}
            </Label>
          </Place>
          <Label x={800} y={580} size="sm" tone="success" wrap={300} show={s === 2} delay={0.6}>
            gaps stretched → the top token dominates
          </Label>
          <Label x={800} y={580} size="sm" tone="success" wrap={300} show={s === 3} delay={0.6}>
            near 0: always the top token = greedy
          </Label>
          <Label x={800} y={580} size="sm" tone="danger" wrap={300} show={s === 4} delay={0.6}>
            gaps squeezed → unlikely tokens picked more
          </Label>
          <Label x={800} y={580} size="sm" tone="muted" wrap={300} show={s <= 1}>
            T = 1: the model’s own probabilities
          </Label>
        </Place>

        {/* low vs high */}
        <Place show={s === 5}>
          <Box x={270} y={400} w={400} h={260} tone="success" fill="soft" />
          <Label x={270} y={310} size="md" weight={650} tone="success">
            low (near 0)
          </Label>
          <Label x={270} y={410} size="sm" wrap={350}>
            focused, repeatable: extraction, classification, code, facts
          </Label>
          <Box x={730} y={400} w={400} h={260} tone="danger" fill="soft" delay={0.4} />
          <Label x={730} y={310} size="md" weight={650} tone="danger" delay={0.4}>
            high (above 1)
          </Label>
          <Label x={730} y={410} size="sm" wrap={350} delay={0.4}>
            varied, “creative”: brainstorming; also wanders and errs more
          </Label>
          <Label x={500} y={600} size="sm" tone="accent" weight={650} delay={1}>
            temperature changes randomness, not knowledge
          </Label>
        </Place>

        {/* run to run */}
        <Place show={s === 6}>
          <Label x={60} y={220} anchor="start" size="sm" tone="muted">
            same prompt, T = 1, two runs:
          </Label>
          {RUN_A.map((t, i) => (
            <Box key={`a${i}`} x={TX(i)} y={300} w={130} h={56} label={t} labelSize="sm" mono tone={i >= 3 ? 'warning' : 'ink'} fill="soft" delay={i * 0.2} />
          ))}
          {RUN_B.map((t, i) => (
            <Box key={`b${i}`} x={TX(i)} y={390} w={130} h={56} label={t} labelSize="sm" mono tone={i >= 3 ? 'warning' : 'ink'} fill="soft" delay={i * 0.2} />
          ))}
          <Label x={100} y={300} size="sm" mono tone="muted">
            run 1
          </Label>
          <Label x={100} y={390} size="sm" mono tone="muted">
            run 2
          </Label>
          <Label x={TX(3)} y={470} size="sm" tone="warning" wrap={400} delay={1.2}>
            one different draw → a different path
          </Label>
          <Label x={500} y={590} size="sm" tone="muted" wrap={820} delay={1.8}>
            even T = 0 is not a strict guarantee: tiny numeric differences on the server can flip a near-tie
          </Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={340} anchor="start" size="sm" weight={650}>
          Temperature: softmax(logits ÷ T)
        </Label>
        <Label x={100} y={395} anchor="start" size="sm" tone="success">
          low T: sharper, near 0 = greedy, repeatable
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="danger">
          high T: flatter, more varied, more mistakes
        </Label>
        <Label x={100} y={505} anchor="start" size="sm" tone="accent">
          changes randomness, not knowledge
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Sharpen or flatten the bars',
  steps: [
    { caption: 'After “The sky is”, the model’s probabilities favour “blue” at 0.63 (illustrative numbers). With sampling, these bars decide how likely each token is to be drawn. **Temperature** reshapes them first.', duration: 10000 },
    { caption: 'The mechanism: the model’s raw scores, **logits**, are divided by the temperature T before softmax turns them into probabilities. At T = 1 nothing changes.', duration: 9500 },
    { caption: 'Turn T down to **0.5**. Dividing by 0.5 doubles every logit, so the **gaps** double too: 6, 4, 2, 1. “blue” jumps to 0.86. The bars get **sharper**.', duration: 10500 },
    { caption: 'Turn it down to **0.1** and “blue” takes essentially all the probability. As T approaches 0, sampling becomes **greedy decoding**: the same top token every time.', duration: 10000 },
    {
      caption: 'Turn T **up** to 2. Dividing by 2 halves the gaps: 1.5, 1, 0.5, 0.25. The bars **flatten**: “blue” drops to 0.44 and even “falling” gets 0.13.',
      checkpoint: {
        prompt: 'Temperature goes from 1 up to 2, so every logit is divided by 2. What happens to the tallest bar, “blue” at 0.63?',
        options: ['It grows taller', 'It shrinks: the bars flatten', 'It stays at 0.63'],
        answer: 1,
        explanation: 'Halving the logits halves the gaps between them, so the probabilities move closer together: “blue” falls to 0.44 while unlikely tokens rise.',
      },
      duration: 10500,
    },
    { caption: 'Low temperature: focused, repeatable output for extraction, classification, code and facts. High: more varied, good for brainstorming, but it wanders and errs more. It changes **randomness, not knowledge**.', duration: 11500 },
    { caption: 'Why outputs vary run to run: each run rolls new dice. One different draw, “clear” instead of “blue”, sends the rest of the reply down another path. Even T = 0 is not a strict guarantee of identical text.', duration: 12000 },
    { caption: 'Interview answer: temperature divides the logits before softmax. Low temperature sharpens the probabilities toward the top token, near 0 acting like greedy; high temperature flattens them for more varied replies. It changes randomness, not knowledge.', duration: 11500 },
  ],
  Scene,
});
