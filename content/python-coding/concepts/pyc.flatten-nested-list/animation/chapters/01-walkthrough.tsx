'use client';
import { Box, CodeBlock, Label, SceneTitle, Travel, defineChapter, useLessonClock, type Point, type Tone } from '@/lesson';

/*
 * Role tones (one per call): outer list info · middle list accent · inner list warning · finished answer success · still nested danger
 */

const CODE = 'def flatten(items):\n    out = []\n    for x in items:\n        if isinstance(x, list):\n            out.extend(flatten(x))\n        else:\n            out.append(x)\n    return out';
const CALLS = ['flatten([1, [2, [3, 4]], 5])', 'flatten([2, [3, 4]])', 'flatten([3, 4])'];
const TONE: Tone[] = ['info', 'accent', 'warning'];
const FX = 790;
const FY = (k: number) => 178 + k * 116;
const IY = 600;
const NUM: Record<number, number> = { 1: 115, 2: 230, 3: 365, 4: 465, 5: 635 };
const LEVEL: Record<number, number> = { 1: 0, 2: 1, 3: 2, 4: 2, 5: 0 };
/** `out` of each call at the end of each step. */
const OUT: Record<number, (string | null)[]> = {
  0: [null, null, null],
  1: ['[1]', null, null],
  2: ['[1]', '[2]', null],
  3: ['[1]', '[2]', '[3, 4]'],
  4: ['[1]', '[2, 3, 4]', null],
  5: ['[1, 2, 3, 4]', null, null],
  6: ['[1, 2, 3, 4, 5]', null, null],
  7: ['[1, [2, [3, 4]], 5]', null, null],
  8: ['[1, 2, 3, 4, 5]', null, null],
};
/** What moves in each step: from, to, label, call it belongs to. */
const MOVES: Record<number, { from: Point; to: Point; label: string; k: number }[]> = {
  1: [{ from: [NUM[1]!, IY], to: [FX, FY(0) + 20], label: '1', k: 0 }],
  2: [{ from: [NUM[2]!, IY], to: [FX, FY(1) + 20], label: '2', k: 1 }],
  3: [{ from: [NUM[3]!, IY], to: [FX - 30, FY(2) + 20], label: '3', k: 2 }, { from: [NUM[4]!, IY], to: [FX + 30, FY(2) + 20], label: '4', k: 2 }],
  4: [{ from: [FX, FY(2) + 20], to: [FX, FY(1) + 20], label: '[3, 4]', k: 2 }],
  5: [{ from: [FX, FY(1) + 20], to: [FX, FY(0) + 20], label: '[2, 3, 4]', k: 1 }],
  6: [{ from: [NUM[5]!, IY], to: [FX, FY(0) + 20], label: '5', k: 0 }],
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const outs = c.pick(OUT);
  const prev = OUT[Math.max(0, s - 1)]!;
  /** Number of calls still open. */
  const depth = c.pick({ 0: 0, 1: 1, 2: 2, 3: 3, 4: 2, 5: 1 });
  const moves = MOVES[s] ?? [];
  const cur = c.during(1, 6) ? moves[0]?.k ?? 0 : -1;
  const answer: Tone = s === 7 ? 'danger' : 'success';
  const doneNum = (v: number) => s >= [0, 1, 2, 3, 3, 6][v]!;

  return (
    <>
      <SceneTitle sub="lists inside lists, any depth">Flatten a nested list</SceneTitle>
      <CodeBlock x={30} y={125} w={550} lineH={36} code={CODE} focus highlight={c.pick<number[]>({ 0: [], 1: [3, 6, 7], 2: [4, 5], 3: [4, 5], 4: [5, 8], 6: [6, 7], 7: [5], 8: [] })} highlightTone={s === 7 ? 'danger' : 'accent'} />

      <Box x={375} y={IY} w={630} h={170} tone={cur === 0 ? 'info' : 'muted'} fill="none" />
      <Box x={375} y={IY} w={385} h={124} tone={cur === 1 ? 'accent' : 'muted'} fill="none" />
      <Box x={415} y={IY} w={220} h={86} tone={cur === 2 ? 'warning' : 'muted'} fill="none" />
      {[1, 2, 3, 4, 5].map((v) => (
        <Box key={v} x={NUM[v]!} y={IY} w={62} h={56} label={String(v)} mono tone={doneNum(v) ? TONE[LEVEL[v]!]! : 'ink'} fill={doneNum(v) ? 'soft' : 'surface'} />
      ))}
      <Label x={62} y={IY - 108} anchor="start" size="sm" mono tone="muted">items</Label>
      <Label x={62} y={IY + 112} anchor="start" size="xs" tone="faint">each frame is one list</Label>

      {CALLS.map((call, k) => (
        <g key={call}>
          <Box x={FX} y={FY(k)} w={400} h={104} tone={s >= 6 && k === 0 && s !== 6 ? answer : TONE[k]} show={k < depth} delay={s === 5 || s === 4 ? 1.6 : 0.2} />
          <Label x={FX - 184} y={FY(k) - 26} anchor="start" size="xs" mono tone="muted" show={k < depth} delay={0.2}>{call}</Label>
          {/* The old list stays visible until the moving value lands, then the new one covers it. */}
          <Label key={`p${s}`} x={FX - 184} y={FY(k) + 20} anchor="start" size="sm" mono weight={650} tone={TONE[k]} from="none" show={k < depth && s >= 4 && s <= 6 && prev[k] !== null && prev[k] !== outs[k]}>{`out = ${prev[k]}`}</Label>
          <Box key={`c${s}`} x={FX} y={FY(k) + 20} w={384} h={42} radius={6} strokeWidth="hair" tone={TONE[k]} show={k < depth && s >= 4 && s <= 6 && prev[k] !== outs[k]} delay={1.6} />
          <Label key={`o${outs[k]}`} x={FX - 184} y={FY(k) + 20} anchor="start" size="sm" mono weight={650} tone={k === 0 && s >= 7 ? answer : TONE[k]} show={k < depth && outs[k] !== null} delay={moves.length ? 1.6 + (s === 3 ? 0.5 : 0) : 0.3}>{`out = ${outs[k]}`}</Label>
        </g>
      ))}
      {moves.map((m, i) => <Travel key={`${s}${i}`} path={[m.from, m.to]} label={m.label} tone={TONE[m.k]!} delay={0.6 + i * 0.5} duration={1} absorb />)}

      <Label key={`n${s}`} x={735} y={IY} anchor="start" size="sm" weight={650} tone={s === 7 ? 'danger' : s >= 8 ? 'success' : 'muted'} wrap={240} show={s >= 1} delay={0.4}>
        {c.pick({ 1: '1 is not a list: append it', 2: 'a list: call flatten on it', 3: 'a list again: one more call', 4: 'done: hand [3, 4] back', 5: 'done: hand [2, 3, 4] back', 6: '5 is not a list: append it', 7: 'append adds the whole list as one item', 8: 'number: append, list: flatten and extend' })}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Flatten a nested list',
  steps: [
    { caption: 'This list holds numbers and another list, which holds a list again. We want all numbers in **one flat list**, in the same order.', duration: 8000 },
    { caption: 'Go through the items. The first is 1. It is not a list, so `append` puts it into `out`.', duration: 6500 },
    { caption: 'The next item **is a list**. That is the same problem again, only smaller, so the function calls **itself**. The new call has its own `out`, and 2 goes into it.', duration: 10000 },
    { caption: 'Inside is one more list, so there is a third call. It finds only numbers: 3 and 4.', duration: 7500 },
    { caption: 'The third call is finished and returns `[3, 4]`. `extend` adds its items to the list of the call that was waiting.', duration: 8000 },
    {
      caption: 'The second call returns `[2, 3, 4]`, and the first call extends its `out` in the same way.',
      duration: 7500,
      checkpoint: {
        prompt: 'The second call returns [2, 3, 4]. The first call has out = [1]. What is out after extend?',
        options: ['[1, [2, 3, 4]]', '[1, 2, 3, 4]', '[2, 3, 4]'],
        answer: 1,
        explanation: 'extend adds the items one by one, so no inner list is left.',
      },
    },
    { caption: 'The last item, 5, is a number. The answer is complete: **[1, 2, 3, 4, 5]**.', duration: 6500 },
    { caption: 'The trap is writing `append` in line 5. It adds the returned list as **one item**, and the result is as nested as before.', duration: 8000 },
    { caption: 'In the interview: a number is appended, a list is flattened by the same function and **extended**. For extremely deep nesting, use a loop with your own stack.', duration: 9500 },
  ],
  Scene,
});
