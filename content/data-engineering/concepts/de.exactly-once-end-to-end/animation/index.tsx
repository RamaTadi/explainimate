import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.exactly-once-end-to-end',
  title: 'At-least-once + idempotent sink = effectively once',
  assumes: 'Kafka consumers committing offsets, and SQL inserts with a primary key',
  chapters: [{ slug: 'the-replay', title: 'The replay', load: () => import('./chapters/01-the-replay') }],
});
