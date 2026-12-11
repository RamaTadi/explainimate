import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.anomaly-detection',
  title: 'Anomaly detection (z-score, isolation forest)',
  assumes: 'mean, standard deviation and the bell-shaped normal curve',
  chapters: [{ slug: 'far-and-easy-to-isolate', title: 'Far out, quickly isolated', load: () => import('./chapters/01-far-and-easy-to-isolate') }],
});
