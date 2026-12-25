import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.anagram-check',
  title: "Check whether two words are anagrams",
  assumes: 'Python 3',
  chapters: [{ slug: 'count-up-then-spend', title: "Check whether two words are anagrams", load: () => import('./chapters/01-count-up-then-spend') }],
});
