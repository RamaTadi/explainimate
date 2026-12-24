import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.update-from-another-table',
  title: "Update a table with values from another table",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'match-then-write', title: "Update a table with values from another table", load: () => import('./chapters/01-match-then-write') }],
});
