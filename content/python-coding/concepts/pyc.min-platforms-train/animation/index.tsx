import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.min-platforms-train',
  title: "Minimum number of train platforms",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Minimum number of train platforms", load: () => import('./chapters/01-walkthrough') }],
});
