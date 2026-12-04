import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.iterables-iterators',
  title: "Iterables, iterators and the for loop",
  assumes: 'Python 3',
  chapters: [{ slug: 'iter-and-next', title: "How a for loop uses iter and next", load: () => import('./chapters/01-iter-and-next') }],
});
