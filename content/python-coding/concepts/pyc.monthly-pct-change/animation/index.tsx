import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.monthly-pct-change',
  title: "Month-over-month percentage change",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Month-over-month percentage change", load: () => import('./chapters/01-walkthrough') }],
});
