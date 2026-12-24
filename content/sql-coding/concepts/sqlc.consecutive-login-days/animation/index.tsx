import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.consecutive-login-days',
  title: "Find each user's longest streak of consecutive login days",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'label-each-streak', title: "Give every streak its own label", load: () => import('./chapters/01-label-each-streak') }],
});
