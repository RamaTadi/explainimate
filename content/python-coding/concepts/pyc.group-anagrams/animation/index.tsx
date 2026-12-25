import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.group-anagrams',
  title: "Group words that are anagrams",
  assumes: 'Python 3',
  chapters: [{ slug: 'walkthrough', title: "Group words that are anagrams", load: () => import('./chapters/01-walkthrough') }],
});
