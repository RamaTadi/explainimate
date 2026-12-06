import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.upsert',
  title: 'Upsert: INSERT ... ON CONFLICT / MERGE',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'insert-or-update', title: 'Insert, or update if it exists', load: () => import('./chapters/01-insert-or-update') }],
});
