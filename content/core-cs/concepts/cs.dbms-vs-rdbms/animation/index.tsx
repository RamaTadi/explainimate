import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'cs.dbms-vs-rdbms',
  title: 'DBMS vs RDBMS and database types',
  assumes: 'general database concepts',
  chapters: [{ slug: 'records-to-tables', title: 'From records to related tables', load: () => import('./chapters/01-records-to-tables') }],
});
