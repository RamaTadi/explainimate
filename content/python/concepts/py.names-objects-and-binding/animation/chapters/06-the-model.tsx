'use client';
import { Box, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const RULES = [
  'A name refers to an object. It holds no value itself.',
  '`=` binds a name to an object. It never copies.',
  'Mutating an object is visible through every reference.',
  'Rebinding a name moves only that one name.',
];

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="the whole lesson in one picture">The model, and the interview answer</SceneTitle>
      <Memory
        top={200}
        frameW={240}
        show={c.during(0, 3)}
        frames={[{ id: 'g', name: 'globals', vars: [{ name: 'a', ref: 'l1' }, { name: 'b', ref: 'l1' }, { name: 'c', ref: 'l2', tone: c.during(2, 3) ? 'info' : undefined }] }]}
        objects={[
          { id: 'l1', x: 760, y: 220, type: 'list', value: '[1]', w: 220 },
          { id: 'l2', x: 760, y: 400, type: 'list', value: '[1]', w: 220, tone: c.during(2, 3) ? 'info' : undefined },
        ]}
      />
      <Label x={760} y={505} size="sm" mono tone="muted" show={c.during(2, 3)}>
        a == c → True
      </Label>
      <Label x={760} y={545} size="sm" mono tone="info" show={c.during(2, 3)}>
        a is c → False
      </Label>
      {c.during(1, 1) &&
        RULES.map((r, i) => (
          <Label key={r} x={60} y={520 + i * 46} anchor="start" size="sm" delay={i * 0.12} wrap={880}>
            {`${i + 1}.  ${r.replace(/`/g, '')}`}
          </Label>
        ))}
      {c.at(4) && (
        <>
          {[
            { k: 'call', t: 'Argument passing', s: 'parameters are bindings', x: 200 },
            { k: 'mut', t: 'Mutability', s: 'which objects can change', x: 500 },
            { k: 'copy', t: 'Copying', s: 'shallow vs deep', x: 800 },
          ].map((b, i) => (
            <Box key={b.k} x={b.x} y={260} w={280} h={110} label={b.t} sub={b.s} labelSize="sm" delay={i * 0.1} tone={c.during(4, 4) ? 'accent' : 'muted'} />
          ))}
        </>
      )}
      <Box x={500} y={520} w={880} h={190} show={c.at(5)} tone="success" fill="soft" glow={c.at(5)}>
        <Label size="md" wrap={820}>
          “Python variables are names bound to objects. Assignment binds a name; it never copies. Mutation changes the object, so every alias sees it; rebinding moves only that name.”
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'The model, and the interview answer',
  steps: [
    { caption: 'Here is the picture to carry into every Python question: a **namespace** of names on the left, **objects** on the heap on the right, and references as arrows.' },
    {
      caption: 'Four rules follow from it. A name refers to an object. `=` binds and never copies. A mutation is visible through every reference. Rebinding moves only one name.',
      duration: 10000,
    },
    { caption: '`c = [1]` creates a **different** list that happens to be equal. `==` compares values: `a == c` is `True`. `is` compares identity: `a is c` is `False`.' },
    {
      caption: 'So if `b = a`, then `a is b` is `True`. If `c` is built separately, `a is c` is `False`, even though the values are equal.',
      checkpoint: {
        prompt: '`a = [1]; b = a; c = [1]`. Which are `True`?',
        options: ['`a is b` and `a is c`', '`a is b` and `a == c`', 'only `a == c`'],
        answer: 1,
        explanation: '`b` is an alias of `a` (same object). `c` is an equal but separate object, so only `==` holds.',
        },
      notes: 'For small ints and some strings, `is` can look like `==` because CPython caches and interns those objects. See py.interning-and-caching.',
    },
    { caption: 'This model explains the next lessons. Arguments are passed by binding the parameter name (call-by-sharing). Some types forbid mutation (mutability). Copying means making new objects on purpose (shallow vs deep copy).' },
    {
      caption: 'The interview answer, in two sentences. Practise saying it out loud, then back it up by drawing the arrows.',
      duration: 9000,
    },
  ],
  Scene,
});
