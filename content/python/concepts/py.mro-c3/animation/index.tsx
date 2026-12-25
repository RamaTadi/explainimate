import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.mro-c3',
  title: "Method resolution order (MRO) and super()",
  assumes: 'Python 3',
  chapters: [{ slug: 'diamond-order', title: "The diamond and the search order", load: () => import('./chapters/01-diamond-order') }],
});
