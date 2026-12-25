import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.grain-of-a-fact-table',
  title: 'Grain of a fact table',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'what-one-row-means', title: 'What one row means', load: () => import('./chapters/01-what-one-row-means') }],
});
