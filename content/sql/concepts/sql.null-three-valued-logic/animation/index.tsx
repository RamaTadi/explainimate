import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.null-three-valued-logic',
  title: 'Three-valued logic: TRUE, FALSE, UNKNOWN',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'the-third-answer', title: 'The third answer: UNKNOWN', load: () => import('./chapters/01-the-third-answer') }],
});
