import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.semaphore',
  title: 'Semaphore: counting and binary',
  assumes: 'Python 3 threads on a general-purpose OS',
  chapters: [{ slug: 'a-counter-of-permits', title: 'A counter of permits', load: () => import('./chapters/01-a-counter-of-permits') }],
});
