import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.mean-variance-normal',
  title: 'Mean, variance and the normal distribution',
  assumes: 'school arithmetic; Python 3 for the code',
  chapters: [{ slug: 'centre-spread-bell', title: 'Centre, spread and the bell', load: () => import('./chapters/01-centre-spread-bell') }],
});
