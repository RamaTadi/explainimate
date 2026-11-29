'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

const RULES = [
  'with calls __enter__ at the start; as receives what it returns.',
  '__exit__ always runs: normal end, exception or return.',
  '__exit__ gets the exception; returning True swallows it.',
  '@contextmanager: code before yield = setup, after yield (in finally) = cleanup.',
];

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="four rules and one sentence">The interview answer</SceneTitle>
      {RULES.map((r, i) => (
        <Label key={r} x={60} y={190 + i * 56} anchor="start" size="sm" wrap={880} delay={i * 0.12}>
          {`${i + 1}.  ${r}`}
        </Label>
      ))}
      <Box x={500} y={560} w={880} h={190} tone="success" fill="soft" glow show={c.at(1)}>
        <Label size="md" wrap={820}>
          “with calls __enter__, runs the block, and always calls __exit__, passing it any exception. That guarantees cleanup like closing files or releasing locks. @contextmanager writes one as a generator with try/finally around the yield.”
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'The interview answer',
  steps: [
    { caption: 'The whole lesson in four rules. The most important is the second: **`__exit__` always runs**, which is why `with` is the safe way to handle files, locks and connections.', duration: 10000 },
    { caption: 'The interview answer. If asked to write one, use `@contextmanager` with `try/finally` around the `yield`.', duration: 9000 },
  ],
  Scene,
});
