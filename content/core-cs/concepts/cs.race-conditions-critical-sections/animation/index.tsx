import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.race-conditions-critical-sections',
  title: 'Race conditions and critical sections',
  assumes: 'Python 3 threads on a general-purpose OS',
  chapters: [{ slug: 'the-lost-update', title: 'The lost update', load: () => import('./chapters/01-the-lost-update') }],
});
