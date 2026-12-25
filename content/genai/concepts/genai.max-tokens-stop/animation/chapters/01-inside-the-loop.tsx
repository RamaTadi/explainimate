'use client';
import { Arrow, BarChart, Box, Dim, Label, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the generation loop ink · the new token in flight warning · stop checks danger
 *   chances before any penalty info · chances after a penalty accent
 * Scores and penalty values are illustrative; chances are softmax of the scores, computed below.
 */

const LOOP = [
  { key: 'score', label: 'score each candidate', y: 190 },
  { key: 'pen', label: 'adjust scores: penalties', y: 290 },
  { key: 'pick', label: 'pick one token', y: 390 },
  { key: 'add', label: 'append it to the reply', y: 490 },
  { key: 'check', label: 'check: stop now?', y: 600 },
];
const LX = 290;
const LW = 320;

const CHECKS: { title: string; ex: string; why: string; tone: Tone; from: number }[] = [
  { title: '1 · end token', ex: 'Paris is the capital.<end>', why: 'finished naturally → “stop”', tone: 'danger', from: 2 },
  { title: '2 · stop sequence', ex: 'Done.\\nUser:  ← trimmed', why: 'stop text cut off → “stop”', tone: 'danger', from: 3 },
  { title: '3 · max_tokens', ex: '50 of 50 tokens used', why: 'cut where it is → “length”', tone: 'danger', from: 4 },
];
const CY = (i: number) => 230 + i * 160;

const TOKENS = ['very', 'good', 'nice', '.'];
const BASE = [2.0, 1.6, 1.2, 0.8];
const COUNT = [3, 0, 0, 0];
const softmax = (z: readonly number[]) => {
  const e = z.map(Math.exp);
  const t = e.reduce((a, b) => a + b, 0);
  return e.map((v) => v / t);
};
const FREQ = BASE.map((v, i) => v - COUNT[i]! * 0.5);
const PRES = BASE.map((v, i) => v - (COUNT[i]! > 0 ? 0.5 : 0));

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const loopPart = s <= 4;
  const final = s === 9;
  const after = s === 6 || s === 7 ? FREQ : PRES;
  const afterName = s <= 7 ? 'frequency penalty 0.5' : 'presence penalty 0.5';
  const hiLoop = c.pick<string[]>({ 0: [], 1: ['score', 'pick', 'add'], 2: ['check'], 5: [] });

  return (
    <>
      <SceneTitle sub="one token per turn, with checks after each">Inside the generation loop</SceneTitle>

      <Dim when={final} to={0.08}>
        {/* the loop */}
        <Place show={loopPart}>
          {LOOP.map((b, i) => (
            <Box key={b.key} x={LX} y={b.y} w={LW} h={62} label={b.label} labelSize="sm" tone={b.key === 'check' ? 'danger' : hiLoop.includes(b.key) ? 'accent' : 'ink'} fill={hiLoop.includes(b.key) ? 'soft' : 'surface'} glow={b.key === 'check' && s >= 2} glowTone="danger" delay={i * 0.12} />
          ))}
          {LOOP.slice(0, -1).map((b, i) => (
            <Arrow key={`a${b.key}`} from={[LX, b.y + 31]} to={[LX, LOOP[i + 1]!.y - 31]} tone="muted" />
          ))}
          <Arrow from={[LX - LW / 2, 600]} to={[LX - LW / 2, 190]} bend={-0.12} tone="muted" />
          <Label x={62} y={395} size="xs" tone="muted">
            {'next\nturn'}
          </Label>
        </Place>
        {s === 1 && <Travel key="tok" path={[[LX + LW / 2 + 22, 190], [LX + LW / 2 + 22, 600]]} tone="warning" label="token" w={90} h={36} duration={2.4} delay={0.4} />}

        {/* the three stop checks */}
        {CHECKS.map((k, i) => (
          <Place key={k.title} show={loopPart && s >= k.from} from="right">
            <Box x={720} y={CY(i)} w={460} h={130} tone={k.tone} fill="soft" glow={s === k.from} glowTone="danger" />
            <Label x={510} y={CY(i) - 40} anchor="start" size="sm" weight={650} tone="danger">
              {k.title}
            </Label>
            <Label x={510} y={CY(i)} anchor="start" size="sm" mono>
              {k.ex}
            </Label>
            <Label x={510} y={CY(i) + 40} anchor="start" size="sm" tone="muted">
              {k.why}
            </Label>
          </Place>
        ))}

        {/* penalties: repetition */}
        <Place show={!loopPart}>
          <Label x={60} y={170} anchor="start" size="sm" mono>
            {'reply so far: "This is very very very"'}
          </Label>
          <Label x={270} y={235} size="sm" tone="info" weight={650}>
            no penalty
          </Label>
          <BarChart x={80} y={280} w={380} h={240} max={0.5} format={(v) => v.toFixed(2)} bars={TOKENS.map((t, i) => ({ label: t, value: softmax(BASE)[i]!, tone: 'info' as const }))} />
          <Label x={270} y={590} size="sm" mono tone="muted">
            {`scores ${BASE.map((v) => v.toFixed(1)).join('  ')}`}
          </Label>
        </Place>
        <Place show={!loopPart && s >= 6}>
          <Label x={750} y={235} size="sm" tone="accent" weight={650}>
            {afterName}
          </Label>
          <BarChart x={560} y={280} w={380} h={240} max={0.5} format={(v) => v.toFixed(2)} bars={TOKENS.map((t, i) => ({ label: t, value: softmax(after)[i]!, tone: 'accent' as const }))} />
          <Label x={750} y={590} size="sm" mono tone="muted">
            {`scores ${after.map((v) => v.toFixed(1)).join('  ')}`}
          </Label>
        </Place>
        <Label x={500} y={660} size="sm" tone="accent" wrap={880} show={s === 6} delay={0.6}>
          very: 2.0 − 3 × 0.5 = 0.5 → “good” is now the favourite
        </Label>
        <Label x={500} y={660} size="sm" tone="accent" wrap={880} show={s === 7}>
          used 1× → −0.5 · used 3× → −1.5 · used 6× → −3.0
        </Label>
        <Label x={500} y={660} size="sm" tone="accent" wrap={880} show={s === 8} delay={0.6}>
          presence: one fixed cut of 0.5, because “very” appeared at all
        </Label>
        <Label x={500} y={700} size="sm" tone="danger" wrap={880} show={s === 8} delay={1.2}>
          too large, and the model avoids words it needs, such as names
        </Label>
      </Dim>

      <Place show={final} delay={0.3}>
        <Box x={500} y={420} w={860} h={270} tone="ink" fill="surface" />
        <Label x={100} y={330} anchor="start" size="sm" weight={650}>
          Stop after a token if:
        </Label>
        <Label x={100} y={380} anchor="start" size="sm" tone="danger">
          end token · stop sequence (trimmed) · max_tokens (“length”)
        </Label>
        <Label x={100} y={445} anchor="start" size="sm" weight={650}>
          Before each pick, penalties lower scores:
        </Label>
        <Label x={100} y={495} anchor="start" size="sm" tone="accent">
          frequency: × repeat count · presence: once, if seen
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Inside the generation loop',
  steps: [
    { caption: 'A large language model (LLM) writes its reply in a **loop**, one token per turn. Two questions run through every turn: which token comes next, and is it time to stop?', duration: 9000 },
    { caption: 'Each turn, the model gives every candidate token a **score**: higher means more likely. One token is picked and appended to the reply.', duration: 8500 },
    { caption: 'Then the checks run. First: did the model produce its special **end token**? Then it finished naturally, and the finish reason is “stop”.', duration: 9000 },
    { caption: 'Second: does the text now contain a **stop sequence** you listed? Here it is a new line and “User:”, so the model cannot invent the user’s next turn. The stop text is trimmed off.', duration: 11000 },
    { caption: 'Third: has the reply reached **max_tokens**? Then it is cut wherever it is, even mid-sentence, and the finish reason is “length”. If no check fires, the loop goes round again.', duration: 10500 },
    { caption: 'Now the other control. This reply is stuck: “very very very”. The word **“very”** still has the top score, 2.0, and a 0.41 chance of being picked next (illustrative numbers).', duration: 10000 },
    {
      caption: 'A **frequency penalty** of 0.5 subtracts 0.5 for every time a token already appears. “very” appeared 3 times, so its score drops to 0.5 and its chance to 0.14.',
      checkpoint: {
        prompt: 'A frequency penalty of 0.5 is applied. “very” has appeared 3 times. What happens to its score of 2.0?',
        options: ['It drops to 1.5', 'It drops to 0.5', 'It stays at 2.0'],
        answer: 1,
        explanation: 'The frequency penalty is multiplied by the count: 2.0 − 3 × 0.5 = 0.5. The more often a token repeats, the harder it is pushed down.',
      },
      duration: 11000,
    },
    { caption: 'That is the point of a frequency penalty: the cut grows with every repeat. A word used once loses 0.5, three times 1.5, six times 3.0, so heavily repeated words fade fastest.', duration: 7500 },
    { caption: 'A **presence penalty** of 0.5 subtracts 0.5 just **once**, because “very” has appeared at all. It nudges the model toward new words and topics. Keep both small: large values push away words the reply genuinely needs.', duration: 12000 },
    { caption: 'Interview answer: after each token, generation stops on the end token, a stop sequence or max_tokens. Before each pick, frequency penalty lowers a score per repeat, and presence penalty lowers it once it has appeared.', duration: 11000 },
  ],
  Scene,
});
