'use client';
import { Cells, Label, SceneTitle, defineChapter, useLessonClock } from '@/lesson';

function Scene() {
  const c = useLessonClock();
  const small = ['ivy', 'ann', 'bob', null, 'eve', 'cy', 'dee', null];
  const big = [null, 'cy', null, 'ann', 'ivy', null, null, 'dee', null, 'bob', null, null, 'eve', null, null, null];
  return (
    <>
      <SceneTitle sub="a roomy table keeps lookups short">Growing the table</SceneTitle>
      <Cells x={60} y={300} cell={70} values={small} label="8 slots, 6 used: getting crowded" highlight={c.during(0, 1) ? { 0: 'warning', 1: 'warning', 2: 'warning', 4: 'warning', 5: 'warning', 6: 'warning' } : {}} dim={c.at(3) ? [0, 1, 2, 3, 4, 5, 6, 7] : []} />
      <Cells x={40} y={530} cell={52} values={big} label="16 slots: every key placed again by its hash" show={c.at(3)} />
      <Label x={500} y={660} size="sm" tone="muted" show={c.at(4)} wrap={860}>
        Slot positions are illustrative. You never manage this: the dict does it for you.
      </Label>
    </>
  );
}

export default defineChapter({
  title: 'Growing the table',
  steps: [
    { caption: 'As keys are added, the table fills up. With most slots taken, collisions become common, and a lookup may have to try several slots before it finds its key.' },
    { caption: 'So a dict never lets its table get full. When it becomes about two-thirds full, it **grows**.' },
    {
      caption: 'Growing is more than adding slots at the end.',
      checkpoint: {
        prompt: 'When the table grows from 8 to 16 slots, can each key stay in its old slot?',
        options: ['Yes, nothing moves', 'No: the slot depends on the table size, so every key is placed again'],
        answer: 1,
        explanation: 'The slot is `hash % size`. Change the size and most keys belong in a different slot.',
      },
    },
    { caption: 'The slot was computed as `hash % size`. Change the size and the slots change, so the dict builds a bigger table and **places every key again**. That one step is slow, O(n), but it happens rarely, just like a list growing.' },
    { caption: 'Afterwards there is plenty of room again, so collisions stay rare and lookups stay fast. Averaged over time, adding and finding keys remain constant time.' },
  ],
  Scene,
});
