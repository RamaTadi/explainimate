import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.lcs',
  title: "Find the longest common subsequence of two strings",
  assumes: 'Python 3',
  chapters: [{ slug: 'fill-then-walk-back', title: "Find the longest common subsequence of two strings", load: () => import('./chapters/01-fill-then-walk-back') }],
});
