'use client';
import { Arrow, BarChart, Box, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input text ink · teacher and its soft labels info · student accent
 *   hard label from the text warning · the closing gap success
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * Probabilities are illustrative; the gaps (KL divergence) were computed with Python.
 */

const WORDS = ['mat', 'sofa', 'floor', 'car'];
const TEACHER = [0.6, 0.2, 0.15, 0.05];
const HARD = [1, 0, 0, 0];
const START = [0.25, 0.25, 0.25, 0.25];
const TRAINED = [0.55, 0.22, 0.16, 0.07];
const bars = (vals: number[], tone: 'info' | 'warning' | 'accent') => WORDS.map((w, i) => ({ label: w, value: vals[i]!, tone }));
const pct = (v: number) => v.toFixed(2);

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const intro = s <= 1;
  const compare = s >= 2 && s <= 3;
  const learn = s >= 4 && s <= 5;
  return (
    <>
      <SceneTitle sub="a small student learns to match a big teacher's probabilities">Knowledge distillation</SceneTitle>

      {/* steps 0–1: teacher and student */}
      <Place show={intro}>
        <Box x={250} y={440} w={340} h={280} label="teacher" sub="big model: strong, slow, costly" labelSize="md" tone="info" fill="soft" glow={s === 1} glowTone="info" />
        <Box x={760} y={430} w={180} h={150} label="student" sub="small, fast, cheap" labelSize="sm" tone="accent" fill="soft" />
        <Label x={760} y={560} size="sm" tone="muted" wrap={300}>
          trained on raw text alone, it is weaker
        </Label>
      </Place>
      <Box x={250} y={215} w={340} h={54} label="The cat sat on the ___" labelSize="sm" tone="ink" fill="surface" tag="input text" show={s === 1} />
      <Arrow from={[250, 242]} to={[250, 296]} tone="muted" show={s === 1} delay={0.4} />
      <Label x={700} y={250} size="sm" tone="info" wrap={300} show={s === 1} delay={1.2}>
        the teacher gives a probability to every word
      </Label>

      {/* steps 2–3: hard label vs soft labels */}
      <Place show={compare}>
        <BarChart x={70} y={240} w={380} h={260} max={1.15} bars={bars(HARD, 'warning')} format={pct} yLabel="hard label: the text says “mat”" />
        <BarChart x={550} y={240} w={380} h={260} max={1.15} bars={bars(TEACHER, 'info')} format={pct} yLabel="soft labels: the teacher's probabilities" delay={0.6} />
        <Label x={260} y={590} size="sm" tone="warning" wrap={380} delay={1.2}>
          every other word counts as equally wrong
        </Label>
      </Place>
      <Label x={740} y={590} size="sm" tone="info" wrap={380} show={s === 3} delay={0.4}>
        sofa and floor are nearly right; car is not
      </Label>
      <Label x={500} y={680} size="sm" tone="ink" wrap={860} show={s === 3} delay={1.2}>
        that extra knowledge comes free with every example
      </Label>

      {/* steps 4–5: the student matches the teacher */}
      <Place show={learn}>
        <BarChart x={70} y={240} w={380} h={260} max={1} bars={bars(TEACHER, 'info')} format={pct} yLabel="teacher (the target)" />
        <BarChart x={550} y={240} w={380} h={260} max={1} bars={bars(s === 5 ? TRAINED : START, 'accent')} format={pct} yLabel={s === 5 ? 'student after training' : 'student before training'} />
        <Arrow from={[460, 380]} to={[540, 380]} tone="muted" />
        <Meter x={200} y={640} w={600} value={s === 5 ? 0.007 / 0.35 : 0.324 / 0.35} tone={s === 5 ? 'success' : 'danger'} label="gap between them (KL divergence)" valueLabel={s === 5 ? '0.007' : '0.324'} duration={1.8} delay={s === 5 ? 0.8 : 0.3} />
      </Place>

      {/* step 6: LLM-style distillation on text */}
      <Place show={s === 6}>
        <Box x={200} y={300} w={260} h={110} label="teacher" sub="writes answers" labelSize="md" tone="info" fill="soft" />
        <Box x={800} y={300} w={260} h={110} label="student" sub="fine-tuned on them" labelSize="md" tone="accent" fill="soft" />
        <Arrow from={[330, 300]} to={[670, 300]} tone="muted" />
        {[0, 1, 2].map((k) => (
          <Travel key={`ans${k}`} path={[[330, 300], [670, 300]]} label="prompt → answer" tone="info" w={190} absorb delay={0.4 + k * 0.6} duration={1.4} />
        ))}
        <Label x={500} y={490} size="sm" tone="ink" wrap={820} delay={2.2}>
          when only the teacher's text is visible, it writes answers and the student learns from them: the same idea with hard labels
        </Label>
      </Place>

      {/* step 7: the payoff */}
      <Place show={s === 7}>
        <Label x={120} y={210} anchor="start" size="sm" tone="muted">
          illustrative, relative to the teacher
        </Label>
        {[
          { l: 'size', t: 1, st: 0.12 },
          { l: 'cost per answer', t: 1, st: 0.1 },
          { l: 'quality', t: 1, st: 0.85 },
        ].map((r, i) => (
          <Place key={r.l}>
            <Meter x={120} y={290 + i * 130} w={340} value={r.t} tone="info" label={`teacher: ${r.l}`} delay={0.2 + i * 0.3} />
            <Meter x={540} y={290 + i * 130} w={340} value={r.st} tone="accent" label={`student: ${r.l}`} delay={0.5 + i * 0.3} duration={1.2} />
          </Place>
        ))}
        <Label x={500} y={680} size="sm" tone="ink" wrap={860} delay={1.8}>
          much cheaper to serve; rarely matches the teacher on the hardest tasks
        </Label>
      </Place>

      {/* step 8: interview card */}
      <Place show={s === 8} delay={0.3}>
        <Box x={500} y={420} w={860} h={290} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="sm" weight={650}>
          Distillation: a small student copies a big teacher
        </Label>
        <Label x={100} y={372} anchor="start" size="sm" tone="info">
          it matches the teacher's soft probabilities
        </Label>
        <Label x={100} y={424} anchor="start" size="sm" tone="warning">
          which carry more than the one right token
        </Label>
        <Label x={100} y={476} anchor="start" size="sm" tone="accent">
          near-teacher quality, far cheaper to run
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'A small student copies a big teacher',
  steps: [
    { caption: 'A big **teacher** model answers well but is slow and costly to run. A small **student** model is cheap, but trained on raw text alone it is weaker.', duration: 9500 },
    { caption: 'Give the teacher some text: "The cat sat on the". Like any language model, it outputs a probability for every possible next word.', duration: 9000 },
    { caption: 'Compare what each source teaches. The training text gives a **hard label**: "mat" is right, everything else equally wrong. The teacher gives **soft labels**: a probability for each word.', duration: 11000 },
    {
      caption: 'The soft labels say **sofa** and **floor** are nearly right and **car** is not. That is knowledge about how words relate, and the student gets it with every example.',
      checkpoint: {
        prompt: 'Which target teaches a small model more per example?',
        options: ['The hard label: just “mat”', 'The teacher\'s soft probabilities', 'They teach exactly the same'],
        answer: 1,
        explanation: 'The soft labels also say which wrong answers are close (sofa, floor) and which are far (car). A hard label throws that away.',
      },
      duration: 11000,
    },
    { caption: 'The student sees the same text and makes its own guess, here an even spread. The loss measures the **gap** between its probabilities and the teacher\'s, called KL divergence.', duration: 11000 },
    { caption: 'Training nudges the student\'s weights to close the gap. After training its probabilities almost match the teacher\'s: the gap falls from 0.324 to 0.007.', duration: 10500 },
    { caption: 'For large language models you often see only the teacher\'s text. Then the teacher writes answers to many prompts and the student is fine-tuned on them: the same idea, with hard labels.', duration: 11000 },
    { caption: 'The payoff: a student a fraction of the teacher\'s size and cost that keeps much of its quality. It rarely matches the teacher on the hardest tasks.', duration: 10000 },
    { caption: 'Interview answer: distillation trains a small student to match a large teacher\'s output probabilities, its soft labels, not just the one correct token. Soft labels carry extra knowledge, so the student gets close to the teacher at far lower cost.', duration: 11500 },
  ],
  Scene,
});
