'use client';
import { Box, CodeBlock, Label, SceneTitle, Split, defineChapter, useLessonClock } from '@/lesson';

const DC = `from dataclasses import dataclass

@dataclass(slots=True)
class Point:
    x: int
    y: int`;

function Scene() {
  const c = useLessonClock();
  const view = c.pick({ 0: 'when', 2: 'dc', 3: 'answer' });
  return (
    <>
      <SceneTitle sub="a memory tool for many small objects">When to use it, and the answer</SceneTitle>
      {view === 'when' && (
        <Split
          y={150}
          h={460}
          leftTitle="USE SLOTS WHEN"
          rightTitle="SKIP THEM WHEN"
          leftTone="success"
          rightTone="muted"
          left={
            <Label x={224} y={220} size="sm" wrap={380}>
              you create a very large number of small objects with a fixed set of fields (records, points, tree nodes).
            </Label>
          }
          right={
            <Label x={224} y={220} size="sm" wrap={380} show={c.at(1)}>
              you have few objects, or you want to add attributes freely. Slots are about memory, not speed.
            </Label>
          }
        />
      )}
      {view === 'dc' && <CodeBlock x={60} y={140} w={700} size="xs" lineH={38} code={DC} highlight={[3]} highlightTone="success" />}
      {view === 'answer' && (
        <Box x={500} y={400} w={880} h={240} tone="success" fill="soft" glow>
          <Label size="md" wrap={820}>
            “__slots__ declares an object’s fields up front, so objects store them in fixed places instead of a per-object dict. That saves memory when you have many objects and rejects undeclared attributes. Every class in the hierarchy must declare slots.”
          </Label>
        </Box>
      )}
    </>
  );
}

export default defineChapter({
  title: 'When to use it, and the answer',
  steps: [
    { caption: 'Slots pay off when you create a **very large number** of small objects with a fixed set of fields, such as records, points or tree nodes. Each object is smaller, so millions of them use noticeably less memory.' },
    { caption: 'Skip them for ordinary classes with few objects, or when you want to add attributes freely. Slots are a memory tool, not a speed trick.' },
    { caption: 'If you use dataclasses, `@dataclass(slots=True)` writes the `__slots__` for you from the field list.' },
    { caption: 'The interview answer: what slots replace, the benefit, and the one rule.', duration: 9000 },
  ],
  Scene,
});
