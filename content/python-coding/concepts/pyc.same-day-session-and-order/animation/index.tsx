import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.same-day-session-and-order',
  title: "Users with a session and an order on the same day",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Users with a session and an order on the same day", load: () => import('./chapters/01-walkthrough') }],
});
