import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.locks-shared-exclusive',
  title: 'Locks and SELECT FOR UPDATE',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'wait-in-line', title: 'One holder, the rest wait in line', load: () => import('./chapters/01-wait-in-line') }],
});
