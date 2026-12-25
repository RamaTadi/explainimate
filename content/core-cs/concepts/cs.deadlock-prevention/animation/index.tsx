import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.deadlock-prevention',
  title: 'Deadlock prevention (lock ordering)',
  assumes: 'Python 3 threads and locks on a general-purpose OS',
  chapters: [{ slug: 'one-global-order', title: 'One global lock order', load: () => import('./chapters/01-one-global-order') }],
});
