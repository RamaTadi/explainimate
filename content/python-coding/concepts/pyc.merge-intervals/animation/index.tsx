import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.merge-intervals',
  title: "Merge overlapping time intervals",
  assumes: 'Python 3',
  chapters: [{ slug: 'merge-the-outages', title: "Merge overlapping time intervals", load: () => import('./chapters/01-merge-the-outages') }],
});
