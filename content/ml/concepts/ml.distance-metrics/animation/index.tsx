import { defineLesson } from '@/lesson';

export default defineLesson({
  id: 'ml.distance-metrics',
  title: 'Distance metrics (Euclidean, Manhattan, cosine)',
  assumes: 'points as vectors on a 2D plot; the dot product',
  chapters: [{ slug: 'three-ways-to-measure', title: 'Three ways to measure apart', load: () => import('./chapters/01-three-ways-to-measure') }],
});
