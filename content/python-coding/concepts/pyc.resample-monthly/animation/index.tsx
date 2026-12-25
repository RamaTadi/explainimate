import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.resample-monthly',
  title: "Monthly averages with resample",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Monthly averages with resample", load: () => import('./chapters/01-walkthrough') }],
});
