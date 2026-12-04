'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

interface Row {
  id: string;
  input: string;
  fn: string;
  out: string;
  tone?: Tone;
}

const NAMES = ['len', 'abs', 'round', 'sum', 'any', 'all', 'isinstance', 'min', 'max'];

const ROWS: Record<number, Row[]> = {
  1: [
    { id: 'ls', input: '"hello"', fn: 'len', out: '5' },
    { id: 'll', input: '[3, 1, 2]', fn: 'len', out: '3' },
  ],
  2: [
    { id: 'ls', input: '"hello"', fn: 'len', out: '5', tone: 'faint' },
    { id: 'll', input: '[3, 1, 2]', fn: 'len', out: '3', tone: 'faint' },
    { id: 'ld', input: '{"a": 1, "b": 2}', fn: 'len', out: '?', tone: 'accent' },
  ],
  3: [
    { id: 'ls', input: '"hello"', fn: 'len', out: '5', tone: 'faint' },
    { id: 'll', input: '[3, 1, 2]', fn: 'len', out: '3', tone: 'faint' },
    { id: 'ld', input: '{"a": 1, "b": 2}', fn: 'len', out: '2', tone: 'success' },
  ],
  4: [
    { id: 'ab', input: '-7', fn: 'abs', out: '7' },
    { id: 'r2', input: '3.14159, 2', fn: 'round', out: '3.14' },
    { id: 'rh', input: '2.5', fn: 'round', out: '2', tone: 'warning' },
  ],
  5: [
    { id: 'su', input: '[3, 1, 2]', fn: 'sum', out: '6' },
    { id: 'an', input: '[False, True]', fn: 'any', out: 'True', tone: 'success' },
    { id: 'al', input: '[False, True]', fn: 'all', out: 'False', tone: 'danger' },
  ],
  6: [
    { id: 'i5', input: '5, int', fn: 'isinstance', out: 'True' },
    { id: 'ib', input: 'True, int', fn: 'isinstance', out: 'True', tone: 'success' },
    { id: 'tb', input: 'True', fn: 'type', out: 'bool', tone: 'danger' },
  ],
};

const IN_X = 230;
const FN_X = 530;
const OUT_X = 810;

function Scene() {
  const c = useLessonClock();
  const s = c.step;
  const rows = s >= 1 && s <= 6 ? c.pick(ROWS) : [];
  return (
    <>
      <SceneTitle sub="always available, no import: give a value, get an answer">Everyday built-ins</SceneTitle>

      {NAMES.map((n, i) => (
        <Box
          key={n}
          x={i < 5 ? 140 + i * 180 : 230 + (i - 5) * 180}
          y={i < 5 ? 320 : 440}
          w={n === 'isinstance' ? 176 : 140}
          h={70}
          mono
          labelSize="sm"
          label={n}
          tone={i === 0 ? 'accent' : 'ink'}
          fill="soft"
          show={s === 0 || s === 7}
          delay={i * 0.05}
        />
      ))}
      <Label x={500} y={570} size="sm" weight={620} tone="muted" wrap={860} show={s === 0}>
        built-in functions: they come with Python, no import needed
      </Label>
      <Label x={500} y={570} size="md" weight={620} tone="accent" wrap={860} show={s === 7}>
        before writing a loop to count, total or check: is there a built-in?
      </Label>

      {s >= 1 && s <= 6 && (
        <>
          <Label x={IN_X} y={200} size="xs" tone="faint">
            you give
          </Label>
          <Label x={FN_X} y={200} size="xs" tone="faint">
            built-in
          </Label>
          <Label x={OUT_X} y={200} size="xs" tone="faint">
            it returns
          </Label>
        </>
      )}
      {rows.map((r, i) => {
        const y = 270 + i * 120;
        const tone = r.tone ?? 'ink';
        return (
          <g key={r.id}>
            <Box x={IN_X} y={y} w={300} h={72} mono labelSize="sm" label={r.input} tone={tone === 'faint' ? 'faint' : 'ink'} fill="surface" />
            <Arrow from={[IN_X + 155, y]} to={[FN_X - 105, y]} tone="muted" />
            <Box x={FN_X} y={y} w={200} h={72} mono labelSize="sm" label={r.fn} tone={tone === 'faint' ? 'faint' : 'accent'} fill="soft" />
            <Arrow from={[FN_X + 105, y]} to={[OUT_X - 85, y]} tone="muted" />
            <Box x={OUT_X} y={y} w={160} h={72} mono labelSize="md" label={r.out} tone={tone} fill={tone === 'faint' ? 'surface' : 'soft'} glow={r.id === 'ld' && s === 3} />
          </g>
        );
      })}

      <Label x={500} y={640} size="sm" weight={620} tone="muted" wrap={880} show={s === 1}>
        len counts what the object holds: characters, list items
      </Label>
      <Label x={500} y={640} size="sm" weight={620} tone="success" wrap={880} show={s === 3}>
        for a dict, len counts the keys
      </Label>
      <Label x={500} y={640} size="sm" weight={620} tone="warning" wrap={880} show={s === 4}>
        an exact half rounds to the nearest even number: round(2.5) is 2
      </Label>
      <Label x={500} y={640} size="sm" weight={620} tone="muted" wrap={880} show={s === 5}>
        each walks a collection and boils it down to one value
      </Label>
      <Label x={500} y={640} size="sm" weight={620} tone="info" wrap={880} show={s === 6}>
        {'bool is a kind of int: isinstance says yes, type(True) == int says no'}
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Small ready-made machines',
  steps: [
    { caption: '**Built-in functions** come with Python and are always available, no `import` needed. Each is a small ready-made machine: give it a value, get an answer back.' },
    { caption: '`len` returns how many things an object holds. A string holds characters, so `len("hello")` is 5; a list holds items, so `len([3, 1, 2])` is 3.' },
    {
      caption: 'Now a dict: `len({"a": 1, "b": 2})`. A dict holds key-value pairs.',
      checkpoint: {
        prompt: 'What does len({"a": 1, "b": 2}) return?',
        options: ['2', '4', 'an error: dicts have no length'],
        answer: 0,
        explanation: 'For a dict, len counts the keys. There are two keys, "a" and "b", so the answer is 2.',
      },
    },
    { caption: 'For a dict, `len` counts the **keys**: 2. Each type knows its own size, so `len` answers instantly; you never need a counting loop.' },
    { caption: '`abs` gives the distance from zero. `round(x, 2)` keeps two digits after the point. One surprise: an exact half rounds to the nearest **even** number, so `round(2.5)` is 2.', duration: 8500 },
    { caption: '`sum` adds a list up. `any` asks "is at least one true?" and `all` asks "is every one true?". Each boils a whole collection down to one value.' },
    { caption: '`isinstance(value, type)` checks a value\'s type. It also says yes for specialised kinds of a type: `bool` is a kind of `int`, so `isinstance(True, int)` is True, while `type(True)` is exactly `bool`.', duration: 9500 },
    { caption: 'Before writing a loop to count, total or check something, ask whether a built-in already does it. Prefer `isinstance` over comparing `type(...)` directly.' },
  ],
  Scene,
});
