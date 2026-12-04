'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

interface Frame {
  call: string;
  name: string | null;
  greeting: string | null;
  gTone: Tone;
  fromDefault: boolean;
  result?: string;
  note?: string;
  noteTone?: Tone;
}

const F: Record<number, Frame> = {
  0: { call: 'def greet(name, greeting="Hello"):', name: null, greeting: null, gTone: 'faint', fromDefault: false, note: 'greeting has a default; name does not' },
  1: { call: 'greet("Ada")', name: '"Ada"', greeting: null, gTone: 'faint', fromDefault: false, note: 'only one argument: greeting is still empty…' },
  2: { call: 'greet("Ada")', name: '"Ada"', greeting: '"Hello"', gTone: 'success', fromDefault: true, result: "'Hello, Ada!'", note: 'empty socket? the default fills it', noteTone: 'success' },
  3: { call: 'greet("Ada", "Hi")', name: '"Ada"', greeting: '"Hi"', gTone: 'accent', fromDefault: false, result: "'Hi, Ada!'", note: 'a passed value wins over the default', noteTone: 'accent' },
  4: { call: 'greet("Ada", greeting="Welcome")', name: '"Ada"', greeting: '"Welcome"', gTone: 'accent', fromDefault: false, result: "'Welcome, Ada!'", note: 'override by name, too' },
  5: { call: 'def f(a=1, b):', name: null, greeting: null, gTone: 'faint', fromDefault: false },
  6: { call: 'def f(a=1, b):', name: null, greeting: null, gTone: 'faint', fromDefault: false, note: 'SyntaxError: defaults must come after required parameters', noteTone: 'danger' },
  7: { call: 'def add(item, items=[]):', name: null, greeting: null, gTone: 'faint', fromDefault: false, note: 'the default is made ONCE, when def runs: one shared list', noteTone: 'warning' },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(F);
  const sockets = c.during(0, 4);
  return (
    <>
      <SceneTitle sub="leave an argument out and the default steps in">Default values</SceneTitle>
      <Label x={500} y={190} size="md" mono weight={620} tone={c.during(6, 6) ? 'danger' : 'accent'} show={!c.at(8)}>
        {f.call}
      </Label>

      <Box x={320} y={380} w={260} h={110} mono label={f.name ?? ''} tag="name" dashed={!f.name} tone={f.name ? 'accent' : 'faint'} fill={f.name ? 'soft' : 'none'} show={sockets} />
      <Box x={680} y={380} w={260} h={110} mono label={f.greeting ?? ''} tag="greeting" dashed={!f.greeting} tone={f.gTone} fill={f.greeting ? 'soft' : 'none'} glow={c.during(2, 2)} show={sockets} />
      <Box x={680} y={560} w={220} h={70} mono label='"Hello"' tag="default (stored on the function)" tone="success" fill={c.during(2, 2) ? 'soft' : 'surface'} show={sockets} />
      <Arrow from={[680, 525]} to={[680, 440]} tone="success" show={c.during(2, 2)} />
      <Label x={320} y={560} size="md" mono weight={650} tone="success" show={sockets && !!f.result}>
        {f.result ?? ''}
      </Label>
      <Label x={500} y={680} size="sm" weight={620} tone={f.noteTone ?? 'muted'} wrap={900} show={!!f.note && sockets}>
        {f.note ?? ''}
      </Label>

      <Label x={500} y={330} size="md" mono tone="muted" show={c.during(5, 6)}>
        {'f(5)  →  is 5 for a, or for b?'}
      </Label>
      <Label x={500} y={420} size="sm" weight={620} tone={f.noteTone ?? 'muted'} wrap={880} show={c.during(6, 7) && !!f.note}>
        {f.note ?? ''}
      </Label>
      <Label x={500} y={500} size="sm" mono tone="success" show={c.during(7, 7)}>
        {'safe: items=None, then  if items is None: items = []'}
      </Label>

      <Label x={500} y={300} size="sm" mono tone="muted" show={c.at(8)}>
        {'round(3.14159) → 3        round(3.14159, 2) → 3.14'}
      </Label>
      <Label x={500} y={400} size="md" weight={620} tone="accent" wrap={880} show={c.at(8)}>
        required inputs first, optional ones with defaults after
      </Label>
      <Label x={500} y={470} size="sm" tone="muted" wrap={880} show={c.at(8)}>
        pass optional values by keyword so the call reads clearly
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'The default fills the socket',
  steps: [
    { caption: '`def greet(name, greeting="Hello"):` gives the parameter `greeting` a **default value**. `name` has none, so it is required.' },
    { caption: 'The call `greet("Ada")` passes only one argument. Python fills the sockets from the call first: "Ada" goes to `name`, and `greeting` is still empty.' },
    {
      caption: 'Python now checks each empty socket for a default.',
      checkpoint: {
        prompt: 'What does greet("Ada") return?',
        options: ["'Hello, Ada!'", 'TypeError: missing argument', "', Ada!'"],
        answer: 0,
        explanation: 'greeting was left out, so its default "Hello" fills it. Only a parameter with no default and no argument is an error.',
      },
    },
    { caption: 'A call that passes a value overrides the default: `greet("Ada", "Hi")` returns \'Hi, Ada!\'.' },
    { caption: 'Keywords work too: `greet("Ada", greeting="Welcome")`. With several defaults, a keyword lets you change just the one you need.' },
    { caption: 'In a definition, parameters with defaults must come **after** required ones. In `def f(a=1, b):`, a call like `f(5)` could not tell which socket 5 is for.' },
    { caption: 'So Python rejects it with a `SyntaxError` before the function ever runs.' },
    { caption: 'One trap: the default is created **once**, when `def` runs, not on every call. Harmless for numbers and strings, but a `[]` default is one list shared by all calls. Use `None` and make the list inside.', duration: 9000 },
    { caption: 'You already use defaults: `round(3.14159)` rounds to 0 digits unless you ask for 2. Put required inputs first, optional ones after, and pass optional values by keyword.' },
  ],
  Scene,
});
