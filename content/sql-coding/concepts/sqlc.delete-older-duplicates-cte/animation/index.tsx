import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sqlc.delete-older-duplicates-cte',
  title: "Delete older duplicates and keep the newest row per email",
  assumes: 'PostgreSQL',
  chapters: [{ slug: 'number-then-delete', title: "Delete older duplicates and keep the newest row per email", load: () => import('./chapters/01-number-then-delete') }],
});
