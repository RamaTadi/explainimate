'use client';
import { Box, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  return (
    <>
      <SceneTitle sub="one sentence">The interview answer</SceneTitle>
      <Box x={500} y={380} w={880} h={260} tone="success" fill="soft" glow show={c.at(0)}>
        <Label size="md" wrap={820}>
          “A dict is a hash table: it hashes the key to pick a slot, so lookup, insert and delete are O(1) on average. Collisions try other slots and use == to confirm the key, and the table grows to stay roomy. Keys must be hashable, which in practice means immutable.”
        </Label>
      </Box>
    </>
  );
}

export default defineChapter({
  title: 'The interview answer',
  steps: [{ caption: 'The interview answer: say what a hash table does, why it is O(1), what happens on a collision, and why keys must be hashable.', duration: 10000 }],
  Scene,
});
