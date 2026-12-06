import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.why-join',
  title: 'Why we join: related data in separate tables',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'line-up-two-tables', title: 'One question, two tables', load: () => import('./chapters/01-line-up-two-tables') }],
});
