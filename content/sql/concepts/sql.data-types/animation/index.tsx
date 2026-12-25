import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.data-types',
  title: 'Data types (numbers, text, dates, booleans)',
  assumes: 'PostgreSQL (standard SQL types)',
  chapters: [{ slug: 'every-column-has-a-type', title: 'Every column has a type', load: () => import('./chapters/01-every-column-has-a-type') }],
});
