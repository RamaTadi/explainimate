import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.singleton-pattern',
  title: 'Singleton (and thread safety)',
  assumes: 'Python 3 threads',
  chapters: [{ slug: 'one-instance', title: 'Exactly one instance', load: () => import('./chapters/01-one-instance') }],
});
