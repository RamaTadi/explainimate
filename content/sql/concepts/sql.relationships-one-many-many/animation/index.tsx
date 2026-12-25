import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.relationships-one-many-many',
  title: 'Relationships (1:1, 1:N, M:N)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'how-many-on-each-side', title: 'How many on each side?', load: () => import('./chapters/01-how-many-on-each-side') }],
});
