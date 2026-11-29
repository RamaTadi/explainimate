'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const RULES = [
  'Look up names Local → Enclosing → Global → Built-ins; the first match wins.',
  'Assigning a name anywhere in a function makes it local for the whole function.',
  'global = the module’s variable; nonlocal = the enclosing function’s variable.',
  'Functions and comprehensions create scopes; if/for/while blocks do not.',
];

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="four rules and one sentence">The interview answer</SceneTitle>
      {RULES.map((r, i) => (
        <Label key={r} x={60} y={190 + i * 56} anchor="start" size="sm" wrap={880} show={c.at(0)} delay={i * 0.12}>
          {`${i + 1}.  ${r}`}
        </Label>
      ))}
      <Box x={500} y={560} w={880} h={190} tone="success" fill="soft" glow show={c.at(1)}>
        <Label size="md" wrap={820}>
          “Python looks up names Local, Enclosing, Global, Built-ins. A name assigned anywhere in a function is local to all of it, so reading it before the assignment raises UnboundLocalError unless you declare it global or nonlocal.”
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'The interview answer',
  steps: [
    { caption: 'The whole lesson in four rules: the LEGB search order, the “assigned anywhere means local” rule, the two declarations that override it, and which blocks create scopes.', duration: 10000 },
    { caption: 'The interview answer. If asked to show it, use chapter 1’s example: a `print(x)` above an `x = 20` in the same function.', duration: 9000 },
  ],
  Scene,
});
