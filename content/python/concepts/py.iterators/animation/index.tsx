import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.iterators',
  title: 'Writing an iterator (__iter__ / __next__)',
  assumes: 'Python 3',
  chapters: [{ slug: 'a-class-that-counts-down', title: 'A class that counts down', load: () => import('./chapters/01-a-class-that-counts-down') }],
});
