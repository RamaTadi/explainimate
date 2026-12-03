'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `age = 25
name = "Asha"
age = age + 1
a, b = 1, 2`;

function Scene() {
  const c = useLessonClock();
  const hl = c.pick<number[]>({ 0: [], 1: [1], 2: [2], 3: [3], 4: [3], 5: [4], 6: [] });
  const ageVal = c.at(4) ? '26' : '25';
  return (
    <>
      <SceneTitle sub="a name refers to a value">Variables and assignment</SceneTitle>
      <CodeBlock x={40} y={150} w={400} code={CODE} highlight={hl} cursor={hl[0]} />
      <Label x={600} y={150} size="xs" tone="faint">
        NAME
      </Label>
      <Label x={860} y={150} size="xs" tone="faint">
        VALUE
      </Label>

      <Box x={600} y={230} w={140} h={64} label="age" mono tone="accent" fill="soft" show={c.at(1)} />
      <Arrow from={[675, 230]} to={[775, 230]} show={c.at(1)} trim={[0, 4]} />
      <Box x={860} y={230} w={150} h={64} label={ageVal} mono tone={c.during(3, 4) ? 'accent' : 'ink'} glow={c.during(3, 4)} show={c.at(1)} />

      <Box x={600} y={330} w={140} h={64} label="name" mono tone="accent" fill="soft" show={c.at(2)} />
      <Arrow from={[675, 330]} to={[775, 330]} show={c.at(2)} trim={[0, 4]} />
      <Box x={860} y={330} w={150} h={64} label='"Asha"' mono show={c.at(2)} />

      <Box x={600} y={430} w={140} h={64} label="a" mono tone="accent" fill="soft" show={c.at(5)} />
      <Arrow from={[675, 430]} to={[775, 430]} show={c.at(5)} trim={[0, 4]} />
      <Box x={860} y={430} w={150} h={64} label="1" mono show={c.at(5)} />
      <Box x={600} y={510} w={140} h={64} label="b" mono tone="accent" fill="soft" show={c.at(5)} />
      <Arrow from={[675, 510]} to={[775, 510]} show={c.at(5)} trim={[0, 4]} />
      <Box x={860} y={510} w={150} h={64} label="2" mono show={c.at(5)} />

      <Label x={500} y={640} size="sm" tone="muted" wrap={820} show={c.at(3) && !c.at(4)}>
        right side first: 25 + 1 = 26
      </Label>
      <Label x={500} y={690} size="md" tone="success" weight={620} wrap={820} show={c.at(6)}>
        Assigning gives a name to a value. Assigning again re-points the name.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Names refer to values',
  steps: [
    { caption: 'Four lines of assignment. A **variable** is a name for a value, so you can use the value again later. Watch what each line does.' },
    { caption: '`age = 25`: the `=` sign means **assign**. The name `age` on the left now refers to the value `25` on the right.' },
    { caption: '`name = "Asha"`: a second name, referring to a piece of text. Each name refers to one value at a time.' },
    {
      caption: '`age = age + 1`: Python always works out the **right side first**. `age` is 25, so `25 + 1` is 26. Only then does the name on the left get attached.',
      checkpoint: {
        prompt: 'After `age = age + 1`, what does the name `age` refer to?',
        options: ['25', '26', 'An error, because `age` is used on both sides'],
        answer: 1,
        explanation: 'The right side is evaluated first using the old value, 25 + 1 = 26. Then `age` is re-attached to 26. Using a name on both sides is fine.',
      },
    },
    { caption: 'The name `age` now refers to `26`. Assigning again does not create a new variable: it re-points the same name at a new value.' },
    { caption: '`a, b = 1, 2` sets two names in one line: `a` refers to 1 and `b` refers to 2, matched up in order.' },
    { caption: 'So: a variable is a **name**, assignment attaches it to a **value**, and assigning again moves the name. You never declare a type first.' },
  ],
  Scene,
});
