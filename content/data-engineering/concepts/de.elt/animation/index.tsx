import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'de.elt',
  title: 'ELT (and ETL vs ELT)',
  assumes: 'a cloud SQL data warehouse',
  chapters: [{ slug: 'load-first', title: 'Load first, transform inside', load: () => import('./chapters/01-load-first') }],
});
