import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.rectangle-overlap',
  title: "Check whether two rectangles overlap",
  assumes: 'Python 3',
  chapters: [{ slug: 'compare-the-shadows', title: "Check whether two rectangles overlap", load: () => import('./chapters/01-compare-the-shadows') }],
});
