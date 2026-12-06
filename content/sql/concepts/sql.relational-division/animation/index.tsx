import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.relational-division',
  title: 'Relational division: "customers who bought all products"',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'count-the-set', title: 'Bought them all? Count the distinct products', load: () => import('./chapters/01-count-the-set') }],
});
