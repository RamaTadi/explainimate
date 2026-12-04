'use client';
import { CodeBlock, Label, Memory, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `a = int('256');  b = int('256')
x = int('1000'); y = int('1000')`;

function Scene() {
  const c = useLessonClock();
  const vars = [
    ...(c.at(1) ? [{ name: 'a', ref: 'n256', tone: c.during(1, 2) ? ('accent' as const) : undefined }] : []),
    ...(c.at(2) ? [{ name: 'b', ref: 'n256', tone: c.during(2, 2) ? ('accent' as const) : undefined }] : []),
    ...(c.at(3) ? [{ name: 'x', ref: 'p', tone: c.during(3, 3) ? ('accent' as const) : undefined }] : []),
    ...(c.at(4) ? [{ name: 'y', ref: 'q', tone: c.during(4, 6) ? ('accent' as const) : undefined }] : []),
  ];
  const objects = [
    ...(c.at(1) ? [{ id: 'n256', x: 760, y: 440, type: 'int', value: '256', w: 240 }] : []),
    ...(c.at(3) ? [{ id: 'p', x: 760, y: 560, type: 'int', value: '1000', w: 240 }] : []),
    ...(c.at(4) ? [{ id: 'q', x: 760, y: 665, type: 'int', value: '1000', w: 240 }] : []),
  ];
  const showMem = c.at(1) && !c.at(7);
  return (
    <>
      <SceneTitle sub="== asks 'same value?', is asks 'same object?'">Equal vs the same object</SceneTitle>
      {!c.at(7) && <CodeBlock x={60} y={130} w={620} code={CODE} highlight={c.pick({ 0: [], 1: [1], 2: [1], 3: [2], 4: [2], 5: [], 6: [] })} focus={c.at(1)} />}
      <Memory top={340} frameW={260} frames={[{ id: 'g', name: 'names', vars }]} objects={objects} show={showMem && vars.length > 0} />
      <Label x={830} y={235} size="md" mono weight={620} tone="success" show={c.during(2, 2)}>
        a is b → True
      </Label>
      <Label x={830} y={235} size="md" mono weight={620} tone="danger" show={c.at(5) && !c.at(7)}>
        x is y → False
      </Label>
      <Label x={830} y={290} size="md" mono weight={620} tone="success" show={c.at(5) && !c.at(7)}>
        x == y → True
      </Label>
      <Label x={500} y={250} size="md" weight={650} tone="ink" wrap={800} show={c.at(7)}>
        Use == to compare values
      </Label>
      <Label x={500} y={340} size="lg" mono tone="success" show={c.at(7)}>
        if result is None:
      </Label>
      <Label x={500} y={430} size="sm" tone="muted" wrap={760} show={c.at(7)}>
        is is for one-of-a-kind objects like None, True and False
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Equal values vs the same object',
  steps: [
    { caption: 'Two questions: `==` asks whether two values are **equal**. `is` asks whether two names are attached to the very **same object**. Let us see them disagree.' },
    { caption: '`a = int(\'256\')` makes a number and attaches the name `a`.' },
    { caption: '`b = int(\'256\')` asks for the same number again. Python keeps one shared copy of small whole numbers, so `b` attaches to the **same** object and `a is b` is `True`.', duration: 8000 },
    { caption: '`x = int(\'1000\')` makes a number for `x`.' },
    {
      caption: '`y = int(\'1000\')` asks for the same value again. A larger number is not shared, so Python builds a **second** object.',
      checkpoint: {
        prompt: 'Is `x is y` true or false?',
        options: ['`True`, they are equal', '`False`, they are two separate objects'],
        answer: 1,
        explanation: 'Larger numbers are built fresh each time, so x and y are two objects with equal values. is compares objects, not values.',
      },
    },
    { caption: 'Same value, different objects: `x == y` is `True`, but `x is y` is `False`.', duration: 7000 },
    { caption: 'Which numbers Python shares is an internal detail that can differ between programs. Never rely on it: `is` on numbers is a bug waiting to happen.', duration: 7500 },
    { caption: 'Rule: compare values with `==`. Use `is` only for one-of-a-kind objects, such as `None`, `True` and `False`.', duration: 7500 },
  ],
  Scene,
});
