import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.distinct-users-clicked-brand-ads',
  title: "Count the different users who clicked a brand's ads",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'join-then-distinct', title: "Count the different users who clicked a brand's ads", load: () => import('./chapters/01-join-then-distinct') }],
});
