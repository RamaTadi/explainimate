'use client';
import { Arrow, BarChart, Box, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   teacher (strong model) info · student (model being trained) accent
 *   kept examples success · rejected examples danger · real human data warning
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 *
 * Collapse numbers come from a toy model (checked in Python, illustrative): each
 * generation trains only on the last one's output and slightly favours what is
 * already common (p_next ∝ p^1.5). Shares of six kinds of example, common → rare:
 *   gen 0 [0.30 0.25 0.18 0.12 0.09 0.06]  gen 3 [0.56 0.30 0.10 0.03 0.01 0.00]
 */

const KINDS = ['most common', 'common', 'medium', 'uncommon', 'rare', 'very rare'];
const SHORT = ['1', '2', '3', '4', '5', '6'];
const GEN0 = [0.3, 0.25, 0.18, 0.12, 0.09, 0.06];
const GEN3 = [0.56, 0.3, 0.1, 0.03, 0.01, 0.0];

interface Ex {
  id: string;
  text: string;
  ok: boolean;
  why: string;
}
const EXAMPLES: Ex[] = [
  { id: 'e1', text: 'Q: 17 × 3?  A: 51', ok: true, why: 'checked: correct' },
  { id: 'e2', text: 'Q: 23 × 4?  A: 82', ok: false, why: 'checked: wrong (92)' },
  { id: 'e3', text: 'Q: 17 × 3?  A: 51', ok: false, why: 'duplicate' },
  { id: 'e4', text: 'Q: a prime > 10?  A: 13', ok: true, why: 'judge: good' },
];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const gen = s === 1 || s === 2;
  const train = s === 3;
  const loop = s === 4 || s === 5;
  const fix = s === 6;
  const card = s === 7;

  return (
    <>
      <SceneTitle sub="generate, filter, train, and watch for collapse">Synthetic training data</SceneTitle>

      {/* hook: why not just use people */}
      <Place show={s === 0}>
        <Box x={280} y={400} w={380} h={200} tone="warning" fill="soft" tag="human-written examples" />
        <Label x={280} y={400} size="sm" wrap={340}>
          slow, expensive, and scarce for rare skills
        </Label>
        <Arrow from={[480, 400]} to={[580, 400]} tone="faint" delay={0.8} />
        <Box x={760} y={400} w={320} h={200} tone="info" fill="soft" tag="model-written examples" delay={1} glow glowTone="info" />
        <Label x={760} y={400} size="sm" wrap={280} delay={1}>
          fast, cheap, as many as you want
        </Label>
      </Place>

      {/* generate then filter */}
      <Place show={gen}>
        <Box x={150} y={320} w={220} h={110} label="teacher" sub="a strong model" labelSize="sm" tone="info" fill="soft" glow={s === 1} glowTone="info" />
        <Label x={150} y={440} size="xs" tone="muted" wrap={220}>
          seed: "write multiplication and prime questions with answers"
        </Label>
        {EXAMPLES.map((e, i) => {
          const judged = s === 2;
          const tone: Tone = judged ? (e.ok ? 'success' : 'danger') : 'ink';
          return (
            <Place key={e.id} x={0} y={0} opacity={judged && !e.ok ? 0.55 : 1}>
              <Box x={560} y={235 + i * 105} w={360} h={70} label={e.text} labelSize="sm" mono tone={tone} fill={judged ? 'soft' : 'surface'} delay={s === 1 ? 0.6 + i * 0.35 : 0} />
              <Label x={760} y={235 + i * 105} anchor="start" size="xs" tone={e.ok ? 'success' : 'danger'} weight={650} show={judged} delay={0.4 + i * 0.3}>
                {e.why}
              </Label>
            </Place>
          );
        })}
        <Label x={560} y={680} size="sm" tone="success" show={s === 2} delay={1.8}>
          keep only what passes the checks
        </Label>
      </Place>
      {s === 1 && EXAMPLES.map((e, i) => <Travel key={`t${e.id}`} path={[[262, 320], [378, 235 + i * 105]]} tone="info" w={16} h={16} duration={0.5} delay={0.3 + i * 0.35} absorb />)}

      {/* train the student */}
      <Place show={train}>
        <Box x={220} y={360} w={260} h={110} label="kept examples" sub="checked, unique" labelSize="sm" tone="success" fill="soft" />
        <Box x={720} y={360} w={260} h={110} label="student" sub="model being trained" labelSize="sm" tone="accent" fill="soft" glow glowTone="accent" delay={1} />
        <Arrow from={[352, 360]} to={[588, 360]} tone="faint" draw={false} />
        <Meter x={250} y={560} w={500} h={20} value={train ? 0.75 : 0.3} tone="accent" label="student's skill on arithmetic (illustrative)" duration={1.2} delay={1.2} />
      </Place>
      {train && <Travel path={[[352, 360], [588, 360]]} tone="success" w={22} h={22} duration={0.8} delay={0.3} absorb />}

      {/* the collapse loop */}
      <Place show={loop}>
        <Label x={500} y={200} size="sm" tone="ink" weight={650}>
          {s === 4 ? 'generation 0: trained on real data' : 'generation 3: trained only on generation 2\'s output'}
        </Label>
        <Label x={500} y={240} size="xs" tone="faint">
          share of each kind of example the model produces (toy model, illustrative)
        </Label>
        <BarChart x={180} y={290} w={640} h={260} max={0.6} format={(v) => v.toFixed(2)} bars={SHORT.map((k, i) => ({ label: k, value: s === 5 ? GEN3[i]! : GEN0[i]!, tone: (i >= 4 ? (s === 5 ? 'danger' : 'warning') : 'info') as Tone }))} />
        <Label x={500} y={640} size="xs" tone="muted">
          {`1 = ${KINDS[0]}  …  6 = ${KINDS[5]}`}
        </Label>
        <Label x={500} y={690} size="sm" tone="danger" wrap={820} show={s === 5} delay={1.2}>
          rare cases vanish; common ones take over: model collapse
        </Label>
      </Place>

      {/* fixes */}
      <Place show={fix}>
        {(
          [
            ['keep mixing in real human data', 'warning'],
            ['verify and filter every batch', 'success'],
            ['measure diversity, not only accuracy', 'info'],
            ['test on real held-out data', 'accent'],
          ] as [string, Tone][]
        ).map(([t, tone], i) => (
          <Box key={t} x={500} y={240 + i * 105} w={720} h={78} label={t} labelSize="sm" tone={tone} fill="soft" delay={0.2 + i * 0.35} />
        ))}
      </Place>

      <Place show={card} delay={0.3}>
        <Box x={500} y={430} w={840} h={270} tone="ink" fill="surface" />
        <Label x={110} y={335} anchor="start" size="sm" weight={650}>
          Synthetic data in one breath
        </Label>
        <Label x={110} y={390} anchor="start" size="sm" tone="info">
          a strong model writes training examples
        </Label>
        <Label x={110} y={440} anchor="start" size="sm" tone="success">
          checks keep only correct, unique, good ones
        </Label>
        <Label x={110} y={490} anchor="start" size="sm" tone="danger">
          training only on own output → model collapse
        </Label>
        <Label x={110} y={540} anchor="start" size="sm" tone="warning">
          fix: mix in real data, filter, test on real data
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Generate, filter, and the collapse trap',
  steps: [
    { caption: 'Training a model needs many good examples, and human-written ones are slow, expensive and scarce for rare skills. **Synthetic data** is training data written by a model instead.', duration: 9500 },
    { caption: 'Step 1, **generate**: a strong model, the **teacher**, gets seed instructions ("write multiplication questions with answers") and produces thousands of examples. Models make mistakes, so some of these are wrong.', duration: 11000 },
    { caption: 'Step 2, **filter**: run checks and keep only what passes. Verify answers that can be checked (recompute the sum, run the code), drop duplicates, and let a judge model score the rest. Filtering is what makes synthetic data useful.', duration: 12500 },
    { caption: 'Step 3, **train**: a **student** model, often smaller, is fine-tuned on the kept examples and gets better at the skill. Teaching a small model from a big one\'s outputs is a form of distillation.', duration: 10500 },
    {
      caption: 'Now the trap. Suppose each new model trains only on the unfiltered output of the previous one. Generation 0 learned from real data and produces common and rare kinds of example.',
      checkpoint: {
        prompt: 'Each generation slightly favours what is already common in its training data. After three generations, what happens to the rare kinds of example?',
        options: ['They stay the same', 'They shrink toward zero while common ones take over', 'They become more common'],
        answer: 1,
        explanation: 'Each round under-produces rare cases a little, and the next model learns from that thinner data. The losses compound, so the tails disappear.',
      },
      duration: 10500,
    },
    { caption: 'By generation 3 (toy numbers) the rare kinds have almost vanished and the most common kind has grown from 30% to 56%. Errors also compound. This loss of variety and quality is called **model collapse**.', duration: 12000 },
    { caption: 'The fixes: keep mixing in **real human data**, verify and filter every batch, measure **diversity** and not only accuracy, and always test on real held-out data that no model wrote.', duration: 10500 },
    { caption: 'Interview answer: synthetic data is model-written training data. A strong model generates examples, checks keep only correct and unique ones, and a student trains on them. Training only on unfiltered model output causes model collapse; mixing in real data prevents it.', duration: 12000 },
  ],
  Scene,
});
