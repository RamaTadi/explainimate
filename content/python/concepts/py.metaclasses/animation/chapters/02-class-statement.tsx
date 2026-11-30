'use client';
import { Box, CodeBlock, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const CODE = `class Point:
    x = 1
    def show(self):
        print(self.x)`;
const SAME = `ns = {'x': 1, 'show': <function show>}
Point = type('Point', (object,), ns)`;

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="three steps behind every class">What a class statement does</SceneTitle>
      <CodeBlock x={60} y={140} w={560} size="xs" lineH={36} code={CODE} highlight={c.pick({ 0: [2, 3, 4], 2: [1] })} focus={c.during(0, 2)} show={!c.at(3)} />
      <Box x={290} y={430} w={300} h={90} label="1. run the body" sub="collect names in a dict" labelSize="sm" tone={c.during(0, 0) ? 'accent' : 'ink'} />
      <Box x={710} y={430} w={300} h={90} label="2. call the metaclass" sub="type(name, bases, dict)" labelSize="sm" tone={c.during(1, 1) ? 'accent' : 'ink'} show={c.at(1)} />
      <Box x={500} y={570} w={300} h={80} label="3. bind the name" sub="Point = the new class" labelSize="sm" tone={c.during(2, 2) ? 'accent' : 'ink'} show={c.at(2)} />
      <CodeBlock x={60} y={140} w={760} size="xs" lineH={36} code={SAME} highlight={[2]} highlightTone="success" show={c.at(3)} />
    </>
  );
}

export default defineChapter({
  title: 'What a class statement does',
  steps: [
    { caption: 'When Python runs a `class` statement, it first runs the body like ordinary code, collecting every name it defines into a dictionary: here `x` and `show`.' },
    { caption: 'Then it calls the **metaclass**, normally `type`, with three things: the class name, the base classes and that dictionary. That call builds the class object.' },
    {
      caption: 'Finally…',
      checkpoint: {
        prompt: 'After the metaclass builds the class object, what is the last step?',
        options: ['The body runs again', 'The name `Point` is bound to the new class', 'An instance is created'],
        answer: 1,
        explanation: 'Just like `def` binds a function name, `class` binds the class name to the object the metaclass returned.',
      },
    },
    { caption: 'So a `class` statement is really these two lines: build a dict of names, then `Point = type(\'Point\', (object,), ns)`. A **metaclass** is whatever gets called in that second step.' },
    { caption: 'That is the hook: replace `type` with your own metaclass, and you control how classes are built. The next chapter writes one.' },
  ],
  Scene,
});
