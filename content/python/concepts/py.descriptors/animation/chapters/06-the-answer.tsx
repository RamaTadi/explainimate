'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const ORDER = [
  '1. a data descriptor on the class (e.g. a property)',
  '2. the object’s own attributes (obj.__dict__)',
  '3. other class attributes, e.g. methods',
  '4. __getattr__, if the class defines one',
];

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="the lookup order and one sentence">The interview answer</SceneTitle>
      <Label x={60} y={170} anchor="start" size="sm" tone="muted">
        obj.name looks in:
      </Label>
      {ORDER.map((r, i) => (
        <Label key={r} x={90} y={225 + i * 52} anchor="start" size="sm" mono delay={i * 0.12}>
          {r}
        </Label>
      ))}
      <Box x={500} y={580} w={880} h={190} tone="success" fill="soft" glow show={c.at(1)}>
        <Label size="md" wrap={820}>
          “A descriptor is a class attribute with __get__ (and maybe __set__) that controls access to that name. It’s how property, methods and classmethod work: a function’s __get__ is what passes self in.”
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'The interview answer',
  steps: [
    { caption: 'The lookup order to remember. A property beats the object’s own data; the object’s own data beats methods; `__getattr__` is the last resort.', duration: 9000 },
    { caption: 'The interview answer: what a descriptor is, and the everyday things that are built from them.', duration: 8000 },
  ],
  Scene,
});
