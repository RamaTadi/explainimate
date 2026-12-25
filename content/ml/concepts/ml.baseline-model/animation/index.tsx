import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.baseline-model',
  title: "Baselines and sanity checks",
  assumes: 'high-school algebra',
  chapters: [{ slug: 'bar-to-beat', title: "The bar to beat", load: () => import('./chapters/01-bar-to-beat') }],
});
