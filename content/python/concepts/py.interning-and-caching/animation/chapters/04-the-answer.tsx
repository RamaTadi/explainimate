'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="one sentence">The interview answer</SceneTitle>
      <Box x={500} y={380} w={880} h={240} tone="success" fill="soft" glow show={c.at(0)}>
        <Label size="md" wrap={820}>
          “== compares values; is checks whether two names refer to the very same object. Use is only for None, True and False. It can look like it works on small numbers because Python shares them, but that is an internal detail, so use == for values.”
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'The interview answer',
  steps: [{ caption: 'The interview answer: the two questions, the rule for `is`, and why small numbers make `is` look like it works.', duration: 10000 }],
  Scene,
});
