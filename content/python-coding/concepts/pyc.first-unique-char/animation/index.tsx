import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.first-unique-char',
  title: "First character that appears only once",
  assumes: 'Python 3',
  chapters: [{ slug: 'count-then-scan', title: "First character that appears only once", load: () => import('./chapters/01-count-then-scan') }],
});
