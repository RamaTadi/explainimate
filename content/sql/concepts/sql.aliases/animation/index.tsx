import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.aliases',
  title: 'Column and table aliases (AS)',
  assumes: 'standard SQL, e.g. PostgreSQL',
  chapters: [{ slug: 'temporary-names', title: 'Temporary names with AS', load: () => import('./chapters/01-temporary-names') }],
});
