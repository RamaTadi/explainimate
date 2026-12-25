import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.filter-query',
  title: "Filter rows with OR: boolean mask and query()",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Filter rows with OR: boolean mask and query()", load: () => import('./chapters/01-walkthrough') }],
});
