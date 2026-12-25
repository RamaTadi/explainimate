import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.sampling-and-bias',
  title: 'Sampling, selection bias and fairness',
  assumes: 'basic supervised learning',
  chapters: [{ slug: 'surveying-the-gym', title: 'Surveying the gym', load: () => import('./chapters/01-surveying-the-gym') }],
});
