import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.power-users-weekly-logins',
  title: "Find clients with more than 5 logins per week on average",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'count-then-divide', title: "Find clients with more than 5 logins per week on average", load: () => import('./chapters/01-count-then-divide') }],
});
