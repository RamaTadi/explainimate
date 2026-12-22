'use client';
import { Box, Cells, Counter, Dim, Label, Meter, Place, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   context text ink · draft model and its guesses warning · big model and its picks info
 *   accepted tokens success · rejected guess danger · the result in focus accent
 * The tokens and the average speed-up are illustrative.
 */

const CX = 470;
const CELL = 100;
const GAP = 12;
const px = (i: number) => cellX(CX, i, CELL, GAP);
const OUT_Y = 240;
const DRAFT_Y = 370;
const BIG_Y = 540;
const DRAFT = ['mat', '.', 'It', 'was'];
const BIG = ['mat', '.', 'It', 'is'];

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const rows = s >= 1 && s <= 5;
  const verified = s >= 3 && s <= 5;
  const draftHl: Record<number, Tone> = {};
  DRAFT.forEach((_, i) => (draftHl[i] = verified ? (i < 3 ? 'success' : 'danger') : 'warning'));
  const kept = s === 5 ? [BIG[0]!, null, null, null] : verified ? BIG : [null, null, null, null];
  const keptHl: Record<number, Tone> = s === 5 ? { 0: 'accent' } : { 0: 'success', 1: 'success', 2: 'success', 3: 'accent' };
  const draftVals = s === 5 ? ['sofa', '.', 'It', 'was'] : DRAFT;
  if (s === 5) {
    draftHl[0] = 'danger';
    draftHl[1] = 'muted' as Tone;
    draftHl[2] = 'muted' as Tone;
    draftHl[3] = 'muted' as Tone;
  }

  return (
    <>
      <SceneTitle sub="a small model guesses, the big model checks all guesses in one pass">Speculative decoding</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* 0: why checking is cheap */}
        <Place show={s === 0}>
          <Box x={500} y={320} w={420} h={90} tone="info" fill="soft" label="big model: one forward pass" sub="mostly spent reading all the weights" labelSize="sm" />
          <Meter x={100} y={480} w={800} value={0.8} tone="info" label="time for a pass that makes 1 token" delay={0.4} />
          <Meter x={100} y={580} w={800} value={0.84} tone="info" label="time for a pass that checks 4 known tokens" valueLabel="about the same" delay={0.9} />
        </Place>

        <Place show={rows}>
          <Label x={60} y={OUT_Y} anchor="start" size="sm" mono>The cat sat on the</Label>
          <Cells x={CX} y={OUT_Y} cell={CELL} gap={GAP} values={kept} highlight={verified ? keptHl : {}} indices={false} mono={false} />
          <Label x={60} y={DRAFT_Y - 14} anchor="start" size="sm" tone="warning" weight={650}>draft model</Label>
          <Label x={60} y={DRAFT_Y + 18} anchor="start" size="xs" tone="muted">small, fast, guesses</Label>
          <Cells x={CX} y={DRAFT_Y} cell={CELL} gap={GAP} values={draftVals} highlight={draftHl} indices={false} mono={false} stagger={s === 1 ? 0.45 : 0.04} />
          <Place show={s >= 2}>
            <Label x={60} y={BIG_Y - 14} anchor="start" size="sm" tone="info" weight={650}>big model</Label>
            <Label x={60} y={BIG_Y + 18} anchor="start" size="xs" tone="muted">one pass: what it would pick</Label>
            <Cells x={CX} y={BIG_Y} cell={CELL} gap={GAP} values={s === 5 ? ['mat', null, null, null] : BIG} highlight={s === 5 ? { 0: 'info' } : { 0: 'info', 1: 'info', 2: 'info', 3: 'info' }} indices={false} mono={false} delay={s === 2 ? 1.4 : 0} />
          </Place>
        </Place>

        {/* 2: one verification pass */}
        {s === 2 && DRAFT.map((t, i) => <Travel key={`v-${i}`} path={[[px(i), DRAFT_Y + 52], [px(i), BIG_Y - 52]]} tone="warning" w={24} h={24} duration={0.9} delay={0.3} absorb />)}
        <Label x={500} y={650} size="sm" tone="info" show={s === 2} delay={1.6}>all four checked together, in one big-model pass</Label>

        {/* 3: compare and accept */}
        <Place show={s === 3 || s === 4}>
          {['✓', '✓', '✓', '✗'].map((m, i) => (
            <Label key={`m${i}`} x={px(i)} y={(DRAFT_Y + BIG_Y) / 2} size="md" tone={i < 3 ? 'success' : 'danger'} weight={700} delay={s === 3 ? 0.3 + i * 0.4 : 0}>{m}</Label>
          ))}
          {s === 3 && <Travel key="fix" path={[[px(3), BIG_Y - 52], [px(3) + 56, (DRAFT_Y + BIG_Y) / 2], [px(3), OUT_Y + 52]]} label="is" tone="info" duration={1.2} delay={2} absorb />}
          <Counter x={240} y={650} value={1} size="lg" tone="info" label="BIG-MODEL PASSES" />
          <Counter x={760} y={650} value={4} size="lg" tone="accent" label="NEW TOKENS" delay={s === 3 ? 2.6 : 0} />
        </Place>

        <Label x={500} y={715} size="sm" tone="success" show={s === 4} delay={0.4}>every kept token = exactly the big model’s own choice</Label>

        {/* 5: worst case */}
        <Place show={s === 5}>
          <Label x={px(0)} y={(DRAFT_Y + BIG_Y) / 2} size="md" tone="danger" weight={700}>✗</Label>
          <Label x={(px(1) + px(3)) / 2} y={(DRAFT_Y + BIG_Y) / 2} size="xs" tone="muted">discarded</Label>
          <Label x={500} y={650} size="sm" tone="accent" wrap={940} delay={0.6}>worst: 1 token, the big model’s own · best: 4 guesses + 1 = 5</Label>
        </Place>

        {/* 6: when it helps */}
        <Place show={s === 6}>
          <Meter x={100} y={300} w={800} value={0.25} tone="info" label="normal decoding: tokens per big-model pass" valueLabel="1" delay={0.3} />
          <Meter x={100} y={400} w={800} value={0.7} tone="accent" label="speculative, often-right draft (illustrative)" valueLabel="≈ 3" delay={0.7} />
          <Label x={100} y={490} anchor="start" size="sm" tone="success" wrap={800} delay={1.2}>high acceptance: predictable text, like code</Label>
          <Label x={100} y={550} anchor="start" size="sm" tone="danger" wrap={800} delay={1.6}>little gain under heavy batching: the GPU has no spare compute</Label>
        </Place>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={880} h={300} tone="ink" fill="surface" />
        <Label x={100} y={320} anchor="start" size="md" weight={650}>Speculative decoding</Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="warning">a small draft model guesses several tokens</Label>
        <Label x={100} y={425} anchor="start" size="sm" tone="info">the big model checks them all in one pass</Label>
        <Label x={100} y={470} anchor="start" size="sm" tone="success">keep the matching prefix + its own next token</Label>
        <Label x={100} y={515} anchor="start" size="sm" tone="accent">output identical; several tokens per big pass</Label>
        <Label x={100} y={560} anchor="start" size="sm" tone="muted">gain depends on how often the draft is right</Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Draft cheaply, verify in one pass',
  steps: [
    { caption: 'In decode, the big model makes one token per forward pass, and each pass is mostly spent reading its weights. Checking 4 **known** tokens in one pass works like prefill: in parallel, for about the same time as making 1.', duration: 13000 },
    { caption: 'So let a small, fast **draft model** guess ahead. After “The cat sat on the”, it quickly proposes four tokens, one after another: “mat”, “.”, “It”, “was”.', duration: 11000 },
    { caption: 'Now the big model runs **one** forward pass over the text plus all four guesses. At each position it computes the token it would have picked itself: “mat”, “.”, “It”, “is”.', duration: 11500 },
    {
      caption: 'Compare from the left. The first three match, so they are **kept**. At the first mismatch, “was” is thrown away and the big model’s own “is” is used. One big-model pass produced **four** tokens.',
      checkpoint: {
        prompt: 'The draft guessed “mat . It was”; the big model would pick “mat . It is”. How many new tokens does this one big-model pass produce?',
        options: ['3: only the matching guesses', '4: the three matches plus the big model’s “is”', '1: any mismatch cancels the round'],
        answer: 1,
        explanation: 'Matching guesses are kept, and the same pass already computed the big model’s own token at the first mismatch, so that one is kept too.',
      },
      duration: 13500,
    },
    { caption: 'Why is the output **identical** to the big model alone? Every kept token is exactly the one the big model would have produced. The draft never decides the text; it only decides how many tokens get checked per pass.', duration: 12500, notes: 'With random sampling instead of always taking the top token, an accept-or-reject rule based on both models’ probabilities keeps the big model’s output distribution exactly the same.' },
    { caption: 'Worst case: the very first guess is wrong. The round still yields one token, the big model’s own, just like normal decoding, plus some wasted draft work. Best case: all four match, and the pass adds a fifth token.', duration: 12500 },
    { caption: 'The speed-up depends on the **acceptance rate**, how often the draft agrees. Predictable text like code does well. And it needs spare compute: under heavy batching the extra checking competes with other requests.', duration: 12500 },
    { caption: 'Interview answer: a small draft model proposes several tokens; the big model verifies them in one forward pass and keeps the matching prefix plus its own token at the first mismatch. Output is unchanged, but each expensive pass yields several tokens.', duration: 12500 },
  ],
  Scene,
});
