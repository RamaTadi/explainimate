import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.stacking',
  title: 'Stacking and blending',
  assumes: 'gradient boosting and cross-validation',
  chapters: [{ slug: 'a-model-of-models', title: 'A model that combines models', load: () => import('./chapters/01-a-model-of-models') }],
});
