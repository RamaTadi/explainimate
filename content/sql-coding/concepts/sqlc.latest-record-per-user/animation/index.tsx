import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.latest-record-per-user',
  title: "Return the latest log row of each user",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'newest-first', title: "Return the latest log row of each user", load: () => import('./chapters/01-newest-first') }],
});
