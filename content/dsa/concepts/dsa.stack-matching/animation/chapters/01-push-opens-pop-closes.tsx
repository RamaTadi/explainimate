'use client';
import { Box, Cells, Label, Pointer, SceneTitle, Travel, cellX, defineChapter, useLessonClock, type Tone } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   unmatched openers on the stack info · the character being read accent
 *   a matched pair success · a mismatch or leftover danger
 */

const PAIR: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
const isOpen = (ch: string) => '([{'.includes(ch);

/** Run the bracket check on s, reading characters 0..upto-1. */
function simulate(s: string, upto: number) {
  const stack: number[] = [];
  const matched = new Map<number, number>(); // closer index -> opener index
  let fail: number | null = null;
  let failTop: number | null = null;
  for (let i = 0; i < upto; i++) {
    const ch = s[i]!;
    if (isOpen(ch)) stack.push(i);
    else {
      const top = stack.pop();
      if (top === undefined || s[top] !== PAIR[ch]) {
        fail = i;
        failTop = top ?? null;
        break;
      }
      matched.set(i, top);
    }
  }
  return { stack, matched, fail, failTop };
}

type Frame = { s: string; upto: number; end?: boolean };
const FRAMES: Record<number, Frame> = {
  0: { s: '([]{})', upto: 0 },
  1: { s: '([]{})', upto: 1 },
  2: { s: '([]{})', upto: 2 },
  3: { s: '([]{})', upto: 3 },
  4: { s: '([]{})', upto: 4 },
  5: { s: '([]{})', upto: 5 },
  6: { s: '([]{})', upto: 6 },
  7: { s: '([]{})', upto: 6, end: true },
  8: { s: '([)]', upto: 2 },
  9: { s: '([)]', upto: 3 },
  10: { s: '((', upto: 2, end: true },
};

const CELL = 72;
const TAPE_Y = 220;
const SX = 240;
const BASE_Y = 600;
const ROW = 64;
const RX = 740;
const RULES = ['opener: push it', 'closer: pop, must be its partner', 'end: stack must be empty'];

function Scene() {
  const c = useLessonClock();
  const st = c.step;
  const f = c.pick(FRAMES);
  const { stack, matched, fail, failTop } = simulate(f.s, f.upto);
  const tapeX = 500 - (f.s.length * (CELL + 6) - 6) / 2;
  const cur = f.end || f.upto === 0 ? null : f.upto - 1;
  const curCh = cur === null ? '' : f.s[cur]!;
  const justMatched = cur !== null && matched.has(cur) ? matched.get(cur)! : null;
  const leftover = f.end && stack.length > 0;
  const valid = f.end && stack.length === 0 && fail === null;

  const hl: Record<number, Tone> = {};
  matched.forEach((o, cl) => {
    hl[o] = 'success';
    hl[cl] = 'success';
  });
  stack.forEach((i) => (hl[i] = leftover ? 'danger' : 'info'));
  if (cur !== null && fail === null && !matched.has(cur)) hl[cur] = 'accent';
  if (fail !== null) hl[fail] = 'danger';
  if (failTop !== null) hl[failTop] = 'danger';

  const rule = f.end ? 2 : cur === null ? -1 : isOpen(curCh) ? 0 : 1;
  const verdict = fail !== null ? { t: 'invalid: wrong partner', tone: 'danger' as Tone } : leftover ? { t: 'invalid: opener left over', tone: 'danger' as Tone } : valid ? { t: 'valid', tone: 'success' as Tone } : null;
  const popFrom: [number, number] = [SX, BASE_Y - stack.length * ROW];
  const key = `${f.s}-${f.upto}`;

  return (
    <>
      <SceneTitle sub="openers are pushed; each closer pops its partner">Matching brackets with a stack</SceneTitle>

      <Cells key={f.s} values={f.s.split('')} keys={f.s.split('').map((_, i) => `${f.s}${i}`)} x={tapeX} y={TAPE_Y} cell={CELL} highlight={hl} label="input" />
      {cur !== null && <Pointer x={cellX(tapeX, cur, CELL)} y={TAPE_Y + 74} dir="up" tone={fail !== null ? 'danger' : 'accent'} />}

      {/* the stack */}
      <Label x={SX} y={BASE_Y - 3 * ROW - 40} size="xs" tone="faint">stack (top is up)</Label>
      <Box x={SX} y={BASE_Y - ROW} w={130} h={3 * ROW + 20} tone="faint" fill="none" dashed radius={14} />
      {stack.map((idx, level) => (
        <Box key={`${f.s}${idx}`} x={SX} y={BASE_Y - level * ROW} w={100} h={52} label={f.s[idx]} mono tone={leftover ? 'danger' : 'info'} fill="soft" from="down" glow={leftover} glowTone="danger" />
      ))}
      <Label x={SX} y={BASE_Y + 62} size="sm" tone="faint" show={stack.length === 0 && f.upto > 0}>empty</Label>

      {/* a closer pops its partner: the opener travels to meet it */}
      {justMatched !== null && cur !== null && (
        <Travel key={`m${key}`} path={[popFrom, [SX, 340], [cellX(tapeX, cur, CELL), 340], [cellX(tapeX, cur, CELL), TAPE_Y + 40]]} label={f.s[justMatched]} tone="success" w={52} h={46} duration={1.3} delay={0.3} absorb />
      )}
      {fail !== null && failTop !== null && (
        <Travel key={`x${key}`} path={[popFrom, [SX, 340], [cellX(tapeX, fail, CELL), 340]]} label={f.s[failTop]} tone="danger" w={52} h={46} duration={1.3} delay={0.3} glow />
      )}

      {/* the three rules */}
      {RULES.map((r, i) => (
        <Box key={r} x={RX} y={400 + i * 74} w={420} h={58} label={r} labelSize="sm" tone={rule === i ? 'accent' : 'faint'} fill={rule === i ? 'soft' : 'none'} />
      ))}
      {verdict && st !== 11 && <Box key={`v${key}`} x={RX} y={660} w={420} h={64} label={verdict.t} labelSize="md" tone={verdict.tone} fill="soft" glow delay={fail !== null ? 1.5 : 0.2} glowTone={verdict.tone} />}
      <Label x={RX} y={660} size="sm" tone="muted" wrap={420} show={st === 11} delay={0.3}>most recent unclosed opener closes first: LIFO</Label>
    </>
  );
}

export default defineChapter({
  title: 'Push opens, pop closes',
  steps: [
    { caption: 'Is `([]{})` correctly bracketed? Every opener needs a matching closer of the same kind, and pairs must nest, never cross. We scan left to right with a **stack** of openers that are still waiting.', duration: 10000 },
    { caption: '`(` is an opener, so push it. It now waits for its `)`.', duration: 5000 },
    { caption: '`[` is another opener: push it on top. The newest unclosed opener is always on top.', duration: 6000 },
    { caption: '`]` is a closer. Pop the top: it is `[`, its partner. The pair matches and both are done.', duration: 7000 },
    { caption: '`{` is an opener: push it.', duration: 4500 },
    { caption: '`}` pops `{`: another match.', duration: 4500 },
    { caption: '`)` pops `(`, the opener that waited the longest. It closes last because it opened first.', duration: 6500 },
    { caption: 'The input is finished and the stack is **empty**: every opener found its partner. `([]{})` is valid.', duration: 6500 },
    { caption: 'Now try `([)]`. The first two characters push `(` and then `[`.', duration: 5500 },
    {
      caption: '`)` arrives, but the top of the stack is `[`. A `)` cannot close a `[`, so the pairs cross: **invalid**, and we can stop right here.',
      duration: 9000,
      checkpoint: { prompt: 'The stack holds ( then [ (top). The next character is ). What happens?', options: ['It matches the ( underneath, so it is fine', 'Mismatch: the top is [, so the string is invalid', 'Skip it and keep going'], answer: 1, explanation: 'A closer may only close the most recent unclosed opener, the top of the stack. ) against [ means the pairs cross.' },
    },
    { caption: 'One more failure: `((`. Both are pushed, the input ends, and the stack is **not** empty. An opener was never closed, so this is invalid too.', duration: 8000 },
    { caption: 'Why a stack? Nesting means the most recent unclosed opener must close first: last in, first out. Interview answer: push openers, pop on each closer and check it is the partner, and require an empty stack at the end. One pass, O(n) time.', duration: 11000 },
  ],
  Scene,
});
