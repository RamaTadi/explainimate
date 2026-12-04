import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.itertools-basics',
  title: "itertools: chain, islice, groupby, product",
  assumes: 'Python 3',
  chapters: [{ slug: 'lazy-building-blocks', title: "Lazy building blocks", load: () => import('./chapters/01-lazy-building-blocks') }],
});
