'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const CODE = `class Person:
    def __init__(self, age):
        self.age = age

    @property
    def age(self):
        return self._age

    @age.setter
    def age(self, value):
        if value < 0:
            raise ValueError
        self._age = value`;

const CALL: Record<number, string> = { 0: 'p = Person(30)', 1: 'p.age', 2: 'p.age = 31', 3: 'p.age = -5', 4: 'Person(-1)', 5: 'p.age' };
const RESULT: Record<number, { text: string; tone: Tone }> = {
  1: { text: '→ 30', tone: 'success' },
  2: { text: 'stored', tone: 'success' },
  3: { text: '→ ValueError, nothing stored', tone: 'danger' },
  4: { text: '→ ValueError', tone: 'danger' },
};
const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'from outside, age looks like a plain attribute', tone: 'muted' },
  1: { text: 'reading p.age quietly calls the getter method', tone: 'accent' },
  2: { text: 'assigning calls the setter, which checks the value first', tone: 'accent' },
  3: { text: 'the setter refuses a bad value: the object stays valid', tone: 'danger' },
  4: { text: '__init__ assigns self.age, so new objects are checked too', tone: 'warning' },
  5: { text: 'callers still just write p.age: add checks later, change no caller', tone: 'success' },
};

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const getter = s === 1 || s === 5;
  const setter = s >= 2 && s <= 4;
  const bad = s === 3 || s === 4;
  const stored = c.pick<string>({ 0: '_age = 30', 2: '_age = 31' });
  const hl = c.pick<number[]>({ 0: [], 1: [5, 6, 7], 2: [9, 10, 11, 13], 3: [11, 12], 4: [3, 11, 12], 5: [5, 6, 7] });
  return (
    <>
      <SceneTitle sub="reading or writing it quietly calls a method">@property</SceneTitle>

      <CodeBlock x={20} y={150} w={450} lineH={36} code={CODE} lineNumbers={false} highlight={hl} highlightTone={bad ? 'danger' : 'accent'} focus={hl.length > 0} />

      {Object.entries(CALL).map(([k, t]) => (
        <Label key={k} x={745} y={180} size="md" mono weight={650} tone="accent" show={s === Number(k)}>
          {t}
        </Label>
      ))}

      <Box x={630} y={320} w={210} h={90} label="getter" sub="@property" tone={getter ? 'accent' : 'muted'} fill={getter ? 'soft' : 'surface'} glow={s === 1} dashed={!getter} />
      <Box x={860} y={320} w={210} h={90} label="setter" sub="@age.setter" tone={setter ? (bad ? 'danger' : 'accent') : 'muted'} fill={setter ? 'soft' : 'surface'} glow={s === 2 || s === 3} dashed={!setter} />
      <Label x={745} y={390} size="xs" tone="faint">
        hidden methods on the class
      </Label>

      <Arrow from={[745, 205]} to={[630, 273]} tone="accent" show={getter} draw />
      <Arrow from={[745, 205]} to={[860, 273]} tone={bad ? 'danger' : 'accent'} show={setter} draw />

      <Box x={745} y={565} w={300} h={90} mono sub="the object p" label={s === 4 ? 'no object made' : stored} tone={bad ? 'danger' : s === 2 ? 'success' : 'ink'} glow={s === 2} />
      <Arrow from={[630, 410]} to={[690, 518]} tone="accent" label="reads _age" labelSize="xs" labelOffset={-50} show={getter} />
      <Arrow from={[860, 410]} to={[800, 518]} tone="success" label="writes _age" labelSize="xs" labelOffset={50} show={s === 2} />

      {Object.entries(RESULT).map(([k, r]) => (
        <Label key={k} x={745} y={640} size="sm" mono weight={650} tone={r.tone} show={s === Number(k)}>
          {r.text}
        </Label>
      ))}
      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={708} size="sm" weight={620} tone={n.tone} wrap={940} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'An attribute that runs code',
  steps: [
    { caption: '`Person` has an `age` that looks, from outside, like a plain attribute. Behind it are two **hidden methods**, and the real value lives in `_age`.' },
    { caption: 'Reading `p.age` does not fetch a stored `age`. It **calls the getter**, the method marked `@property`, which returns `self._age`: 30.' },
    { caption: 'Assigning `p.age = 31` **calls the setter**, the method marked `@age.setter`. It checks the value, then stores it in `self._age`.' },
    {
      caption: '`p.age = -5` runs the same setter. The check fails, it raises `ValueError`, and `_age` keeps its old value, 31.',
      checkpoint: {
        prompt: 'What happens on p.age = -5?',
        options: ['_age becomes -5', 'The setter raises ValueError and _age stays 31', 'A new plain attribute age = -5 is created'],
        answer: 1,
        explanation: 'Assignment goes through the setter, and the setter refuses negative values before storing anything.',
      },
    },
    { caption: '`__init__` writes `self.age = age`, which also goes through the setter. So `Person(-1)` fails too: no object can start out invalid.' },
    { caption: 'Why not `get_age()` and `set_age()`? Start with a plain attribute; when you need checks, switch it to a property. **Callers still write `p.age`**, so nothing outside the class changes.', duration: 9000 },
  ],
  Scene,
});
