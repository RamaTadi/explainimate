import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.word-count-file',
  title: "Top 5 words in a text file",
  assumes: 'Python 3',
  chapters: [{ slug: 'clean-count-rank', title: "Top 5 words in a text file", load: () => import('./chapters/01-clean-count-rank') }],
});
