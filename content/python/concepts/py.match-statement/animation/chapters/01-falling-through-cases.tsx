'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';
import type { Tone } from '@/lesson';

interface Frame {
  value: string;
  cases: string[];
  at: number; // case currently tried (-1 none)
  hit: number | null; // case that fits
  bind?: string;
  note?: string;
  noteTone?: Tone;
}

const CMD = ['case "start":', 'case "stop" | "quit":', 'case _:'];
const PT = ['case (0, 0):', 'case (0, y):', 'case (x, 0):', 'case (x, y):', 'case _:'];

const FRAMES: Record<number, Frame> = {
  0: { value: '"quit"', cases: CMD, at: 1, hit: 1, note: 'like a switch: literals, | means "or", _ matches anything', noteTone: 'muted' },
  1: { value: '(0, 5)', cases: PT, at: -1, hit: null, note: 'patterns can describe a SHAPE and name its parts', noteTone: 'muted' },
  2: { value: '(0, 5)', cases: PT, at: 0, hit: null, note: 'two items, first is 0 ✓ — but 5 is not 0 ✗', noteTone: 'danger' },
  3: { value: '(0, 5)', cases: PT, at: 1, hit: null },
  4: { value: '(0, 5)', cases: PT, at: 1, hit: 1, bind: 'y = 5', note: 'fits: the name y CAPTURES the second item', noteTone: 'success' },
  5: { value: '(1, 2, 3)', cases: PT, at: 4, hit: 4, note: 'three items fit no two-item shape → falls to _', noteTone: 'muted' },
  6: { value: '"blue"', cases: ['case RED:'], at: 0, hit: 0, bind: 'RED = "blue"', note: 'a bare name never compares: it captures anything', noteTone: 'danger' },
};

const CASE_X = 640;
const caseY = (i: number) => 235 + i * 90;

function Scene() {
  const c = useLessonClock();
  const f = c.pick(FRAMES);
  const summary = c.at(7);
  const tone = (i: number): Tone => {
    if (f.hit === i) return c.during(6, 6) ? 'danger' : 'success';
    if (f.at >= 0 && i < f.at) return 'faint';
    if (i === f.at) return f.hit === null && c.during(2, 2) ? 'danger' : 'accent';
    return 'ink';
  };
  return (
    <>
      <SceneTitle sub="the first case that fits wins">match / case</SceneTitle>
      {!summary && (
        <>
          <Label x={200} y={160} size="sm" mono tone="muted">
            {c.during(0, 0) ? 'match command:' : c.during(6, 6) ? 'match color:' : 'match point:'}
          </Label>
          <Box x={200} y={f.at >= 0 ? caseY(f.at) : 260} w={200} h={76} mono label={f.value} tone="accent" fill="solid" />
          {f.cases.map((cs, i) => (
            <Box key={`${cs}${i}`} x={CASE_X} y={caseY(i)} w={400} h={72} mono labelSize="sm" label={cs} tone={tone(i)} fill={f.hit === i ? 'soft' : 'surface'} glow={f.hit === i && c.during(4, 4)} />
          ))}
          <Box x={200} y={(f.at >= 0 ? caseY(f.at) : 260) + 90} w={200} h={56} mono labelSize="sm" label={f.bind ?? ''} tone={c.during(6, 6) ? 'danger' : 'success'} fill="soft" show={!!f.bind} />
          <Label x={500} y={690} size="sm" weight={620} tone={f.noteTone ?? 'muted'} wrap={900} show={!!f.note}>
            {f.note ?? ''}
          </Label>
        </>
      )}
      <Label x={500} y={260} size="md" weight={620} show={summary}>
        literal "start" · alternatives "stop" | "quit" · wildcard _
      </Label>
      <Label x={500} y={340} size="md" weight={620} show={summary}>
        {'shape (0, y): check the parts, capture the rest'}
      </Label>
      <Label x={500} y={420} size="md" weight={620} tone="danger" show={summary}>
        a bare name captures; use "red" or Color.RED to compare
      </Label>
      <Label x={500} y={520} size="sm" tone="muted" wrap={860} show={summary}>
        simple == checks? if/elif is fine. Shape decides? use match.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Falling through the cases',
  steps: [
    { caption: 'A `match` statement compares one value against **case patterns**, top to bottom, and runs the first that fits. As a "switch": `"quit"` skips `"start"` and fits `"stop" | "quit"` (`|` means "or"). `_` is the **wildcard**, the default that matches anything.', duration: 9000 },
    { caption: 'Patterns can do more than compare. They can describe a **shape**, such as "a tuple of two items", and give names to its parts. Let us drop `point = (0, 5)` through these cases.' },
    { caption: 'First `(0, 0)`. The shape fits and the first item is 0, but the second item is 5, not 0. No match: move on.' },
    {
      caption: 'Next is `(0, y)`.',
      checkpoint: {
        prompt: 'Does (0, 5) fit the pattern (0, y)? If so, what is y?',
        options: ['No: y is not 5', 'Yes, and y becomes 5', 'Yes, but y stays undefined'],
        answer: 1,
        explanation: 'The pattern needs two items with the first equal to 0. A plain name like y fits anything and captures it, so y is bound to 5.',
      },
    },
    { caption: '`(0, y)` fits: the first item is 0, and the plain name `y` fits anything and **captures** it, so `y` becomes 5 and this block runs. Only the first fitting case runs, so put specific patterns before general ones.', duration: 8500 },
    { caption: 'A value of another shape, like the three-item `(1, 2, 3)`, fits none of the two-item patterns and falls all the way to `_`.' },
    { caption: 'The trap: in a pattern, a **bare name always captures**, it never compares. `case RED:` does not check against a variable `RED`; it matches anything and rebinds `RED` to `"blue"`. Compare with literals like `"red"` or dotted names like `Color.RED`.', duration: 9500 },
    { caption: 'Use `if`/`elif` for a few simple checks. Use `match` when the **shape** of the data decides what to do: tuples of different forms, commands with arguments, nested data.' },
  ],
  Scene,
});
