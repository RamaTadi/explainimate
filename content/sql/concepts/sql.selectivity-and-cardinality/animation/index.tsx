import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.selectivity-and-cardinality',
  title: 'Selectivity and cardinality',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'how-many-rows-match', title: 'How many rows does the condition match?', load: () => import('./chapters/01-how-many-rows-match') }],
});
