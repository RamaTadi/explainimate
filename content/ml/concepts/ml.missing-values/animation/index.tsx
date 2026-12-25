import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.missing-values',
  title: 'Handling missing values',
  assumes: 'mean and median; a table of training data',
  chapters: [{ slug: 'fill-the-blanks', title: 'Fill the blanks', load: () => import('./chapters/01-fill-the-blanks') }],
});
