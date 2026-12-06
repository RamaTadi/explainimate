import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.find-duplicates',
  title: 'Find and remove duplicate rows',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'find-and-remove', title: 'Find the repeats, keep one copy', load: () => import('./chapters/01-find-and-remove') }],
});
