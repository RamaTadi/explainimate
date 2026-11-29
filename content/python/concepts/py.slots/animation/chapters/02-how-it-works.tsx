'use client';
import { Arrow, Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `class S:
    __slots__ = ('x', 'y')

S.x        # <member 'x' of 'S' objects>
s = S(); s.x = 5   # handled by S.x`;

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="each slot name gets a small helper on the class">How slots work</SceneTitle>
      <CodeBlock x={60} y={140} w={620} size="xs" lineH={38} code={CODE} highlight={c.pick({ 0: [2], 1: [4], 2: [5], 4: [] })} focus={c.during(0, 3)} />
      <Box x={280} y={480} w={300} h={110} tag="class S" label="x  ·  y" sub="one helper per slot name" mono labelSize="sm" tone={c.during(1, 1) ? 'accent' : 'ink'} show={c.at(1)} />
      <Box x={720} y={480} w={300} h={110} tag="object s" label="[ x ][ y ]" sub="two fixed fields, no dict" mono labelSize="sm" tone={c.during(2, 2) ? 'accent' : 'ink'} show={c.at(2)} />
      <Arrow from={[430, 480]} to={[570, 480]} show={c.at(2)} tone="accent" trim={[2, 6]} label="reads / writes" labelSize="xs" />
      <Label x={500} y={640} size="sm" tone="muted" show={c.at(4)} wrap={860}>
        No helper named z, and no dict to fall back on → AttributeError.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'How slots work',
  steps: [
    { caption: '`__slots__ = (\'x\', \'y\')` tells Python, when the class is created, exactly which fields each object will have.' },
    { caption: 'For each name, Python puts a small **helper object** on the class: `S.x` shows `<member \'x\' of \'S\' objects>`. It is a descriptor, the same mechanism that makes `property` work.' },
    { caption: 'The object itself just has two fixed fields. Reading or writing `s.x` goes through the helper on the class, which reads or writes the `x` field directly.' },
    {
      caption: 'Now think about `s.z = 3` again.',
      checkpoint: {
        prompt: 'Why does `s.z = 3` fail on a slotted object?',
        options: ['z is a reserved word', 'There is no helper named z on the class, and no per-object dict to store it in', 'Slotted objects are read-only'],
        answer: 1,
        explanation: 'Slotted objects are not read-only: `s.x = 5` works. Only names that were declared have somewhere to live.',
      },
    },
    { caption: 'There is no `z` helper on the class and no per-object dict to fall back on, so Python raises `AttributeError`. Declared fields still work normally: slots are not “read-only”.' },
  ],
  Scene,
});
