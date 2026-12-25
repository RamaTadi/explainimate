import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.third-normal-form',
  title: 'Third normal form (3NF) and BCNF',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'nothing-but-the-key', title: 'Nothing but the key', load: () => import('./chapters/01-nothing-but-the-key') }],
});
