import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.friday-avg-order-q1',
  title: "Average order value for each Friday in the first quarter",
  assumes: 'Python 3',
  chapters: [{ slug: 'pick-the-fridays', title: "Average order value for each Friday in the first quarter", load: () => import('./chapters/01-pick-the-fridays') }],
});
