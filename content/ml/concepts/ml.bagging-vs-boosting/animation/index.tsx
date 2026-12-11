import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.bagging-vs-boosting',
  title: 'Bagging vs boosting: variance vs bias',
  assumes: 'random forests, gradient boosting, bias and variance',
  chapters: [{ slug: 'side-by-side-or-in-a-chain', title: 'Side by side, or in a chain', load: () => import('./chapters/01-side-by-side-or-in-a-chain') }],
});
