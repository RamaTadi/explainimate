import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.er-diagrams',
  title: 'Entity-relationship diagrams',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'from-story-to-tables', title: 'From a story to tables', load: () => import('./chapters/01-from-story-to-tables') }],
});
