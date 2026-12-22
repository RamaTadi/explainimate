import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sd.sql-vs-nosql',
  title: 'SQL vs NoSQL',
  assumes: 'Relational tables, rows and keys',
  chapters: [{ slug: 'same-data-two-stores', title: 'Same data, two stores', load: () => import('./chapters/01-same-data-two-stores') }],
});
