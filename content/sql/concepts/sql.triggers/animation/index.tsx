import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.triggers',
  title: 'Triggers',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'automatic-audit-row', title: 'An insert that writes its own audit row', load: () => import('./chapters/01-automatic-audit-row') }],
});
