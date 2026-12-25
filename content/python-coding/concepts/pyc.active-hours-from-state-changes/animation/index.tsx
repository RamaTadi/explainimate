import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.active-hours-from-state-changes',
  title: "Active hours per day from an on/off log",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Active hours per day from an on/off log", load: () => import('./chapters/01-walkthrough') }],
});
