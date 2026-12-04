'use client';
import { Arrow, Box, CodeBlock, Dim, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const GOOD = `if score >= 90:
    grade = "A"
elif score >= 80:
    grade = "B"
elif score >= 70:
    grade = "C"
else:
    grade = "F"`;

const BAD = `if score >= 70:
    grade = "C"
elif score >= 90:
    grade = "A"`;

const NODE_X = 700;
const NODE_Y = [200, 310, 420, 530];

interface Frame {
  score: number;
  checks: string[];
  grades: string[];
  at: number; // node the token sits on
  taken: number | null; // branch taken
  code: 'good' | 'bad';
  line: number[];
}

const GOOD_CHECKS = ['score >= 90', 'score >= 80', 'score >= 70', 'else'];
const BAD_CHECKS = ['score >= 70', 'score >= 90'];

const FRAMES: Record<number, Frame> = {
  0: { score: 85, checks: GOOD_CHECKS, grades: ['A', 'B', 'C', 'F'], at: -1, taken: null, code: 'good', line: [] },
  1: { score: 85, checks: GOOD_CHECKS, grades: ['A', 'B', 'C', 'F'], at: 0, taken: null, code: 'good', line: [1] },
  2: { score: 85, checks: GOOD_CHECKS, grades: ['A', 'B', 'C', 'F'], at: 1, taken: 1, code: 'good', line: [3, 4] },
  3: { score: 85, checks: GOOD_CHECKS, grades: ['A', 'B', 'C', 'F'], at: 1, taken: 1, code: 'good', line: [3, 4] },
  4: { score: 40, checks: GOOD_CHECKS, grades: ['A', 'B', 'C', 'F'], at: 3, taken: 3, code: 'good', line: [7, 8] },
  5: { score: 95, checks: BAD_CHECKS, grades: ['C', 'A'], at: -1, taken: null, code: 'bad', line: [] },
  6: { score: 95, checks: BAD_CHECKS, grades: ['C', 'A'], at: 0, taken: 0, code: 'bad', line: [1, 2] },
  7: { score: 85, checks: GOOD_CHECKS, grades: ['A', 'B', 'C', 'F'], at: -1, taken: null, code: 'good', line: [] },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(FRAMES);
  const tokenY = f.at < 0 ? 130 : (NODE_Y[f.at] ?? 130);
  const tokenX = 515;
  const nodeTone = (i: number): Tone => {
    if (f.taken === i) return 'success';
    if (f.at > i || (f.at === i && f.taken === null)) return 'muted';
    return 'ink';
  };
  return (
    <>
      <SceneTitle sub="checked top to bottom; only the first true branch runs">if / elif / else</SceneTitle>
      <CodeBlock x={40} y={150} w={380} code={f.code === 'good' ? GOOD : BAD} highlight={f.line} focus={f.line.length > 0} lineNumbers={false} />

      {f.checks.map((ch, i) => {
        const skipped = f.taken !== null && i > f.taken && c.during(3, 6);
        return (
          <Dim key={`${f.code}${i}`} when={skipped}>
            <Box x={NODE_X} y={NODE_Y[i] ?? 0} w={250} h={70} mono labelSize="sm" label={ch === 'else' ? 'else' : `${ch} ?`} tone={nodeTone(i)} dashed={ch === 'else'} />
            <Box x={900} y={NODE_Y[i] ?? 0} w={110} h={60} mono labelSize="sm" label={`"${f.grades[i]}"`} tone={f.taken === i ? 'success' : 'faint'} glow={f.taken === i} />
          </Dim>
        );
      })}
      {f.checks.slice(0, -1).map((_, i) => (
        <Arrow key={`d${f.code}${i}`} from={[NODE_X, (NODE_Y[i] ?? 0) + 35]} to={[NODE_X, (NODE_Y[i + 1] ?? 0) - 35]} trim={0} tone="faint" label="no" labelSize="xs" />
      ))}

      <Box x={tokenX} y={tokenY} w={90} h={50} mono labelSize="sm" label={String(f.score)} tone="accent" fill="solid" show={c.at(1) && !c.during(5, 5) && !c.at(7)} />
      <Label x={520} y={130} size="sm" mono tone="accent" show={c.during(0, 0) || c.during(5, 5) || c.at(7)}>
        {`score = ${f.score}`}
      </Label>

      <Label x={700} y={640} size="sm" tone="muted" wrap={520} show={c.during(1, 1)}>
        85 &gt;= 90 is False → go down
      </Label>
      <Label x={700} y={640} size="sm" tone="success" wrap={520} show={c.during(2, 2)}>
        85 &gt;= 80 is True → run this branch
      </Label>
      <Label x={700} y={640} size="sm" tone="muted" wrap={520} show={c.during(3, 3)}>
        the rest is skipped, even though 85 &gt;= 70 is true
      </Label>
      <Label x={700} y={640} size="sm" tone="muted" wrap={520} show={c.during(4, 4)}>
        nothing matched → else
      </Label>
      <Label x={700} y={640} size="sm" tone="danger" wrap={520} show={c.during(6, 6)}>
        95 gets a C: the wide check swallowed it
      </Label>
      <Label x={500} y={660} size="sm" mono tone="muted" show={c.at(7)}>
        {'label = "pass" if score >= 50 else "fail"'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The first true branch wins',
  steps: [
    { caption: 'A grading chain: `if`, then two `elif` ("else if"), then `else`. Let us follow `score = 85` through it.' },
    { caption: 'Python starts at the top: `score >= 90`? 85 is not, so the condition is false and Python moves down to the next check.' },
    { caption: '`score >= 80`? True. Python runs this branch: `grade = "B"`.' },
    { caption: 'Then it **skips the rest of the chain**, even though `score >= 70` is also true. Only the **first** true branch ever runs.', duration: 7000 },
    { caption: '`else` has no condition. It runs only when every check above it was false: a score of 40 falls all the way down and gets `"F"`.' },
    {
      caption: 'Now someone writes the checks in a different order: `>= 70` first, then `>= 90`. The score is 95.',
      checkpoint: {
        prompt: 'With the checks in this order, what grade does a score of 95 get?',
        options: ['"A"', '"C"', 'Both run'],
        answer: 1,
        explanation: '95 >= 70 is true, so the first branch runs and the chain stops. The >= 90 check is never reached.',
      },
    },
    { caption: '95 gets a **C**. The first check is true, so the chain stops before reaching `>= 90`. Order matters: put the narrowest check first. In a code review, ask "can an earlier branch swallow a case meant for a later one?"', duration: 9000 },
    { caption: 'Python has no classic switch statement: use an `if`/`elif` chain, a dict lookup, or the `match` statement from a later lesson. For a quick either-or value there is a one-line **conditional expression**.', duration: 8000 },
  ],
  Scene,
});
