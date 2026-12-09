import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.confusion-matrix',
  title: 'Confusion matrix (TP, FP, TN, FN)',
  assumes: 'binary classification',
  chapters: [{ slug: 'four-cells', title: 'Every prediction lands in one of four cells', load: () => import('./chapters/01-four-cells') }],
});
