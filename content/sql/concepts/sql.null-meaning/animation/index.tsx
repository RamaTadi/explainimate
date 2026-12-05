import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'sql.null-meaning',
  title: 'What NULL is (unknown, not zero or empty string)',
  assumes: 'standard SQL (PostgreSQL)',
  chapters: [{ slug: 'the-question-mark-cell', title: 'The question-mark cell', load: () => import('./chapters/01-the-question-mark-cell') }],
});
