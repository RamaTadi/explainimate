'use client';
import { Arrow, Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

const PARAMS = ['name', 'nights', 'room'] as const;
const SX = [230, 500, 770];

interface Frame {
  call: string;
  fill: [string, string, string] | null;
  tones?: [Tone, Tone, Tone];
  how?: 'position' | 'name' | 'mixed';
  note?: string;
  noteTone?: Tone;
  callTone?: Tone;
}

const F: Record<number, Frame> = {
  0: { call: 'def book(name, nights, room):', fill: null, note: 'parameters: the named sockets in the definition' },
  1: { call: 'book("Ada", 3, "twin")', fill: ['"Ada"', '3', '"twin"'], tones: ['accent', 'accent', 'accent'], how: 'position', note: 'positional: first value → first socket, and so on' },
  2: { call: 'book(3, "Ada", "twin")', fill: ['3', '"Ada"', '"twin"'], tones: ['danger', 'danger', 'accent'], how: 'position', note: 'only the order counts: no error, just wrong data', noteTone: 'danger' },
  3: { call: 'book(room="twin", name="Ada", nights=3)', fill: ['"Ada"', '3', '"twin"'], tones: ['success', 'success', 'success'], how: 'name', note: 'keyword: matched by name, in any order', noteTone: 'success' },
  4: { call: 'book("Ada", room="twin", nights=3)', fill: ['"Ada"', '3', '"twin"'], tones: ['accent', 'success', 'success'], how: 'mixed', note: 'mixed: positionals first, then keywords' },
  5: { call: 'book(name="Ada", 3, "twin")', fill: null, note: '' },
  6: { call: 'book(name="Ada", 3, "twin")', fill: null, callTone: 'danger', note: 'SyntaxError: positional argument follows keyword argument', noteTone: 'danger' },
  7: { call: 'book("Ada", 3)', fill: ['"Ada"', '3', '—'], tones: ['accent', 'accent', 'danger'], callTone: 'danger', note: "TypeError: book() missing 1 required positional argument: 'room'", noteTone: 'danger' },
  8: { call: 'book("Ada", 3, breakfast=True)', fill: null, note: 'a keyword tells the reader what True means', noteTone: 'success' },
};

function Scene() {
  const c = useLessonClock();
  const f = c.pick(F);
  const sockets = !c.at(8);
  return (
    <>
      <SceneTitle sub="sockets in the definition, plugs in the call">Parameters and arguments</SceneTitle>
      <Label x={500} y={190} size="md" mono weight={620} tone={f.callTone ?? 'accent'}>
        {f.call}
      </Label>
      <Label x={500} y={240} size="sm" tone="faint" show={c.during(1, 4)}>
        {f.how === 'position' ? 'arguments matched by position' : f.how === 'name' ? 'arguments matched by name' : 'by position, then by name'}
      </Label>
      {PARAMS.map((p, i) => (
        <Box key={p} x={SX[i]!} y={400} w={220} h={110} mono label={f.fill ? f.fill[i]! : ''} tag={p} dashed={!f.fill} tone={f.fill ? (f.tones?.[i] ?? 'accent') : 'faint'} fill={f.fill ? 'soft' : 'none'} glow={c.during(2, 2) && i < 2} show={sockets} />
      ))}
      {f.fill &&
        PARAMS.map((p, i) => <Arrow key={`a-${p}`} from={[SX[i]!, 270]} to={[SX[i]!, 335]} tone={f.tones?.[i] ?? 'accent'} show={sockets} />)}
      <Label x={500} y={540} size="sm" weight={620} tone={f.noteTone ?? 'muted'} wrap={900} show={!!f.note}>
        {f.note ?? ''}
      </Label>
      <Label x={500} y={330} size="sm" mono tone="muted" show={c.at(8)}>
        {'book("Ada", 3, True)   vs   book("Ada", 3, breakfast=True)'}
      </Label>
      <Label x={500} y={620} size="sm" tone="muted" wrap={900} show={c.at(8)}>
        positional for one or two obvious inputs; keywords for many, similar or True/False values
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Sockets and plugs',
  steps: [
    { caption: 'In `def book(name, nights, room):` the names `name`, `nights` and `room` are **parameters**: empty, named sockets waiting for values.' },
    { caption: 'A call supplies **arguments**, the actual values. `book("Ada", 3, "twin")` uses **positional** arguments: first value to the first socket, second to the second, third to the third.' },
    { caption: 'Position is all Python looks at. `book(3, "Ada", "twin")` puts 3 in `name` and "Ada" in `nights`. No error, just wrong data: the quiet bug.', duration: 7500 },
    { caption: '**Keyword** arguments name their socket: `room="twin", name="Ada", nights=3`. They match by name, so the order no longer matters and the call explains itself.' },
    { caption: 'You can mix them: `book("Ada", room="twin", nights=3)`. The positional ones fill from the left, then keywords fill the rest by name.' },
    {
      caption: 'Now try keywords first: `book(name="Ada", 3, "twin")`.',
      checkpoint: {
        prompt: 'What happens?',
        options: ['It works like the others', 'SyntaxError', 'name becomes 3'],
        answer: 1,
        explanation: 'In a call, every positional argument must come before any keyword argument; otherwise Python cannot tell which socket 3 belongs to.',
      },
    },
    { caption: 'A `SyntaxError`: "positional argument follows keyword argument". Rule: **positionals first, keywords after**.' },
    { caption: 'Every socket without a default must get exactly one value. `book("Ada", 3)` leaves `room` empty, so Python raises `TypeError` at the call. Duplicate or misspelled keywords are caught the same way.', duration: 8000 },
    { caption: 'When to use keywords: several parameters, values that could be confused, or flags. `book("Ada", 3, True)` leaves the reader guessing; `breakfast=True` does not.' },
  ],
  Scene,
});
