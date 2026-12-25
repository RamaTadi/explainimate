import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.orders-customers-ny-join',
  title: "Orders placed by customers in New York",
  assumes: 'Python 3',
  chapters: [{ slug: 'filter-then-merge', title: "Orders placed by customers in New York", load: () => import('./chapters/01-filter-then-merge') }],
});
