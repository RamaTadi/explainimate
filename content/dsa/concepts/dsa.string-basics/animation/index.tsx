import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.string-basics',
  title: 'Strings: characters, indexing, immutability',
  assumes: 'arrays and indexing; Python 3 for the code',
  chapters: [{ slug: 'a-new-string-every-time', title: 'A new string every time', load: () => import('./chapters/01-a-new-string-every-time') }],
});
