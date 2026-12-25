'use client';
import { Box, CodeBlock, Label, SceneTitle, Tree, defineChapter, useLessonClock, type TreeNode } from '@/lesson';

/*
 * Role tones, kept for the whole lesson:
 *   source text ink · tokens info · syntax tree accent (operators) / ink (leaves)
 *   generated instructions success · errors danger · the active phase accent
 */

const SOURCE = 'total = price * 2 + tax';

const TOKENS: { v: string; kind: string }[] = [
  { v: 'total', kind: 'name' },
  { v: '=', kind: 'op' },
  { v: 'price', kind: 'name' },
  { v: '*', kind: 'op' },
  { v: '2', kind: 'number' },
  { v: '+', kind: 'op' },
  { v: 'tax', kind: 'name' },
];

const PHASES = ['1 lexing', '2 parsing', '3 checking', '4 code gen'];
const PHASE_AT: Record<number, number> = { 0: -1, 1: 0, 2: 1, 3: 2, 4: 3, 5: -1 };

const CODEGEN = `LOAD   price
PUSH   2
MUL
LOAD   tax
ADD
STORE  total`;

function tree(badTax: boolean): TreeNode {
  return {
    id: 'assign',
    label: '=',
    tone: 'accent',
    children: [
      { id: 'total', label: 'total' },
      {
        id: 'plus',
        label: '+',
        tone: 'accent',
        children: [
          { id: 'times', label: '*', tone: 'accent', children: [{ id: 'price', label: 'price' }, { id: 'two', label: '2' }] },
          { id: 'tax', label: 'tax', tone: badTax ? 'danger' : undefined },
        ],
      },
    ],
  };
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const phase = c.pick(PHASE_AT);
  const showTree = s >= 2 && s <= 4;
  const treeX = s === 4 ? 300 : 500;

  return (
    <>
      <SceneTitle sub="from characters to machine instructions">Compilation phases</SceneTitle>

      {/* the source line, always on top */}
      <Box show={s <= 4} x={500} y={195} w={520} h={56} label={SOURCE} labelSize="sm" mono tone="ink" fill="surface" tag="source text" />
      <Label show={s === 0} x={500} y={330} size="sm" tone="muted" wrap={640}>
        to the compiler this is just 23 characters, spaces included; it must work out what they mean
      </Label>

      {/* tokens */}
      {TOKENS.map((t, i) => (
        <Box key={`tok-${i}`} show={s >= 1 && s <= 3} x={140 + i * 120} y={s >= 2 ? 275 : 310} w={104} h={s >= 2 ? 48 : 70} label={t.v} sub={s >= 2 ? undefined : t.kind} labelSize="sm" mono tone="info" fill="soft" opacity={s >= 2 ? 0.55 : 1} delay={s === 1 ? i * 0.15 : 0} />
      ))}
      <Label show={s === 1} x={500} y={400} size="sm" tone="muted" wrap={640} delay={1.2}>
        tokens: the words of the program, each with a kind; spaces are dropped
      </Label>

      {/* syntax tree */}
      <Tree show={showTree} root={tree(s === 3)} x={treeX} y={365} levelGap={74} nodeGap={36} nodeR={44} highlight={s === 2 ? ['times'] : []} />
      <Label show={s === 2} x={830} y={520} size="xs" tone="accent" wrap={240} delay={0.8}>
        * sits lower, so it is done first
      </Label>
      <Label show={s === 3} x={820} y={430} size="sm" tone="danger" wrap={280} delay={0.8}>
        is tax defined? if not: error, before anything runs
      </Label>

      {/* code generation */}
      <CodeBlock show={s === 4} x={580} y={300} w={360} lineH={42} size="sm" code={CODEGEN} lineNumbers={false} title="instructions (illustrative)" highlight={[3, 5]} highlightTone="success" />

      {/* which phase catches which error */}
      {[
        { ph: 'lexing', ex: 'price $ 2', why: '"$" is not a valid character' },
        { ph: 'parsing', ex: '(price * 2', why: 'the ( is never closed' },
        { ph: 'checking', ex: 'pricee * 2', why: 'pricee is not defined' },
      ].map((r, i) => (
        <g key={r.ph}>
          <Box show={s === 5} x={190} y={250 + i * 130} w={260} h={80} label={r.ex} labelSize="sm" mono tone="danger" fill="soft" delay={i * 0.4} />
          <Label show={s === 5} x={360} y={250 + i * 130} size="sm" anchor="start" tone="muted" delay={i * 0.4 + 0.2}>
            {`${r.ph}: ${r.why}`}
          </Label>
        </g>
      ))}

      {/* phase strip */}
      {PHASES.map((p, i) => (
        <Box key={p} show={s >= 1 && s !== 5} x={140 + i * 240} y={s === 6 ? 420 : 690} w={210} h={52} label={p} labelSize="sm" tone={i === phase ? 'accent' : 'muted'} fill={i === phase ? 'soft' : 'none'} glow={i === phase} opacity={i === phase || s === 6 ? 1 : 0.5} />
      ))}
      {['tokens', 'syntax tree', 'checked tree', 'instructions'].map((o, i) => (
        <Box key={o} show={s === 6} x={140 + i * 240} y={540} w={200} h={70} label={o} labelSize="sm" tone={i === 3 ? 'success' : 'info'} fill="soft" delay={i * 0.4} />
      ))}
      <Label show={s === 6} x={500} y={300} size="sm" tone="muted" delay={0.2}>
        characters in, each phase hands its result to the next
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Text to instructions',
  steps: [
    { caption: 'A compiler turns source text into machine instructions in a few **phases**, each one handing its result to the next. At the start, the line `total = price * 2 + tax` is only a row of characters.', duration: 11000 },
    { caption: '**Lexing** (also called scanning) groups characters into **tokens**, the words of the program: a name, an operator, a number. Spaces and comments are thrown away.', duration: 11000 },
    {
      caption: '**Parsing** arranges the tokens into a **syntax tree** that shows the structure, following the language\'s grammar rules. `*` binds tighter than `+`, so `price * 2` sits lower in the tree: it is worked out first.',
      duration: 14000,
      checkpoint: {
        prompt: 'The parser builds a tree for price * 2 + tax. Which operator ends up lower in the tree, meaning it is computed first?',
        options: ['+', '*', 'They sit side by side'],
        answer: 1,
        explanation: 'Multiplication binds tighter, so price * 2 becomes one subtree, and + combines its result with tax.',
      },
    },
    { caption: '**Checking** (semantic analysis) walks the tree and asks whether it makes sense: is every name defined, do the types fit? If `tax` was never defined, the compiler reports it now, before the program ever runs.', duration: 12500 },
    { caption: '**Code generation** walks the tree from the bottom up and writes instructions: load price, push 2, multiply, load tax, add, store into total. Real compilers often add an optimizing phase here that simplifies the tree first.', duration: 13000 },
    { caption: 'Each phase catches its own kind of mistake. A stray symbol fails lexing. A missing bracket fails parsing: a **syntax error**. A misspelled name passes both and fails checking.', duration: 12000 },
    { caption: 'Interview answer: a compiler works in phases. Lexing turns characters into tokens, parsing builds a syntax tree from the grammar, semantic checks verify names and types, and code generation, often after optimization, emits machine instructions.', duration: 12500 },
  ],
  Scene,
});
