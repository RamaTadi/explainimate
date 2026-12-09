import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.overfitting',
  title: 'Overfitting',
  assumes: 'basic supervised learning',
  chapters: [{ slug: 'memorizing-noise', title: 'Memorizing the noise', load: () => import('./chapters/01-memorizing-noise') }],
});
