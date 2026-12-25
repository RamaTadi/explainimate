import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.semi-supervised-self-supervised',
  title: 'Semi-supervised and self-supervised learning',
  assumes: 'labelled vs unlabelled data; what a cluster is',
  chapters: [{ slug: 'labels-from-few-or-none', title: 'Labels from few or none', load: () => import('./chapters/01-labels-from-few-or-none') }],
});
