import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.skew-transforms',
  title: 'Skewed data and log transforms',
  assumes: 'histograms, mean and median; feature scaling',
  chapters: [{ slug: 'pull-in-the-tail', title: 'Pull in the tail', load: () => import('./chapters/01-pull-in-the-tail') }],
});
