import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.drift-detection',
  title: 'Detecting drift: PSI and statistical tests',
  assumes: 'a deployed ML model',
  chapters: [{ slug: 'psi-and-ks', title: 'Measure the gap, alert on a threshold', load: () => import('./chapters/01-psi-and-ks') }],
});
