import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.sql-vs-nosql',
  title: 'SQL vs NoSQL: when each fits',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'rows-vs-document', title: 'Joined rows vs one nested document', load: () => import('./chapters/01-rows-vs-document') }],
});
