'use client';
import { Box, Callout, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `class Temp:
    @property
    def c(self):
        return 21
    def f(self):
        return 'method'

t = Temp()
t.__dict__['c'] = 99
t.__dict__['f'] = lambda: 'inst'
print(t.c)      # ?
print(t.f())    # ?`;

function Scene() {
  const c = useLessonClock();
  const hl = c.pick<number[]>({ 0: [1, 2, 3, 4, 5, 6], 1: [8], 2: [9, 10], 3: [11, 12], 4: [11], 5: [12], 6: [], 7: [] });
  const cWins = c.at(4);
  const fWins = c.at(5);
  return (
    <>
      <SceneTitle sub="CPython 3.12 · same-looking names, opposite winners">Two lookups that disagree</SceneTitle>
      <CodeBlock x={40} y={140} w={480} size="xs" lineH={30} code={CODE} highlight={hl} focus={hl.length > 0} title="temp.py" />

      <Box x={770} y={230} w={360} h={150} tag="Temp.__dict__  (the class)" tone={c.at(6) ? 'accent' : 'ink'} glow={c.at(6)}>
        <Label x={-150} y={-36} size="sm" mono anchor="start" tone={c.at(4) && !c.at(5) ? 'accent' : 'ink'}>
          {"'c' → property"}
        </Label>
        <Label x={-150} y={4} size="sm" mono anchor="start" tone={c.during(5, 5) ? 'faint' : 'ink'}>
          {"'f' → function"}
        </Label>
        <Label x={-150} y={44} size="xs" tone="faint" anchor="start">
          written by the class body
        </Label>
      </Box>

      <Box x={770} y={430} w={360} h={130} tag="t.__dict__  (the instance)" show={c.at(1)} tone={c.at(2) ? 'info' : 'ink'}>
        <Label x={-150} y={-22} size="sm" mono anchor="start" tone={c.during(4, 4) ? 'faint' : 'ink'} show={c.at(2)}>
          {"'c' → 99"}
        </Label>
        <Label x={-150} y={22} size="sm" mono anchor="start" tone={c.during(5, 5) ? 'accent' : 'ink'} show={c.at(2)}>
          {"'f' → <lambda>"}
        </Label>
        <Label x={0} y={0} size="sm" tone="faint" show={!c.at(2)}>
          {'{ }  empty'}
        </Label>
      </Box>

      <Label x={600} y={532} size="md" mono tone="accent" show={cWins} anchor="start">
        {'t.c   → 21'}
      </Label>
      <Label x={600} y={560} size="xs" tone="muted" show={cWins} anchor="start">
        the class entry won
      </Label>
      <Label x={600} y={596} size="md" mono tone="info" show={fWins} anchor="start">
        {"t.f() → 'inst'"}
      </Label>
      <Label x={600} y={624} size="xs" tone="muted" show={fWins} anchor="start">
        the instance entry won
      </Label>
      <Callout
        at={[500, 690]}
        text="Both names are shadowed by the instance dict, yet only one shadow works. The difference: property defines __set__; a plain function does not."
        show={c.at(6)}
        width={900}
      />
    </>
  );
}

export default defineChapter({
  title: 'Two lookups that disagree',
  steps: [
    { caption: 'A tiny class: `c` is a **property** returning 21, and `f` is an ordinary method. Both are stored in the *class* namespace, `Temp.__dict__`.' },
    { caption: 'Create an instance `t`. It has its own namespace, `t.__dict__` — an ordinary dict, empty for now.' },
    { caption: 'Now cheat: write `c` and `f` straight into the **instance** dict, bypassing normal assignment. Each name now exists in two places.' },
    {
      caption: 'Python has to choose: the class entry or the instance entry? Make your call for both lines before we run them.',
      duration: 6500,
      checkpoint: {
        prompt: 'Both `c` and `f` exist in the class and in `t.__dict__`. What do `t.c` and `t.f()` give?',
        options: ['99 and \'inst\' — the instance always wins', '21 and \'method\' — the class always wins', '21 and \'inst\' — it depends on what kind of object sits in the class'],
        answer: 2,
        explanation: 'A property is a data descriptor, which outranks the instance dict. A function is a non-data descriptor, which the instance dict outranks.',
      },
    },
    { caption: '`t.c` prints **21**. The property in the class beat the 99 sitting in the instance dict — the instance entry is simply never consulted.', duration: 6500 },
    { caption: '`t.f()` returns **\'inst\'**. Here the instance dict beat the method in the class. Same shape of code, opposite winner.' },
    {
      caption: 'The rule behind this is the **descriptor protocol**. A class attribute that defines `__get__` *and* `__set__` (like property) outranks the instance; one with only `__get__` (like a function) does not.',
      duration: 9000,
      notes: 'Verified with CPython 3.12.3 and 3.13: prints 21 then inst. Writing into t.__dict__ directly is used only to make both entries exist; a normal `t.c = 99` would call the property’s __set__ and raise AttributeError (no setter).',
    },
    { caption: 'This lesson builds the exact algorithm behind every `obj.attr`: what descriptors are, the full lookup order, how methods get `self`, and how `__set_name__` lets you write reusable fields.' },
  ],
  Scene,
});
