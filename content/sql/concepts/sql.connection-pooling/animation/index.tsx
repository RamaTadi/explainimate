import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.connection-pooling',
  title: 'Connection pooling',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'borrow-and-return', title: 'Borrow a connection, give it back', load: () => import('./chapters/01-borrow-and-return') }],
});
