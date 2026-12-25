import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.tables-rows-columns',
  title: 'Tables, rows and columns',
  assumes: 'any relational database, e.g. PostgreSQL',
  chapters: [{ slug: 'the-grid', title: 'The grid that holds your data', load: () => import('./chapters/01-the-grid') }],
});
