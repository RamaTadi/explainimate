import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.groupby-collect-list',
  title: "Collect values into a list per group",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Collect values into a list per group", load: () => import('./chapters/01-walkthrough') }],
});
