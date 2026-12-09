import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.outlier-handling',
  title: 'Outlier detection and treatment',
  assumes: 'basic supervised learning',
  chapters: [{ slug: 'detect-then-decide', title: 'Detect, then decide', load: () => import('./chapters/01-detect-then-decide') }],
});
