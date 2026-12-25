import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.regression-vs-classification',
  title: "Regression vs classification",
  assumes: 'high-school algebra',
  chapters: [{ slug: 'one-house-two-answers', title: "One house, two kinds of answer", load: () => import('./chapters/01-one-house-two-answers') }],
});
