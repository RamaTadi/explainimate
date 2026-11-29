'use client';
import { Arrow, Box, Callout, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const A = `class Config:
    retries = 3
    limit = retries * 2
    def run(self):
        return retries

Config().run()`;

const B = `class Config:
    retries = 3
    limit = retries * 2
    def run(self):
        return self.retries

Config().run()   # 3`;

const C = `def make_class():
    tag = 'v1'
    class K:
        label = tag
        def show(self):
            return tag
    return K
K = make_class()
K.label, K().show()  # ('v1', 'v1')`;

const D = `class Grid:
    size = 3
    ok = [i for i in range(size)]
    bad = [size * i for i in range(3)]

# NameError: name 'size' is not defined`;

function Scene() {
  const c = useLessonClock();
  const v = c.pick({ 0: 'A', 4: 'B', 6: 'C', 7: 'D', 8: 'S' });
  const code = { A, B, C, D, S: B }[v] ?? B;
  const hl = c.pick<number[]>({ 0: [1, 2, 3], 1: [3], 2: [5, 7], 3: [5], 4: [5], 5: [5, 7], 6: [4, 6], 7: [3, 4], 8: [] });
  const chain = v === 'A' || v === 'B';
  const skip = c.during(3, 5);
  return (
    <>
      <SceneTitle sub="the class namespace is skipped by nested functions">Class bodies are not enclosing scopes</SceneTitle>
      <CodeBlock x={40} y={150} w={540} lineH={40} size={v === 'C' || v === 'D' ? 'xs' : 'sm'} code={code} highlight={hl} focus={hl.length > 0} />

      {chain && (
        <>
          <Box x={790} y={200} w={340} h={70} label="run() — local" labelSize="sm" tone={c.at(3) ? 'accent' : 'ink'} show={c.at(2)} />
          <Box
            x={790}
            y={320}
            w={340}
            h={70}
            label="class body of Config"
            sub={skip ? "skipped when resolving run()" : c.at(1) ? '{retries: 3, limit: 6, run}' : 'runs once, into a dict'}
            labelSize="sm"
            tone={skip ? 'faint' : c.during(0, 1) ? 'accent' : 'ink'}
            dashed={skip}
            fill={c.during(0, 1) ? 'soft' : 'surface'}
          />
          <Box x={790} y={440} w={340} h={70} label="module globals" sub="no retries here" labelSize="sm" show={c.at(2)} tone={c.during(3, 3) ? 'danger' : 'ink'} />
          <Box x={790} y={560} w={340} h={70} label="builtins" sub="no retries here either" labelSize="sm" show={c.at(2)} tone={c.during(3, 3) ? 'danger' : 'ink'} />
          <Arrow from={[960, 200]} to={[960, 440]} bend={-0.15} tone="accent" show={skip} trim={[10, 10]} />
          <Arrow from={[790, 475]} to={[790, 525]} tone="muted" show={c.during(3, 3)} />
          <Label x={790} y={665} size="sm" mono tone="danger" show={c.during(3, 3)}>
            {"NameError: name 'retries' is not defined"}
          </Label>
          <Label x={790} y={665} size="sm" mono tone="success" show={c.during(5, 5)}>
            self.retries → 3 (attribute lookup)
          </Label>
        </>
      )}
      {v === 'C' && (
        <>
          <Box x={790} y={240} w={330} h={90} label="make_class() frame" sub="tag → cell" labelSize="sm" tone="accent" fill="soft" />
          <Box x={700} y={420} w={170} h={80} label="class body" sub="label = tag" labelSize="sm" />
          <Box x={890} y={420} w={170} h={80} label="show()" sub="return tag" labelSize="sm" />
          <Arrow from={[700, 380]} to={[740, 285]} tone="accent" trim={[0, 6]} />
          <Arrow from={[890, 380]} to={[840, 285]} tone="accent" trim={[0, 6]} />
          <Label x={790} y={540} size="xs" mono tone="muted">
            LOAD_FROM_DICT_OR_DEREF · LOAD_DEREF
          </Label>
        </>
      )}
      {v === 'D' && (
        <>
          <Box x={790} y={260} w={340} h={90} label="range(size)" sub="first iterable: evaluated in class scope ✓" labelSize="sm" tone="success" />
          <Box x={790} y={400} w={340} h={90} label="size * i" sub="inside the comprehension scope ✗" labelSize="sm" tone="danger" fill="soft" glow />
          <Label x={790} y={510} size="xs" tone="muted" wrap={340}>
            3.12 inlines the comprehension (PEP 709) but keeps this rule
          </Label>
        </>
      )}
      <Callout at={[500, 640]} text="Inside methods, reach class attributes through self or the class: self.retries, type(self).retries, Config.retries." show={v === 'S'} width={860} />
    </>
  );
}

export default defineChapter({
  title: 'Class bodies are not enclosing scopes',
  steps: [
    { caption: 'A `class` body is ordinary code that runs **once**, when the class statement executes. It has its own namespace, a dict that becomes `Config.__dict__`.' },
    { caption: 'Inside the body, names defined earlier are visible: `limit = retries * 2` works and gives `6`. Class bodies use `LOAD_NAME`, searching their own dict, then globals, then builtins.' },
    {
      caption: '`run` is a function defined inside that body, and it reads the bare name `retries`. Call `Config().run()`.',
      checkpoint: {
        prompt: 'What does `Config().run()` return? (There is no global `retries`.)',
        options: ['3, found in the class body', 'NameError', 'AttributeError'],
        answer: 1,
        explanation: 'Functions defined in a class body do not see the class namespace. run looks Local → enclosing functions → Global → Builtins, and none of those has retries.',
      },
    },
    {
      caption: '**NameError.** When the compiler resolves names in `run`, it **skips** the class scope entirely: Local, then enclosing **functions**, then Global, then Builtins. The class body is not an "E".',
      duration: 8500,
      notes: 'Language reference 4.2.2: "The scope of names defined in a class block is limited to the class block; it does not extend to the code blocks of methods." Verified on 3.12.',
    },
    { caption: 'Why? The class namespace is a temporary dict used to build the class. Methods are called later, through instances, so they reach class data the explicit way: via `self` or the class.' },
    { caption: '`return self.retries` is an **attribute lookup** (instance, then class, then bases along the MRO), not name resolution. It returns `3`, and it also respects subclasses that override `retries`.' },
    {
      caption: 'The class is transparent, not a wall: a class nested in a **function** can read that function\'s locals, and so can its methods. Both get `tag` through a cell. Output: `(\'v1\', \'v1\')`.',
      duration: 8000,
      notes: 'In 3.12 the class body reads a free variable with LOAD_FROM_DICT_OR_DEREF (checks the class dict first, then the cell); 3.11 and earlier used LOAD_CLASSDEREF. The method uses plain LOAD_DEREF. Verified with dis on 3.12.3.',
    },
    {
      caption: 'Same rule bites comprehensions in a class body: they are their own scope, so `size * i` cannot see `size`. Only the **first iterable**, `range(size)`, is evaluated in the class scope.',
      duration: 8000,
      notes: 'Verified on 3.12: ok == [0, 1, 2]; bad raises NameError. PEP 709 explicitly preserves this behavior for class-level comprehensions. A walrus inside a class-body comprehension is a SyntaxError.',
    },
    { caption: 'Rule of thumb: class-level names are **attributes**, not variables in scope. Inside methods, write `self.retries` or `Config.retries`.' },
  ],
  Scene,
});
