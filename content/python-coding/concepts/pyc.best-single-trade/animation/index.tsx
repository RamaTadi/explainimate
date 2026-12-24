import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'pyc.best-single-trade',
  title: "Best profit from one buy and one sell",
  assumes: 'Python 3',
  chapters: [{ slug: 'lowest-price-so-far', title: "Best profit from one buy and one sell", load: () => import('./chapters/01-lowest-price-so-far') }],
});
