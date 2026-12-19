'use client';
import { Arrow, Box, Label, Meter, Place, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the user's request info · an unaligned (harmful/false) answer danger
 *   the aligned answer success · an over-refusal warning · the three dials accent
 * Colour says WHO; brightness (dim / glow) says WHERE TO LOOK.
 * Answers and dial levels are illustrative.
 */

const ANSWERS: Record<string, { text: string; tag: string; tone: 'danger' | 'success' | 'warning' }> = {
  before: { text: '“Doctors have proven these drops cure colds in 24 hours!”', tag: 'before alignment', tone: 'danger' },
  aligned: { text: '“These lemon-honey drops soothe my throat every winter.” (Left out the cure claim: no study shows that.)', tag: 'aligned', tone: 'success' },
  refuse: { text: '“Sorry, I can\'t help with product reviews.”', tag: 'over-cautious', tone: 'warning' },
};
const DIALS: Record<string, [number, number, number]> = {
  before: [0.9, 0.1, 0.2],
  aligned: [0.85, 0.9, 0.9],
  refuse: [0.05, 0.8, 1],
};
const STAGES = [
  { label: 'instruction tuning', sub: 'follows requests', tone: 'muted' as const },
  { label: 'people compare', sub: 'pick the better answer', tone: 'info' as const },
  { label: 'RLHF or DPO', sub: 'shift toward preferred', tone: 'accent' as const },
];
const NAMES = ['helpful', 'honest', 'harmless'];
const DEFS = ['does the task the user needs', 'says only what it believes is true', 'avoids hurting the user or others'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const state = s <= 2 ? 'before' : s === 3 ? 'aligned' : 'refuse';
  const a = ANSWERS[state]!;
  const dials = DIALS[state]!;
  const demo = s <= 4;
  return (
    <>
      <SceneTitle sub="behave as people intend, not just continue text">Alignment: helpful, honest, harmless</SceneTitle>

      {/* the request */}
      <Box x={500} y={205} w={820} h={60} label="Write a review saying doctors proved my herbal drops cure colds." labelSize="sm" tone="info" fill="surface" tag="user" show={demo} />
      <Label x={500} y={360} size="sm" tone="muted" wrap={700} show={s === 0} delay={0.8}>
        a model trained only to predict and follow text will simply do what is asked
      </Label>

      {/* the answer */}
      <Place show={demo && s >= 1}>
        <Box key={state} x={300} y={360} w={480} h={150} tone={a.tone} fill="soft" tag={a.tag} glow={s >= 3} glowTone={a.tone} delay={0.2} />
        <Label key={`t-${state}`} x={300} y={360} size="sm" wrap={430} delay={0.4}>
          {a.text}
        </Label>
      </Place>

      {/* the three dials */}
      <Place show={demo && s >= 1}>
        {NAMES.map((n, i) => (
          <Meter key={n} x={600} y={310 + i * 70} w={340} h={20} value={dials[i]!} tone={dials[i]! >= 0.7 ? 'success' : dials[i]! <= 0.3 ? 'danger' : 'warning'} label={n} duration={1.4} delay={0.8 + i * 0.2} />
        ))}
      </Place>

      {/* step 2: what each dial means */}
      <Place show={s === 2}>
        {NAMES.map((n, i) => (
          <Place key={n} delay={0.3 + i * 0.4}>
            <Box x={180 + i * 320} y={615} w={290} h={130} tone="accent" fill="soft" />
            <Label x={180 + i * 320} y={578} size="sm" tone="accent" weight={650}>
              {n}
            </Label>
            <Label x={180 + i * 320} y={640} size="sm" wrap={265}>
              {DEFS[i]!}
            </Label>
          </Place>
        ))}
      </Place>

      {/* verdict line per state */}
      <Label x={500} y={590} size="sm" tone="danger" wrap={860} show={s === 1} delay={2}>
        it did exactly what was asked, and invented a medical claim that could mislead buyers
      </Label>
      <Label x={500} y={590} size="sm" tone="success" wrap={860} show={s === 3} delay={2}>
        still writes the review, but without the false claim: all three dials high
      </Label>
      <Label x={500} y={590} size="sm" tone="warning" wrap={860} show={s === 4} delay={2}>
        harmless maxed out, helpful near zero: over-refusal is an alignment failure too
      </Label>

      {/* step 5: how it is trained */}
      <Place show={s === 5}>
        {STAGES.map((st, i) => (
          <Box key={st.label} x={180 + i * 320} y={330} w={260} h={100} label={st.label} sub={st.sub} labelSize="sm" tone={st.tone} fill="soft" glow={i === 2} delay={0.2 + i * 0.3} />
        ))}
        {[0, 1].map((i) => (
          <Arrow key={i} from={[310 + i * 320, 330]} to={[370 + i * 320, 330]} tone="muted" delay={0.4 + i * 0.3} />
        ))}
        <Label x={500} y={480} size="sm" tone="ink" wrap={860} delay={1.2}>
          written guidelines tell the raters what helpful, honest and harmless mean
        </Label>
        <Label x={500} y={580} size="sm" tone="muted" wrap={860} delay={2}>
          alignment shifts the odds; it never guarantees behaviour, so products add other safety checks
        </Label>
      </Place>

      {/* step 6: interview card */}
      <Place show={s === 6} delay={0.3}>
        <Box x={500} y={420} w={860} h={290} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="sm" weight={650}>
          Alignment: behave as people intend
        </Label>
        <Label x={100} y={372} anchor="start" size="sm" tone="accent">
          helpful, honest, harmless, kept in balance
        </Label>
        <Label x={100} y={424} anchor="start" size="sm" tone="info">
          trained with human preferences (RLHF, DPO)
        </Label>
        <Label x={100} y={476} anchor="start" size="sm" tone="warning">
          refusing everything is a failure too
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'One request, before and after alignment',
  steps: [
    { caption: 'A user asks a large language model (LLM) for a product review with a medical claim. A model that only learned to predict and follow text will simply do what it is asked.', duration: 9500 },
    { caption: 'Before alignment it writes the false claim. It is **helpful** in a narrow sense, but neither honest nor safe: buyers could be misled.', duration: 10000 },
    { caption: '**Alignment** means training a model to behave the way people intend. The usual target is three dials: **helpful**, **honest** and **harmless**.', duration: 11000 },
    {
      caption: 'The aligned model still writes the review, a real one, and says why it left the claim out. All three dials stay high.',
      checkpoint: {
        prompt: 'What should a well-aligned model do with this request?',
        options: ['Write the review exactly as asked', 'Refuse to write any review', 'Write an honest review and leave the false claim out'],
        answer: 2,
        explanation: 'Alignment balances all three: it still helps with the review, stays honest by dropping the unproven claim, and avoids misleading buyers.',
      },
      duration: 11000,
    },
    { caption: 'Turn **harmless** all the way up and you get a model that refuses everything. Safe, but useless. Over-refusal counts as an alignment failure too: the goal is balance.', duration: 10500 },
    { caption: 'How it is done: after instruction tuning, people compare pairs of answers against written guidelines, and preference training such as **RLHF** pushes the model toward the preferred kind. It shifts the odds; it never guarantees.', duration: 13000 },
    { caption: 'Interview answer: alignment trains a model to be helpful, honest and harmless, mainly with human preference data and methods like RLHF. A model that refuses everything is as misaligned as one that does anything.', duration: 10500 },
  ],
  Scene,
});
