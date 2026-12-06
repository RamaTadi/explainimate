import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.first-normal-form',
  title: 'First normal form (1NF)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'one-value-per-cell', title: 'One value per cell', load: () => import('./chapters/01-one-value-per-cell') }],
});
