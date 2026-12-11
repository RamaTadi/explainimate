import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.cv-variants',
  title: 'Stratified, group and time-series CV',
  assumes: 'k-fold cross-validation',
  chapters: [{ slug: 'three-splitters', title: 'Three splitters side by side', load: () => import('./chapters/01-three-splitters') }],
});
