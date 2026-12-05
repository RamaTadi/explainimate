import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.what-is-sql',
  title: 'What SQL is (declarative, and its sub-languages DDL/DML/DQL/DCL/TCL)',
  assumes: 'standard SQL, e.g. PostgreSQL',
  chapters: [{ slug: 'say-what-not-how', title: 'Say what, not how', load: () => import('./chapters/01-say-what-not-how') }],
});
