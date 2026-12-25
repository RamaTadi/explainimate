import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.acid-isolation-durability',
  title: 'Isolation and durability',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'alone-and-kept', title: 'As if alone, and kept after COMMIT', load: () => import('./chapters/01-alone-and-kept') }],
});
