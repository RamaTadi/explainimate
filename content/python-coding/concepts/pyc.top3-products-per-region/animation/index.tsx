import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.top3-products-per-region',
  title: "Top 3 products per region with pandas",
  assumes: 'Python 3 with pandas',
  chapters: [{ slug: 'sum-sort-head', title: "Add up, sort, take the first three", load: () => import('./chapters/01-sum-sort-head') }],
});
