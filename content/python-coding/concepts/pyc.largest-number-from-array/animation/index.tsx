import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.largest-number-from-array',
  title: "Arrange numbers to form the largest number",
  assumes: 'Python 3',
  chapters: [{ slug: 'try-both-orders', title: "Arrange numbers to form the largest number", load: () => import('./chapters/01-try-both-orders') }],
});
