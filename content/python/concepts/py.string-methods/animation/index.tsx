import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'py.string-methods',
  title: "Common string methods (split, join, strip, replace)",
  assumes: 'Python 3',
  chapters: [{ slug: 'split-join-strip', title: "Four everyday string methods", load: () => import('./chapters/01-split-join-strip') }],
});
