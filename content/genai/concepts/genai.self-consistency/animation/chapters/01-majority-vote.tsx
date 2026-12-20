'use client';
import { Box, Dim, Label, Meter, Place, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   the question ink · sampled reasoning paths info · the vote / winner accent
 *   correct answers success · wrong answers danger · cost warning
 * The five sampled paths are illustrative; their arithmetic is checked: 15 - 4*3 + 8 = 11.
 */

const PATHS = [
  { key: 'p1', text: '4×3=12, 15−12=3, 3+8=11', ans: '11' },
  { key: 'p2', text: '15−4=11, 11+8=19', ans: '19' },
  { key: 'p3', text: '15+8=23, 4×3=12, 23−12=11', ans: '11' },
  { key: 'p4', text: 'sold 12, left 3, plus 8 → 11', ans: '11' },
  { key: 'p5', text: '4+3=7, 15−7=8, 8+8=16', ans: '16' },
];
const ROW_Y = (i: number) => 255 + i * 70;
const GROUPS = ['11', '19', '16'];
const GROUP_X = [300, 600, 780];
const CHIP_X = 720;

function chipPos(i: number, voting: boolean): [number, number] {
  if (!voting) return [CHIP_X, ROW_Y(i)];
  const a = PATHS[i]!.ans;
  const g = GROUPS.indexOf(a);
  const k = PATHS.slice(0, i).filter((p) => p.ans === a).length;
  return [GROUP_X[g]! + k * 90, 665];
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const final = s === 7;
  const voting = s >= 3 && s <= 5;
  const right = (a: string) => a === '11';
  const rowShown = (i: number) => s >= 2 || (s === 1 && i === 1);

  return (
    <>
      <SceneTitle sub="sample several reasoning paths, then vote">Self-consistency</SceneTitle>

      <Dim when={final || s === 6} to={final ? 0.08 : 0.15}>
        <Box x={500} y={185} w={900} h={64} tone="ink" fill="surface" />
        <Label x={500} y={185} size="sm" wrap={860}>
          15 pens; sells 4 boxes of 3; receives 8 more. How many pens?
        </Label>

        {/* sampled reasoning paths */}
        <Dim when={s === 3 || s === 5} to={0.3}>
          {PATHS.map((p, i) => (
            <Place key={p.key} show={rowShown(i)} delay={s === 2 ? i * 0.35 : 0}>
              <Label x={60} y={ROW_Y(i)} anchor="start" size="sm" tone="info" weight={650}>
                {`path ${i + 1}`}
              </Label>
              <Label x={170} y={ROW_Y(i)} anchor="start" size="sm" mono tone={s === 4 ? (right(p.ans) ? 'success' : 'danger') : 'ink'}>
                {p.text}
              </Label>
            </Place>
          ))}
        </Dim>
        {s === 2 &&
          PATHS.map((p, i) => (
            <Travel key={`t-${p.key}`} path={[[170, ROW_Y(i)], [CHIP_X - 50, ROW_Y(i)]]} tone="info" w={22} h={22} duration={1} delay={i * 0.35} absorb />
          ))}

        {/* final answers: they move into vote piles */}
        {PATHS.map((p, i) => {
          const [x, y] = chipPos(i, voting);
          const tone: Tone = s === 1 || s >= 4 || voting ? (right(p.ans) ? 'success' : 'danger') : 'ink';
          return (
            <Place key={`c-${p.key}`} x={x} y={y} show={rowShown(i) && s <= 5} delay={s === 2 ? 1 + i * 0.35 : 0}>
              <Box x={0} y={0} w={74} h={50} label={p.ans} mono tone={tone} fill="soft" glow={s === 3 && right(p.ans)} glowTone="accent" />
            </Place>
          );
        })}
        <Label x={CHIP_X + 70} y={ROW_Y(1)} size="md" tone="danger" weight={650} show={s === 1}>
          ✗
        </Label>
        <Label x={850} y={ROW_Y(3)} size="sm" tone="muted" wrap={200} show={s === 1} delay={0.6}>
          one sample can be the unlucky one
        </Label>
        <Place show={voting} delay={s === 3 ? 1 : 0}>
          {GROUPS.map((g, gi) => {
            const n = PATHS.filter((p) => p.ans === g).length;
            return (
              <Label key={g} x={GROUP_X[gi]! + (n - 1) * 45} y={720} size="sm" tone={gi === 0 ? 'accent' : 'muted'} weight={gi === 0 ? 650 : 500}>
                {n === 1 ? '1 vote' : `${n} votes`}
              </Label>
            );
          })}
          <Label x={500} y={605} size="md" tone="accent" weight={650}>
            majority vote → 11
          </Label>
        </Place>
        <Label x={860} y={430} size="sm" tone="success" wrap={220} show={s === 4}>
          right paths agree; mistakes scatter
        </Label>

        {/* cost and agreement */}
        <Place show={s === 5}>
          <Meter x={560} y={290} w={380} h={18} value={1} tone="warning" label="tokens spent" valueLabel="5 × one answer" />
          <Meter x={560} y={410} w={380} h={18} value={0.6} tone="accent" label="agreement" valueLabel="3 / 5 = 0.6" delay={0.6} />
          <Label x={750} y={480} size="sm" tone="muted" wrap={380} delay={1.2}>
            low agreement → flag for review
          </Label>
        </Place>
      </Dim>

      {/* limits */}
      <Place show={s === 6}>
        <Box x={290} y={430} w={400} h={220} tone="info" fill="surface" />
        <Label x={290} y={430} size="sm" wrap={350}>
          needs temperature above 0: at 0 all five paths are the same, so the vote adds nothing
        </Label>
        <Box x={710} y={430} w={400} h={220} tone="danger" fill="surface" delay={0.4} />
        <Label x={710} y={430} size="sm" wrap={350} delay={0.4}>
          needs comparable answers (a number, a label), and fails if the model repeats the same mistake
        </Label>
      </Place>

      <Place show={final} delay={0.3}>
        <Box x={500} y={430} w={860} h={250} tone="ink" fill="surface" />
        <Label x={100} y={345} anchor="start" size="sm" weight={650}>
          Self-consistency
        </Label>
        <Label x={100} y={400} anchor="start" size="sm" tone="info">
          sample N chain-of-thought paths at temperature above 0
        </Label>
        <Label x={100} y={450} anchor="start" size="sm" tone="accent">
          majority-vote the final answers
        </Label>
        <Label x={100} y={500} anchor="start" size="sm" tone="warning">
          about N × the cost; agreement = a confidence signal
        </Label>
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Many paths, one vote',
  steps: [
    { caption: 'A word problem with a trap: the boxes hold 3 pens each. Chain-of-thought prompting makes the model write its steps, but it still writes just **one** path.', duration: 9000 },
    { caption: 'Run it once and you might get the unlucky path: it forgets the boxes and answers **19**. One slip, and the whole answer is wrong.', duration: 9000 },
    { caption: '**Self-consistency** asks the same question several times, here 5, at a temperature above 0. Sampling makes each run take a **different reasoning path** to a final answer (illustrative paths).', duration: 11000 },
    {
      caption: 'Now pull out the five final answers and count them. **11** gets 3 votes, 19 and 16 get one each. The **majority vote** returns 11, the correct answer.',
      checkpoint: {
        prompt: 'The five final answers are 11, 19, 11, 11, 16. Which one does self-consistency return?',
        options: ['19, the first wrong one', '11, the most common', '16, the last one'],
        answer: 1,
        explanation: 'Self-consistency takes a majority vote over the final answers. 11 appears 3 times out of 5, so it wins.',
      },
      duration: 10500,
    },
    { caption: 'Why it works: many correct routes all land on the **same** answer, while mistakes are random and scatter into **different** wrong answers. So the right answer usually collects the most votes.', duration: 11000 },
    { caption: 'The price: five samples cost about **5 times the tokens** (latency can stay low if they run in parallel). The bonus: the **agreement rate**, 3 of 5, is a rough confidence signal for flagging answers.', duration: 11500 },
    { caption: 'It needs a temperature above 0, or every run is the same path. It needs answers that can be compared exactly. And if the model makes the **same** mistake every time, the wrong answer wins.', duration: 11000 },
    { caption: 'Interview answer: self-consistency samples several chain-of-thought answers at temperature above 0 and majority-votes their final answers. Correct paths agree while errors scatter, so accuracy rises, at roughly N times the cost.', duration: 11000 },
  ],
  Scene,
});
