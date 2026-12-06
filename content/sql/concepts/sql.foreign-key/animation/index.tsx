import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.foreign-key',
  title: 'Foreign key and referential integrity',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'pointing-at-a-parent', title: 'Every reference leads to a real row', load: () => import('./chapters/01-pointing-at-a-parent') }],
});
