import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.fact-and-dimension-tables',
  title: 'Fact vs dimension tables',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'numbers-and-context', title: 'Numbers and their context', load: () => import('./chapters/01-numbers-and-context') }],
});
