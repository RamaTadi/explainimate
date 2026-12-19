import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.stream-state-and-checkpoint',
  title: 'State stores and checkpointing',
  assumes: 'a stateful stream job reading from a log such as Kafka',
  chapters: [{ slug: 'restore-from-checkpoint', title: 'Crash and restore', load: () => import('./chapters/01-restore-from-checkpoint') }],
});
