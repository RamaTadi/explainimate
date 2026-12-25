import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.pr-curve',
  title: 'Precision-recall curve vs ROC',
  assumes: 'a binary classifier that outputs scores between 0 and 1',
  chapters: [{ slug: 'same-model-two-stories', title: 'Same model, two stories', load: () => import('./chapters/01-same-model-two-stories') }],
});
