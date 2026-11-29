'use client';
import { Arrow, Box, CodeBlock, Dim, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const SHADOW = `class P:
    def hello(self):
        return 'method'

p = P()
p.hello = lambda: 'shadow'
print(p.hello())   # shadow
del p.hello
print(p.hello())   # method`;

const READONLY = `class Q:
    @property
    def x(self):
        return 1

q = Q()
q.x = 2            # ?`;

const READONLY_2 = `q.x = 2
# AttributeError: property 'x'
#   of 'Q' object has no setter

q.__dict__['x'] = 42
print(q.x)         # 1`;

function Scene() {
  const c = useLessonClock();
  const active = c.pick<number>({ 0: -1, 1: 0, 2: 1, 3: 1, 4: -1, 5: 0, 6: 0, 7: -1, 8: -1 });
  const right = c.pick<'none' | 'shadow' | 'ro' | 'ro2' | 'del' | 'hook'>({ 0: 'none', 2: 'shadow', 4: 'ro', 5: 'ro2', 7: 'del', 8: 'hook' });
  const rungs = c.at(7)
    ? [
        { y: 290, label: '① data descriptor found?', sub: 'yes → found.__delete__(obj)' },
        { y: 410, label: '② otherwise', sub: 'remove from obj.__dict__, or AttributeError' },
      ]
    : [
        { y: 290, label: '① data descriptor found?', sub: 'yes → found.__set__(obj, value)' },
        { y: 410, label: '② otherwise', sub: 'obj.__dict__[name] = value' },
      ];
  return (
    <>
      <SceneTitle sub="object.__setattr__ / object.__delattr__">Writing and deleting</SceneTitle>
      <Box x={275} y={180} w={500} h={64} label={c.at(7) ? 'del obj.name' : 'obj.name = value'} mono labelSize="sm" tone="ink" />
      <Arrow from={[275, 212]} to={[275, 248]} trim={[0, 2]} tone="faint" />
      {rungs.map((r, i) => (
        <Dim key={i} when={active !== -1 && active !== i}>
          <Box x={275} y={r.y} w={500} h={84} label={r.label} sub={r.sub} labelSize="sm" tone={active === i ? 'accent' : 'ink'} fill={active === i ? 'soft' : 'surface'} glow={active === i && c.step === 5} />
          {i === 0 && <Arrow from={[275, r.y + 42]} to={[275, r.y + 78]} trim={[0, 2]} tone="faint" label="no" labelSize="xs" />}
        </Dim>
      ))}
      <Label x={275} y={530} size="sm" tone="muted" wrap={470} show={c.at(1) && !c.at(7)}>
        No rung for non-data descriptors: a function or plain value in the class never stops a write.
      </Label>

      {right === 'shadow' && <CodeBlock x={545} y={150} w={415} size="xs" lineH={30} code={SHADOW} highlight={c.at(3) ? [8, 9] : [6, 7]} focus title="shadow.py" />}
      {right === 'ro' && <CodeBlock x={545} y={150} w={415} size="xs" lineH={30} code={READONLY} highlight={[7]} focus title="readonly.py" />}
      {right === 'ro2' && <CodeBlock x={545} y={150} w={415} size="xs" lineH={30} code={READONLY_2} highlight={c.at(6) ? [5, 6] : [1, 2, 3]} highlightTone={c.at(6) ? 'accent' : 'danger'} focus title="readonly.py" />}
      {right === 'del' && (
        <Label x={752} y={350} size="sm" tone="muted" wrap={400}>
          Deletion mirrors writing: a data descriptor’s __delete__ runs first; otherwise the key is removed from the instance dict.
        </Label>
      )}
      {right === 'hook' && (
        <>
          <Box x={752} y={290} w={400} h={110} label="__setattr__" sub="intercepts EVERY write" mono labelSize="sm" tone="warning" />
          <Label x={752} y={420} size="xs" mono tone="muted" wrap={400}>
            {'inside: super().__setattr__(name, v)'}
          </Label>
          <Label x={752} y={480} size="xs" tone="muted" wrap={400}>
            There is no “__getattr__ for writes”: no fallback rung exists.
          </Label>
        </>
      )}
      <Label x={500} y={660} size="sm" tone="accent" wrap={900} show={c.step === 6}>
        property is ALWAYS a data descriptor — with or without a setter.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Writing and deleting',
  steps: [
    {
      caption: 'Writes use a shorter ladder. `obj.name = value` calls `object.__setattr__`, which again starts with the same MRO search of `type(obj)`.',
      notes: 'Source: CPython Objects/object.c, _PyObject_GenericSetAttrWithDict. The same function handles deletion (value = NULL).',
    },
    { caption: 'Rung ①: if the found object is a **data descriptor**, call `__set__(obj, value)` and stop. This is how a property setter or a validating field takes over assignment.' },
    { caption: 'Rung ②: otherwise, store the value in **obj.__dict__**. There is no rung for non-data descriptors — a method in the class does not stop the write. `p.hello = lambda: …` lands in the instance dict.' },
    { caption: 'And now reads find it first (rung ② of the read ladder), so the method is shadowed. `del p.hello` removes the instance entry and the method comes back.' },
    {
      caption: 'A **read-only property**: `x` has a getter but no setter. What happens on `q.x = 2`?',
      checkpoint: {
        prompt: '`Q.x` is a property with only a getter. What does `q.x = 2` do?',
        options: ['Stores 2 in q.__dict__, shadowing the property', 'Raises AttributeError', 'Silently does nothing'],
        answer: 1,
        explanation: 'The property type always defines __set__, so it is a data descriptor. With no setter function its __set__ raises AttributeError.',
      },
    },
    {
      caption: '**AttributeError.** The `property` type always defines `__set__`; with no setter function, that `__set__` raises. So rung ① fires and refuses — the instance dict is never touched.',
      duration: 8000,
      notes: 'Message shown is CPython 3.11+ wording (“property \'x\' of \'Q\' object has no setter”); 3.10 and earlier said “can’t set attribute”. Verified on 3.12.3.',
    },
    { caption: 'Even forcing `q.__dict__[\'x\'] = 42` changes nothing visible: `q.x` is still **1**, because on reads the data descriptor outranks the instance dict too.' },
    { caption: 'Deletion mirrors writing: `del obj.name` calls a data descriptor’s `__delete__` if there is one; otherwise it removes the key from `obj.__dict__`, raising AttributeError if it’s missing.' },
    {
      caption: 'Reads have a fallback hook (`__getattr__`); writes don’t. Overriding `__setattr__` intercepts **every** assignment — call `super().__setattr__` inside it, or you recurse forever.',
      duration: 8000,
    },
  ],
  Scene,
});
