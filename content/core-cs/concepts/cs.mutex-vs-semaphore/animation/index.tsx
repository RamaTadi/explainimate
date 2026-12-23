import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.mutex-vs-semaphore',
  title: 'Mutex vs semaphore',
  assumes: 'threads on a general-purpose OS; Python 3 for the examples',
  chapters: [{ slug: 'who-may-unlock', title: 'Who may unlock?', load: () => import('./chapters/01-who-may-unlock') }],
});
