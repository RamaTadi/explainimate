import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.kernel-trick',
  title: 'Kernel trick and soft margin (C, gamma)',
  assumes: 'the maximum-margin SVM; the dot product',
  chapters: [{ slug: 'lift-and-separate', title: 'Lift, separate, tune', load: () => import('./chapters/01-lift-and-separate') }],
});
