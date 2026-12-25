import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.loss-function',
  title: "Loss function",
  assumes: 'high-school algebra',
  chapters: [{ slug: 'errors-to-one-number', title: "Errors into one number", load: () => import('./chapters/01-errors-to-one-number') }],
});
