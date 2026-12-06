import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.delete',
  title: 'DELETE',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'removing-rows', title: 'Removing whole rows', load: () => import('./chapters/01-removing-rows') }],
});
