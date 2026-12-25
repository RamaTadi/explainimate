import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.more-data-vs-better-model',
  title: 'More data vs better model vs better features',
  assumes: 'learning curves; bias and variance; error analysis',
  chapters: [{ slug: 'let-the-curve-choose', title: 'Let the curve choose', load: () => import('./chapters/01-let-the-curve-choose') }],
});
