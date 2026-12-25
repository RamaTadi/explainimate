import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.relational-model',
  title: 'Relational databases and the relation between tables',
  assumes: 'any relational database, e.g. PostgreSQL',
  chapters: [{ slug: 'linked-by-values', title: 'Tables linked by matching values', load: () => import('./chapters/01-linked-by-values') }],
});
