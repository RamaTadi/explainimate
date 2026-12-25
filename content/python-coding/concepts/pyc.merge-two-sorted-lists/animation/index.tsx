import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.merge-two-sorted-lists',
  title: "Merge two sorted lists into one",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Merge two sorted lists into one", load: () => import('./chapters/01-walkthrough') }],
});
