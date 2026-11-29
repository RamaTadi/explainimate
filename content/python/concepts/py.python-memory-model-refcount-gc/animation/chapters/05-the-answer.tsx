'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="two mechanisms, one sentence">The interview answer</SceneTitle>
      <Box x={500} y={380} w={880} h={240} tone="success" fill="soft" glow show={c.at(0)}>
        <Label size="md" wrap={820}>
          “Python counts references to every object and frees it the moment the count reaches zero. Objects that refer to each other in a cycle never reach zero, so a separate collector finds groups nothing outside can reach and frees them.”
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'The interview answer',
  steps: [{ caption: 'The interview answer: reference counting first, then the one gap it leaves (cycles), then the collector that fills that gap.', duration: 10000 }],
  Scene,
});
