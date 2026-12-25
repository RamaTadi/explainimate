import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.reverse-words',
  title: "Reverse the order of words in a sentence",
  assumes: 'Python 3',
  chapters: [{ slug: 'split-flip-join', title: "Reverse the order of words in a sentence", load: () => import('./chapters/01-split-flip-join') }],
});
