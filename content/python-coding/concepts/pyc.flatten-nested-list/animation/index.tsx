import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.flatten-nested-list',
  title: "Flatten a nested list",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Flatten a nested list", load: () => import('./chapters/01-walkthrough') }],
});
