import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.f1-score',
  title: 'F1 score',
  assumes: 'binary classification',
  chapters: [{ slug: 'harmonic-mean', title: 'An average that sags toward the weaker score', load: () => import('./chapters/01-harmonic-mean') }],
});
