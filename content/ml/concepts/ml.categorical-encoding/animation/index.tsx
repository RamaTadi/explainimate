import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.categorical-encoding',
  title: 'One-hot, label and ordinal encoding',
  assumes: 'features as columns of numbers',
  chapters: [{ slug: 'words-to-numbers', title: 'Words to numbers', load: () => import('./chapters/01-words-to-numbers') }],
});
