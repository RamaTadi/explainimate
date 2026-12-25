import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.process-vs-thread',
  title: 'Process vs thread',
  assumes: 'A general-purpose OS such as Linux, macOS or Windows',
  chapters: [{ slug: 'separate-vs-shared', title: 'Separate memory vs shared memory', load: () => import('./chapters/01-separate-vs-shared') }],
});
