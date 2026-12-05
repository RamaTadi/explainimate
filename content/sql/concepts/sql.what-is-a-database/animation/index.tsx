import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.what-is-a-database',
  title: 'What a database is and why not a spreadsheet',
  assumes: 'any relational database, e.g. PostgreSQL',
  chapters: [{ slug: 'file-vs-database', title: 'A shared file vs a database', load: () => import('./chapters/01-file-vs-database') }],
});
