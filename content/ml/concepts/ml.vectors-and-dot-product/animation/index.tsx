import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.vectors-and-dot-product',
  title: 'Vectors and the dot product',
  assumes: 'high-school algebra; Python 3 for the code',
  chapters: [{ slug: 'arrows-and-agreement', title: 'Arrows, and how much they agree', load: () => import('./chapters/01-arrows-and-agreement') }],
});
