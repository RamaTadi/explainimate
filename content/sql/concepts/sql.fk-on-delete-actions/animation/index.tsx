import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.fk-on-delete-actions',
  title: 'ON DELETE CASCADE / SET NULL / RESTRICT',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'when-the-parent-goes', title: 'When the parent row is deleted', load: () => import('./chapters/01-when-the-parent-goes') }],
});
