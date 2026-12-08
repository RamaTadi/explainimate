import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.surrogate-keys-in-warehouses',
  title: 'Surrogate keys in dimensions',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'the-warehouse-owns-the-key', title: 'The warehouse owns the key', load: () => import('./chapters/01-the-warehouse-owns-the-key') }],
});
