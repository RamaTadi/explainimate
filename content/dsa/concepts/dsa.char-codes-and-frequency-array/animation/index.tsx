import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'dsa.char-codes-and-frequency-array',
  title: 'Characters as numbers: a 26-slot count array',
  assumes: 'arrays and indexing; Python 3 for the code',
  chapters: [{ slug: 'letters-into-slots', title: 'Letters into slots', load: () => import('./chapters/01-letters-into-slots') }],
});
