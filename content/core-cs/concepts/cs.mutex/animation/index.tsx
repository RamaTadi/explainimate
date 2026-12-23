import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.mutex',
  title: 'Mutex (lock)',
  assumes: 'Python 3 threads on a general-purpose OS',
  chapters: [{ slug: 'one-at-a-time', title: 'One at a time', load: () => import('./chapters/01-one-at-a-time') }],
});
