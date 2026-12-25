import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.multilabel-classification',
  title: 'Multi-class vs multi-label classification',
  assumes: 'softmax, the sigmoid and log loss',
  chapters: [{ slug: 'one-winner-or-many-tags', title: 'One winner or many tags', load: () => import('./chapters/01-one-winner-or-many-tags') }],
});
