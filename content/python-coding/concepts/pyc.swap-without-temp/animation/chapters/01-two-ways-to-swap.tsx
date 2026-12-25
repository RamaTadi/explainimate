'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones: the number 5 info · the number 9 warning · the sum accent · swapped result success · lost value danger
 */

const NAIVE = 'a, b = 5, 9\na = b\nb = a';
const MATH = 'a, b = 5, 9\na = a + b\nb = a - b\na = a - b';
const TUPLE = 'a, b = 5, 9\na, b = b, a';
const AX = 270;
const BX = 730;
const VY = 590;
const WY = 425;

const NUM: Record<number, Tone> = { 5: 'info', 9: 'warning', 14: 'accent' };
/** Values of [a, b] after each step. */
const VALS: Record<number, [number, number]> = { 0: [5, 9], 1: [9, 9], 2: [5, 9], 3: [14, 9], 4: [14, 5], 5: [9, 5], 6: [5, 9], 7: [9, 5], 8: [9, 5] };
/** Which box changed in the step, and what the work area shows. */
const WORK: Record<number, { to?: 'a' | 'b'; text: string }> = {
  3: { to: 'a', text: '5 + 9 = 14' },
  4: { to: 'b', text: '14 - 9 = 5' },
  5: { to: 'a', text: '14 - 5 = 9' },
};

/** The old value stays visible until the new one lands on top of it (after `delay`). */
function Num({ v, old, x, step, delay }: { v: number; old: number; x: number; step: number; delay: number }) {
  const box = { x, y: VY, w: 130, h: 96, mono: true, labelSize: 'xl' as const };
  return (
    <>
      <Box key={`old${step}`} {...box} label={String(old)} tone={NUM[old] ?? 'ink'} fill="soft" from="none" />
      {old !== v && (
        <g key={`new${step}`}>
          <Box {...box} tone={NUM[v] ?? 'ink'} delay={delay} />
          <Box {...box} label={String(v)} tone={NUM[v] ?? 'ink'} fill="soft" delay={delay} />
        </g>
      )}
    </>
  );
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const [a, b] = c.pick(VALS);
  /** Steps 2 and 6 start a new example, so nothing is replaced there. */
  const [oldA, oldB] = [1, 3, 4, 5, 7].includes(s) ? (VALS[s - 1] ?? [a, b]) : [a, b];
  const w = WORK[s];
  const phase = s <= 1 ? 'naive' : s <= 5 ? 'math' : 'tuple';
  const lost = s === 1;
  const done = s === 5 || s >= 7;
  const wx = w?.to === 'b' ? BX : AX;

  return (
    <>
      <SceneTitle sub="no third variable allowed">Swap two numbers</SceneTitle>
      <CodeBlock
        key={phase}
        x={40}
        y={125}
        w={430}
        title={{ naive: 'first idea', math: 'with arithmetic', tuple: 'the Python way' }[phase]}
        code={{ naive: NAIVE, math: MATH, tuple: TUPLE }[phase]}
        focus
        highlight={c.pick<number[]>({ 0: [1], 1: [2, 3], 2: [1], 3: [2], 4: [3], 5: [4], 6: [2], 8: [] })}
        highlightTone={lost ? 'danger' : 'accent'}
      />

      <Box x={AX} y={VY} w={190} h={150} tag="a" tone={done ? 'success' : lost ? 'danger' : 'muted'} />
      <Box x={BX} y={VY} w={190} h={150} tag="b" tone={done ? 'success' : lost ? 'danger' : 'muted'} />
      <Num v={a} old={oldA} step={s} x={AX} delay={s === 1 ? 1.3 : w?.to === 'a' ? 2 : s === 7 ? 1.3 : 0} />
      <Num v={b} old={oldB} step={s} x={BX} delay={w?.to === 'b' ? 2 : s === 7 ? 1.3 : 0} />

      {lost && <Travel path={[[BX, VY], [AX, VY]]} label="9" size="md" tone="warning" delay={0.3} duration={1} absorb />}
      <Label x={500} y={705} size="sm" tone="danger" weight={650} show={lost} delay={1.5}>a = b destroyed the only copy of 5</Label>

      <Label key={`w${s}`} x={wx} y={WY + 20} size="md" mono tone={w ? NUM[Number(w.text.split('= ')[1])] ?? 'ink' : 'ink'} weight={650} show={!!w} delay={0.4}>{w?.text ?? ''}</Label>
      {w && <Travel key={`t${s}`} path={[[wx, WY + 20], [wx, VY]]} label={w.text.split('= ')[1]} size="md" tone={NUM[Number(w.text.split('= ')[1])]} delay={1.2} duration={0.8} absorb />}
      <Label x={520} y={230} anchor="start" size="sm" tone="muted" wrap={420} show={c.during(3, 5)}>{s === 3 ? 'one number that contains both' : s === 4 ? 'take away 9 and the old a is left' : 'take away 5 and the old b is left'}</Label>

      <Box x={500} y={WY} w={250} h={84} dashed tone="muted" tag="right side: b, a" show={c.during(6, 7)} />
      <Box x={440} y={WY} w={90} h={60} label="9" mono tone="warning" fill="soft" show={s === 6} delay={1.3} />
      <Box x={560} y={WY} w={90} h={60} label="5" mono tone="info" fill="soft" show={s === 6} delay={1.3} />
      {s === 6 && <Travel path={[[BX, VY], [440, WY]]} label="9" size="md" tone="warning" delay={0.3} duration={1} absorb />}
      {s === 6 && <Travel path={[[AX, VY], [560, WY]]} label="5" size="md" tone="info" delay={0.3} duration={1} absorb />}
      {s === 7 && <Travel path={[[440, WY], [AX, VY]]} label="9" size="md" tone="warning" delay={0.3} duration={1} absorb />}
      {s === 7 && <Travel path={[[560, WY], [BX, VY]]} label="5" size="md" tone="info" delay={0.3} duration={1} absorb />}

      <Label x={520} y={200} anchor="start" size="sm" tone="success" weight={650} wrap={420} show={s >= 8}>tuple swap: any values, one line</Label>
      <Label x={520} y={270} anchor="start" size="sm" tone="muted" wrap={420} show={s >= 8} delay={0.3}>arithmetic: numbers only, exact for whole numbers</Label>
    </>
  );
}

export default defineChapter({
  title: 'Swap two numbers without a third variable',
  steps: [
    { caption: '`a` holds 5 and `b` holds 9. We want them the other way round, without creating a third variable.' },
    { caption: 'The first idea fails. `a = b` copies 9 over the 5, and now nobody remembers the 5. `b = a` just copies 9 back.', duration: 8000 },
    { caption: 'Start again, this time with **arithmetic**. We need a way to store both numbers in the space of one.', duration: 6000 },
    { caption: 'Put the **sum** into `a`: 5 + 9 = 14. The 5 is not lost, because it is part of the 14.', duration: 7000 },
    {
      caption: '14 minus `b` leaves **5**, the old value of `a`. It goes into `b`.',
      duration: 7000,
      checkpoint: {
        prompt: 'a is 14 and b is still 9. What does b = a - b put into b?',
        options: ['9', '5', '14'],
        answer: 1,
        explanation: '14 - 9 = 5. Taking one number away from the sum leaves the other one.',
      },
    },
    { caption: '14 minus the new `b` leaves **9**. Swapped: `a` is 9 and `b` is 5.', duration: 6500 },
    { caption: 'Python has a shorter way: `a, b = b, a`. The **right side is read first**, so both values are safely held as a pair, (9, 5).', duration: 8000 },
    { caption: 'Only then are the names on the left filled: 9 into `a`, 5 into `b`. Nothing was overwritten too early.', duration: 7000 },
    { caption: 'In the interview: write the tuple swap, and be ready to explain the **sum trick**. The tuple swap also works for text and decimal numbers.' },
  ],
  Scene,
});
