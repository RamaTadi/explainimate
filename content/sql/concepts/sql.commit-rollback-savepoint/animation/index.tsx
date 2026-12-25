import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.commit-rollback-savepoint',
  title: 'COMMIT, ROLLBACK, SAVEPOINT and autocommit',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'back-to-the-bookmark', title: 'Back to the bookmark', load: () => import('./chapters/01-back-to-the-bookmark') }],
});
