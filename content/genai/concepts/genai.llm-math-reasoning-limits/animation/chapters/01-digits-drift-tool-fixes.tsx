'use client';
import { Arrow, Box, Cells, CodeBlock, Label, Meter, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   prompt ink · the LLM accent · digits the model guesses warning
 *   correct digits / exact tool result success · wrong digits danger · the tool (code) info
 * The model's answer and the digit probabilities are illustrative; the true product is computed.
 */

const TRUTH = '12426253'.split(''); // 4837 * 2569
const MODEL = '12418753'.split(''); // an illustrative plausible-looking guess
const CX = 230; // left edge of the digit cells
const CELL = 64;
const GAP = 8;
const ROW_Y = 330;
const TRUTH_Y = 472;
const dx = (i: number) => cellX(CX, i, CELL, GAP);

// how many digits are written by each step
const written = { 0: 0, 1: 2, 2: 6, 3: 8 } as const;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const n = c.pick<number>(written);
  const compare = c.during(4, 5);
  const arith = c.during(0, 5);

  const modelVals = MODEL.map((d, i) => (i < n ? d : null));
  const hl: Record<number, Tone> = {};
  MODEL.forEach((d, i) => {
    if (i >= n) return;
    if (compare) hl[i] = d === TRUTH[i] ? 'success' : 'danger';
    else if ((s === 1 && i < 2) || (s === 2 && i >= 2 && i < 6) || (s === 3 && i >= 6)) hl[i] = 'warning';
  });
  const truthHl: Record<number, Tone> = {};
  TRUTH.forEach((d, i) => {
    truthHl[i] = d === MODEL[i] ? 'success' : 'danger';
  });

  return (
    <>
      <SceneTitle sub="each digit is a next-token guess, written left to right">Digits that drift</SceneTitle>

      {/* the prompt and the model */}
      <Box x={500} y={195} w={360} h={60} label="4837 × 2569 =" labelSize="md" mono show={arith} />
      <Label x={CX - 30} y={ROW_Y} anchor="end" size="xs" tone="faint" show={arith}>model</Label>
      <Cells values={modelVals} x={CX} y={ROW_Y} cell={CELL} gap={GAP} indices={false} highlight={hl} show={arith} />
      <Travel key={`w-${s}`} path={[[500, 225], [500, 262], [dx(Math.max(0, n - 1)), 262], [dx(Math.max(0, n - 1)), ROW_Y - 34]]} label="guess" tone="warning" show={s >= 1 && s <= 3} duration={0.9} absorb />

      {/* how sure is each guess? */}
      <Meter x={260} y={470} w={480} value={0.93} tone="success" label="first digit: 1" valueLabel="0.93" show={s === 1} delay={0.6} />
      <Label x={500} y={560} size="sm" tone="muted" wrap={820} show={s === 1} delay={1}>a rough estimate, 4,800 × 2,600 ≈ 12.5 million, gives the start</Label>
      {[
        ['next digit: 2', 0.24],
        ['next digit: 1', 0.22],
        ['next digit: 8', 0.19],
      ].map(([l, v], i) => (
        <Meter key={String(l)} x={260} y={460 + i * 62} w={480} value={Number(v)} tone={i === 1 ? 'warning' : 'muted'} label={String(l)} valueLabel={Number(v).toFixed(2)} show={s === 2} delay={0.5 + i * 0.15} />
      ))}
      <Label x={500} y={660} size="sm" tone="warning" wrap={820} show={s === 2} delay={1.2}>middle digits: no clear winner, so a plausible one is picked</Label>
      <Label x={500} y={480} size="sm" tone="muted" wrap={820} show={s === 3} delay={0.8}>right length, right start, right end: it looks correct</Label>

      {/* reveal: compare with the truth */}
      <Label x={CX - 30} y={TRUTH_Y} anchor="end" size="xs" tone="faint" show={compare}>truth</Label>
      <Cells values={TRUTH} x={CX} y={TRUTH_Y} cell={CELL} gap={GAP} indices={false} highlight={truthHl} show={compare} />
      <Label x={500} y={560} size="sm" tone="danger" show={s === 4} delay={0.4}>3 middle digits wrong</Label>

      {/* why: carries flow right to left, writing goes left to right */}
      <Arrow from={[dx(7), 390]} to={[dx(0), 390]} tone="danger" show={s === 5} />
      <Label x={500} y={414} size="xs" tone="danger" show={s === 5}>carries flow this way</Label>
      <Arrow from={[dx(0), 270]} to={[dx(7), 270]} tone="warning" show={s === 5} delay={0.4} />
      <Label x={500} y={247} size="xs" tone="warning" show={s === 5} delay={0.4}>the model writes this way</Label>
      <Label x={500} y={600} size="sm" tone="muted" wrap={820} show={s === 5} delay={0.8}>fixed work per token and no scratch paper: it cannot run the algorithm inside one guess</Label>

      {/* the same root, other weak spots */}
      {[
        ['arithmetic', 'middle digits drift'],
        ['counting letters', 'it sees tokens, not letters'],
        ['long plans', 'never goes back to revise'],
      ].map(([t, sub], i) => (
        <Box key={t} x={500} y={250 + i * 130} w={600} h={100} label={t} sub={sub} labelSize="md" tone="danger" fill="soft" show={s === 6} delay={i * 0.3} />
      ))}

      {/* the fix: a tool call */}
      <Box x={180} y={250} w={240} h={100} label="LLM" tone="accent" fill="soft" show={c.during(7, 7)} />
      <Box x={760} y={250} w={340} h={100} label="calculator tool" sub="runs real code" tone="info" fill="soft" show={c.during(7, 7)} />
      <Arrow from={[300, 230]} to={[590, 230]} tone="faint" show={s === 7} />
      <Arrow from={[590, 275]} to={[300, 275]} tone="faint" show={s === 7} />
      <Travel key={`call-${s}`} path={[[300, 230], [590, 230]]} label={'calculator("4837 * 2569")'} tone="accent" w={300} size="xs" show={s === 7} duration={1.2} absorb />
      <Travel key={`ret-${s}`} path={[[590, 275], [300, 275]]} label="12426253" tone="success" w={130} show={s === 7} delay={2.4} duration={1} absorb />
      <CodeBlock x={280} y={380} w={440} code={'print(4837 * 2569)\n# 12426253'} highlight={[1]} show={s === 7} delay={1.3} />
      <Box x={500} y={600} w={640} h={70} label="4837 × 2569 = 12,426,253" labelSize="md" mono tone="success" fill="soft" glow glowTone="success" show={s === 7} delay={3.5} />

      {/* summary */}
      <Box x={500} y={420} w={860} h={290} tone="accent" fill="soft" show={c.at(8)} />
      <Label x={500} y={330} size="md" weight={650} show={c.at(8)}>Guessing digits vs computing them</Label>
      <Label x={500} y={445} size="sm" tone="muted" wrap={780} show={c.at(8)} delay={0.2}>
        An LLM writes each digit as a next-token guess, so middle digits drift while the answer looks right. A tool call hands the exact work to code.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Digits that drift, and a tool that fixes them',
  steps: [
    { caption: 'Ask an LLM for `4837 × 2569`. It answers the only way it can: one token at a time, here one digit at a time, from left to right.', duration: 9500 },
    { caption: 'The first digits come easily. A rough estimate, about 4,800 × 2,600, says the answer starts near 12.5 million, a pattern the model has seen countless times.', duration: 11000 },
    { caption: 'The middle digits are different. The model\'s probabilities are spread out: no digit clearly wins. It picks a plausible one, then another.', duration: 10500 },
    { caption: 'The last digits arrive and the answer is complete: 12,418,753. Right length, right start, right end. It looks convincing.', duration: 9500 },
    {
      caption: 'Running the multiplication in code gives 12,426,253. Three middle digits drifted. The answer looked right and was wrong.',
      checkpoint: {
        prompt: 'Is the model\'s answer 12,418,753 correct?',
        options: ['Yes, it has the right size and ending', 'No, some middle digits are wrong'],
        answer: 1,
        explanation: 'The true product is 12,426,253. Start and end match, which is exactly what makes the error easy to miss.',
      },
      duration: 10000,
    },
    { caption: 'Why? Each middle digit depends on **carries** flowing right to left through every digit, but the model writes left to right. Each token gets a fixed amount of work and there is no scratch paper.', duration: 13000 },
    { caption: 'The same root explains other weak spots. Counting letters fails because the model sees tokens, not letters. Long plans go wrong because it never goes back to revise an early step.', duration: 12000 },
    { caption: 'The fix: a **tool**, a function the app lets the model call. The model writes `calculator("4837 * 2569")`, the app runs real code, and the exact result 12426253 comes back for the reply.', duration: 14000 },
    { caption: 'Interview answer: an LLM writes each digit as a next-token guess, with fixed work per token and no scratch paper, so middle digits drift while looking plausible. A calculator or code tool returns the exact result.', duration: 12500 },
  ],
  Scene,
});
