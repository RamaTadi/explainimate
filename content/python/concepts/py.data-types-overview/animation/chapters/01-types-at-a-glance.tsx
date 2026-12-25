'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CARDS = [
  { v: '42', t: 'int', row: 0, col: 0 },
  { v: '3.14', t: 'float', row: 0, col: 1 },
  { v: '"hi"', t: 'str', row: 0, col: 2 },
  { v: 'True', t: 'bool', row: 1, col: 0 },
  { v: '[1, 2]', t: 'list', row: 1, col: 1 },
  { v: '(1, 2)', t: 'tuple', row: 1, col: 2 },
  { v: '{"a": 1}', t: 'dict', row: 2, col: 0 },
  { v: '{1, 2}', t: 'set', row: 2, col: 1 },
  { v: 'None', t: 'NoneType', row: 2, col: 2 },
];

const CODE = `x = 5
type(x)    # int
x = "five"
type(x)    # str`;

function Scene() {
  const c = useLessonClock();
  // how many cards carry their type tag so far
  const tagged = c.pick({ 0: 0, 2: 3, 3: 6, 4: 9 });
  const shelf = !c.at(5);
  const xIsStr = c.at(6);
  return (
    <>
      <SceneTitle sub="every value knows what kind of thing it is">Built-in data types</SceneTitle>
      {CARDS.map((k, i) => {
        const x = 230 + k.col * 270;
        const y = 220 + k.row * 160;
        return (
          <Box
            key={k.t}
            x={x}
            y={y}
            w={230}
            h={86}
            label={k.v}
            mono
            tag={i < tagged ? `type → ${k.t}` : undefined}
            tone={i < tagged ? (i >= tagged - 3 && c.at(2) && !c.at(5) ? 'accent' : 'ink') : 'muted'}
            fill="surface"
            show={shelf && c.at(1)}
          />
        );
      })}
      <Label x={500} y={660} size="sm" tone="muted" wrap={820} show={c.during(1, 1)}>
        nine values: what kind of thing is each one?
      </Label>
      <Label x={500} y={680} size="sm" tone="info" wrap={860} show={c.during(4, 4)}>
        "42" in quotes would be a str, not an int
      </Label>

      <CodeBlock x={60} y={180} w={440} code={CODE} highlight={xIsStr ? [3, 4] : [1, 2]} show={!shelf} />
      <Box x={600} y={260} w={120} h={64} label="x" mono tone="accent" fill="soft" show={!shelf} />
      <Arrow from={[660, 260]} to={[740, 260]} show={!shelf} trim={[0, 4]} />
      <Box key={xIsStr ? 's' : 'i'} x={830} y={260} w={180} h={86} label={xIsStr ? '"five"' : '5'} tag={xIsStr ? 'str' : 'int'} mono tone={xIsStr ? 'accent' : 'ink'} glow={xIsStr && !c.at(7)} show={!shelf} />
      <Label x={715} y={400} size="sm" tone="muted" wrap={380} show={!shelf}>
        the type belongs to the value, not to the name
      </Label>
      <CodeBlock x={60} y={470} w={560} code={`isinstance(42, int)    # True\nisinstance("42", int)  # False`} show={c.at(7)} />
      <Label x={500} y={690} size="md" tone="success" weight={620} wrap={860} show={c.at(8)}>
        Every value has a type. Check it with type() or isinstance().
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Every value has a type',
  steps: [
    { caption: 'Python works with many kinds of values. The kind of a value is its **type**, and the type decides what you can do with it.' },
    { caption: 'Here is a shelf of nine values. Some are numbers, some are text, some are groups of values. Let us ask Python what each one is.' },
    { caption: '`type(42)` is **int** (integer: a whole number). `type(3.14)` is **float** (a number with a decimal point). `type("hi")` is **str** (string: text in quotes).' },
    { caption: '`True` is a **bool** (Boolean: only True or False). `[1, 2]` is a **list**, an ordered group you can change. `(1, 2)` is a **tuple**, an ordered group you cannot change.' },
    {
      caption: '`{"a": 1}` is a **dict** (dictionary: key and value pairs). `{1, 2}` is a **set** (unique values, no order). `None` is the single value of type **NoneType**: "nothing here".',
      checkpoint: {
        prompt: 'What does `type("42")` give?',
        options: ['int', 'str', 'float'],
        answer: 1,
        explanation: 'The quotes make it text. It only looks like a number; its type is str.',
      },
    },
    { caption: 'Now a variable. `x = 5`: the name `x` refers to `5`, and `type(x)` says **int**.' },
    { caption: '`x = "five"`: the same name now refers to a string, and `type(x)` says **str**. Names do not have types; **values** do.', duration: 6500 },
    { caption: 'Inside a program you usually check with `isinstance(value, type)`, which answers True or False.' },
    { caption: 'So: every value carries its type. Learn the nine common ones, and always ask "what type is this?" when something behaves strangely.' },
  ],
  Scene,
});
