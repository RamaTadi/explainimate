import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.normalization-overview',
  title: 'Normalization: what it is and why',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'one-fact-once', title: 'One fact, stored once', load: () => import('./chapters/01-one-fact-once') }],
});
