'use client';
import { Arrow, Box, CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `def append_to(item, bucket=[]):
    bucket.append(item)
    return bucket`;

function Scene() {
  const c = useLessonClock();
  const fnMade = c.at(3);
  const listContents = c.pick({ 0: '[]', 7: '[1, 2]' });
  return (
    <>
      <SceneTitle sub="def is an executable statement">`def` runs once</SceneTitle>
      <CodeBlock x={60} y={140} w={600} size={c.at(4) ? 'xs' : 'sm'} lineH={c.at(4) ? 34 : 42} code={CODE} highlight={c.pick({ 0: [], 1: [1], 4: [2, 3], 5: [1] })} focus={c.at(1)} title="module level" />

      {/* Evaluation order of the def line */}
      <Box x={170} y={400} w={200} h={80} label="1. evaluate" sub="the default: []" show={c.during(1, 3)} tone={c.during(1, 1) ? 'accent' : 'ink'} fill={c.during(1, 1) ? 'soft' : 'surface'} labelSize="sm" />
      <Box x={440} y={400} w={220} h={80} label="2. build" sub="a function object" show={c.during(2, 3)} tone={c.during(2, 2) ? 'accent' : 'ink'} fill={c.during(2, 2) ? 'soft' : 'surface'} labelSize="sm" delay={0.1} />
      <Box x={720} y={400} w={240} h={80} label="3. bind" sub="name → function" show={c.during(3, 3)} tone={c.during(3, 3) ? 'accent' : 'ink'} fill={c.during(3, 3) ? 'soft' : 'surface'} labelSize="sm" delay={0.2} />
      <Arrow from={[270, 400]} to={[330, 400]} show={c.during(2, 3)} trim={[0, 4]} />
      <Arrow from={[550, 400]} to={[600, 400]} show={c.during(3, 3)} trim={[0, 4]} />

      {/* The resulting objects */}
      <Memory
        top={400}
        show={c.at(4)}
        frames={[{ id: 'g', name: 'module globals', vars: [{ name: 'append_to', ref: 'fn', tone: 'accent' }] }]}
        objects={[
          { id: 'fn', x: 560, y: 450, type: 'function', value: 'append_to', w: 220, refs: fnMade ? [{ to: 'defs', label: '__defaults__' }] : [] },
          { id: 'defs', x: 560, y: 630, type: 'tuple', value: '( • ,)', w: 180, refs: [{ to: 'lst' }] },
          { id: 'lst', x: 830, y: 630, type: 'list', value: listContents, w: 200, tone: c.at(6) ? 'accent' : undefined },
        ]}
      />
      <Label x={820} y={705} size="xs" tone="accent" show={c.at(6)}>
        lives as long as the function
      </Label>
      <Label x={960} y={300} anchor="end" size="xs" tone="accent" show={c.at(8)} mono>
        {'>>> append_to.__defaults__\n([1, 2],)'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: '`def` runs once',
  steps: [
    { caption: 'In Python, `def` is not a declaration the compiler files away. It is a **statement that executes**, top to bottom, when the module runs — usually once, at import time.' },
    { caption: 'Executing the `def` line does three things, in order. First, it **evaluates every default expression**. Here that is `[]`, which builds one brand-new empty list — right now, before any call.' },
    { caption: 'Second, it builds a **function object** from the compiled body and attaches those already-evaluated defaults to it.' },
    {
      caption: 'Third, it binds the name `append_to` to that function object. Done. The body has not run even once.',
      notes: 'CPython 3.12 bytecode for the def line: BUILD_LIST 0 · BUILD_TUPLE 1 · LOAD_CONST <code> · MAKE_FUNCTION 1 (flag 0x01 = has defaults) · STORE_NAME append_to. In 3.13 the defaults are attached with SET_FUNCTION_ATTRIBUTE 1 after MAKE_FUNCTION — same semantics.',
    },
    { caption: 'Here is what exists in memory after the `def` runs. The name points to the function. The **body** (lines 2–3) is stored as code, waiting to be called.' },
    {
      caption: 'The defaults live on the function itself, in a tuple called `__defaults__`. Its one slot holds a reference to **the list built in step one**.',
      checkpoint: {
        prompt: 'The default list is stored inside `append_to.__defaults__`. How long does that list object live?',
        options: ['Until the end of the first call', 'As long as the function object exists', 'Until the garbage collector runs after each call'],
        answer: 1,
        explanation: 'The function object holds a reference to its defaults tuple, which holds the list. As long as the function is alive, the list is alive.',
      },
    },
    { caption: 'That list is owned by the function object, so it **lives exactly as long as the function does** — typically for the whole life of the program.' },
    { caption: 'Every call that omits `bucket` gets a reference to this one list. Mutating it (`append`) mutates the stored default. After two calls it holds `[1, 2]`.' },
    { caption: 'You can see it directly: `append_to.__defaults__` returns `([1, 2],)`. The “default” is not a recipe re-run per call — it is a **value computed once and kept**.' },
  ],
  Scene,
});
