import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.denormalization',
  title: 'Denormalization and when it is right',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'copies-for-speed', title: 'Copies for faster reads', load: () => import('./chapters/01-copies-for-speed') }],
});
