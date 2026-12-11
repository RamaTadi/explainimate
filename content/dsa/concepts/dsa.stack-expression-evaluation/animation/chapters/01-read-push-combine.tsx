'use client';
import { Box, Cells, Label, Pointer, SceneTitle, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   numbers waiting on the stack info · the token being read accent
 *   the two operands taken off the stack warning · a computed result success
 */

const TOKENS = ['7', '2', '-', '3', '*'];
const VAL: Record<string, string> = { a: '7', b: '2', c: '5', d: '3', e: '15' };

type Where = { stack: string[]; left?: string; right?: string; op?: string; eq?: string; cur: number | null; result?: string };
const STATE: Record<number, Where> = {
  0: { stack: [], cur: null },
  1: { stack: ['a'], cur: 0 },
  2: { stack: ['a', 'b'], cur: 1 },
  3: { stack: [], left: 'a', right: 'b', op: '-', cur: 2 },
  4: { stack: ['c'], op: '-', eq: '7 - 2 = 5', cur: 2, result: 'c' },
  5: { stack: ['c', 'd'], cur: 3 },
  6: { stack: [], left: 'c', right: 'd', op: '*', cur: 4 },
  7: { stack: ['e'], op: '*', eq: '5 * 3 = 15', cur: 4, result: 'e' },
  8: { stack: ['e'], cur: null },
};

const CELL = 72;
const TAPE_X = 500 - (TOKENS.length * (CELL + 6) - 6) / 2;
const TAPE_Y = 225;
const SX = 220;
const BASE_Y = 610;
const ROW = 66;
const PX = 700; // operation panel centre
const PY = 475;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const st = c.pick(STATE);
  const convert = s >= 9;
  const done = s === 8;

  const pos = (id: string): [number, number] | null => {
    const lvl = st.stack.indexOf(id);
    if (lvl >= 0) return [SX, BASE_Y - lvl * ROW];
    if (st.left === id) return [PX - 110, PY];
    if (st.right === id) return [PX + 110, PY];
    return null;
  };

  const hl: Record<number, Tone> = {};
  if (st.cur !== null) hl[st.cur] = 'accent';

  return (
    <>
      <SceneTitle sub="numbers are pushed; an operator combines the top two">Evaluating postfix with a stack</SceneTitle>

      <Label x={500} y={148} size="sm" mono tone="muted">{convert ? 'infix  3 + 4 * 2   →   postfix  3 4 2 * +' : 'infix  (7 - 2) * 3   →   postfix  7 2 - 3 *'}</Label>
      <Cells values={TOKENS} x={TAPE_X} y={TAPE_Y} cell={CELL} highlight={hl} indices={false} show={!convert} />
      {st.cur !== null && !convert && <Pointer x={cellX(TAPE_X, st.cur, CELL)} y={TAPE_Y + 48} dir="up" />}

      {/* the stack */}
      <Label x={SX} y={BASE_Y - 3 * ROW - 36} size="xs" tone="faint" show={!convert}>stack (top is up)</Label>
      <Box x={SX} y={BASE_Y - ROW} w={150} h={3 * ROW + 20} tone="faint" fill="none" dashed radius={14} show={!convert} />
      {Object.keys(VAL).map((id) => {
        const p = pos(id);
        if (!p || convert) return null;
        const inPanel = st.left === id || st.right === id;
        const tone: Tone = inPanel ? 'warning' : st.result === id || (done && id === 'e') ? 'success' : 'info';
        return <Box key={id} x={p[0]} y={p[1]} w={110} h={54} label={VAL[id]} mono tone={tone} fill="soft" from="down" glow={done && id === 'e'} glowTone="success" />;
      })}

      {/* the operation panel */}
      <Box x={PX} y={PY - 10} w={420} h={230} tone="faint" fill="none" radius={16} show={!convert} />
      <Label x={PX} y={PY - 95} size="xs" tone="faint" show={!convert}>operator: pop b (top), then a; push a op b</Label>
      <Label x={PX - 110} y={PY - 50} size="sm" tone="warning" show={!!st.left}>a</Label>
      <Label x={PX + 110} y={PY - 50} size="sm" tone="warning" show={!!st.right}>b</Label>
      <Label x={PX} y={PY} size="lg" mono tone="accent" show={!!st.op && !convert}>{st.op ?? ''}</Label>
      <Label x={PX} y={PY + 70} size="md" mono tone="success" show={!!st.eq}>{st.eq ?? ''}</Label>
      <Label x={PX} y={PY + 70} size="md" tone="success" show={done}>answer: 15</Label>

      {/* infix to postfix, in one picture */}
      <Box x={500} y={330} w={760} h={84} label="numbers go straight to the output" labelSize="sm" tone="info" fill="soft" show={convert} />
      <Box x={500} y={440} w={760} h={84} label="operators wait on a second stack until it is their turn" labelSize="sm" tone="accent" fill="soft" show={convert} delay={0.4} />
      <Box x={500} y={550} w={760} h={84} label="* outranks +, so * leaves the stack first: 3 4 2 * +" labelSize="sm" tone="success" fill="soft" show={convert} delay={0.8} />
      <Label x={500} y={660} size="sm" tone="muted" show={s === 10}>evaluate postfix: one pass, one stack, O(n)</Label>
    </>
  );
}

export default defineChapter({
  title: 'Read, push, combine',
  steps: [
    { caption: 'We normally write `(7 - 2) * 3`, which needs brackets and rules about which operator goes first. **Postfix** notation (also called reverse Polish notation) puts each operator **after** its two operands: `7 2 - 3 *`. No brackets are needed.', duration: 11000 },
    { caption: 'Read the tokens left to right. `7` is a number: push it on the stack.', duration: 5000 },
    { caption: '`2` is a number: push it too.', duration: 4500 },
    { caption: '`-` is an operator. Pop the top two numbers: the **first** pop is the right operand b = 2, the second is the left operand a = 7.', duration: 8000 },
    {
      caption: 'Compute a - b = 7 - 2 = 5 and push the result. The order matters for `-` and `/`: the number pushed earlier is on the left.',
      duration: 8000,
      checkpoint: { prompt: 'The first pop gave 2, the second gave 7. Which subtraction does "-" compute?', options: ['2 - 7 = -5', '7 - 2 = 5'], answer: 1, explanation: '7 was pushed first, so it is the left operand. The top of the stack (popped first) is the right operand.' },
    },
    { caption: '`3` is a number: push it. The stack now holds 5 and 3.', duration: 5000 },
    { caption: '`*` pops 3 (b) and then 5 (a).', duration: 4500 },
    { caption: 'Compute 5 * 3 = 15 and push it.', duration: 4500 },
    { caption: 'The tokens are used up and exactly **one** number is left: 15, the answer. If more than one were left, or a pop found the stack empty, the expression was malformed.', duration: 9000 },
    { caption: 'How do we get postfix from normal (infix) notation? Also with a stack, this time of operators. For `3 + 4 * 2`, numbers go straight out; `*` outranks `+`, so it leaves the operator stack first, giving `3 4 2 * +`.', duration: 11000 },
    { caption: 'Interview answer: to evaluate postfix, push numbers; on an operator pop b then a, push a op b; the last number left is the result. One pass, O(n) time. Postfix needs no brackets or precedence rules, which is why calculators and compilers like it.', duration: 11000 },
  ],
  Scene,
});
