import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.event-time-vs-processing-time',
  title: 'Event time vs processing time',
  assumes: 'stream processing basics',
  chapters: [{ slug: 'two-clocks', title: 'Two clocks', load: () => import('./chapters/01-two-clocks') }],
});
