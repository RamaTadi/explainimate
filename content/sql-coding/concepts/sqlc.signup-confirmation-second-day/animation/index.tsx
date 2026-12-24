import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.signup-confirmation-second-day',
  title: "Find users who confirmed their sign-up on the second day",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'join-then-compare-dates', title: "Join, then compare the two dates", load: () => import('./chapters/01-join-then-compare-dates') }],
});
