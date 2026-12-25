import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.first-last-value',
  title: 'FIRST_VALUE, LAST_VALUE and the default-frame trap',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'last-value-trap', title: 'Why LAST_VALUE returns the current row', load: () => import('./chapters/01-last-value-trap') }],
});
