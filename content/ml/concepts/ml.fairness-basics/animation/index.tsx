import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.fairness-basics',
  title: 'Fairness and bias in ML systems',
  assumes: 'basic supervised learning',
  chapters: [{ slug: 'same-model-different-errors', title: 'Same model, different errors', load: () => import('./chapters/01-same-model-different-errors') }],
});
