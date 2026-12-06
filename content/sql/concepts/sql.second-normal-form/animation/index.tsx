import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.second-normal-form',
  title: 'Second normal form (2NF) and partial dependency',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'the-whole-key', title: 'Depend on the whole key', load: () => import('./chapters/01-the-whole-key') }],
});
