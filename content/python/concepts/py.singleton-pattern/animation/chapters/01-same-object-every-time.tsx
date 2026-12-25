'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CODE = `class Config:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            obj = super().__new__(cls)
            cls._instance = obj
        return cls._instance`;

const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'a class attribute: one slot, shared by every call', tone: 'muted' },
  1: { text: '_instance is None, so this is the first call', tone: 'warning' },
  2: { text: 'create the one object and remember it on the class', tone: 'success' },
  3: { text: 'return it: the name a now refers to it', tone: 'success' },
  4: { text: '_instance is already set: the if is skipped', tone: 'warning' },
  5: { text: 'a is b  →  True: one object, two names', tone: 'accent' },
  6: { text: 'b.debug  →  True: a change through a shows through b', tone: 'info' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const main = c.during(0, 6);
  const hl = c.pick<number[]>({ 0: [2], 1: [5], 2: [6, 7], 3: [8], 4: [5], 5: [8], 6: [] });
  const call = c.pick<string>({ 0: '', 1: 'a = Config()', 4: 'b = Config()', 6: 'a.debug = True' });
  const made = c.at(2);
  return (
    <>
      <SceneTitle sub="__new__ creates the object once, then keeps returning it">Singleton</SceneTitle>

      <CodeBlock x={20} y={150} w={580} lineH={42} code={CODE} lineNumbers={false} highlight={hl} focus={hl.length > 0} show={main} />

      <Label x={810} y={165} size="sm" mono weight={650} tone="accent" show={main && call !== ''}>
        {call}
      </Label>

      {/* the class and its one slot */}
      <Box x={810} y={270} w={360} h={110} tone={s === 1 || s === 4 ? 'warning' : 'ink'} show={main}>
        <Label y={-26} size="sm" weight={650}>
          Config (the class)
        </Label>
        <Label x={-60} y={22} size="sm" mono tone="muted">
          _instance =
        </Label>
        <Label x={90} y={22} size="sm" mono tone={made ? 'success' : 'faint'}>
          {made ? '●' : 'None'}
        </Label>
      </Box>

      {/* the one object */}
      <Box x={880} y={490} w={220} h={90} label="Config object" sub={c.at(6) ? 'debug = True' : undefined} labelSize="sm" tone={s === 5 ? 'accent' : 'success'} fill="soft" glow={s === 5} show={main && made} />
      <Arrow from={[900, 300]} to={[900, 440]} tone="success" dashed label="_instance" labelSize="xs" labelOffset={-62} show={main && made} />

      {/* names */}
      <Box x={680} y={450} w={70} h={56} label="a" mono labelSize="sm" show={main && c.at(3)} />
      <Arrow from={[715, 455]} to={[766, 476]} tone="ink" show={main && c.at(3)} />
      <Box x={680} y={560} w={70} h={56} label="b" mono labelSize="sm" tone={s === 5 ? 'accent' : 'ink'} show={main && c.at(5)} />
      <Arrow from={[715, 552]} to={[766, 510]} tone={s === 5 ? 'accent' : 'ink'} show={main && c.at(5)} />

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={310} y={600} size="sm" weight={620} tone={n.tone} wrap={560} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}

      {/* module: the natural singleton */}
      <Box x={500} y={250} w={340} h={90} label="settings (module)" sub="debug = False" labelSize="sm" tone="success" fill="soft" show={c.at(7)} />
      <Box x={230} y={480} w={300} h={80} label="main.py" sub="import settings" labelSize="sm" show={c.at(7)} delay={0.2} />
      <Box x={770} y={480} w={300} h={80} label="report.py" sub="import settings" labelSize="sm" show={c.at(7)} delay={0.3} />
      <Arrow from={[260, 440]} to={[430, 300]} tone="muted" show={c.at(7)} delay={0.4} />
      <Arrow from={[740, 440]} to={[570, 300]} tone="muted" show={c.at(7)} delay={0.4} />
      <Label x={500} y={640} size="sm" weight={620} tone="accent" wrap={820} show={c.at(7)} delay={0.5}>
        a module runs once, on its first import; every import gets the same module object
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The same object every time',
  steps: [
    { caption: 'A **singleton** is a class with only one object. `Config` keeps a **class attribute**, `_instance`, that starts as `None`. It lives on the class, so every call sees the same slot.' },
    { caption: '`a = Config()`. Calling the class runs `__new__` first; its job is to return the object. It checks the slot: `_instance` is `None`, so this is the first call.' },
    { caption: '`super().__new__(cls)` really creates a `Config` object. `__new__` stores it in `cls._instance`, so the class now remembers it.', duration: 7000 },
    { caption: '`__new__` returns `cls._instance`, and the name `a` refers to the new object.' },
    {
      caption: '`b = Config()`. `__new__` runs again and checks the slot. This time `_instance` is already set, so the `if` block is skipped.',
      duration: 7000,
      checkpoint: {
        prompt: 'The if block was skipped. What does b = Config() give back?',
        options: ['A brand-new Config object', 'The same object that a refers to', 'None'],
        answer: 1,
        explanation: '__new__ returns cls._instance, the object stored on the first call, so b refers to the same object as a.',
      },
    },
    { caption: '`__new__` returns the **stored object**. `b` points at the very same object as `a`, so `a is b` is `True`: one object, two names.', duration: 8000 },
    { caption: 'Because there is only one object, `a.debug = True` is visible through `b`: `b.debug` is `True`. That shared state is the point of a singleton, and also its risk.' },
    { caption: 'The simpler Python way is a **module**. Python runs a module\'s code only on its first import; every later `import settings` hands back the same module object. Use a singleton only for things there is truly one of, such as app settings.', duration: 9500 },
  ],
  Scene,
});
