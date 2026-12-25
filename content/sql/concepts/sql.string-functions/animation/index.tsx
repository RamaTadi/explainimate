import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.string-functions',
  title: 'String functions (concat, substring, trim, upper)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'cut-trim-join', title: 'Cut, trim, change case, join', load: () => import('./chapters/01-cut-trim-join') }],
});
