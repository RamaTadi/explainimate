'use client';
import { Box, Cells, CodeBlock, Label, Place, SceneTitle, Sweep, Swimlane, defineChapter, useLessonClock } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   input array a                  ink
 *   extra memory (auxiliary space) warning
 *   the item being updated now     accent
 *   O(1) verdict success · O(n) verdict danger
 */

const A = [3, 1, 4, 1, 5];
const IN_PLACE = `for i in range(len(a)):
    a[i] = a[i] * 2`;
const COPY = `b = []
for x in a:
    b.append(x * 2)`;
const REC = `def total(a, i=0):
    if i == len(a):
        return 0
    return a[i] + total(a, i + 1)`;

const L = 40;
const R = 520;
const LW = 440;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const lanes = s <= 3;
  const runValues = s === 1 ? [0, 5] : [s === 0 ? 0 : 5];

  return (
    <>
      <SceneTitle sub="how memory grows with the input size n">Space complexity</SceneTitle>

      <Place show={lanes}>
        <Swimlane x={L} y={140} w={LW} h={590} title="in place" tone="success" />
        <Swimlane x={R} y={140} w={LW} h={590} title="build a copy" tone="danger" />
        <CodeBlock code={IN_PLACE} x={L + 16} y={205} w={LW - 32} />
        <CodeBlock code={COPY} x={R + 16} y={205} w={LW - 32} />

        <Sweep values={runValues} duration={4} delay={0.4} ease="linear">
          {(v) => {
            const k = Math.floor(v + 0.001);
            const cur = s === 1 && k < 5 ? k : -1;
            const left = A.map((x, i) => (i < k ? x * 2 : x));
            const hl = cur >= 0 ? { [cur]: 'accent' as const } : {};
            return (
              <>
                <Cells values={left} x={L + 25} y={435} label="a (input)" highlight={hl} />
                <Cells values={A} x={R + 25} y={435} label="a (input)" highlight={hl} />

                <Label x={L + 25} y={548} anchor="start" size="xs" tone="warning">extra memory</Label>
                <Box x={L + 80} y={615} w={90} h={60} tag="i" mono label={String(Math.min(k, 4))} labelSize="sm" tone="warning" fill="soft" />

                <Label x={R + 25} y={548} anchor="start" size="xs" tone="warning">extra memory</Label>
                <Box x={R + 60} y={615} w={70} h={60} tag="x" mono label={String(A[Math.min(k, 4)])} labelSize="sm" tone="warning" fill="soft" show={s >= 1} />
                <Cells values={A.slice(0, k).map((x) => x * 2)} x={R + 110} y={615} cell={56} indices={false} label="b" highlight={Object.fromEntries(A.slice(0, k).map((_, i) => [i, 'warning' as const]))} stagger={0} />

                <Label x={L + 25} y={695} anchor="start" size="sm" mono tone="success" show={s === 2}>extra: 1 box</Label>
                <Label x={R + 25} y={695} anchor="start" size="sm" mono tone="danger" show={s === 2}>{`extra: ${k} + 1 boxes`}</Label>
              </>
            );
          }}
        </Sweep>

        <Box x={L + LW / 2} y={698} w={400} h={56} label="n = 1,000: still 1 box → O(1)" labelSize="sm" tone="success" fill="soft" show={s === 3} glow glowTone="success" />
        <Box x={R + LW / 2} y={698} w={400} h={56} label="n = 1,000: 1,001 boxes → O(n)" labelSize="sm" tone="danger" fill="soft" show={s === 3} glow glowTone="danger" />
      </Place>

      {/* auxiliary vs total */}
      <Place show={s === 4}>
        <Cells values={A} x={300} y={300} label="input: n boxes" />
        <Box x={490} y={460} w={600} h={90} label="auxiliary space = the extra beyond the input" labelSize="sm" tone="warning" fill="soft" />
        <Box x={490} y={590} w={600} h={90} label="total space = input + auxiliary" labelSize="sm" tone="muted" fill="surface" delay={0.6} />
        <Label x={500} y={680} size="sm" tone="muted" delay={1.2}>
          interviewers usually mean auxiliary space
        </Label>
      </Place>

      {/* recursion keeps waiting calls */}
      <Place show={s >= 5}>
        <CodeBlock code={REC} x={40} y={170} w={540} highlight={[4]} />
        <Sweep values={s === 5 ? [0, 6] : [6]} duration={3.5} delay={0.4} ease="linear">
          {(v) => {
            const k = Math.floor(v + 0.001);
            return (
              <>
                {Array.from({ length: k }, (_, i) => (
                  <Box key={i} x={800} y={670 - i * 72} w={280} h={60} mono label={`total(a, i=${i})`} labelSize="sm" tone="warning" fill={i === k - 1 ? 'soft' : 'surface'} />
                ))}
              </>
            );
          }}
        </Sweep>
        <Label x={800} y={190} size="xs" tone="faint">call stack: calls still waiting</Label>
        <Label x={60} y={440} anchor="start" size="sm" tone="ink" delay={4} show={s === 5}>6 calls wait at once for 5 items</Label>
        <Box x={250} y={540} w={380} h={70} label="n + 1 frames → O(n) space" labelSize="sm" tone="danger" fill="soft" delay={s === 5 ? 4.2 : 0} glow={s === 5} glowTone="danger" />
      </Place>
    </>
  );
}

export default defineChapter({
  title: 'Count the extra boxes',
  steps: [
    { caption: '**Space complexity** asks how much memory an algorithm needs as the input grows. Two ways to double every number in `a`: overwrite each item **in place**, or **build a copy** `b`.', duration: 9000 },
    { caption: 'Run both. The left loop overwrites `a[i]` and needs only the index `i`. The right loop keeps `a` as it is and appends each doubled value to a new list `b`.', duration: 9500 },
    { caption: 'Count the **extra** boxes, the memory beyond the input. Left: one box, `i`. Right: five boxes in `b`, plus the loop variable `x`.', duration: 8000 },
    {
      caption: 'At 1,000 items the left side still needs one box: **O(1)**, constant space. The right side needs 1,000 boxes in `b`, plus `x`: **O(n)**. Same time, different memory.',
      duration: 10000,
      checkpoint: {
        prompt: 'The input grows to 1,000 items. How much extra memory does each version need?',
        options: ['Both need about 1,000 boxes', 'In place: 1 box; copy: about 1,000 boxes', 'Both need 1 box'],
        answer: 1,
        explanation: 'The in-place loop only ever holds i. The copy stores one new value per input item, so it grows with n.',
      },
    },
    { caption: 'The memory beyond the input is called **auxiliary space**. Total space also counts the input itself. Interviewers usually mean auxiliary space, so say which one you report.', duration: 9000 },
    { caption: 'Recursion uses space too. `total` calls itself once per item, and every unfinished call waits in memory on the **call stack**. For 5 items, 6 calls wait at once.', duration: 10000 },
    { caption: 'So recursion n calls deep needs **O(n)** space, even though it never builds a list. Interview answer: space complexity is how memory grows with n; in place with a few variables is O(1), a new list of n items is O(n), and so is recursion n calls deep.', duration: 12000 },
  ],
  Scene,
});
