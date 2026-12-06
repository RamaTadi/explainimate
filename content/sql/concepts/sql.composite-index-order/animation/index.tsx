import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.composite-index-order',
  title: 'Composite indexes and column order (leftmost prefix)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'the-phone-book', title: 'The phone book: last name, then first name', load: () => import('./chapters/01-the-phone-book') }],
});
