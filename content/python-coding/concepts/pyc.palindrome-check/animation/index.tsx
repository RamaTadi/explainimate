import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.palindrome-check',
  title: "Check whether a string is a palindrome",
  assumes: 'Python 3',
  chapters: [{ slug: 'compare-from-both-ends', title: "Clean the text, then compare from both ends", load: () => import('./chapters/01-compare-from-both-ends') }],
});
