'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CODE = `class Account:
    def __init__(self, owner, bal):
        self.owner = owner
        self._balance = bal
        self.__pin = "1234"

    def deposit(self, amount):
        if amount <= 0:
            raise ValueError
        self._balance += amount

a = Account("Ada", 100)`;

const ACCESS: Record<number, { text: string; tone: Tone }> = {
  1: { text: "a.owner → 'Ada'", tone: 'success' },
  2: { text: 'a._balance → 100', tone: 'warning' },
  3: { text: 'a.__pin → AttributeError', tone: 'danger' },
  4: { text: 'a.__pin → AttributeError', tone: 'danger' },
  5: { text: "a._Account__pin → '1234'", tone: 'warning' },
  6: { text: 'a.deposit(-5) → ValueError', tone: 'success' },
};
const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'three attributes, three naming styles', tone: 'muted' },
  1: { text: 'no underscore: public, part of the interface', tone: 'success' },
  2: { text: 'one underscore: works, but it means "internal, don\'t touch"', tone: 'warning' },
  3: { text: 'two underscores: the plain name is not found from outside', tone: 'danger' },
  4: { text: 'Python renamed it inside the class: __pin became _Account__pin', tone: 'accent' },
  5: { text: 'mangling prevents subclass name clashes; it is not security', tone: 'warning' },
  6: { text: 'real encapsulation: change data through methods that check it', tone: 'success' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const mangled = s >= 4;
  const hl = c.pick<number[]>({ 0: [3, 4, 5], 1: [3], 2: [4], 3: [5], 4: [5], 5: [5], 6: [7, 8, 9, 10] });
  const row = (on: boolean, tone: Tone): Tone => (on ? tone : 'muted');
  return (
    <>
      <SceneTitle sub="Python has no truly private attributes">_private and __mangled</SceneTitle>

      <CodeBlock x={20} y={150} w={535} lineH={38} code={CODE} lineNumbers={false} highlight={hl} focus />

      <Box x={785} y={330} w={350} h={220} tag="the object a" tone="ink">
        <Label y={-60} size="sm" mono tone={row(s === 1, 'success')} weight={s === 1 ? 650 : 500}>
          {"owner = 'Ada'"}
        </Label>
        <Label y={0} size="sm" mono tone={row(s === 2 || s === 6, 'warning')} weight={s === 2 ? 650 : 500}>
          _balance = 100
        </Label>
        <Label y={60} size="sm" mono tone={row(s >= 3 && s <= 5, mangled ? 'accent' : 'danger')} weight={s >= 3 && s <= 5 ? 650 : 500}>
          {mangled ? "_Account__pin = '1234'" : "__pin = '1234'"}
        </Label>
      </Box>
      <Label x={785} y={460} size="xs" tone="accent" show={c.during(4, 4)}>
        renamed: _ClassName + __pin
      </Label>

      <Label x={785} y={520} size="xs" tone="faint" show={c.at(1)}>
        from outside the class
      </Label>
      {Object.entries(ACCESS).map(([k, a]) => (
        <Label key={k} x={785} y={560} size="sm" mono weight={650} tone={a.tone} show={s === Number(k)}>
          {a.text}
        </Label>
      ))}

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={680} size="sm" weight={620} tone={n.tone} wrap={940} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Private by agreement',
  steps: [
    { caption: 'An `Account` stores three attributes with three naming styles: `owner`, `_balance` with one underscore, and `__pin` with two.' },
    { caption: 'From outside the class, `a.owner` gives `\'Ada\'`. No underscore means **public**: part of what the class promises to callers.' },
    { caption: '`a._balance` gives 100. It **works**: Python does nothing special. One underscore is a **convention** meaning "internal, please don\'t touch from outside".', duration: 8000 },
    {
      caption: '`a.__pin` raises `AttributeError`, even though `__init__` clearly set `self.__pin`. Where did it go?',
      checkpoint: {
        prompt: 'Outside the class, a.__pin raises AttributeError. What happened to the attribute?',
        options: ['It is truly private and locked away', 'Python stored it under a different name', 'It was deleted after __init__ ran'],
        answer: 1,
        explanation: 'Names with two leading underscores are renamed inside the class body, so the attribute exists under another name.',
      },
    },
    { caption: '**Name mangling**: inside a class body, Python renames `__pin` to `_Account__pin`. The class\'s own methods are renamed the same way, so they still work. Outside code asking for `__pin` finds nothing.', duration: 9500 },
    { caption: 'But `a._Account__pin` works. Mangling is **not security**. Its job is to stop a subclass from accidentally overwriting the parent\'s attribute with the same name.', duration: 8500 },
    { caption: 'Real encapsulation is a clean public interface: outside code calls `deposit`, which checks the amount, instead of editing `_balance` directly. `a.deposit(-5)` is refused with `ValueError`.', duration: 9000 },
  ],
  Scene,
});
