import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.generative-vs-discriminative',
  title: 'Generative vs discriminative models',
  assumes: 'logistic regression; naive Bayes and Bayes\' rule',
  chapters: [{ slug: 'boundary-or-clouds', title: 'A boundary or two clouds', load: () => import('./chapters/01-boundary-or-clouds') }],
});
