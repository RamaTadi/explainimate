import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.unique-and-composite-indexes',
  title: 'Unique indexes and multi-column unique keys',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'one-review-per-pair', title: 'One review per customer per product', load: () => import('./chapters/01-one-review-per-pair') }],
});
