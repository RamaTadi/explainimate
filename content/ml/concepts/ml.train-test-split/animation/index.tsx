import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.train-test-split',
  title: "Train/test split",
  assumes: 'high-school algebra',
  chapters: [{ slug: 'sealed-exam', title: "The sealed exam pile", load: () => import('./chapters/01-sealed-exam') }],
});
