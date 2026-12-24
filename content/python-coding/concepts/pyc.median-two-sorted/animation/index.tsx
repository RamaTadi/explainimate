import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.median-two-sorted',
  title: "Find the median of two sorted lists",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Find the median of two sorted lists", load: () => import('./chapters/01-walkthrough') }],
});
