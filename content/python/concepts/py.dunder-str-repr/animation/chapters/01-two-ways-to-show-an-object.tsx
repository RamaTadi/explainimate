'use client';
import { CodeBlock, Label, SceneTitle, Split, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const FULL = `class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __str__(self):
        return f"({self.x}, {self.y})"
    def __repr__(self):
        return f"Point({self.x}, {self.y})"`;

const REPR_ONLY = `class Point:
    def __init__(self, x, y):
        self.x, self.y = x, y
    def __repr__(self):
        return f"Point({self.x}, {self.y})"`;

const UGLY = '<__main__.Point object at 0x7f…>';
type Out = { call: string; text: string; tone: Tone; small?: boolean };
const LEFT: Record<number, Out> = {
  0: { call: 'print(p)', text: UGLY, tone: 'danger', small: true },
  1: { call: 'print(p)', text: '(1, 2)', tone: 'success' },
  5: { call: 'print(p)', text: 'Point(1, 2)', tone: 'warning' },
  6: { call: 'print(p)', text: '(1, 2)', tone: 'success' },
};
const RIGHT: Record<number, Out> = {
  0: { call: '>>> p', text: UGLY, tone: 'danger', small: true },
  2: { call: '>>> p', text: UGLY, tone: 'danger', small: true },
  3: { call: '>>> p', text: 'Point(1, 2)', tone: 'success' },
  4: { call: 'print([p, p])', text: '[Point(1, 2), Point(1, 2)]', tone: 'success' },
  5: { call: '>>> p', text: 'Point(1, 2)', tone: 'success' },
  6: { call: '>>> p', text: 'Point(1, 2)', tone: 'success' },
};
const NOTES: Record<number, { text: string; tone: Tone }> = {
  0: { text: 'with neither method, both show the default: no useful information', tone: 'danger' },
  1: { text: 'print(), str() and f-strings call __str__', tone: 'accent' },
  2: { text: 'but the >>> prompt does not use __str__: still the default', tone: 'warning' },
  3: { text: 'the >>> prompt and repr() call __repr__', tone: 'accent' },
  4: { text: 'items inside a list are shown with __repr__, even under print()', tone: 'accent' },
  5: { text: 'only __repr__ defined: print() falls back to it', tone: 'warning' },
  6: { text: '__str__ for readers, __repr__ for developers; write __repr__ first', tone: 'success' },
};

function pick<T>(m: Record<number, T>, s: number): T | undefined {
  let best: T | undefined;
  for (const k of Object.keys(m).map(Number).sort((a, b) => a - b)) if (k <= s) best = m[k];
  return best;
}

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const code = s === 5 ? REPR_ONLY : FULL;
  const reveal = s === 5 ? 5 : s === 0 ? 3 : s <= 2 ? 5 : 7;
  const hl = s === 5 ? [4, 5] : s === 1 ? [4, 5] : s === 3 || s === 4 ? [6, 7] : [];
  const left = pick(LEFT, s);
  const right = pick(RIGHT, s);
  const leftOn = s === 0 || s === 1 || s >= 5;
  const rightOn = s !== 1;
  return (
    <>
      <SceneTitle sub="__str__ for readers, __repr__ for developers">Two ways to show an object</SceneTitle>

      <CodeBlock x={110} y={140} w={780} lineH={36} code={code} reveal={reveal} lineNumbers={false} highlight={hl} focus={hl.length > 0} />

      <Split x={40} y={430} w={920} h={200} leftTitle="__str__   (for readers)" rightTitle="__repr__   (for developers)" leftTone={s === 1 || s === 6 ? 'accent' : 'muted'} rightTone={s >= 3 && s !== 5 ? 'accent' : 'muted'} />
      {left && (
        <>
          <Label x={265} y={510} size="sm" mono tone={leftOn ? 'muted' : 'faint'}>
            {left.call}
          </Label>
          <Label x={265} y={570} size={left.small ? 'xs' : 'md'} mono weight={650} tone={leftOn ? left.tone : 'faint'}>
            {left.text}
          </Label>
        </>
      )}
      {right && (
        <>
          <Label x={735} y={510} size="sm" mono tone={rightOn ? 'muted' : 'faint'}>
            {right.call}
          </Label>
          <Label x={735} y={570} size={right.small || right.text.length > 16 ? 'xs' : 'md'} mono weight={650} tone={rightOn ? right.tone : 'faint'}>
            {right.text}
          </Label>
        </>
      )}

      {Object.entries(NOTES).map(([k, n]) => (
        <Label key={k} x={500} y={690} size="sm" weight={620} tone={n.tone} wrap={940} show={s === Number(k)}>
          {n.text}
        </Label>
      ))}
    </>
  );
}

export default defineChapter({
  title: 'Two ways to show an object',
  steps: [
    { caption: 'A `Point` with only `__init__`. Printing it, or typing `p` at the `>>>` prompt, shows the default: the class name and a memory address. Useless when debugging.' },
    { caption: 'Add `__str__`. Now `print(p)` shows `(1, 2)`. `print()`, `str()` and f-strings all call `__str__`, the friendly text **for readers**.' },
    { caption: 'But type `p` at the `>>>` prompt and you still get the default. The prompt asks a **different** method.' },
    { caption: 'Add `__repr__`. The prompt and `repr(p)` call it and show `Point(1, 2)`: exact text **for developers**, written like the code that recreates the object.', duration: 8500 },
    {
      caption: '`print([p, p])` shows `[Point(1, 2), Point(1, 2)]`. A list shows its items with `__repr__`, even inside `print()`, because it is showing you its parts exactly.',
      duration: 8500,
      checkpoint: {
        prompt: 'Point has both __str__ and __repr__. What does print([p, p]) show?',
        options: ['[(1, 2), (1, 2)]', '[Point(1, 2), Point(1, 2)]'],
        answer: 1,
        explanation: 'print() calls str() on the list, and a list builds its text from the repr of each item.',
      },
    },
    { caption: 'With **only** `__repr__` defined, `print(p)` falls back to it and shows `Point(1, 2)`. The reverse does not happen, so if you write just one, write `__repr__`.', duration: 8500 },
    { caption: 'The rule: `__str__` is readable text for users and logs; `__repr__` is unambiguous text for developers. Both **return** a string; Python calls them for you.' },
  ],
  Scene,
});
