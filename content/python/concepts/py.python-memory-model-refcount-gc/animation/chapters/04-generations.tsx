'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="check new objects often, old ones rarely">Generations: most objects die young</SceneTitle>
      <Box x={200} y={320} w={240} h={150} label="young" sub="checked often" tone={c.during(1, 1) ? 'accent' : 'ink'} fill={c.during(1, 1) ? 'soft' : 'surface'} />
      <Box x={500} y={320} w={240} h={150} label="middle" sub="survived once" show={c.at(2)} tone={c.during(2, 2) ? 'accent' : 'ink'} />
      <Box x={800} y={320} w={240} h={150} label="old" sub="checked rarely" show={c.at(2)} tone={c.during(2, 2) ? 'accent' : 'ink'} delay={0.1} />
      <Label x={500} y={540} size="sm" tone="muted" show={c.at(3)} wrap={860}>
        The collector is only a safety net for cycles. Everything else is freed the moment its count hits zero.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Generations: most objects die young',
  steps: [
    { caption: 'Checking every object for cycles would be slow, and most objects are short-lived anyway: a temporary list, a loop variable, a value used once. So the collector sorts objects by age into **generations**.' },
    { caption: 'New objects start in the **young** generation, which is checked often. It is a cheap check, because there are not many young objects at any moment.' },
    { caption: 'Objects that survive a check move to an older generation, which is checked less often. Long-lived objects end up in the oldest generation, which is checked rarely.' },
    {
      caption: 'Which objects does the collector actually free?',
      checkpoint: {
        prompt: 'A function makes a temporary list (with no cycles) and returns. What frees that list?',
        options: ['The cycle collector, at its next run', 'Reference counting, immediately', 'Nothing until the program ends'],
        answer: 1,
        explanation: 'The list’s count drops to zero when the function ends, so it is freed at once. The collector only handles cycles.',
      },
    },
    { caption: 'Reference counting, immediately. Remember the split: **reference counting frees almost everything, instantly**. The generational collector exists only to catch cycles.' },
  ],
  Scene,
});
