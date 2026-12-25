'use client';
import { Box, CodeBlock, Dim, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the number being used now accent · a waiting call info · finished value success · limit danger
 */

const LOOP = 'def fact_loop(n):\n    result = 1\n    for k in range(2, n + 1):\n        result *= k\n    return result';
const REC = 'def fact_rec(n):\n    if n <= 1:\n        return 1\n    return n * fact_rec(n - 1)';
const KS = [2, 3, 4, 5];
const kx = (i: number) => 100 + i * 95;
const RESULT: Record<number, number> = { 1: 1, 2: 2, 3: 6, 4: 24, 5: 120 };
const NS = [5, 4, 3, 2, 1];
const RETURNS = ['5 × 24 = 120', '4 × 6 = 24', '3 × 2 = 6', '2 × 1 = 2', '1'];
const BACK = [120, 24, 6, 2, 1];
const fy = (i: number) => 375 + i * 66;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const looping = c.during(2, 5);
  const i = s - 2;
  const result = c.pick(RESULT);
  const done = s >= 5;

  return (
    <>
      <SceneTitle sub="5! = 5 × 4 × 3 × 2 × 1">Factorial, two ways</SceneTitle>

      <Dim when={c.during(6, 8)}>
        <CodeBlock x={28} y={125} w={466} lineH={33} lineNumbers={false} code={LOOP} focus highlight={c.pick<number[]>({ 0: [], 1: [2], 2: [3, 4], 5: [3, 4, 5], 6: [] })} />
        {KS.map((k, j) => (
          <Box key={k} x={kx(j)} y={420} w={70} h={60} label={String(k)} mono show={s >= 1} tone={looping && j === i ? 'accent' : 'muted'} fill={looping && j === i ? 'soft' : 'surface'} opacity={s > j + 2 && s <= 5 ? 0.35 : 1} />
        ))}
        <Label x={65} y={367} anchor="start" size="sm" mono tone="muted" show={s >= 1}>k</Label>
        <Box x={242} y={600} w={210} h={92} tone={s >= 6 ? 'success' : 'ink'} show={s >= 1} />
        <Label x={137} y={532} anchor="start" size="sm" mono tone="muted" show={s >= 1}>result</Label>
        {s >= 1 && <Label key={`r${result}`} x={242} y={600} size="lg" mono weight={650} tone={done ? 'success' : 'ink'} delay={looping ? 1.2 : 0}>{String(result)}</Label>}
      </Dim>
      {looping && <Travel key={`k${s}`} path={[[kx(i), 420], [242, 600]]} label={`× ${KS[i] ?? ''}`} tone="accent" delay={0.4} duration={0.9} absorb />}

      <Dim when={c.during(1, 5)}>
        <CodeBlock x={508} y={125} w={466} lineH={33} lineNumbers={false} code={REC} focus highlight={c.pick<number[]>({ 0: [], 6: [4], 7: [2, 3], 8: [4], 9: [] })} />
      </Dim>
      {NS.map((n, j) => {
        const tone: Tone = s >= 9 ? 'success' : 'info';
        return <Box key={n} x={630} y={fy(j)} w={220} h={52} label={`fact_rec(${n})`} labelSize="sm" mono tone={tone} show={s >= 6} delay={s === 6 ? 0.3 + j * 0.5 : 0} from="down" />;
      })}
      {NS.map((n, j) => (
        <Box key={`g${n}`} x={630} y={fy(j)} w={220} h={52} label={`fact_rec(${n})`} labelSize="sm" mono tone="success" show={s >= 8 || (s === 7 && j === 4)} delay={s === 7 ? 0.5 : s === 8 && j < 4 ? 0.9 + (3 - j) * 1.1 : 0} />
      ))}
      {NS.map((n, j) => (
        <Label key={`w${n}`} x={760} y={fy(j)} anchor="start" size="sm" tone="muted" show={c.during(6, 7) && j < 4} delay={s === 6 ? 0.6 + j * 0.5 : 0}>waits</Label>
      ))}
      <Label x={760} y={fy(4)} anchor="start" size="sm" mono tone="success" weight={650} show={s >= 7} delay={s === 7 ? 0.5 : 0}>= 1</Label>
      {[3, 2, 1, 0].map((j) => (
        <Label key={`v${j}`} x={760} y={fy(j)} anchor="start" size="sm" mono tone="success" weight={650} show={s >= 8} delay={s === 8 ? 0.9 + (3 - j) * 1.1 : 0}>{RETURNS[j] ?? ''}</Label>
      ))}
      {s === 8 && [3, 2, 1, 0].map((j) => (
        <Travel key={`b${j}`} path={[[500, fy(j + 1)], [500, fy(j)]]} label={String(BACK[j + 1])} tone="success" delay={0.3 + (3 - j) * 1.1} duration={0.7} absorb />
      ))}

      <Label x={242} y={690} size="sm" tone="success" show={s >= 9}>one running value</Label>
      <Label x={740} y={700} size="sm" tone="danger" show={s >= 9} delay={0.4}>n waiting calls: 5000 is too deep</Label>
    </>
  );
}

export default defineChapter({
  title: 'Factorial with a loop and with recursion',
  steps: [
    { caption: 'The **factorial** of 5, written 5!, is 5 × 4 × 3 × 2 × 1 = 120. Interviewers ask for two versions: a loop, and a function that calls itself.' },
    { caption: 'The loop version first. Start `result` at 1. The loop will hand us 2, 3, 4 and 5 in turn.', duration: 6000 },
    { caption: 'Multiply by 2: `result` becomes 2.', duration: 4500 },
    { caption: 'Multiply by 3: 2 × 3 = 6.', duration: 4500 },
    { caption: 'Multiply by 4: 6 × 4 = 24.', duration: 4500 },
    { caption: 'Multiply by 5: 24 × 5 = **120**. The loop ends and the function returns it.', duration: 5500 },
    { caption: 'Now **recursion**, a function calling itself. 5! is 5 × 4!, so `fact_rec(5)` asks for `fact_rec(4)`, which asks for `fact_rec(3)`, and so on. Each call waits for the one below it.' },
    { caption: '`fact_rec(1)` does not call again. It answers 1 directly. This is the **base case**, and it is what stops the chain.' },
    {
      caption: 'Now the answers travel back up. 2 × 1 = 2, then 3 × 2 = 6, then 4 × 6 = 24, and finally 5 × 24 = **120**.',
      duration: 9500,
      checkpoint: {
        prompt: 'fact_rec(1) has returned 1. Which call can finish next?',
        options: ['fact_rec(5), it was called first', 'fact_rec(2), it was waiting for this answer', 'All of them at once'],
        answer: 1,
        explanation: 'Each call waits only for the call it made. fact_rec(2) now has its 1, so it returns 2 × 1 = 2.',
      },
    },
    { caption: 'In the interview: both take about n steps, but recursion keeps **n calls waiting** in memory. Python stops at about 1,000 of them by default, so for a large n use the loop.' },
  ],
  Scene,
});
