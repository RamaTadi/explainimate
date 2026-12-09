import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.features-and-labels',
  title: "Features, labels and examples",
  assumes: 'high-school algebra',
  chapters: [{ slug: 'rows-and-columns', title: "Rows, features and the label", load: () => import('./chapters/01-rows-and-columns') }],
});
